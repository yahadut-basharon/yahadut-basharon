// האפליקציה של יהדות בשרון: שומר את האתר בטלפון, כדי שייפתח מהר וגם בלי אינטרנט.
// כשמשנים את רשימת הקבצים כאן, מעלים את מספר הגרסה.
const VERSION = 'yb-2';
const SHELL = 'shell-' + VERSION;
const MEDIA = 'media-v1';
const MEDIA_MAX = 400;

const CORE = [
  '/',
  'index.html',
  'manifest.webmanifest',
  'assets/logo.png',
  'assets/logo-white.png',
  'assets/favicon.svg',
  'assets/app/icon-192.png',
  'assets/app/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isMedia = url => /\/(issues|articles|videos)\/.+\.(jpe?g|png|webp)$/i.test(url.pathname);
const isFont = url => url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

// קודם מהרשת (כדי שעדכונים יופיעו מיד), ואם אין אינטרנט, מהשמור
async function networkFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      const home = await cache.match('index.html') || await cache.match('/');
      if (home) return home;
    }
    throw err;
  }
}

// תמונות של עמודים וכתבות לא משתנות: קודם מהשמור
async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === 'opaque')) { cache.put(req, res.clone()); trim(cacheName); }
  return res;
}

let trimming = false;
async function trim(cacheName) {
  if (trimming) return;
  trimming = true;
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    for (let i = 0; i < keys.length - MEDIA_MAX; i++) await cache.delete(keys[i]);
  } finally { trimming = false; }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.searchParams.has('admin') || url.pathname.startsWith('/admin/') || url.pathname.endsWith('.pdf') || url.pathname.endsWith('.mp4')) return;
    if (isMedia(url)) { e.respondWith(cacheFirst(req, MEDIA)); return; }
    e.respondWith(networkFirst(req, SHELL));
    return;
  }
  if (isFont(url)) e.respondWith(cacheFirst(req, SHELL));
});

// האתר שולח רשימה של עמודי הגיליון האחרון והכתבות, ושומרים אותם ברקע לקריאה בלי אינטרנט
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'save-latest' || !Array.isArray(d.urls)) return;
  const urls = d.urls.filter(u => typeof u === 'string').slice(0, 160);
  e.waitUntil((async () => {
    const media = await caches.open(MEDIA), shell = await caches.open(SHELL);
    for (const u of urls) {
      const url = new URL(u, self.location.origin);
      if (url.origin !== self.location.origin || url.pathname.startsWith('/admin/')) continue;
      const cache = isMedia(url) ? media : shell;
      if (await cache.match(url.href)) continue;
      try { const res = await fetch(url.href); if (res.ok) await cache.put(url.href, res); } catch (err) { break; }
    }
    trim(MEDIA);
  })());
});

// ---------- התראות על גיליון חדש ----------
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'יהדות בשרון';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: '/assets/app/icon-192.png',
    badge: '/assets/app/badge-96.png',
    lang: 'he',
    dir: 'rtl',
    tag: d.tag || 'yb',
    data: { url: typeof d.url === 'string' && d.url.startsWith('/') ? d.url : '/?source=push' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (new URL(w.url).origin === self.location.origin && 'focus' in w) {
        await w.focus();
        if ('navigate' in w) return w.navigate(url);
        return;
      }
    }
    return self.clients.openWindow(url);
  })());
});
