const VERSION = '2.3.31';
const CACHE = 'pixel-rush-arcade-flat46-v' + VERSION;
const DIGESTS = {
  "./index.html": "909a91cafb50b3137e40367c528c99e36b4686dcdae95ed95d33dde6cf1e5e66",
  "./pixel-rush.html": "3cc5f5915fe0aff8c999ecce2556f90cbf1bc7945874cdc55fcffe2aa85b47e3",
  "./manifest.json": "d04687be7051fdc735bed0d90c3f0e6a752986057c0d8c13db2b0566fc9459de",
  "./icon-192.png": "e9a5d552266a64db0c75beddcbb83b1344394170ef84cd5257e9d7349493e4d4",
  "./icon-512.png": "80dbdba41e4aa91bee83986037ccebf83367533def6bdd0e34db63c6bb043957",
  "./startup37.js?v=2.3.31": "e9c78c351d2b76266a63ff2b53c1d788ecd8bd13adfeb7ceca66fdf5930ed587",
  "./game.js?v=2.3.31": "010cbc2b40dc2996a0b9f31e2f13f23241307a31d802b2749ba97b999f5575d6"
};
const scope = new URL(self.registration.scope);
const urlFor = path => new URL(path, scope).href;
const assets = new Map(Object.entries(DIGESTS).map(([path,digest]) => [urlFor(path),digest]));
const shell = urlFor('./index.html');
const pixelShell = urlFor('./pixel-rush.html');

async function fetchRelease() {
  const requestedVersion = new URL(self.location.href).searchParams.get('v');
  if (requestedVersion && requestedVersion !== VERSION) throw Error('Release mismatch');
  if (!requestedVersion && self.registration.active) {
    const known = await caches.keys();
    if (known.some(key => key.startsWith('pixel-rush-arcade-verified-'))) throw Error('Versioned update required');
  }
  const responses = await Promise.all([...assets].map(async ([url,expected]) => {
    const response = await fetch(url,{cache:'reload'});
    if (!response.ok) throw Error('Missing release asset');
    const bytes = await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
    const actual = Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
    if (actual !== expected) throw Error('Release asset mismatch');
    return [url,response];
  }));
  const alreadyCached = await caches.has(CACHE);
  const cache = await caches.open(CACHE);
  try {
    for (const [url,response] of responses) await cache.put(url,response);
  } catch (error) {
    if (!alreadyCached) await caches.delete(CACHE);
    throw error;
  }
}

self.addEventListener('install',event=>event.waitUntil(fetchRelease()));
self.addEventListener('message',event=>{
  if(event.data==='activate')event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await caches.open('pixel-rush-arcade-verified-' + VERSION);
  const keys = await caches.keys();
  await Promise.all(keys.filter(key=>(key.startsWith('pixel-rush-arcade-') || key.startsWith('mini-arcade-shell-'))
    &&key!==CACHE&&key!=='pixel-rush-arcade-verified-'+VERSION).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));

self.addEventListener('fetch',event=>{
  const request = event.request;
  const url = new URL(request.url);
  if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  if(request.mode==='navigate'){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(url.pathname === new URL(pixelShell).pathname || url.pathname === new URL('pixel-rush/',scope).pathname ? pixelShell : shell)).then(response=>response||Response.error()));
  }else if(assets.has(url.href)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(url.href)).then(response=>response||Response.error()));
  }else if(['game.js','startup37.js'].some(file=>url.pathname===new URL(file,scope).pathname)){
    event.respondWith(Response.error());
  }
});
