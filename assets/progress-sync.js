(function(){
if(location.hostname!=="idubravskyi.github.io"){
(function(){
  const PROFILE=(window.CATALAN_PROFILE&&window.CATALAN_PROFILE.get)?window.CATALAN_PROFILE.get():"student";
  const KEYS=[
    "catVocabularyAdaptiveV3:"+PROFILE,
    "catVocabularyPracticeV1:"+PROFILE,
    "catGrammarBasicsV2:"+PROFILE
  ];
  const nativeSet=Storage.prototype.setItem;
  const nativeRemove=Storage.prototype.removeItem;
  let applyingRemote=false;
  let timers={};

  const endpoint="/api/progress";

  function apiUrl(key){
    return endpoint+"?profile="+encodeURIComponent(PROFILE)+"&store_key="+encodeURIComponent(key);
  }
  async function push(key,value){
    try{
      await fetch(endpoint,{
        method:"PUT",
        headers:{"content-type":"application/json"},
        body:JSON.stringify({profile:PROFILE,store_key:key,value:String(value)})
      });
    }catch(e){}
  }
  async function removeRemote(key){
    try{await fetch(apiUrl(key),{method:"DELETE"})}catch(e){}
  }
  function schedulePush(key,value){
    clearTimeout(timers[key]);
    timers[key]=setTimeout(()=>push(key,value),250);
  }

  Storage.prototype.setItem=function(key,value){
    nativeSet.call(this,key,value);
    if(this===localStorage&&!applyingRemote&&KEYS.includes(String(key))) schedulePush(String(key),String(value));
  };
  Storage.prototype.removeItem=function(key){
    nativeRemove.call(this,key);
    if(this===localStorage&&!applyingRemote&&KEYS.includes(String(key))){
      clearTimeout(timers[key]);
      removeRemote(String(key));
    }
  };

  function mergeProgress(key,local,remote){
    if(local===null||local===remote)return remote;
    try{
      const l=JSON.parse(local),r=JSON.parse(remote);
      if(key.startsWith("catVocabularyPracticeV1:")&&Array.isArray(l)&&Array.isArray(r)){
        const records=new Map();
        for(const x of [...r,...l]) records.set(JSON.stringify([x.timestamp,x.mode,x.phraseCa,x.answer,x.correct]),x);
        return JSON.stringify([...records.values()].sort((a,b)=>(a.timestamp||0)-(b.timestamp||0)));
      }
      if(key.startsWith("catVocabularyAdaptiveV3:")&&l&&r&&l.words&&r.words){
        const merged={...r,words:{...r.words},modeCoverage:{...r.modeCoverage}};
        for(const [id,w] of Object.entries(l.words)){
          const old=r.words[id];
          if(!old||(w.last||0)>(old.last||0))merged.words[id]=w;
        }
        for(const mode of ["cards","meaning","recall","match"]){
          merged.modeCoverage[mode]=[...new Set([...(r.modeCoverage?.[mode]||[]),...(l.modeCoverage?.[mode]||[])])];
        }
        return JSON.stringify(merged);
      }
    }catch(e){}
    return remote;
  }
  async function initialSync(){
    let changed=false;
    for(const key of KEYS){
      try{
        const local=localStorage.getItem(key);
        const res=await fetch(apiUrl(key),{headers:{"accept":"application/json"}});
        if(!res.ok || localStorage.getItem(key)!==local) continue;
        const remote=await res.json();
        if(remote.found){
          const merged=mergeProgress(key,local,remote.value);
          if(merged!==remote.value) await push(key,merged);
          if(localStorage.getItem(key)!==local) continue;
          if(local!==merged){
            applyingRemote=true;
            nativeSet.call(localStorage,key,merged);
            applyingRemote=false;
            changed=true;
          }
        }else if(local!==null){
          await push(key,local);
        }
      }catch(e){}
    }
    if(changed&&!sessionStorage.getItem("catProgressSyncedReload")){
      sessionStorage.setItem("catProgressSyncedReload","1");
      if(!document.querySelector("#answerInput")) location.reload();
      else sessionStorage.removeItem("catProgressSyncedReload");
    }else{
      sessionStorage.removeItem("catProgressSyncedReload");
    }
  }

  window.CATALAN_PROGRESS_SYNC={profile:PROFILE,keys:KEYS,sync:initialSync};
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initialSync,{once:true});
  else initialSync();
})();
return;}
const PROFILE=window.CATALAN_PROFILE?.get()||"student", KEYS=["catVocabularyAdaptiveV3","catVocabularyPracticeV1","catGrammarBasicsV2"].map(x=>x+":"+PROFILE);
const token=true;
const endpoint="https://catalan-study.pages.dev/api/shared-progress";
const nativeSet=Storage.prototype.setItem;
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
const liveVocabulary=/\/vocabulary(\.html)?$/.test(location.pathname);
let busy=false, label, lastStatus="Підключення до бази…", activeExercise=/\/(vocabulary|grammar)(\.html)?$/.test(location.pathname);
const pending=new Map(), uploading=new Set();
function status(msg){lastStatus=msg;if(label)label.textContent=msg;}
function url(k){return endpoint+"?profile="+encodeURIComponent(PROFILE)+"&key="+encodeURIComponent(k);}
async function request(k,value){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),12000);
 try{
  const write=value!==undefined;
  const r=await fetch(url(k),{method:write?"PUT":"GET",headers:write?{"Content-Type":"application/json"}:{},body:value,keepalive:write&&new TextEncoder().encode(value).length<60000,signal:ctrl.signal,cache:"no-store"});
  if(!r.ok)throw Error("HTTP "+r.status);
  return (await r.json()).value;
 }finally{clearTimeout(timeout);}
}
function merged(k,a,b){return JSON.stringify(merge(k,a?JSON.parse(a):null,b?JSON.parse(b):null));}
function apply(k,remote,initial){
 const local=localStorage.getItem(k);
 if(remote===null||remote===local||activeExercise&&!initial&&!liveVocabulary)return false;
 const value=local===null?remote:merged(k,remote,local);
 if(value===local)return false;
 nativeSet.call(localStorage,k,value);
 if(liveVocabulary&&!initial)window.dispatchEvent(new CustomEvent("catalan-progress-updated",{detail:{key:k}}));
 return true;
}
async function upload(k){
 if(uploading.has(k)||!pending.has(k))return;
 uploading.add(k);
 try{
  while(pending.has(k)){
   const value=pending.get(k);
   pending.delete(k);
   try{
    const remote=await request(k,value);
    apply(k,remote,false);
   }catch(error){
    pending.set(k,pending.has(k)?merged(k,value,pending.get(k)):value);
    status("Прогрес локально · сервер недоступний");
    break;
   }
  }
 }finally{uploading.delete(k);}
}
function changedEntries(before,after){
 return Object.fromEntries(Object.entries(after||{}).filter(([id,value])=>JSON.stringify(before?.[id])!==JSON.stringify(value)));
}
function progressUpdate(k,before,value){
 const current=JSON.parse(value),previous=before===null?(Array.isArray(current)?[]:{}):JSON.parse(before);
 if(k.startsWith("catVocabularyPracticeV1:")){
  const existing=new Set(previous.map(record=>JSON.stringify(record)));
  return JSON.stringify(current.filter(record=>!existing.has(JSON.stringify(record))));
 }
 if(!k.startsWith("catVocabularyAdaptiveV3:"))return value;
 const coverage={};
 for(const [mode,ids] of Object.entries(current.modeCoverage||{})){
  const old=new Set(previous.modeCoverage?.[mode]||[]);
  const added=ids.filter(id=>!old.has(id));
  if(added.length)coverage[mode]=added;
 }
 return JSON.stringify({
  words:Object.fromEntries(Object.entries(changedEntries(previous.words,current.words)).filter(([id,word])=>previous.words?.[id]||Object.values(word).some(Boolean))),
  modeCoverage:coverage,
  activityDays:changedEntries(previous.activityDays,current.activityDays),
  activityWork:changedEntries(previous.activityWork,current.activityWork),
  activityCompletion:changedEntries(previous.activityCompletion,current.activityCompletion)
 });
}
Storage.prototype.setItem=function(key,value){
 const k=String(key),tracked=this===localStorage&&KEYS.includes(k);
 const before=tracked?this.getItem(k):null;
 nativeSet.call(this,key,value);
 if(!tracked||before===String(value))return;
 let update;
 try{update=progressUpdate(k,before,String(value));}catch(error){update=String(value);}
 pending.set(k,pending.has(k)?merged(k,pending.get(k),update):update);
 void upload(k);
};
async function sync(initial=false){
 if(busy)return false;
 busy=true;
 try{
  const results=await Promise.allSettled(KEYS.map(async k=>{
   const local=localStorage.getItem(k);
   const remote=await request(k,initial&&local!==null?local:undefined);
   return apply(k,remote,initial);
  }));
  status(results.some(r=>r.status==="rejected")?"Прогрес локально · сервер недоступний":"Прогрес синхронізовано");
  return results.some(r=>r.status==="fulfilled"&&r.value);
 }finally{busy=false;}
}
window.CATALAN_PROGRESS_SYNC={profile:PROFILE,keys:KEYS,sync:()=>sync(true)};
window.CATALAN_SYNC_READY=sync(true);
function retryUploads(){for(const k of pending.keys())void upload(k);}
function refresh(){
 retryUploads();
 if(!activeExercise||(liveVocabulary&&document.visibilityState==="visible")){
  void sync(false).then(changed=>{if(changed&&!activeExercise)location.reload();});
 }
}
setInterval(refresh,15000);
document.addEventListener("visibilitychange",refresh);
window.addEventListener("online",refresh);
})();