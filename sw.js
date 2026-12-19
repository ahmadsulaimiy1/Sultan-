// Sultan Hanafi Royal Schools — PWA service worker.
//
// What it does:
//  1. After the first visit, the whole public site works without a
//     connection: every public page in the visitor's language, the css, js
//     and fonts, and the pictures are downloaded quietly in the background
//     (list: /offline-manifest.json, written by the build).
//  2. Pages open fast on a slow connection. A page asks the network first,
//     but if the answer has not arrived within a short wait the saved copy
//     is shown at once, and the fresh copy, when it arrives, replaces the
//     saved one for next time. On a good connection visitors always get the
//     newest page.
//  3. Private live data (/api/, the portal) is never stored.
const CACHE_VERSION = 'shrs-pwa-a187b45eb2';
const PAGES = 'shrs-pages-v2';      // kept across releases: the offline copy of every page
const IMAGES = 'shrs-images-v2';    // kept across releases: pictures do not change their names
const ASSETS = CACHE_VERSION;
const MEDIA = 'shrs-media-v1';      // the spoken welcome and short videos, for offline play       // css/js/fonts of this release (their URLs carry a version)
const NETWORK_WAIT = 2500;          // ms before a saved page is shown instead of waiting longer

const APP_SHELL = [
  '/offline/',
  '/assets/images/favicon.png?v=2',
  '/assets/images/pwa-icon-192.png',
  '/assets/images/pwa-icon-512.png',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(ASSETS).then((c) => c.addAll(APP_SHELL).catch(() => {})));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    // Saved pages and pictures stay: they are the offline copy. The previous
    // release's css/js stay too until this release's pages are downloaded
    // (see warm), so a saved page always has its styles.
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => /^shrs-(pages|images)-v1$/.test(k)).map((k) => caches.delete(k)));
  })());
});

