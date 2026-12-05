const VERSION = '2.3.79';
const scope = new URL(self.registration.scope);
const prefix = 'mini-arcade-v1:' + scope.pathname + ':';
const CACHE = prefix + VERSION;
const DIGESTS = {
  "./arcade-menu.js?v=2.3.79": "d87be907c79c4eab506dd2ec8526d5dfef661a105ffe38aa58b95e1acf144a68",
  "./arcade-appearance.css?v=2.3.79": "ece5c7980fec052bf1b0b3c4050915d070c5299680f4539cf0328340c1db40fc",
  "./arcade-appearance.js?v=2.3.79": "ffcf9e2858c74ec7aec80ca4eb436c3f67dabacc4b7141807da3a6c2cbf22a6d",
  "./authority-config.js": "a2f816e0dc936c904a0a45325e7411d5977aaf45233d5c3c78794ece9d79a8e0",
  "./authority-client.js": "7f9c71d39726f12df1ed9815e446d6b73b70272ac10b1597e800f0cbc5b5d1f3",
  "./trust-view.js": "7e0feeab0cd063eb21a9df6551613e48bd82c9601aa4484312abdbff916e340b",
  "./shadow-view.js": "0b0ea30a9a34756f68c3cd6c734203cd27e7f268748aeb1af1c51afc8a6ede79",
  "./arena-view.js": "f09bf69cc9c33782b3c885600d6b69642cccec33ba6833add7a6b73ed495c01a",
  "./arena-online.js": "b9b7dcf46900e5ff0c3d459cfc604243af4fe50eff0917148bce28e00a3a344e",
  "./pixel-view.js": "cc089434ddda213377fdaaf4342546068d7626a15d5790ae25a45ea662ecfb27",
  "./shadow-online.js": "f88eb5d29c863c4364fab1a9618e2fca1478951221288b8450d5ebc414a8f1d4",
  "./trust-online.js": "497026c2c25211a09512f8463d18b33faf2f0194bb03bf33e8551d45c2188de4",
  "./match-network.js": "d5b3fa7892b31b9015f821c345146ce131ca8ba60d7325b6ba9b5eff5a5e39a0",
  "./pixel-online.js": "c7b2dbaa7b083ead96a371d0235ea4223b56e963e63d50e14c2be1bfe8656f15",
  "./online.js": "7fb9086d057f0ac3c3c73cc01220b31fdbf3b06fc28d10a01f647e6b31238eff",
  "./rtc-online.js": "dac96fc67453125fb25024032cd1bded6ec90430b573b0c204b1522facf2cec4",
  "./lobby.js": "ef66e37ee9e4acad3c298b75d54828807a2e1c2eccabd19be2b7ed83e6980d5c",

  "./index.html": "9b48f1b306f5fc40c33474df8ddbb66ab00775454d1694a4aca8c53e3a5bedcf",
  "./pixel-rush.html": "d02f2a420b4a09a4a792d89867cbfa678e654a6e5745e2f4639e3d1c7c874d2b",
  "./characters.html": "c1671f772d37e7ef593f6b420028357f73cdd5f4cbf70f24156a6f052a1ac972",
  "./repair.html": "ca18aed493055979031e944e1179b25ba85f98b35f65742d245066759ec4d6fb",
  "./pixel-rush-menu.webp": "08f942bb4e15c5cc3030fc0eda5978484d832a747298586ddc271da984aebec1",
  "./manifest.json": "273040fbbe9d504e98cf75e7b57c49d14a72e26f763617ae62402cb1538d1c2f",
  "./icon-192.png": "e9a5d552266a64db0c75beddcbb83b1344394170ef84cd5257e9d7349493e4d4",
  "./icon-512.png": "80dbdba41e4aa91bee83986037ccebf83367533def6bdd0e34db63c6bb043957",
  "./pixel-rush.css?v=2.3.79": "61cf419280ea68bf1fc72bc28cecc278d15875765dfff9293b8f72ea8440681d",
  "./arcade.js?v=2.3.79": "5940fe3abd0d1dd7a1fb8f7effaf801d18ca715015881165e35ef9fba1d956f6",
  "./arcade-preferences.js?v=2.3.79": "c41a85507d4607bcb48c7a117640e68476e8b4f3769d0a21413c827c74fa37d4",
  "./startup37.js?v=2.3.79": "640a229ca2bacfb0308fdb39acac73406a0897d1eccb3de14cc1cc2416007a52",
  "./game.js?v=2.3.79": "583114d3dedc45631d779ac2aa919660912bccc6e8bbf1e1633281e6bd9dbde7"
};
const urlFor = (path) => new URL(path, scope).href;
const assets = new Map(Object.entries(DIGESTS).map(([path, digest]) => [urlFor(path), digest]));
const shell = urlFor('./index.html');
const pixelShell = urlFor('./pixel-rush.html');
const characterShell = urlFor('./characters.html');
const repairShell = urlFor('./repair.html');
const gameScript = urlFor('./game.js?v=' + VERSION);
const gameRepair = gameScript + '&repair=1';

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
  // Bound concurrent response cloning and digest buffers. Keep the complete
  // verification barrier before writing any entries to the release cache.
  const entries = [...assets];
  const responses = [];
  const concurrency = 4;
  for (let offset = 0; offset < entries.length; offset += concurrency) {
    const batch = await Promise.all(entries.slice(offset, offset + concurrency)
      .map(async ([url, expected]) => [url, await verifiedResponse(url, expected)]));
    responses.push(...batch);
  }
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
async function repairGameScript() {
  try {
    const response = await verifiedResponse(gameRepair, assets.get(gameScript));
    const cache = await caches.open(CACHE);
    await cache.put(gameScript, response.clone()).catch(() => {});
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
  } else if (url.href === gameRepair) {
    event.respondWith(repairGameScript());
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
