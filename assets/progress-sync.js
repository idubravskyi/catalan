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
  let unlockButton;

  function showUnlock(){
    if(unlockButton) return;
    const parent=document.querySelector(".profile-switch") || document.querySelector("header") || document.body;
    unlockButton=document.createElement("button");
    unlockButton.type="button";
    unlockButton.textContent="Увімкнути синхронізацію";
    unlockButton.addEventListener("click",async()=>{
      const code=window.prompt("Введіть код синхронізації");
      if(!code?.trim()) return;
      unlockButton.disabled=true;
      try{
        const response=await fetch(endpoint,{
          method:"POST",
          headers:{"content-type":"application/json"},
          body:JSON.stringify({code:code.trim()})
        });
        if(response.status===401){
          window.alert("Неправильний код синхронізації.");
          return;
        }
        if(!response.ok) throw new Error("Sync unavailable");
        unlockButton.remove();
        unlockButton=null;
        await initialSync();
      }catch{
        window.alert("Не вдалося увімкнути синхронізацію. Спробуйте ще раз.");
      }finally{
        if(unlockButton) unlockButton.disabled=false;
      }
    });
    parent.append(unlockButton);
  }

  async function progressFetch(url,options){
    const response=await fetch(url,options);
    if(response.status===401) showUnlock();
    return response;
  }

  function apiUrl(key){
    return endpoint+"?profile="+encodeURIComponent(PROFILE)+"&store_key="+encodeURIComponent(key);
  }
  async function push(key,value){
    try{
      await progressFetch(endpoint,{
        method:"PUT",
        headers:{"content-type":"application/json"},
        body:JSON.stringify({profile:PROFILE,store_key:key,value:String(value)})
      });
    }catch(e){}
  }
  async function removeRemote(key){
    try{await progressFetch(apiUrl(key),{method:"DELETE"})}catch(e){}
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
        const res=await progressFetch(apiUrl(key),{headers:{"accept":"application/json"}});
        if(res.status===401) return;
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