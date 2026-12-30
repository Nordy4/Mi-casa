// Avisos (Web Push). Lo carga el service worker generado por vite-plugin-pwa (importScripts).
// El contenido lo envía la Edge Function `notify`: { title, body, path, tag }.

self.addEventListener('push', (event) => {
  let notice = {};
  try {
    notice = event.data?.json() ?? {};
  } catch {
    /* mensaje ilegible: aviso genérico (el navegador obliga a mostrar algo) */
  }
  event.waitUntil(
    self.registration.showNotification(notice.title || 'Mi casa', {
      body: notice.body || '',
      tag: notice.tag,
      icon: new URL('icons/pwa-192.png', self.registration.scope).href,
      lang: 'es',
      data: { path: notice.path },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const path = event.notification.data?.path;
  // Siempre dentro de la app: la ruta va detrás de '#'.
  const url = new URL(`#${typeof path === 'string' ? path : '/'}`, self.registration.scope).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const open = windows.find((c) => c.url.startsWith(self.registration.scope));
      if (!open) return self.clients.openWindow(url);
      await open.focus().catch(() => {});
      return open.navigate(url).catch(() => self.clients.openWindow(url));
    })(),
  );
});
