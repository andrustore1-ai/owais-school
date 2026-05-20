const CACHE_NAME = "driving-school-flat-cache-sync-v7";
const ASSETS = [
  "./",
  "./README.txt",
  "./add-student.html",
  "./app.js",
  "./auth-guard.js",
  "./backup.html",
  "./data.js",
  "./expenses.html",
  "./finance.html",
  "./firebase-sync.js",
  "./index.html",
  "./login.html",
  "./manifest.webmanifest",
  "./offline.html",
  "./practical.html",
  "./register-sw.js",
  "./reports.html",
  "./request-print.html",
  "./settings.html",
  "./student-profile.html",
  "./students.html",
  "./style.css",
  "./theory.html",
  "./trainers.html",
  "./transfer-requests.html",
  "./vehicles.html"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if(req.method !== "GET") return;
  if(req.mode === "navigate"){
    event.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
      return res;
    }).catch(() => caches.match(req).then(cached => cached || caches.match("./offline.html"))));
    return;
  }
  event.respondWith(caches.match(req).then(cached => {
    const network = fetch(req).then(res => {
      if(res && (res.ok || res.type === "opaque")){
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
      }
      return res;
    }).catch(() => cached);
    return cached || network;
  }));
});
