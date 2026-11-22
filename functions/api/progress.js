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
    headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}
  });
}
export async function onRequestGet({request,env}){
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
export async function onRequestPut({request,env}){
  let body;
  try{body=await request.json()}catch{return json({error:"invalid_json"},400)}
  const profile=String(body.profile||"");
  const storeKey=String(body.store_key||"");
  const value=body.value;
  if(!ALLOWED_PROFILES.has(profile)||!allowedKey(profile,storeKey)||typeof value!=="string") return json({error:"invalid_request"},400);
  if(value.length>500000) return json({error:"value_too_large"},413);
  await env.DB.prepare(
    "INSERT INTO profile_state(profile,store_key,value_json,updated_at) VALUES(?1,?2,?3,datetime('now')) "+
    "ON CONFLICT(profile,store_key) DO UPDATE SET value_json=excluded.value_json, updated_at=datetime('now')"
  ).bind(profile,storeKey,value).run();
  return json({ok:true});
}
export async function onRequestDelete({request,env}){
  const url=new URL(request.url);
  const profile=url.searchParams.get("profile")||"";
  const storeKey=url.searchParams.get("store_key")||"";
  if(!ALLOWED_PROFILES.has(profile)||!allowedKey(profile,storeKey)) return json({error:"invalid_request"},400);
  await env.DB.prepare("DELETE FROM profile_state WHERE profile=?1 AND store_key=?2").bind(profile,storeKey).run();
  return json({ok:true});
}
