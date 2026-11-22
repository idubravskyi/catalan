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

  async function initialSync(){
    let changed=false;
    for(const key of KEYS){
      try{
        const local=localStorage.getItem(key);
        const res=await fetch(apiUrl(key),{headers:{"accept":"application/json"}});
        if(!res.ok || localStorage.getItem(key)!==local) continue;
        const remote=await res.json();
        if(remote.found){
          if(local!==remote.value){
            applyingRemote=true;
            nativeSet.call(localStorage,key,remote.value);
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
      location.reload();
    }else{
      sessionStorage.removeItem("catProgressSyncedReload");
    }
  }

  window.CATALAN_PROGRESS_SYNC={profile:PROFILE,keys:KEYS,sync:initialSync};
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initialSync,{once:true});
  else initialSync();
})();