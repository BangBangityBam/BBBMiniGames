const VERSION = '2.3.41';
const scope = new URL(self.registration.scope);
const prefix = 'mini-arcade-v1:' + scope.pathname + ':';
const CACHE = prefix + VERSION;
const DIGESTS = {
  "./authority-config.js": "a2f816e0dc936c904a0a45325e7411d5977aaf45233d5c3c78794ece9d79a8e0",
  "./authority-client.js": "cdd5f2911f21bed2de3ac25751e185307f88fbddd017424ae911b80013c4762e",
  "./trust-view.js": "22a1ef2b3d640c293ecc162648cc6c33a853d7c8b75b316fcbf2508f86e30cc3",
  "./shadow-view.js": "ae04025df5a28086a9e6a885c89ac1f10150f567df5f2a6dcb56c0f815061f87",
  "./arena-view.js": "af1281c17e3c0673ba68f8ffa14b3b360f3df501a6c4ab6e1b8b1fdbf3164225",
  "./arena-online.js": "79eba809860180b48b155c044094a91e1364e603f91822be350a294aa7ac2f9e",
  "./pixel-view.js": "42ea3d969816498d7794bcad18f7b511666afc69c23b6226c5f764b7fbfb12a2",
  "./shadow-online.js": "f88eb5d29c863c4364fab1a9618e2fca1478951221288b8450d5ebc414a8f1d4",
  "./trust-online.js": "497026c2c25211a09512f8463d18b33faf2f0194bb03bf33e8551d45c2188de4",
  "./match-network.js": "d5b3fa7892b31b9015f821c345146ce131ca8ba60d7325b6ba9b5eff5a5e39a0",
  "./pixel-online.js": "2ba039e49548c38bb8c1015eb6648c0b6cb097aa86d8b8935b71a4504698626a",
  "./online.js": "7fb9086d057f0ac3c3c73cc01220b31fdbf3b06fc28d10a01f647e6b31238eff",
  "./rtc-online.js": "dac96fc67453125fb25024032cd1bded6ec90430b573b0c204b1522facf2cec4",
  "./lobby.js": "1f143bb876405b98ed200eaa3db00213e7563b09aaf5ee65f4f6fbc47d1ef078",

  "./index.html": "4456eea540338e22a10c5f55b03c77d87f193b518e4e99b6c6810995e3f9c73c",
  "./pixel-rush.html": "3a852e3dd985c6014c50985c79762f808c98f1b91d7ecbead45f71df5a61af5b",
  "./characters.html": "7dc0c855a5a6256c18257a071382d9741448f3f63b35dfd92434174b106452b7",
  "./repair.html": "4a4c11486341def08520e88dfb3a9458ca6fc34918ff4b0dcf5a3fe652814bbb",
  "./manifest.json": "273040fbbe9d504e98cf75e7b57c49d14a72e26f763617ae62402cb1538d1c2f",
  "./icon-192.png": "e9a5d552266a64db0c75beddcbb83b1344394170ef84cd5257e9d7349493e4d4",
  "./icon-512.png": "80dbdba41e4aa91bee83986037ccebf83367533def6bdd0e34db63c6bb043957",
  "./pixel-rush.css?v=2.3.41": "c60d8172313ac3ff56153650d724a53d073f21a46ca14278acb49d481b5c862e",
  "./arcade.js?v=2.3.41": "52aa05051660f445789fbf7ed914585fa4ae2f5d3ca7100adb029ead38f8132e",
  "./arcade-preferences.js?v=2.3.41": "f7df8070c2006e985bf4c65258fbb6269a9678415e37f2ffff10ef7a4d4243e6",
  "./startup37.js?v=2.3.41": "46489fd0310c9d0615b883146df69c2ebfc7dbc534041928c07f8a0bd031fda6",
  "./game.js?v=2.3.41": "a4d7b3def710dcc928aac6b6712dd9bba17ed4a46a023ee2ba7ff541a8675f85"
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
