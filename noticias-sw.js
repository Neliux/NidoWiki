self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.openWindow(new URL('index.html?noticias=1', self.registration.scope).href));
});

self.addEventListener('push', event => {
  const message = event.data?.json();
  if (!message) return;
  event.waitUntil(self.registration.showNotification(message.title, {
    body: message.body,
    icon: new URL('sello.webp', self.registration.scope).href,
    tag: 'nido-news-' + message.id
  }));
});
