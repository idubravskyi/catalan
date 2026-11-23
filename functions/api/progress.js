export async function onRequest(context) {
  const {request, env} = context;
  const handlers = {GET: readProgress, PUT: writeProgress, DELETE: deleteProgress};
  if (!Object.hasOwn(handlers, request.method)) return json({error: "method_not_allowed"}, 405);
  if (request.method !== "GET" && request.headers.get("Origin") !== new URL(request.url).origin) {
    return json({error: "invalid_origin"}, 403);
  }
  if (!env.DB) return json({error: "sync_unavailable"}, 503);
  return handlers[request.method](context);
}

const ALLOWED_PROFILES=new Set(["student","guest"]);
function allowedKey(profile,key){
  return new Set([
    "catVocabularyAdaptiveV3:"+profile,
    "catVocabularyPracticeV1:"+profile,
    "catGrammarBasicsV2:"+profile
  ]).has(key);
}
function json(data,status=200){
  return new Response(JSON.stringify(data),{
    status,
    headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-robots-tag":"noindex"}
  });
}
async function readProgress({request,env}){
  const url=new URL(request.url);
  const profile=url.searchParams.get("profile")||"";
  const storeKey=url.searchParams.get("store_key")||"";
  if(!ALLOWED_PROFILES.has(profile)||!allowedKey(profile,storeKey)) return json({error:"invalid_request"},400);
  const row=await env.DB.prepare(
    "SELECT value_json, updated_at FROM profile_state WHERE profile=?1 AND store_key=?2"
  ).bind(profile,storeKey).first();
  if(!row) return json({found:false});
  return json({found:true,value:row.value_json,updated_at:row.updated_at});
}
async function writeProgress({request,env}){
  let body;
  try{body=await request.json()}catch{return json({error:"invalid_json"},400)}
  const profile=String(body?.profile||"");
  const storeKey=String(body?.store_key||"");
  const value=body?.value;
  if(!ALLOWED_PROFILES.has(profile)||!allowedKey(profile,storeKey)||typeof value!=="string") return json({error:"invalid_request"},400);
  if(value.length>500000) return json({error:"value_too_large"},413);
  let incoming;
  try{incoming=JSON.parse(value)}catch{}
  const mergeDays=incoming && typeof incoming==="object" && !Array.isArray(incoming)
    && incoming.activityDays!==null && !storeKey.startsWith("catVocabularyPracticeV1:");
  await env.DB.prepare(`
    INSERT INTO profile_state(profile,store_key,value_json,updated_at)
    VALUES(?1,?2,?3,datetime('now'))
    ON CONFLICT(profile,store_key) DO UPDATE SET
      value_json=CASE
        WHEN ?4=1 AND json_valid(profile_state.value_json)
        THEN json_set(
          excluded.value_json,
          '$.activityDays',json_patch(
            CASE WHEN json_type(profile_state.value_json,'$.activityDays')='object'
                 THEN json_extract(profile_state.value_json,'$.activityDays') ELSE '{}' END,
            CASE WHEN json_type(excluded.value_json,'$.activityDays')='object'
                 THEN json_extract(excluded.value_json,'$.activityDays') ELSE '{}' END
          ),
          '$.activityWork',json((
            SELECT json_group_object(day,json(items))
            FROM (
              SELECT day,json_group_array(item) AS items
              FROM (
                SELECT days.key AS day,ids.value AS item
                FROM json_each(profile_state.value_json,'$.activityWork') AS days
                JOIN json_each(CASE WHEN days.type='array' THEN days.value ELSE '[]' END) AS ids
                WHERE ids.type='text'
                UNION
                SELECT days.key AS day,ids.value AS item
                FROM json_each(excluded.value_json,'$.activityWork') AS days
                JOIN json_each(CASE WHEN days.type='array' THEN days.value ELSE '[]' END) AS ids
                WHERE ids.type='text'
              )
              GROUP BY day
            )
          )),
          '$.activityTotal',coalesce(json_extract(excluded.value_json,'$.activityTotal'),
                                     json_extract(profile_state.value_json,'$.activityTotal')),
          '$.activityCompletion',json((
            SELECT json_group_object(key,value)
            FROM (
              SELECT key,value,row_number() OVER (
                PARTITION BY key ORDER BY abs(value) DESC,value ASC
              ) AS newest
              FROM (
                SELECT key,value FROM json_each(profile_state.value_json,'$.activityCompletion')
                WHERE type='integer'
                UNION ALL
                SELECT key,value FROM json_each(excluded.value_json,'$.activityCompletion')
                WHERE type='integer'
              )
            )
            WHERE newest=1
          ))
        )
        ELSE excluded.value_json
      END,
      updated_at=datetime('now')
  `).bind(profile,storeKey,value,mergeDays?1:0).run();
  return json({ok:true});
}
async function deleteProgress({request,env}){
  const url=new URL(request.url);
  const profile=url.searchParams.get("profile")||"";
  const storeKey=url.searchParams.get("store_key")||"";
  if(!ALLOWED_PROFILES.has(profile)||!allowedKey(profile,storeKey)) return json({error:"invalid_request"},400);
  await env.DB.prepare("DELETE FROM profile_state WHERE profile=?1 AND store_key=?2").bind(profile,storeKey).run();
  return json({ok:true});
}
