/* Keeps the whole app on the device, so it opens without a connection. tools/build-app.js fills in FILES and VERSION;
   VERSION comes from the files themselves, so a new build is picked up as an update and an unchanged one is not. */
const FILES=["fonts/fonts.css","fonts/oswald-latin.woff2","fonts/source-sans-3-greek.woff2","fonts/source-sans-3-latin.woff2","icons/apple-180.png","icons/favicon-64.png","icons/maskable-192.png","icons/maskable-512.png","icons/round-192.png","icons/round-512.png","./","manifest.webmanifest","pics/bar.webp","pics/beach.webp","pics/cabin.webp","pics/cyber.webp","pics/dungeon.webp","pics/gpc.webp","pics/library.webp","pics/lodge.webp","pics/neon.webp","pics/office.webp","pics/pool.webp","pics/roof.webp","pics/ship.webp","pics/space.webp","pics/tomb.webp","pics/train.webp","pics/water.webp"],VERSION='29560caf3f75',PRE='shuffleboard-physics-',CACHE=PRE+VERSION;
// all files or nothing: if one fails to load, the old version stays in charge
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
// other pages on the same address may keep caches of their own, so only this app's old ones go
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PRE)&&k!=CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// a new version waits until the page says so (its Update button), or until every window of the app has been closed
self.addEventListener('message',e=>{if(e.data=='update')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||/* the page keeps the rooms made in Blender and the music by itself */u.pathname.includes('/rooms/')||u.pathname.includes('/music/'))return;
 const here=new URL('./',location).pathname,page=r.mode=='navigate'&&(u.pathname==here||u.pathname==here+'index.html');
 e.respondWith(caches.open(CACHE).then(async c=>{const key=page?'./':r,hit=await c.match(key,{ignoreSearch:page});if(hit)return hit;
  const res=await fetch(r);/* the browser cleared the cache: put it back */if(res.ok&&u.pathname.startsWith(here))c.put(key,res.clone());return res}))});
