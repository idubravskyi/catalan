const ORIGIN="https://idubravskyi.github.io";
const DIGEST="9b45e1e41ab583cc19b8ef7c4e7b68e4b60c5b37cd3c2e0c3d1c36abe65453ee";
const types=["catVocabularyAdaptiveV3","catVocabularyPracticeV1","catGrammarBasicsV2"];
function reply(v,status=200){return new Response(JSON.stringify(v),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Allow-Methods":"GET, PUT, OPTIONS","Vary":"Origin","X-Robots-Tag":"noindex"}})}
function union(a,b){return [...new Set([...(a||[]),...(b||[])])];}
function merge(k,a,b){
if(!a)return b;if(!b)return a;
if(k.startsWith("catVocabularyPracticeV1:")){const m=new Map();for(const x of [...a,...b])m.set(JSON.stringify([x.timestamp,x.mode,x.phraseCa,x.answer,x.correct]),x);return [...m.values()].sort((x,y)=>(x.timestamp||0)-(y.timestamp||0));}
const z={...a,...b};z.activityDays={...a.activityDays,...b.activityDays};z.activityWork={};for(const day of union(Object.keys(a.activityWork||{}),Object.keys(b.activityWork||{})))z.activityWork[day]=union(a.activityWork?.[day],b.activityWork?.[day]);
z.activityCompletion={...a.activityCompletion};for(const [id,v] of Object.entries(b.activityCompletion||{})){if(Math.abs(v)>=Math.abs(z.activityCompletion[id]||0))z.activityCompletion[id]=v;}
if(k.startsWith("catVocabularyAdaptiveV3:")){z.words={...a.words};for(const [id,w] of Object.entries(b.words||{})){if(!z.words[id]||(w.last||0)>=(z.words[id].last||0))z.words[id]=w;}z.modeCoverage={};for(const mode of union(Object.keys(a.modeCoverage||{}),Object.keys(b.modeCoverage||{})))z.modeCoverage[mode]=union(a.modeCoverage?.[mode],b.modeCoverage?.[mode]);}
else{z.mastered={...a.mastered,...b.mastered};z.stats={...a.stats};for(const [id,s] of Object.entries(b.stats||{})){const p=z.stats[id]||{};z.stats[id]={...p,...s,correct:Math.max(p.correct||0,s.correct||0),wrong:Math.max(p.wrong||0,s.wrong||0)};}for(const [id,t] of Object.entries(z.activityCompletion)){if(t>0)z.mastered[id]=true;else if(t<0)delete z.mastered[id];}}
return z;
}
export async function onRequest({request,env}){
const origin=request.headers.get("Origin");if(origin!==ORIGIN)return reply({error:"origin"},403);
if(request.method==="OPTIONS")return reply({});
const token=(request.headers.get("Authorization")||"").replace(/^Bearer /,"");if(!/^[0-9a-f]{64}$/.test(token))return reply({error:"unauthorized"},401);
const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,"0")).join("");
if(digest!==DIGEST)return reply({error:"unauthorized"},401);
if(!env.DB)return reply({error:"database"},503);
const u=new URL(request.url),profile=u.searchParams.get("profile"),k=u.searchParams.get("key");
if(!["student","guest"].includes(profile)||!types.some(t=>k===t+":"+profile))return reply({error:"key"},400);
const select=()=>env.DB.prepare("SELECT value_json FROM profile_state WHERE profile=? AND store_key=?").bind(profile,k).first();
if(request.method==="GET"){const row=await select();return reply({value:row?.value_json??null});}
if(request.method!=="PUT")return reply({error:"method"},405);
let incoming;try{const raw=await request.text();if(raw.length>1500000)return reply({error:"size"},413);incoming=JSON.parse(raw);if(!incoming||typeof incoming!=="object"||Array.isArray(incoming)!==k.startsWith(types[1]))throw Error();}catch{return reply({error:"format"},400);}
for(let i=0;i<6;i++){const row=await select();const value=JSON.stringify(merge(k,row?JSON.parse(row.value_json):null,incoming));if(value===row?.value_json)return reply({value});const r=row?await env.DB.prepare("UPDATE profile_state SET value_json=?,updated_at=datetime('now') WHERE profile=? AND store_key=? AND value_json=?").bind(value,profile,k,row.value_json).run():await env.DB.prepare("INSERT OR IGNORE INTO profile_state(profile,store_key,value_json,updated_at) VALUES(?,?,?,datetime('now'))").bind(profile,k,value).run();if(r.meta.changes===1)return reply({value});}
return reply({error:"retry"},409);
}