/* ---- Background download of the whole site --------------------------- */
let warming = null;
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function putIfMissing(cacheName, url, opts) {
  const cache = await caches.open(cacheName);
  if (!(opts && opts.refresh) && await cache.match(url)) return;
  try {
    const res = await fetch(url, { credentials: 'same-origin', cache: 'no-cache' });
    if (res && res.ok && res.type === 'basic') await cache.put(url, res);
  } catch (e) { /* offline or failed: try again on a later visit */ }
}
async function pool(list, fn, width) {
  let i = 0;
  const run = async () => { while (i < list.length) { const u = list[i++]; await fn(u); } };
  await Promise.all(Array.from({ length: width }, run));
}
async function warm(lang, level) {
  let man;
  try { man = await (await fetch('/offline-manifest.json', { cache: 'no-cache' })).json(); } catch (e) { return; }
  const L = man.pages[lang] ? lang : 'en';
  // 1. this release's css, js and fonts
  await pool(man.assets.filter((u) => !u.endsWith('/')), (u) => putIfMissing(ASSETS, u), 4);
  // 2. every page in the visitor's language, then the other languages' home pages
  const pages = man.pages[L].concat(['/', '/ar/', '/fr/', '/yo/'].filter((u) => man.pages[L].indexOf(u) < 0));
  await pool(pages, (u) => putIfMissing(PAGES, u, { refresh: true }), 3);
  // 3. the pictures (skipped on a slow or data-saving connection)
  // 3. the spoken welcome always (it is small); videos and pictures only on
  //    a connection that is not slow or saving data
  const media = man.media || [];
  await pool(media.filter((u) => /\/audio\//.test(u)), (u) => putIfMissing(MEDIA, u), 2);
  if (level === 'full') {
    await pool(man.images[L], (u) => putIfMissing(IMAGES, u), 3);
    await pool(media.filter((u) => !/\/audio\//.test(u)), (u) => putIfMissing(MEDIA, u), 1);
  }
  // 4. every saved page now uses this release: retire older css/js
  const keys = await caches.keys();
  await Promise.all(keys.filter((k) => /^shrs-pwa-/.test(k) && k !== ASSETS).map((k) => caches.delete(k)));
}
self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (d.type !== 'warm' || warming) return;
  warming = warm(d.lang || 'en', d.level || 'full').catch(() => {}).finally(() => { warming = null; });
  if (event.waitUntil) event.waitUntil(warming);
});

/* ---- Notifications ------------------------------------------------------ */
// Web Push (functions/_lib/web-push.js sends the encrypted payload;
// this is the receiving half). event.data is the decrypted JSON body —
// the browser has already done the aes128gcm decryption by the time
// this fires, this worker only ever sees plaintext. Falls back to a
// generic notice if a push somehow arrives with no payload (the Push
// API permits payload-less pushes) rather than silently dropping it.
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const title = data.title || 'Sultan Hanafi Royal Schools';
  const options = {
    body: data.body || 'You have a new notification.',
    icon: '/assets/images/pwa-icon-192.png',
    badge: '/assets/images/pwa-icon-192.png',
    tag: data.tag || 'shrs-notification',
    data: { url: data.url || '/' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

// Focuses an already-open tab on the target URL if one exists, rather
// than always opening a new one — matches how a real installed app's
// notifications behave.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url === targetUrl && 'focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

/* ---- Serving -------------------------------------------------------------- */
function isPage(req, url) {
  if (req.mode === 'navigate') return true;
  const a = req.headers.get('accept') || '';
  return a.includes('text/html') && (url.pathname.endsWith('/') || !/\.[a-z0-9]+$/i.test(url.pathname));
}
function pageKey(url) { return url.origin + url.pathname; }

async function servePage(event, req, url) {
  const cache = await caches.open(PAGES);
  const key = pageKey(url);
  const saved = await cache.match(key);
  const network = fetch(req).then(async (res) => {
    if (res && res.ok && res.type === 'basic' && !url.pathname.startsWith('/portal/')) await cache.put(key, res.clone());
    return res;
  });
  network.catch(() => {});
  if (!saved) {
    try { return await network; } catch (e) { return (await caches.match('/offline/')) || Response.error(); }
  }
  event.waitUntil(network.catch(() => {}));
  if (self.navigator && self.navigator.onLine === false) return saved;
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), NETWORK_WAIT));
  try {
    const first = await Promise.race([network.catch(() => null), timeout]);
    return first || saved;
  } catch (e) { return saved; }
}

// A picture saved at one size stands in for the same picture at another
// size when there is no connection (name-800.webp, name-lg.webp, name.webp).
async function imageStandIn(url) {
  const base = url.pathname.replace(/-(\d{3,4}|sm|md|lg|xl)(\.\w+)$/, '$2');
  const stem = base.replace(/(\.\w+)$/, '');
  const ext = (base.match(/(\.\w+)$/) || [''])[0];
  const tries = [base, stem + '-800' + ext, stem + '-lg' + ext, stem + '-xl' + ext, stem + '-400' + ext, stem + '-1200' + ext];
  for (const t of tries) { const m = await caches.match(url.origin + t, { ignoreSearch: true }); if (m) return m; }
  return null;
}

async function serveFile(event, req, url) {
  const isImg = req.destination === 'image' || /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(url.pathname);
  const cacheName = isImg ? IMAGES : (url.search ? ASSETS : IMAGES);
  const hit = await caches.match(req) || (!url.search && await caches.match(req, { ignoreSearch: true }));
  if (hit) {
    // files without a version in their name are refreshed in the background
    if (!url.search && !isImg) event.waitUntil(fetch(req).then((res) => res && res.ok ? caches.open(cacheName).then((c) => c.put(req, res)) : null).catch(() => {}));
    return hit;
  }
  try {
    const res = await fetch(req);
    if (res && res.ok && res.type === 'basic') { const copy = res.clone(); event.waitUntil(caches.open(cacheName).then((c) => c.put(req, copy))); }
    return res;
  } catch (e) {
    if (isImg) { const s = await imageStandIn(url); if (s) return s; }
    const loose = await caches.match(req, { ignoreSearch: true });
    if (loose) return loose;
    throw e;
  }
}

// Audio and video players ask for pieces of a file (Range requests). A saved
// file is answered piece by piece from the device; anything not saved goes
// straight to the network untouched.
async function serveMedia(req, url) {
  const cache = await caches.open(MEDIA);
  const hit = await cache.match(url.origin + url.pathname);
  if (!hit) return fetch(req);
  const range = req.headers.get('range');
  if (!range) return hit;
  const buf = await hit.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const size = buf.byteLength;
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  end = Math.min(end, size - 1);
  if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': hit.headers.get('Content-Type') || '', 'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Live data (portal sessions, staff APIs, admissions, finance) is never cached.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/cdn-cgi/')) return;
  if (url.pathname === '/sw.js' || url.pathname === '/offline-manifest.json' || url.pathname === '/version.txt') return;
  if (/\.(mp4|webm|mov|m4a|mp3)$/i.test(url.pathname)) { event.respondWith(serveMedia(req, url)); return; }
  if (req.headers.has('range')) return;
  if (isPage(req, url)) {
    if (url.pathname.startsWith('/portal/')) {
      event.respondWith(fetch(req).catch(() => caches.match('/offline/')));
      return;
    }
    event.respondWith(servePage(event, req, url));
    return;
  }
  event.respondWith(serveFile(event, req, url));
});
