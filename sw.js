const VERSION = '2.3.39';
const scope = new URL(self.registration.scope);
const prefix = 'mini-arcade-v1:' + scope.pathname + ':';
const CACHE = prefix + VERSION;
const DIGESTS = {
  "./authority-config.js": "a2f816e0dc936c904a0a45325e7411d5977aaf45233d5c3c78794ece9d79a8e0",
  "./authority-client.js": "a7559e060a1cb32d434e49d2145cd2dc8e156fcb15c67e12e05708bc92a80c18",
  "./trust-view.js": "02cd5abcd2057d357b6cdba60c96cd8285e0f7c5a990d5168259615573ebb5ea",
  "./shadow-view.js": "bf81b4e3666ac6b21001c0c5707456d8b6b6a84707aac7ca5ed9a9e6b1354479",
  "./arena-view.js": "dad4e3a742d05fa8273490db86552a002f03e4746b99b5a11bcb51bb09a8f0c2",
  "./arena-online.js": "79eba809860180b48b155c044094a91e1364e603f91822be350a294aa7ac2f9e",
  "./pixel-view.js": "60eb32c83194e45a37f6c5f12b0e463767d5e27ad4e0b0ea135aeb3c3275df8f",
  "./shadow-online.js": "f88eb5d29c863c4364fab1a9618e2fca1478951221288b8450d5ebc414a8f1d4",
  "./trust-online.js": "497026c2c25211a09512f8463d18b33faf2f0194bb03bf33e8551d45c2188de4",
  "./match-network.js": "d5b3fa7892b31b9015f821c345146ce131ca8ba60d7325b6ba9b5eff5a5e39a0",
  "./pixel-online.js": "99bbebada330f35d54235f12760ae59c41c06a3acb0f2d7f178942c997582f3f",
  "./online.js": "7fb9086d057f0ac3c3c73cc01220b31fdbf3b06fc28d10a01f647e6b31238eff",
  "./rtc-online.js": "c0161d0c6cb4dddf22a016c699c9f6125522ac822586dd36350f02203add39c1",
  "./lobby.js": "1a0761f195b1e561e7815405dc3d06bbea0336e96aee382a50af90f685fab5b1",

  "./index.html": "fa536d1a68f744dc761ba2e77cac8920575c578da071b3e5a0c9e75b5197921b",
  "./pixel-rush.html": "f7fd4311adcae286efdf07d592404283a4d0024898cfd74373e2c75421d5b5af",
  "./characters.html": "f6b50ae48c0e4074104718916bbf819c8bd593d09dce46bd0048bad445c17e33",
  "./repair.html": "85f06fed766ae00a0057d2ec8abfedfa5e9d5716938be008cfc8c6dc490ad287",
  "./manifest.json": "273040fbbe9d504e98cf75e7b57c49d14a72e26f763617ae62402cb1538d1c2f",
  "./icon-192.png": "e9a5d552266a64db0c75beddcbb83b1344394170ef84cd5257e9d7349493e4d4",
  "./icon-512.png": "80dbdba41e4aa91bee83986037ccebf83367533def6bdd0e34db63c6bb043957",
  "./pixel-rush.css?v=2.3.39": "c60d8172313ac3ff56153650d724a53d073f21a46ca14278acb49d481b5c862e",
  "./arcade.js?v=2.3.39": "d762df26e36bf03d6e69287162638c30c968d5687bb9791bc246e6886f90c114",
  "./arcade-preferences.js?v=2.3.39": "f7df8070c2006e985bf4c65258fbb6269a9678415e37f2ffff10ef7a4d4243e6",
  "./startup37.js?v=2.3.39": "3675992af7ebf3cd2e6b2278abfe695efb1f6453775a56de41f9f60d12c644ec",
  "./game.js?v=2.3.39": "e14726335128f8ed8340c362c741ad6d04d54bcb832939eda7a08dd698520bdb"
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
