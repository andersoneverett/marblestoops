/* Marble Stoops selective offline service worker.
 * - Stale-While-Revalidate: stable civic reference (City Charter, Ballot Archive, Civic Glossary,
 *   charter-index.json, public datasets, self-hosted fonts, and documentary images).
 * - Network-First (with offline fallback): evolving book chapters, homepage, about/privacy,
 *   and site CSS/JS so updates appear immediately whenever online.
 */

const REF_CACHE = "ms-ref-v1";
const PAGE_CACHE = "ms-pages-v1";
const VALID_CACHES = [REF_CACHE, PAGE_CACHE];

const PRECACHE_URLS = [
  "./",
  "ballots/index.html",
  "charter/index.html",
  "glossary.html",
  "charter/charter-index.json",
  "images/favicon.svg"
];

self.addEventListener("install", function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(REF_CACHE).then(function (cache) {
      return Promise.allSettled(
        PRECACHE_URLS.map(function (rel) {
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

function isStableReferenceRequest(url) {
  var path = url.pathname || "";
  if (/\/(chapters)(\/|$)/i.test(path)) return false;
  if (/\/(styles\.css|site\.js|manifest\.webmanifest|sw\.js)$/i.test(path)) return false;
  if (/\/(charter|ballots)(\/|$)/i.test(path)) return true;
  if (/\/glossary(\.html|\.yml)?$/i.test(path)) return true;
  if (/\/(images|data)\//i.test(path)) return true;
  if (/\.(woff2|webp|svg|jpg|jpeg|png|json|csv)$/i.test(path)) return true;
  return false;
}

function staleWhileRevalidate(request, cacheName) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(request).then(function (cached) {
      var networkPromise = fetch(request)
        .then(function (resp) {
          if (resp && resp.ok && resp.type === "basic") {
            cache.put(request, resp.clone());
          }
          return resp;
        })
        .catch(function () {
          return cached;
        });
      return cached || networkPromise;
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

  if (isStableReferenceRequest(url)) {
    event.respondWith(staleWhileRevalidate(req, REF_CACHE));
  } else {
    event.respondWith(networkFirst(req, PAGE_CACHE));
  }
});
