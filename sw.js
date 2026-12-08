// Virtual History: oflayn kesh. Modellar (.glb) birinchi ochilganda keshga olinadi.
const VERSION = 'vh-b23d4df0';
const FILES = [
 "./",
 "audio/sayohat.mp3",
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
 "lib/three/addons/utils/BufferGeometryUtils.js",
 "lib/three/addons/webxr/VRButton.js",
 "lib/three/three.module.js",
 "manifest.json"
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || e.request.headers.has('range')) return;   // video/audio bo'laklari to'g'ridan-to'g'ri
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((res) => {
    if (res.ok && /\.glb$/.test(new URL(e.request.url).pathname)) { const cp = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, cp)); }
    return res;
  })));
});
