// ========================================
// SERVICE WORKER PARA NOTIFICACIONES PUSH
// ========================================

// Evento de instalación del Service Worker
self.addEventListener('install', (event) => {
  console.log('Service Worker instalado');
  self.skipWaiting();
});

// Evento de activación del Service Worker
self.addEventListener('activate', (event) => {
  console.log('Service Worker activado');
  event.waitUntil(clients.claim());
});

// Evento de recepción de push notification
self.addEventListener('push', (event) => {
  console.log('Push notification recibida:', event);

  let data = {
    title: 'MyBox - Alerta de Inventario',
    body: 'Tienes productos con stock bajo',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: 'low-stock',
    requireInteraction: false
  };

  // Si hay datos en la push, usarlos
  if (event.data) {
    try {
      const payload = event.data.json();
      data = {
        title: payload.title || data.title,
        body: payload.body || data.body,
        icon: payload.icon || data.icon,
        badge: payload.badge || data.badge,
        tag: payload.tag || data.tag,
        requireInteraction: payload.requireInteraction || data.requireInteraction,
        data: payload.data || {}
      };
    } catch (e) {
      console.error('Error parseando datos de push:', e);
    }
  }

  // Mostrar la notificación
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon,
      badge: data.badge,
      tag: data.tag,
      requireInteraction: data.requireInteraction,
      data: data.data
    })
  );
});

// Evento de clic en la notificación
self.addEventListener('notificationclick', (event) => {
  console.log('Clic en notificación:', event);
  
  event.notification.close();

  // Abrir o enfocar la aplicación
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Si ya hay una ventana abierta, enfocarla
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      // Si no hay ventana abierta, abrir una nueva
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});