(function(){
  const KEY="catActiveProfile";
  const allowed=["student","guest"];
  function get(){
    const p=localStorage.getItem(KEY);
    return allowed.includes(p)?p:"student";
  }
  function set(p){
    if(!allowed.includes(p))return;
    localStorage.setItem(KEY,p);
    location.reload();
  }
  window.CATALAN_PROFILE={get,set};
  document.addEventListener("DOMContentLoaded",()=>{
    document.querySelectorAll("[data-profile-select]").forEach(sel=>{
      sel.value=get();
      sel.onchange=()=>set(sel.value);
    });
    document.querySelectorAll("[data-profile-name]").forEach(el=>{
      el.textContent=get()==="student"?"Student":"Guest";
    });
  });
})();