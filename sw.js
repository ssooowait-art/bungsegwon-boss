// 붕세권 사장님 서비스 워커: 한 번 연 뒤에는 인터넷 없이도 열리게 (같은 출처 GET 요청만 저장)
// build.py 가 1.0.0 을 게임 버전으로 바꾼다. 버전이 바뀌면 예전 저장본은 지운다.
const CACHE = 'bungsegwon-boss-1.0.0';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// 네트워크 우선, 실패하면 저장본 (글꼴 조각은 처음 쓰일 때 저장된다)
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
