const VERSION = '2.3.38';
const scope = new URL(self.registration.scope);
const prefix = 'mini-arcade-v1:' + scope.pathname + ':';
const CACHE = prefix + VERSION;
const DIGESTS = {
  "./index.html": "0757e3c2b73be2b9989d3b697cd155cc494b1312b726fad84d9e40e754932bbe",
  "./pixel-rush.html": "474f1617eddd70af18ab6f8e7e822c8aca64c0595f0fad3cb1784a8fb6c13280",
  "./characters.html": "d65c20cd37d5d53a552b385535bf0704afaa7719a190f2db1ac2f7a9214d3834",
  "./repair.html": "7084135af1acdb901c86bc850e154199d0e6e36c5d1490bb78526f9286f66912",
  "./manifest.json": "273040fbbe9d504e98cf75e7b57c49d14a72e26f763617ae62402cb1538d1c2f",
  "./icon-192.png": "e9a5d552266a64db0c75beddcbb83b1344394170ef84cd5257e9d7349493e4d4",
  "./icon-512.png": "80dbdba41e4aa91bee83986037ccebf83367533def6bdd0e34db63c6bb043957",
  "./pixel-rush.css?v=2.3.38": "c60d8172313ac3ff56153650d724a53d073f21a46ca14278acb49d481b5c862e",
  "./arcade.js?v=2.3.38": "2ccc4538ed390bd170f00bb1fbab70ce0f4196d35e907d6e06c4ad5d3d4458a8",
  "./arcade-preferences.js?v=2.3.38": "f7df8070c2006e985bf4c65258fbb6269a9678415e37f2ffff10ef7a4d4243e6",
  "./startup37.js?v=2.3.38": "3c3dfba8d131eaa237ee718230d597d074938e5be9dd3d74307fe54668dfb4aa",
  "./game.js?v=2.3.38": "fc4ebf81725164ecde231eae12a24c98ba45eb72dc10e34965d1a28cd9b8c9f3"
};
const urlFor = (path) => new URL(path, scope).href;
const assets = new Map(Object.entries(DIGESTS).map(([path, digest]) => [urlFor(path), digest]));
const shell = urlFor('./index.html');
const pixelShell = urlFor('./pixel-rush.html');
const characterShell = urlFor('./characters.html');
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
    } else if (url.pathname === new URL(characterShell).pathname) {
      event.respondWith(releaseAsset(characterShell));
    } else if (url.pathname === new URL(repairShell).pathname) {
      event.respondWith(releaseAsset(repairShell));
    } else if (url.pathname === scope.pathname || url.pathname === new URL(shell).pathname) {
      event.respondWith(releaseAsset(shell));
    }
  } else if (assets.has(url.href)) {
    event.respondWith(releaseAsset(url.href));
  } else if (
    ['arcade-preferences.js', 'arcade.js', 'game.js', 'startup37.js', 'pixel-rush.css'].some(
      (file) => url.pathname === new URL(file, scope).pathname
    )
  ) {
    event.respondWith(previousScript(url));
  }
});
