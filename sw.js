/* Marble Stoops selective offline service worker.
 * - Network-First (with offline fallback): all HTML pages and CSS/JS bundles so Quarto's
 *   content-hashed stylesheets never drift out of sync with cached HTML after a deploy.
 * - Stale-While-Revalidate: static non-HTML assets (charter-index.json, public datasets,
 *   self-hosted fonts, and documentary images).
 */

const REF_CACHE = "ms-ref-v2";
const PAGE_CACHE = "ms-pages-v2";
const VALID_CACHES = [REF_CACHE, PAGE_CACHE];

const PRECACHE_ASSETS = [
  "charter/charter-index.json",
  "images/favicon.svg"
];

self.addEventListener("install", function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(REF_CACHE).then(function (cache) {
      return Promise.allSettled(
        PRECACHE_ASSETS.map(function (rel) {
          return cache.add(new Request(rel, { cache: "reload" }));
        })
      );
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (k) {
              return k.indexOf("ms-") === 0 && VALID_CACHES.indexOf(k) === -1;
            })
            .map(function (k) {
              return caches.delete(k);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

function isStaticAssetRequest(req, url) {
  if (req.mode === "navigate") return false;
  var path = url.pathname || "";
  if (/(\/|\.html?|\.css|\.js|manifest\.webmanifest)$/i.test(path)) return false;
  if (/\/(images|data)\//i.test(path)) return true;
  if (/\.(woff2|webp|svg|jpg|jpeg|png|json|csv|yml)$/i.test(path)) return true;
  return false;
}

function staleWhileRevalidate(event, request, cacheName) {
  var networkUpdate = caches.open(cacheName).then(function (cache) {
    return fetch(request)
      .then(function (resp) {
        if (resp && resp.ok && resp.type === "basic") {
          return cache.put(request, resp.clone()).then(function () {
            return resp;
          });
        }
        return resp;
      })
      .catch(function () {
        return undefined;
      });
  });

  if (event && typeof event.waitUntil === "function") {
    event.waitUntil(networkUpdate);
  }

  return caches.open(cacheName).then(function (cache) {
    return cache.match(request).then(function (cached) {
      return cached || networkUpdate;
    });
  });
}

function networkFirst(request, cacheName) {
  return caches.open(cacheName).then(function (cache) {
    return fetch(request)
      .then(function (resp) {
        if (resp && resp.ok && resp.type === "basic") {
          cache.put(request, resp.clone());
        }
        return resp;
      })
      .catch(function () {
        return cache.match(request);
      });
  });
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\/sw\.js$/i.test(url.pathname)) return;

  if (isStaticAssetRequest(req, url)) {
    event.respondWith(staleWhileRevalidate(event, req, REF_CACHE));
  } else {
    event.respondWith(networkFirst(req, PAGE_CACHE));
  }
});
