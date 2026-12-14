/* Medwin Montage — shows push notifications and opens the right page when one is tapped. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { title: 'Medwin Montage', body: event.data ? event.data.text() : '' }; }
  const title = data.title || 'Medwin Montage';
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: '/icon.png',
    badge: '/icon.png',
    tag: 'mm-' + (data.url || 'general'),
    renotify: true,
    data: { url: typeof data.url === 'string' && data.url.charAt(0) === '/' ? data.url : '/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
