self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload = {};
  try {
    payload = event.data.json();
  } catch (e) {
    payload = { title: "KastaBola", body: event.data.text() };
  }

  const title = payload.title || "KastaBola";
  const options = {
    body: payload.body || "",
    icon: payload.icon || "/kb_logo.png",
    badge: payload.badge || "/kb_logo.png",
    tag: payload.tag || "kastabola-notif",
    data: {
      url: payload.url || "/",
      ...(payload.data || {}),
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || "/";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        // Kalau tab kastabola.id sudah terbuka, fokuskan & arahkan ke URL
        for (const client of windowClients) {
          if (client.url.includes(self.location.origin) && "focus" in client) {
            client.focus();
            if ("navigate" in client) {
              return client.navigate(targetUrl);
            }
            return;
          }
        }
        // Kalau belum ada tab terbuka, buka tab baru
        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      }),
  );
});