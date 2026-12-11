// Service worker for the installed Spa Control / Spa Admin apps.
// Network only: nothing is cached, so status and controls are always live and no
// booking or account data is stored on the phone. When the phone is offline, page
// loads get a small "you're offline" screen instead of the browser's error page.
const OFFLINE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Offline</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
background:#f7efe0;color:#0c423c;font-family:system-ui,sans-serif;text-align:center;padding:24px}
button{margin-top:16px;font:inherit;font-weight:700;border:none;border-radius:999px;padding:12px 22px;
background:#f3c669;color:#0c423c}</style></head><body><div><h1>You're offline</h1>
<p>Spa controls need an internet connection.<br>Check your Wi-Fi or mobile data and try again.</p>
<button onclick="location.reload()">Try again</button></div></body></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return; // API calls, images, etc. go straight to the network
  event.respondWith(
    fetch(event.request).catch(() =>
      new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })
    )
  );
});
