self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.openWindow(new URL('index.html?noticias=1', self.registration.scope).href));
});
