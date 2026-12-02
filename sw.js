// Service worker: aplicația pornește și fără internet; datele se iau de pe net când se poate.
const V = 'agenda-v4';
const SHELL = ['/', 'index.html', 'common.js', 'data.json', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'assets/student_button.jpg', 'assets/parent_button.jpg', 'assets/platform_preview.jpg', 'assets/school_choices.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith('/admin')) return;               // adminul mereu online
  const fresh = u.pathname === '/api/data' || u.pathname.endsWith('/data.json') || u.pathname.endsWith('.html') || u.pathname === '/' || u.pathname.endsWith('common.js');
  if (fresh) { // întâi rețea, apoi copia păstrată
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(ch => ch.put(r, c)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (u.pathname === '/api/data' ? new Response('{}', { status: 404 }) : caches.match('index.html')))));
  } else { // imagini/iconuri: întâi copia păstrată
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(V).then(ch => ch.put(r, c)); return res; })));
  }
});
