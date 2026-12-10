// 인터넷이 되면 항상 새 파일, 안 되면 저장해 둔 파일 (랭킹 서버 요청은 건드리지 않음)
const C = 'aajangin-80d35c23fc25', FILES = ["./","index.html","three.module.min.js","bgm.m4a","manifest.json","icon-180.png","icon-192.png","icon-512.png","privacy.html"];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('aajangin-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
