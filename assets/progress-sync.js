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
let busy=false, timers={},dirty=new Set(), label, lastStatus="Підключення до бази…", activeExercise=/\/(vocabulary|grammar)(\.html)?$/.test(location.pathname);
function status(msg){lastStatus=msg;if(label)label.textContent=msg;}
function url(k){return endpoint+"?profile="+encodeURIComponent(PROFILE)+"&key="+encodeURIComponent(k);}
async function request(k,value){const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),8000);try{const r=await fetch(url(k),{method:value===undefined?"GET":"PUT",headers:{...(value===undefined?{}:{"Content-Type":"application/json"})},body:value,signal:ctrl.signal,cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);return (await r.json()).value;}finally{clearTimeout(timeout);}}
function merged(k,a,b){return JSON.stringify(merge(k,a?JSON.parse(a):null,b?JSON.parse(b):null));}
async function sync(initial=false){
if(busy)return false;busy=true;let changed=false,failed=false;
try{status("Синхронізація…");for(const k of KEYS){
try{
const remote=await request(k);
const local=localStorage.getItem(k);
const combined=local!==null&&remote!==null?merged(k,remote,local):local??remote;
if(combined===null)continue;
const stored=combined!==remote?await request(k,combined):remote;
const latest=localStorage.getItem(k);
const finalValue=latest!==local&&latest!==null?merged(k,stored,latest):stored;
if(finalValue!==latest&&(!activeExercise||initial||liveVocabulary)){
  nativeSet.call(localStorage,k,finalValue);
  changed=true;
  if(liveVocabulary&&!initial)window.dispatchEvent(new CustomEvent("catalan-progress-updated",{detail:{key:k}}));
}
if(latest!==local||activeExercise&&!initial&&!liveVocabulary&&finalValue!==latest){dirty.add(k);}else dirty.delete(k);
}catch(e){failed=true;}
}status(failed?"Прогрес локально · сервер недоступний":"Прогрес синхронізовано");return changed;
}catch(e){status("Прогрес локально · сервер недоступний");return false;}finally{busy=false;}
}
Storage.prototype.setItem=function(k,v){nativeSet.call(this,k,v);if(this===localStorage&&KEYS.includes(String(k))){dirty.add(String(k));clearTimeout(timers[k]);timers[k]=setTimeout(()=>sync(false),350);}};
function ui(){const box=document.createElement("div");box.style.cssText="padding:8px 16px;text-align:center;font:13px system-ui;background:#eef2ff;color:#243c78";label=document.createElement("span");box.append(label);const button=document.createElement("button");button.textContent=token?"Оновити прогрес":"Підключити синхронізацію";button.style.cssText="margin-left:10px;padding:5px 12px";button.onclick=()=>{if(token){if(activeExercise){location.reload();}else sync(true).then(ch=>{if(ch)location.reload();});}else location.href="sync.html";};box.append(button);document.body.prepend(box);status(lastStatus);}
window.CATALAN_PROGRESS_SYNC={profile:PROFILE,keys:KEYS,sync:()=>sync(true)};
window.CATALAN_SYNC_READY=sync(true);
// Sync is automatic; no toolbar is displayed.
if(token)setInterval(()=>{if(!activeExercise||dirty.size||(liveVocabulary&&document.visibilityState==="visible"))sync(false).then(ch=>{if(ch&&!activeExercise)location.reload();});},15000);
if(liveVocabulary){
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")sync(false);});
  window.addEventListener("online",()=>sync(false));
}
})();