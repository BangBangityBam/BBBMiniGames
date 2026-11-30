const VERSION = '2.3.36';
const scope = new URL(self.registration.scope);
const prefix = 'mini-arcade-v1:' + scope.pathname + ':';
const CACHE = prefix + VERSION;
const DIGESTS = {
  "./index.html": "b291dce726eed70c1068bb0e83960ddfe14a0f7cc288f2dae1893e75d9173dec",
  "./pixel-rush.html": "28a02ee5f4f338caffb0cefd1660f6d56d7544712fc02ff7ef0937c810aa60dd",
  "./repair.html": "2aa8b2367c8294caa3f2323092a50e8ea4d19b52f4d3f58ac4b6c4a2b26ef93c",
  "./manifest.json": "273040fbbe9d504e98cf75e7b57c49d14a72e26f763617ae62402cb1538d1c2f",
  "./icon-192.png": "e9a5d552266a64db0c75beddcbb83b1344394170ef84cd5257e9d7349493e4d4",
  "./icon-512.png": "80dbdba41e4aa91bee83986037ccebf83367533def6bdd0e34db63c6bb043957",
  "./arcade.js?v=2.3.36": "2bc3864f1750d44a025b2a992944c8545bed183308dd567befe306e341bee407",
  "./arcade-preferences.js?v=2.3.36": "66a1d97126c0d29b74e9297b1200578015b0c1407d243be5ab30e7ad01006d30",
  "./startup37.js?v=2.3.36": "0ccb826a2bb471aa90b64de5d5fc4234df8c550f855bac6eae15d92246b83e21",
  "./game.js?v=2.3.36": "00a7259c82c4ad10fa28f07bcd1812c3c61a40a6fa4104cb96017d8901cb0f64"
};
const urlFor = (path) => new URL(path, scope).href;
const assets = new Map(Object.entries(DIGESTS).map(([path, digest]) => [urlFor(path), digest]));
const shell = urlFor('./index.html');
const pixelShell = urlFor('./pixel-rush.html');
const repairShell = urlFor('./repair.html');

// Verify the release before activating its cache
async function verifiedResponse(url, expected) {
  const response = await fetch(url, { cache: 'reload' });
  if (!response.ok) throw Error('Missing release asset');
  const bytes = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  const actual = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
  if (actual !== expected) throw Error('Release asset mismatch');
  return response;
}

async function fetchRelease() {
  const requestedVersion = new URL(self.location.href).searchParams.get('v');
  if (requestedVersion !== VERSION) throw Error('Release mismatch');
  const responses = await Promise.all(
    [...assets].map(async ([url, expected]) => [url, await verifiedResponse(url, expected)])
  );
  const alreadyCached = await caches.has(CACHE);
  const cache = await caches.open(CACHE);
  try {
    for (const [url, response] of responses) await cache.put(url, response);
  } catch (error) {
    if (!alreadyCached) await caches.delete(CACHE);
    throw error;
  }
}

self.addEventListener('install', (event) => event.waitUntil(fetchRelease()));
self.addEventListener('message', (event) => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting());
});

// Retain caches belonging to other repository paths
async function previousCache(keys = null) {
  const names = keys ?? await caches.keys();
  const latest = names.filter(key => key.startsWith(prefix) && key !== CACHE)
    .filter(key => /^\d+\.\d+\.\d+$/.test(key.slice(prefix.length)))
    .sort((a, b) => {
      const x = a.slice(prefix.length).split('.').map(Number);
      const y = b.slice(prefix.length).split('.').map(Number);
      return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
    });
  return latest[0];
}

async function cleanOldCaches() {
  const keys = await caches.keys();
  const previous = await previousCache(keys);
  for (const key of keys) {
    if (key === CACHE || key === previous || key.startsWith('pixel-rush-arcade-verified-')) continue;
    if (key.startsWith(prefix)) {
      await caches.delete(key);
      continue;
    }
    if (!key.startsWith('pixel-rush-arcade-') && !key.startsWith('mini-arcade-shell-')) continue;
    const old = await caches.open(key);
    const entries = await old.keys();
    if (
      entries.length &&
      entries.every((entry) => {
        const url = new URL(entry.url);
        const filename = url.pathname.slice(scope.pathname.length);
        return (
          url.origin === scope.origin &&
          url.pathname.startsWith(scope.pathname) &&
          !filename.includes('/')
        );
      })
    ) {
      await caches.delete(key);
      const version = key.match(/v(\d+\.\d+\.\d+)$/)?.[1];
      if (version) await caches.delete('pixel-rush-arcade-verified-' + version);
    }
  }
}
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      await cleanOldCaches().catch(() => {});
      await self.clients.claim();
    })()
  )
);

// Serve the pinned release and repair a missing asset when online
async function releaseAsset(url) {
  try {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(url);
    if (cached) return cached;
    const response = await verifiedResponse(url, assets.get(url));
    await cache.put(url, response.clone()).catch(() => {});
    return response;
  } catch {
    return Response.error();
  }
}
async function previousScript(url) {
  try {
    const previous = await previousCache();
    if (previous && url.search === '?v=' + previous.slice(prefix.length)) {
      const cache = await caches.open(previous);
      const response = await cache.match(url.href);
      if (response) return response;
    }
  } catch {}
  return Response.error();
}
self.addEventListener('fetch', (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (
    request.method !== 'GET' ||
    url.origin !== scope.origin ||
    !url.pathname.startsWith(scope.pathname)
  )
    return;
  if (request.mode === 'navigate') {
    if (url.pathname === new URL('pixel-rush/', scope).pathname) {
      event.respondWith(Response.redirect(pixelShell));
    } else if (url.pathname === new URL(pixelShell).pathname) {
      event.respondWith(releaseAsset(pixelShell));
    } else if (url.pathname === new URL(repairShell).pathname) {
      event.respondWith(releaseAsset(repairShell));
    } else if (url.pathname === scope.pathname || url.pathname === new URL(shell).pathname) {
      event.respondWith(releaseAsset(shell));
    }
  } else if (assets.has(url.href)) {
    event.respondWith(releaseAsset(url.href));
  } else if (
    ['arcade-preferences.js', 'arcade.js', 'game.js', 'startup37.js'].some(
      (file) => url.pathname === new URL(file, scope).pathname
    )
  ) {
    event.respondWith(previousScript(url));
  }
});
