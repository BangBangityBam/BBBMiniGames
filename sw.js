const VERSION = '2.3.59';
const scope = new URL(self.registration.scope);
const prefix = 'mini-arcade-v1:' + scope.pathname + ':';
const CACHE = prefix + VERSION;
const DIGESTS = {
  "./arcade-appearance.css?v=2.3.59": "e4e2d19898611c2c6cd92b9dbe81bc875d5f60b8117156cbb56676c32e5b5fb2",
  "./arcade-appearance.js?v=2.3.59": "d864dd304c789cb04461e9eebd4119eae6869d07ee36cfb000d10d42d54da368",
  "./authority-config.js": "a2f816e0dc936c904a0a45325e7411d5977aaf45233d5c3c78794ece9d79a8e0",
  "./authority-client.js": "e788905775663ff009b82be6418afea20bcb305ec19d612934089affeabdb209",
  "./trust-view.js": "d30ef95e4215f7894ea1048c0daeabe70149f9164034e566a83077efd670be38",
  "./shadow-view.js": "6809264c54b1fe4ba9b2aae72fd387b9dd38835e4726d58a80503e6ac8c40243",
  "./arena-view.js": "feefb1b4992d8b5af8f597ef253b6291423a01e2aaddcffe89fa6ca26758807e",
  "./arena-online.js": "79eba809860180b48b155c044094a91e1364e603f91822be350a294aa7ac2f9e",
  "./pixel-view.js": "ae30f23cae8d2e39c85a2747c09af01168de0fde56124d2a6fa1a42b766af980",
  "./shadow-online.js": "f88eb5d29c863c4364fab1a9618e2fca1478951221288b8450d5ebc414a8f1d4",
  "./trust-online.js": "497026c2c25211a09512f8463d18b33faf2f0194bb03bf33e8551d45c2188de4",
  "./match-network.js": "d5b3fa7892b31b9015f821c345146ce131ca8ba60d7325b6ba9b5eff5a5e39a0",
  "./pixel-online.js": "2ba039e49548c38bb8c1015eb6648c0b6cb097aa86d8b8935b71a4504698626a",
  "./online.js": "7fb9086d057f0ac3c3c73cc01220b31fdbf3b06fc28d10a01f647e6b31238eff",
  "./rtc-online.js": "dac96fc67453125fb25024032cd1bded6ec90430b573b0c204b1522facf2cec4",
  "./lobby.js": "4746eee6aca0d1305fe077380fc42f45d27a324b3d5ae96f4c98aa682dad1073",

  "./index.html": "b0a4dcdc2ecfc07cfce1ec6e64ceafac8085a41f105f39f960219004d370623c",
  "./pixel-rush.html": "a6481342d6cbdc04c4a97b478d196639f1db7d07b8f37a00f46bc06d52fdec4c",
  "./characters.html": "1792b2f923b40d7309ca4401020af70be1136488884aebcb42d3ca813b4fcbf2",
  "./repair.html": "9ee938bdadd887eec90c504b97e7c0c04ef67b2420342bc9c447d6202f0e8caf",
  "./pixel-rush-menu.webp": "08f942bb4e15c5cc3030fc0eda5978484d832a747298586ddc271da984aebec1",
  "./manifest.json": "273040fbbe9d504e98cf75e7b57c49d14a72e26f763617ae62402cb1538d1c2f",
  "./icon-192.png": "e9a5d552266a64db0c75beddcbb83b1344394170ef84cd5257e9d7349493e4d4",
  "./icon-512.png": "80dbdba41e4aa91bee83986037ccebf83367533def6bdd0e34db63c6bb043957",
  "./pixel-rush.css?v=2.3.59": "b1ad9f1440fc400b7ceec77a240b765cde37a376bd195664e9d3a99134b9dded",
  "./arcade.js?v=2.3.59": "63186b44959e5b08e9f5252a2d2beb1d544312f43da2df60231e813168b65926",
  "./arcade-preferences.js?v=2.3.59": "7647e025c1fd664359280b382baec60c7ef8e43ced4555b21c9576fd36bff87a",
  "./startup37.js?v=2.3.59": "07d06747092f9cb4fce7085f07237be8d4156126a345c09dc8619d2ffb5818bb",
  "./game.js?v=2.3.59": "6f1a92a42c69098b3cb69fc1aaaa5512f66a5b9af0fb67160dac0e74cdf86aa3"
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
