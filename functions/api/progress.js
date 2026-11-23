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
        WHEN ?4=1 AND json_type(
          CASE WHEN json_valid(profile_state.value_json) THEN profile_state.value_json ELSE '{}' END,
          '$.activityDays'
        )='object'
        THEN json_set(excluded.value_json,'$.activityDays',json_patch(
          json_extract(profile_state.value_json,'$.activityDays'),
          CASE WHEN json_type(excluded.value_json,'$.activityDays')='object'
               THEN json_extract(excluded.value_json,'$.activityDays') ELSE '{}' END
        ))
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
