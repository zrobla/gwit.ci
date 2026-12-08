const CACHE_NAME = "gwit-site-v2";
const SHELL = ["/", "/index.html"];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(SHELL);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function storeInCache(request, response) {
  if (!response || response.status !== 200 || response.type !== "basic") {
    return;
  }
  var copy = response.clone();
  caches.open(CACHE_NAME).then(function (cache) {
    cache.put(request, copy);
  });
}

function isPageRequest(request) {
  var accept = request.headers.get("accept") || "";
  return request.mode === "navigate" || accept.indexOf("text/html") !== -1;
}

self.addEventListener("fetch", function (event) {
  var request = event.request;

  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) {
    return;
  }

  // Pages: network first so a new version is visible immediately; cache only as offline fallback.
  if (isPageRequest(request)) {
    event.respondWith(
      fetch(request).then(function (networkResponse) {
        storeInCache(request, networkResponse);
        return networkResponse;
      }).catch(function () {
        return caches.match(request).then(function (cachedResponse) {
          return cachedResponse || caches.match("/");
        });
      })
    );
    return;
  }

  // Assets: serve from cache when present, refresh it in the background.
  event.respondWith(
    caches.match(request).then(function (cachedResponse) {
      var networkFetch = fetch(request).then(function (networkResponse) {
        storeInCache(request, networkResponse);
        return networkResponse;
      });
      if (cachedResponse) {
        networkFetch.catch(function () {});
        return cachedResponse;
      }
      return networkFetch;
    })
  );
});
