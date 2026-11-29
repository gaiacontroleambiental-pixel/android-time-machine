/* The site's service worker. It caches nothing: page loads go to the network as before (with navigation preload, so
   the worker's start does not delay them), and only when the network is gone does a page load get a small offline
   page instead of the browser's error. Every other request (pictures, scripts, sounds) is left to the browser.
   Chrome offers its own install bar only to a site whose service worker has a fetch handler (Menu › Install works
   without one); that is why it exists. The pages register it (index.html and versions/<v>/index.html). */
'use strict';

const TEXT = {
  en: ['You are offline', 'Android Time Machine needs an internet connection. Check the connection and try again.', 'Try again'],
  hu: ['Nincs internetkapcsolat', 'Az Android Time Machine-hez internetkapcsolat kell. Ellenőrizd a kapcsolatot, és próbáld újra.', 'Újra'],
  de: ['Du bist offline', 'Android Time Machine braucht eine Internetverbindung. Prüfe die Verbindung und versuche es noch einmal.', 'Erneut versuchen'],
  fr: ['Vous êtes hors connexion', 'Android Time Machine a besoin d’une connexion Internet. Vérifiez la connexion et réessayez.', 'Réessayer'],
  es: ['No hay conexión', 'Android Time Machine necesita conexión a Internet. Comprueba la conexión y vuelve a intentarlo.', 'Reintentar']
};

function offline(request) {
  const lang = (request.headers.get('Accept-Language') || 'en').slice(0, 2).toLowerCase();
  const [title, text, retry] = TEXT[lang] || TEXT.en;
  const html = `<!doctype html><html lang="${TEXT[lang] ? lang : 'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>html{color-scheme:dark}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#090d17;color:#f5f8fc;font:16px/1.5 Arial,Helvetica,sans-serif;text-align:center}
main{max-width:420px;padding:24px}svg{width:56px;height:56px}h1{font-size:22px;margin:18px 0 8px}p{margin:0 0 24px;color:#b7c4d3}
button{font:inherit;color:#090d17;background:#7bd7e4;border:0;border-radius:999px;padding:10px 24px;cursor:pointer}</style>
<main><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="23" fill="none" stroke="#7bd7e4" stroke-width="3"/><circle cx="32" cy="32" r="10" fill="none" stroke="#7bd7e4" stroke-width="3.5"/><circle cx="32" cy="32" r="5.5" fill="#7bd7e4"/></svg>
<h1>${title}</h1><p>${text}</p><button onclick="location.reload()">${retry}</button></main></html>`;
  return new Response(html, {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}});
}

// A new version takes over at once: there is nothing cached that could go stale.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith((async () => {
    try {
      return (await event.preloadResponse) || await fetch(event.request);
    } catch {
      return offline(event.request);
    }
  })());
});
