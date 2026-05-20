(function(){
  const DATABASE_URL = "https://new-64140-default-rtdb.firebaseio.com";
  const APP_PATH = "driving_school_system/main";
  const DEFAULT_KEY = "78789852";
  const SYNC_INTERVAL_MS = 8000;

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

  const DEVICE_ID_KEY = "ds_device_id_v2";
  const LAST_PULL_KEY = "ds_last_remote_pull_v2";
  const LAST_PUSH_KEY = "ds_last_firebase_push_v2";
  const LOCAL_REV_KEY = "ds_local_rev_v2";
  const REMOTE_REV_KEY = "ds_remote_rev_seen_v2";

  let suppressPush = false;
  let autoPushTimer = null;
  let pollTimer = null;
  let initialized = false;

  function deviceId(){
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if(!id){
      id = "dev-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2,8);
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  }

  function url(path){
    const clean = String(path || "").replace(/^\/+|\/+$/g, "");
    return `${DATABASE_URL}/${clean}.json`;
  }

  function setStatus(text, state){
    const btn = document.getElementById("syncBtn");
    if(!btn) return;
    btn.setAttribute("title", text);
    btn.dataset.state = state || "";
    if(state === "syncing") btn.classList.add("syncing");
    else btn.classList.remove("syncing");
  }

  function safeRead(key, fallback){
    try{
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    }catch(e){
      return fallback;
    }
  }

  function localSettings(){
    return safeRead("ds_settings_v1", {});
  }

  function localCompanyKey(){
    return localSettings().companyKey || DEFAULT_KEY;
  }

  function localBackup(){
    if(window.Store && typeof Store.backup === "function"){
      const data = Store.backup();
      data.vehicles = safeRead("ds_vehicles_v1", []);
      data.trainers = safeRead("ds_trainers_v1", []);
      return normalizeData(data);
    }
    return normalizeData({
      settings: safeRead("ds_settings_v1", {}),
      students: safeRead("ds_students_v1", []),
      financial: safeRead("ds_financial_v1", []),
      expenses: safeRead("ds_expenses_v1", []),
      theory: safeRead("ds_theory_v1", []),
      lessons: safeRead("ds_lessons_v1", []),
      vehicles: safeRead("ds_vehicles_v1", []),
      trainers: safeRead("ds_trainers_v1", []),
      audit: safeRead("ds_audit_v1", []),
      exportedAt: new Date().toISOString()
    });
  }

  function normalizeData(data){
    if(!data || typeof data !== "object") return data;
    const legacyPrivate = "\u0645\u0627\u0644\u0643\u064a";
    if(Array.isArray(data.students)){
      data.students = data.students.map(s => ({...s, licenseType: s.licenseType === legacyPrivate ? "ملاكي" : s.licenseType}));
    }
    if(Array.isArray(data.vehicles)){
      data.vehicles = data.vehicles.map(v => ({...v, type: v.type === legacyPrivate ? "ملاكي" : v.type}));
    }
    return data;
  }

  function restoreLocal(data){
    if(!data || typeof data !== "object") return false;
    data = normalizeData(data);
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
        Object.entries(map).forEach(([k, localKey])=>{
          if(data[k] !== undefined) localStorage.setItem(localKey, JSON.stringify(data[k]));
        });
      }
      localStorage.setItem(LAST_PULL_KEY, new Date().toISOString());
      window.dispatchEvent(new CustomEvent("firebase-sync-complete", {detail:{type:"pull"}}));
      if(typeof window.renderPage === "function") window.renderPage();
      if(window.App && typeof App.applyTableLabels === "function") setTimeout(App.applyTableLabels, 50);
      return true;
    }finally{
      setTimeout(()=>{ suppressPush = false; }, 900);
    }
  }

  async function restGet(path){
    const res = await fetch(url(path) + "?t=" + Date.now(), {
      method:"GET",
      cache:"no-store",
      headers:{"Accept":"application/json"}
    });
    if(!res.ok) throw new Error("Firebase GET failed: " + res.status);
    return await res.json();
  }

  async function restPut(path, value){
    const res = await fetch(url(path), {
      method:"PUT",
      cache:"no-store",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(value)
    });
    if(!res.ok) throw new Error("Firebase PUT failed: " + res.status);
    return await res.json();
  }

  async function restPatch(path, value){
    const res = await fetch(url(path), {
      method:"PATCH",
      cache:"no-store",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(value)
    });
    if(!res.ok) throw new Error("Firebase PATCH failed: " + res.status);
    return await res.json();
  }

  async function getRemoteEnvelope(){
    const remote = await restGet(APP_PATH);
    if(!remote) return null;
    return remote;
  }

  async function getRemoteData(){
    const remote = await getRemoteEnvelope();
    return remote && remote.data ? remote : null;
  }

  async function getCompanyKey(){
    try{
      const remote = await getRemoteData();
      return remote?.data?.settings?.companyKey || localCompanyKey() || DEFAULT_KEY;
    }catch(e){
      return localCompanyKey() || DEFAULT_KEY;
    }
  }

  function nextLocalRev(){
    const rev = Number(localStorage.getItem(LOCAL_REV_KEY) || "0") + 1;
    localStorage.setItem(LOCAL_REV_KEY, String(rev));
    return rev;
  }

  function remoteRevNumber(remote){
    return Number(remote?.rev || 0);
  }

  async function pull(silent){
    try{
      setStatus("جاري سحب البيانات من Firebase...", "syncing");
      const remote = await getRemoteData();
      if(remote && remote.data){
        const rrev = remoteRevNumber(remote);
        const seen = Number(localStorage.getItem(REMOTE_REV_KEY) || "0");
        restoreLocal(remote.data);
        localStorage.setItem(REMOTE_REV_KEY, String(rrev));
        setStatus("تم سحب البيانات من Firebase", "ok");
        if(!silent && window.App) App.toast("تم سحب البيانات من Firebase");
        return true;
      }
      setStatus("لا توجد بيانات على Firebase، سيتم رفع النسخة المحلية", "warn");
      await push(true);
      return false;
    }catch(e){
      console.error("Firebase pull error:", e);
      setStatus("فشل السحب من Firebase. تحقق من الاتصال أو قواعد قاعدة البيانات", "error");
      if(!silent && window.App) App.toast("فشل السحب من Firebase. تأكد أن read/write = true", "error");
      return false;
    }
  }

  async function push(silent){
    if(suppressPush) return false;
    try{
      setStatus("جاري رفع البيانات إلى Firebase...", "syncing");
      const rev = Date.now();
      const payload = {
        data: localBackup(),
        rev,
        updatedAtIso: new Date().toISOString(),
        updatedByDevice: deviceId(),
        appVersion: "flat-sync-rest-v2"
      };
      await restPut(APP_PATH, payload);
      localStorage.setItem(LAST_PUSH_KEY, new Date().toISOString());
      localStorage.setItem(REMOTE_REV_KEY, String(rev));
      setStatus("تم رفع البيانات إلى Firebase", "ok");
      window.dispatchEvent(new CustomEvent("firebase-sync-complete", {detail:{type:"push"}}));
      if(!silent && window.App) App.toast("تمت المزامنة مع Firebase");
      return true;
    }catch(e){
      console.error("Firebase push error:", e);
      setStatus("فشل الرفع إلى Firebase", "error");
      if(!silent && window.App) App.toast("فشل الرفع إلى Firebase. تأكد أن write = true", "error");
      return false;
    }
  }

  async function sync(silent){
    try{
      setStatus("جاري المزامنة...", "syncing");
      const remote = await getRemoteData();
      const remoteRev = remoteRevNumber(remote);
      const seenRev = Number(localStorage.getItem(REMOTE_REV_KEY) || "0");
      const lastPush = localStorage.getItem(LAST_PUSH_KEY);
      const hasLocalChanges = Number(localStorage.getItem(LOCAL_REV_KEY) || "0") > 0;

      if(remote && remote.data && remoteRev > seenRev){
        restoreLocal(remote.data);
        localStorage.setItem(REMOTE_REV_KEY, String(remoteRev));
        setStatus("تم تحديث البيانات من جهاز آخر", "ok");
        if(!silent && window.App) App.toast("تم تحديث البيانات من جهاز آخر");
        return true;
      }

      if(!remote || !remote.data || hasLocalChanges || lastPush){
        await push(true);
        if(!silent && window.App) App.toast("تم رفع البيانات ومزامنتها");
        return true;
      }

      setStatus("البيانات محدثة", "ok");
      if(!silent && window.App) App.toast("البيانات محدثة");
      return true;
    }catch(e){
      console.error("Firebase sync error:", e);
      if(!silent && window.App) App.toast("تعذر تنفيذ المزامنة", "error");
      return false;
    }
  }

  async function checkRemoteUpdates(){
    if(localStorage.getItem("ds_company_auth") !== "1") return;
    try{
      const remoteMeta = await getRemoteEnvelope();
      if(!remoteMeta || !remoteMeta.data) return;
      const remoteRev = remoteRevNumber(remoteMeta);
      const seenRev = Number(localStorage.getItem(REMOTE_REV_KEY) || "0");
      const otherDevice = remoteMeta.updatedByDevice && remoteMeta.updatedByDevice !== deviceId();
      if(remoteRev > seenRev && otherDevice){
        restoreLocal(remoteMeta.data);
        localStorage.setItem(REMOTE_REV_KEY, String(remoteRev));
        setStatus("تمت مزامنة تحديث من جهاز آخر", "ok");
      }
    }catch(e){
      // polling silent
    }
  }

  function schedulePush(){
    if(suppressPush || localStorage.getItem("ds_company_auth") !== "1") return;
    nextLocalRev();
    clearTimeout(autoPushTimer);
    autoPushTimer = setTimeout(()=>push(true), 1000);
  }

  function patchLocalStorage(){
    if(window.__dsFirebaseSyncPatched) return;
    window.__dsFirebaseSyncPatched = true;
    const originalSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value){
      const result = originalSet.apply(this, arguments);
      try{
        if(this === localStorage && LOCAL_KEYS.includes(key) && !suppressPush){
          schedulePush();
        }
      }catch(e){}
      return result;
    };
  }

  function startPolling(){
    if(pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(checkRemoteUpdates, SYNC_INTERVAL_MS);
    window.addEventListener("focus", checkRemoteUpdates);
    window.addEventListener("online", ()=>sync(true));
    document.addEventListener("visibilitychange", ()=>{
      if(!document.hidden) checkRemoteUpdates();
    });
  }

  async function initialSync(){
    if(initialized) return;
    initialized = true;
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if(page === "login.html" || page === "offline.html") return;
    patchLocalStorage();
    // مهم: أول فتح لأي جهاز يسحب من Firebase قبل أي رفع حتى لا يكتب بيانات تجريبية فوق بيانات الجهاز الآخر.
    await pull(true);
    startPolling();
  }

  function start(){
    const btn = document.getElementById("syncBtn");
    if(btn) btn.addEventListener("click", ()=>sync(false));

    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if(page !== "login.html" && page !== "offline.html"){
      initialSync();
    }
  }

  window.FirebaseSync = {
    pull, push, sync, getCompanyKey,
    getRemoteData: async()=> {
      const env = await getRemoteData();
      return env?.data || null;
    },
    checkRemoteUpdates,
    mode:"rest-realtime-polling"
  };

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();