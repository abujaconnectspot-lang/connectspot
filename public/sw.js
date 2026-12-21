/* Abuja Connect Spot service worker.
 *
 * Scope: web push only. The app is a Next.js App Router project, so caching is
 * intentionally left to the framework/platform (Vercel edge cache + the
 * browser HTTP cache). This worker does not precache pages or intercept
 * fetches — that avoids stale-auth and stale-pricing bugs.
 *
 * The payload shape matches `sendPushToUser` in src/lib/notifications.ts:
 *   { title, body, url?, tag? }
 */

self.addEventListener("install", (event) => {
  // Activate the new worker immediately instead of waiting for every tab to
  // close. Push payloads are ephemeral, so a stale worker only loses alerts.
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {
    title: "Abuja Connect Spot",
    body: "You have a new notification.",
    url: "/app/notifications",
    tag: undefined,
  };

  if (event.data) {
    try {
      const data = event.data.json();
      payload = {
        title: data.title || payload.title,
        body: data.body || payload.body,
        url: data.url || payload.url,
        tag: data.tag,
      };
    } catch {
      // Non-JSON payload — fall back to plain text.
      const text = event.data.text();
      if (text) payload.body = text;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: payload.tag,
      // Re-alerting replaces an existing notification with the same tag rather
      // than stacking duplicates for the same conversation.
      renotify: Boolean(payload.tag),
      icon: "/icon.svg",
      badge: "/icon.svg",
      data: { url: payload.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "/app/notifications";
  const destination = new URL(target, self.location.origin).href;

  event.waitUntil(
    (async () => {
      const clientList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      // Focus an existing tab already on the destination if possible.
      for (const client of clientList) {
        if (client.url === destination && "focus" in client) {
          return client.focus();
        }
      }
      // Otherwise focus any app tab and navigate it, else open a new one.
      for (const client of clientList) {
        if ("focus" in client) {
          await client.focus();
          if ("navigate" in client) {
            try {
              return await client.navigate(destination);
            } catch {
              /* navigation can fail for cross-origin or closed clients */
            }
          }
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(destination);
      }
      return undefined;
    })(),
  );
});
