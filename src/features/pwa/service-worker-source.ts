/**
 * Source of the service worker served at /sw.js (see app/sw.js/route.ts).
 *
 * Strategy
 * - Install: precache every app page (HTML) plus the JS/CSS/font assets they
 *   reference, so the full phrase library works offline after the first visit.
 * - /_next/static/*: cache-first (content-hashed, immutable).
 * - Page navigations: network-first with a short timeout, falling back to the
 *   cached page (query strings ignored, so /phrase?id=… works for every
 *   phrase) and finally to /offline.
 * - RSC requests are left to the network. If they fail offline, the Next.js
 *   router falls back to a full navigation, which the worker serves from cache.
 * - Icons, manifest and audio: stale-while-revalidate.
 * - Cross-origin requests are never cached.
 */
export function buildServiceWorker({ version, pages }: { version: string; pages: string[] }): string {
  return `/* LittleTalk service worker — ${version} */
const VERSION = ${JSON.stringify(version)};
const PAGE_CACHE = "lt-pages-" + VERSION;
const STATIC_CACHE = "lt-static-" + VERSION;
const RUNTIME_CACHE = "lt-runtime-" + VERSION;
const OFFLINE_URL = "/offline";
const PAGES = ${JSON.stringify(pages)};
const EXTRA_ASSETS = [
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/icons/favicon-32.png"
];
const NETWORK_TIMEOUT_MS = 3500;

const ASSET_PATTERN = /\\/_next\\/static\\/[^"'\\s)\\\\<>]+/g;

async function precache() {
  const pageCache = await caches.open(PAGE_CACHE);
  const staticCache = await caches.open(STATIC_CACHE);
  const assets = new Set(EXTRA_ASSETS);

  await Promise.all(
    PAGES.map(async (url) => {
      try {
        const response = await fetch(url, { cache: "reload", credentials: "same-origin" });
        if (!response.ok || response.redirected) return;
        const html = await response.clone().text();
        await pageCache.put(url, response);
        for (const match of html.matchAll(ASSET_PATTERN)) assets.add(match[0]);
      } catch (error) {
        // A single failing page shouldn't block installation.
      }
    })
  );

  // CSS files reference fonts; collect those too.
  const cssAssets = [...assets].filter((asset) => asset.endsWith(".css"));
  await Promise.all(
    cssAssets.map(async (asset) => {
      try {
        const css = await (await fetch(asset)).text();
        for (const match of css.matchAll(ASSET_PATTERN)) assets.add(match[0]);
      } catch (error) {}
    })
  );

  await Promise.all(
    [...assets].map((asset) => staticCache.add(asset).catch(() => undefined))
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const stale = keys.filter((key) => key.startsWith("lt-") && !key.endsWith(VERSION));
      await Promise.all(stale.map((key) => caches.delete(key)));
      await self.clients.claim();
      if (stale.length === 0) {
        const clients = await self.clients.matchAll({ type: "window" });
        clients.forEach((client) => client.postMessage({ type: "OFFLINE_READY" }));
      }
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function pageKey(url) {
  return new URL(url.pathname, self.location.origin).toString();
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(cacheName);
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  return cached || (await network) || Response.error();
}

async function handleNavigation(event) {
  const url = new URL(event.request.url);
  const key = pageKey(url);
  const cache = await caches.open(PAGE_CACHE);

  try {
    const response = await Promise.race([
      fetch(event.request),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), NETWORK_TIMEOUT_MS)),
    ]);
    if (response.ok && !response.redirected && response.type === "basic") {
      event.waitUntil(cache.put(key, response.clone()));
    }
    return response;
  } catch (error) {
    const cached = (await cache.match(key)) || (await caches.match(key, { ignoreSearch: true }));
    if (cached) return cached;
    const offline = await cache.match(pageKey(new URL(OFFLINE_URL, self.location.origin)));
    return offline || new Response("You are offline.", { status: 503, headers: { "Content-Type": "text/plain" } });
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Leave React Server Component / prefetch requests to Next.js.
  if (request.headers.get("RSC") || request.headers.has("Next-Router-Prefetch") || url.searchParams.has("_rsc")) {
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }

  if (
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/audio/") ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
  }
});
`;
}
