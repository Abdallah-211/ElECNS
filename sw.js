/* Service worker: يحفظ الأيقونات وملف المانيفست، ويجلب الصفحة من الشبكة أولاً.
   الهدف أن تعمل إضافة التطبيق إلى الشاشة الرئيسية على أندرويد دون أن تعلق الصفحة على نسخة قديمة. */
const CACHE = 'elecns-shell-v3';
const ASSETS = [
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // أي طلب خارج نطاق موقعنا (مثل script.google.com) يذهب إلى الشبكة مباشرة
  if (url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).catch(() => hit))
  );
});
