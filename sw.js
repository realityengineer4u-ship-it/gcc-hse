// GCC HSE Hub — app shell for offline use + phone notifications.
const C = 'gcc-hse-v17';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './gcc-logo2.png', './tpl/w009.xlsx', './tpl/w065.xlsx', './tpl/m070.xlsx', './tpl/l092.xlsx',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('supabase.co')) return;
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  } else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); return res; })));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = { title: 'GCC HSE Hub', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'GCC HSE Hub', { body: d.body || '', tag: d.tag, icon: 'icon-192.png', badge: 'icon-192.png', data: { href: d.href || '#inbox' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL('./' + (e.notification.data?.href || '#inbox'), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { for (const w of ws) { if (w.url.startsWith(self.registration.scope)) { w.navigate(url); return w.focus(); } } return self.clients.openWindow(url); }));
});
// the browser renewed the push subscription: subscribe again with the same key and tell the open app to save it (it has the user's session)
self.addEventListener('pushsubscriptionchange', e => {
  e.waitUntil((async () => { try { const key = e.oldSubscription?.options?.applicationServerKey; if (key) await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); } catch {}
    const ws = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); ws.forEach(w => w.postMessage({ type: 'push-renewed' })); })());
});
