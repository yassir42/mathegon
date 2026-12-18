/* Construction Board — offline cache.
   Keeps the app's own files on the device so it opens with no internet.
   Calls to Supabase (sign-in and saving) always go to the network.
   Change VERSION whenever you upload a new index.html, so teachers get the update. */
const VERSION = 'cb-v13';
const FILES = ['./', 'index.html', 'config.js', 'sync.js', 'i18n.js', 'recorder.js', 'recorder.html', 'recorder.webmanifest', 'recorder-icon.svg', 'recorder-icon-192.png', 'recorder-icon-512.png', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase and anything else: network only
  // Network first (so updates arrive), falling back to the saved copy when offline.
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});
