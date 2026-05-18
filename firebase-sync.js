(function(){
  const firebaseConfig = {
    apiKey: "AIzaSyANubgsZjovTKuuyEMJGqZlVU0Nd-1lCAA",
    authDomain: "new-64140.firebaseapp.com",
    databaseURL: "https://new-64140-default-rtdb.firebaseio.com",
    projectId: "new-64140",
    storageBucket: "new-64140.firebasestorage.app",
    messagingSenderId: "667157956574",
    appId: "1:667157956574:web:5575139325ae4a90cd7f4f",
    measurementId: "G-9DJ9T56DFW"
  };

  const APP_PATH = "driving_school_system/main";
  const DEFAULT_KEY = "78789852";
  const LOCAL_KEYS = [
    "ds_settings_v1",
    "ds_students_v1",
    "ds_financial_v1",
    "ds_expenses_v1",
    "ds_theory_v1",
    "ds_lessons_v1",
    "ds_vehicles_v1",
    "ds_trainers_v1",
    "ds_audit_v1"
  ];

  let readyPromise = null;
  let suppressPush = false;
  let autoPushTimer = null;

  function setStatus(text, state){
    const btn = document.getElementById("syncBtn");
    if(!btn) return;
    btn.setAttribute("title", text);
    btn.dataset.state = state || "";
    if(state === "syncing") btn.classList.add("syncing");
    else btn.classList.remove("syncing");
  }

  function loadScript(src){
    return new Promise((resolve, reject)=>{
      if([...document.scripts].some(s => s.src === src)) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.defer = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error("تعذر تحميل Firebase"));
      document.head.appendChild(s);
    });
  }

  async function ready(){
    if(readyPromise) return readyPromise;
    readyPromise = (async()=>{
      await loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
      await loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-database-compat.js");
      await loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-analytics-compat.js");
      if(!firebase.apps.length){
        firebase.initializeApp(firebaseConfig);
        try{ firebase.analytics(); }catch(e){}
      }
      return firebase.database();
    })();
    return readyPromise;
  }

  function localSettings(){
    try{ return JSON.parse(localStorage.getItem("ds_settings_v1") || "{}"); }
    catch(e){ return {}; }
  }

  function localCompanyKey(){
    return localSettings().companyKey || DEFAULT_KEY;
  }

  async function getRemoteData(){
    const db = await ready();
    const snap = await db.ref(APP_PATH).get();
    return snap.exists() ? snap.val() : null;
  }

  async function getCompanyKey(){
    try{
      const remote = await getRemoteData();
      return remote?.data?.settings?.companyKey || localCompanyKey() || DEFAULT_KEY;
    }catch(e){
      return localCompanyKey() || DEFAULT_KEY;
    }
  }

  function localBackup(){
    if(window.Store && typeof Store.backup === "function") return Store.backup();
    const read = (key, fallback) => {
      try{ return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
      catch(e){ return fallback; }
    };
    return {
      settings: read("ds_settings_v1", {}),
      students: read("ds_students_v1", []),
      financial: read("ds_financial_v1", []),
      expenses: read("ds_expenses_v1", []),
      theory: read("ds_theory_v1", []),
      lessons: read("ds_lessons_v1", []),
      vehicles: read("ds_vehicles_v1", []),
      trainers: read("ds_trainers_v1", []),
      audit: read("ds_audit_v1", []),
      exportedAt: new Date().toISOString()
    };
  }

  function restoreLocal(data){
    if(!data) return;
    suppressPush = true;
    try{
      if(window.Store && typeof Store.restore === "function"){
        Store.restore(data);
      }else{
        const map = {
          settings:"ds_settings_v1",
          students:"ds_students_v1",
          financial:"ds_financial_v1",
          expenses:"ds_expenses_v1",
          theory:"ds_theory_v1",
          lessons:"ds_lessons_v1",
          vehicles:"ds_vehicles_v1",
          trainers:"ds_trainers_v1",
          audit:"ds_audit_v1"
        };
        Object.entries(map).forEach(([k,localKey])=>{
          if(data[k] !== undefined) localStorage.setItem(localKey, JSON.stringify(data[k]));
        });
      }
      localStorage.setItem("ds_last_remote_pull", new Date().toISOString());
      window.dispatchEvent(new CustomEvent("firebase-sync-complete", {detail:{type:"pull"}}));
      if(typeof window.renderPage === "function") window.renderPage();
      if(window.App && typeof App.applyTableLabels === "function") setTimeout(App.applyTableLabels, 50);
    }finally{
      setTimeout(()=>{ suppressPush = false; }, 800);
    }
  }

  async function pull(silent){
    try{
      setStatus("جاري سحب البيانات من Firebase...", "syncing");
      const remote = await getRemoteData();
      if(remote && remote.data){
        restoreLocal(remote.data);
        setStatus("تم سحب البيانات من Firebase", "ok");
        if(!silent && window.App) App.toast("تم سحب البيانات من Firebase");
        return true;
      }
      setStatus("لا توجد بيانات على Firebase، سيتم رفع النسخة المحلية", "warn");
      await push(true);
      return false;
    }catch(e){
      setStatus("تعذر الاتصال بـ Firebase، سيتم استخدام البيانات المحلية", "error");
      if(!silent && window.App) App.toast("تعذر الاتصال بـ Firebase، تعمل الآن من البيانات المحلية", "error");
      return false;
    }
  }

  async function push(silent){
    if(suppressPush) return false;
    try{
      setStatus("جاري رفع البيانات إلى Firebase...", "syncing");
      const db = await ready();
      const payload = {
        data: localBackup(),
        updatedAt: firebase.database.ServerValue.TIMESTAMP,
        updatedAtIso: new Date().toISOString(),
        device: navigator.userAgent.slice(0, 120)
      };
      await db.ref(APP_PATH).set(payload);
      localStorage.setItem("ds_last_firebase_push", new Date().toISOString());
      setStatus("تم رفع البيانات إلى Firebase", "ok");
      window.dispatchEvent(new CustomEvent("firebase-sync-complete", {detail:{type:"push"}}));
      if(!silent && window.App) App.toast("تمت المزامنة مع Firebase");
      return true;
    }catch(e){
      setStatus("فشل رفع البيانات، ستبقى محلياً حتى عودة الاتصال", "error");
      if(!silent && window.App) App.toast("فشل رفع البيانات، تحقق من الاتصال أو صلاحيات Firebase", "error");
      return false;
    }
  }

  async function sync(silent){
    // حسب طلبك: عند الفتح نسحب من Firebase أولاً. زر المزامنة يسحب ثم يرفع آخر نسخة محلية بعد أي تعديل.
    const pulled = await pull(true);
    await push(true);
    if(!silent && window.App) App.toast(pulled ? "تم سحب ورفع البيانات بنجاح" : "تم رفع البيانات المحلية إلى Firebase");
  }

  function patchLocalStorage(){
    if(localStorage.__firebaseSyncPatched) return;
    const original = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(key, value){
      original(key, value);
      if(LOCAL_KEYS.includes(key) && !suppressPush && localStorage.getItem("ds_company_auth") === "1"){
        clearTimeout(autoPushTimer);
        autoPushTimer = setTimeout(()=>push(true), 1200);
      }
    };
    localStorage.__firebaseSyncPatched = "1";
  }

  function start(){
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if(page !== "login.html" && page !== "offline.html"){
      patchLocalStorage();
      setTimeout(()=>pull(true), 250);
    }
    const btn = document.getElementById("syncBtn");
    if(btn){
      btn.addEventListener("click", ()=>sync(false));
    }
  }

  window.FirebaseSync = {ready, pull, push, sync, getCompanyKey, getRemoteData, config: firebaseConfig};

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();