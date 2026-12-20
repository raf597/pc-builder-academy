// Bump v5 after editing the lesson to replace the old cache.
const prefix = 'pc-academy-' + self.registration.scope;
const version = prefix + 'v5';
const files = [
  './', 'index.html', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png',
  'css/style.css', 'css/bootstrap.min.css', 'js/script.js', 'js/bootstrap.bundle.min.js',
  'images/tower.png', 'images/logo.svg', 'images/motherboard.svg',
  'images/cpu-installation.svg', 'images/ram-installation.svg', 'images/gpu-installation.svg',
  'videos/guide.mp4', 'videos/guide.vtt', 'videos/my-build.mp4'
];
for (let i = 0; i <= 8; i++) files.push('images/build' + i + '.svg');

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== version) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// Serve local files first. Support seeking in the small cached audio and video.
async function respond(request) {
  const cache = await caches.open(version);
  const saved = await cache.match(request, {ignoreSearch:true});
  if (!saved) return fetch(request);
  const range = request.headers.get('range');
  if (!range) return saved;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return saved;
  const blob = await saved.blob();
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]),blob.size-1) : blob.size-1;
  if (start > end) return new Response(null,{status:416});
  return new Response(blob.slice(start,end+1), {status:206,headers:{
    'Content-Type':blob.type, 'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,
    'Content-Length':String(end-start+1), 'Accept-Ranges':'bytes'
  }});
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method === 'GET' && req.url.startsWith(self.registration.scope)) event.respondWith(respond(req));
});
