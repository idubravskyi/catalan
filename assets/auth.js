(function(){
  const cfg=window.CATALAN_AUTH||{};
  const required=document.body&&document.body.dataset.authRequired==="true";
  function configured(){return !!(cfg.enabled&&cfg.supabaseUrl&&cfg.supabaseAnonKey&&window.supabase)}
  if(!configured()){
    document.documentElement.classList.add("auth-not-configured");
    return;
  }
  const client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
  window.CATALAN_AUTH_CLIENT=client;

  async function enforce(){
    const result=await client.auth.getSession();
    const session=result.data&&result.data.session;
    if(required&&!session){
      const next=encodeURIComponent(location.pathname.split("/").pop()||"index.html");
      location.replace("login.html?next="+next);
      return;
    }
    if(session){
      document.documentElement.classList.add("auth-signed-in");
      document.querySelectorAll("[data-auth-user]").forEach(el=>{
        el.textContent=session.user&&session.user.email?session.user.email:"";
      });
    }
  }

  document.addEventListener("click",async e=>{
    const btn=e.target.closest("[data-auth-logout]");
    if(!btn)return;
    e.preventDefault();
    await client.auth.signOut();
    location.href="login.html";
  });

  enforce();
})();
