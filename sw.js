// Service Worker: speichert die App für die Offline-Nutzung. Wird von scripts/gen-sw.mjs erzeugt.
const VERSION = 'd51a9c2515';
const CACHE = 'fitness-' + VERSION;
const FILES = [
 "./",
 "./css/app.css",
 "./fonts/inter.woff2",
 "./fonts/spacegrotesk.woff2",
 "./icons/apple-touch-icon.png",
 "./icons/favicon-32.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/maskable-512.png",
 "./index.html",
 "./manifest.webmanifest",
 "./src/core/analytics.js",
 "./src/core/bodycomp.js",
 "./src/core/calc.js",
 "./src/core/dates.js",
 "./src/core/exercises.js",
 "./src/core/foods.js",
 "./src/core/healthimport.js",
 "./src/core/programs.js",
 "./src/core/store.js",
 "./src/core/strength.js",
 "./src/core/workout.js",
 "./src/ui/anim-data.js",
 "./src/ui/app.js",
 "./src/ui/bodymap-svg.js",
 "./src/ui/chart.js",
 "./src/ui/components.js",
 "./src/ui/derived.js",
 "./src/ui/lib.js",
 "./src/ui/screens/body.js",
 "./src/ui/screens/ernaehrung.js",
 "./src/ui/screens/gesundheit.js",
 "./src/ui/screens/health.js",
 "./src/ui/screens/home.js",
 "./src/ui/screens/jahr.js",
 "./src/ui/screens/koerper.js",
 "./src/ui/screens/leben.js",
 "./src/ui/screens/onboarding.js",
 "./src/ui/screens/plan.js",
 "./src/ui/screens/planer.js",
 "./src/ui/screens/progress.js",
 "./src/ui/screens/settings.js",
 "./src/ui/screens/workout.js",
 "./vendor/preact-htm.mjs"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('fitness-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache zuerst (schnell und offline), im Hintergrund nichts nachladen: neue Versionen kommen über einen neuen Service Worker.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).catch(() => caches.match('./')))
  );
});
