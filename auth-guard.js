(function(){
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const freePages = ["login.html","offline.html"];
  if(freePages.includes(page)) return;
  const ok = localStorage.getItem("ds_company_auth") === "1";
  if(!ok){
    const next = encodeURIComponent(location.pathname.split("/").pop() + location.search);
    location.replace("login.html?next=" + next);
  }
})();