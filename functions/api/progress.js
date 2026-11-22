const SESSION_COOKIE = "__Host-catalan-sync";
const SESSION_SECONDS = 90 * 24 * 60 * 60;
const encoder = new TextEncoder();

function sessionKey(code) {
  return crypto.subtle.importKey("raw", encoder.encode(code), {name: "HMAC", hash: "SHA-256"}, false, ["sign", "verify"]);
}

async function sessionToken(code, expiry) {
  const signature = await crypto.subtle.sign("HMAC", await sessionKey(code), encoder.encode(expiry));
  return expiry + "." + Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function hasSession(request, code) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)__Host-catalan-sync=(\d{10})\.([a-f0-9]{64})(?:;|$)/);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  const signature = Uint8Array.from(match[2].match(/../g), byte => parseInt(byte, 16));
  return crypto.subtle.verify("HMAC", await sessionKey(code), signature, encoder.encode(match[1]));
}

export async function onRequest(context) {
  const {request, env} = context;
  const code = env.PROGRESS_SYNC_CODE;
  if (!code || !env.DB) return json({error: "sync_unavailable"}, 503);
  if (request.method !== "GET" && request.headers.get("Origin") !== new URL(request.url).origin) {
    return json({error: "invalid_origin"}, 403);
  }
  if (request.method === "POST") {
    // The code is a high-entropy secret. Compare fixed-size digests via Web Crypto.
    const candidate = await request.json().catch(() => null);
    if (typeof candidate?.code !== "string" || candidate.code.length !== code.length) {
      return json({error: "invalid_code"}, 401);
    }
    const key = await sessionKey(code);
    const proof = await crypto.subtle.sign("HMAC", key, encoder.encode(candidate.code));
    if (!await crypto.subtle.verify("HMAC", key, proof, encoder.encode(code))) {
      return json({error: "invalid_code"}, 401);
    }
    const expiry = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
    const response = json({ok: true});
    response.headers.set("Set-Cookie", SESSION_COOKIE + "=" + await sessionToken(code, expiry)
      + "; Path=/; Max-Age=" + SESSION_SECONDS + "; Secure; HttpOnly; SameSite=Strict");
    return response;
  }
  if (!["GET", "PUT", "DELETE"].includes(request.method)) return json({error: "method_not_allowed"}, 405);
  if (!await hasSession(request, code)) return json({error: "sync_locked"}, 401);
  const handlers = {GET: readProgress, PUT: writeProgress, DELETE: deleteProgress};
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
    headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}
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
  await env.DB.prepare(
    "INSERT INTO profile_state(profile,store_key,value_json,updated_at) VALUES(?1,?2,?3,datetime('now')) "+
    "ON CONFLICT(profile,store_key) DO UPDATE SET value_json=excluded.value_json, updated_at=datetime('now')"
  ).bind(profile,storeKey,value).run();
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
