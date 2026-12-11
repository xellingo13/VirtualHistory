// Virtual History: oflayn kesh. Modellar (.glb) birinchi ochilganda keshga olinadi.
const VERSION = 'vh-v12-musiqa';
const MEDIA = 'vh-media-1';   // doimiy kesh: modellar va video (sayt yangilanganda o'chmaydi)
// DIQQAT: model yoki video fayli o'zgarsa — fayl NOMINI o'zgartiring (masalan model_4k_v2.glb) yoki MEDIA nomini oshiring, aks holda eski nusxa keshdan beriladi
const VIDEO = 'video/registon.mp4';
const FILES = [
 "./",
 "audio/sayohat.mp3",
 "audio/sayohat_m.mp3",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "index.html",
 "lib/bvh.module.js",
 "lib/fonts/cinzel-latin-700-normal.woff2",
 "lib/fonts/cormorant-garamond-latin-700-normal.woff2",
 "lib/fonts/inter-latin-400-normal.woff2",
 "lib/fonts/inter-latin-500-normal.woff2",
 "lib/fonts/inter-latin-600-normal.woff2",
 "lib/fonts/inter-latin-700-normal.woff2",
 "lib/fonts/playfair-display-latin-700-normal.woff2",
 "lib/three/addons/controls/OrbitControls.js",
 "lib/three/addons/libs/meshopt_decoder.module.js",
 "lib/three/addons/loaders/GLTFLoader.js",
 "lib/three/addons/loaders/KTX2Loader.js",
 "lib/three/addons/utils/WorkerPool.js",
 "lib/three/addons/libs/ktx-parse.module.js",
 "lib/three/addons/libs/zstddec.module.js",
 "lib/three/addons/math/ColorSpaces.js",
 "lib/three/addons/libs/basis/basis_transcoder.js",
 "lib/three/addons/libs/basis/basis_transcoder.wasm",
 "lib/three/addons/utils/BufferGeometryUtils.js",
 "lib/three/addons/webxr/VRButton.js",
 "lib/three/three.module.js",
 "manifest.json"
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== MEDIA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Video: Range so'rovlarini keshdagi to'liq fayldan bo'lib beramiz (oflayn ishlashi uchun)
async function videoResponse(req) {
  const url = new URL(req.url); url.search = '';
  const cache = await caches.open(MEDIA);
  let full = await cache.match(url.href);
  if (!full) return fetch(req);   // hali keshda yo'q: tarmoqdan o'ynatamiz (keshga model yuklangach olinadi)
  const range = req.headers.get('range');
  if (!range) return full;
  const buf = await full.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const size = buf.byteLength;
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': 'video/mp4', 'Content-Range': `bytes ${start}-${end}/${size}`,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (/\/video\/[^/]+\.mp4$/.test(new URL(e.request.url).pathname)) { e.respondWith(videoResponse(e.request)); return; }
  if (e.request.headers.has('range')) return;   // audio bo'laklari to'g'ridan-to'g'ri
  // Sahifaning o'zi (index.html, sw, manifest): avval internetdan (yangi versiya darrov ko'rinsin), internet bo'lmasa keshdan
  const path = new URL(e.request.url).pathname;
  if (e.request.mode === 'navigate' || /\/(index\.html|manifest\.json)?$/.test(path)) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then((res) => {
      if (res.ok) { const cp = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, cp)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((res) => {
    if (res.ok && /\.glb$/.test(new URL(e.request.url).pathname)) { const cp = res.clone(); caches.open(MEDIA).then((c) => c.put(e.request, cp)); }
    return res;
  })));
});

// sahifa model yuklanib bo'lgach so'raydi: model va videoni doimiy keshga olish (birinchi tashrifda ham)
self.addEventListener('message', (e) => {
  const list = e.data && e.data.cache;
  if (!Array.isArray(list)) return;
  e.waitUntil(caches.open(MEDIA).then((c) => Promise.all(list.map((u) => {
    const url = new URL(u, self.registration.scope).href;
    return c.match(url).then((r) => r || fetch(url).then((res) => { if (res.ok && res.status === 200) return c.put(url, res); }));
  }))).catch(() => {}));
});
