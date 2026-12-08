// Harmonix service worker: caches the whole app so it opens without a network.
const CACHE = 'harmonix-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

// Cache the shell, then the hashed JS/CSS that index.html points at, so the
// first visit is enough for the app to open offline.
async function precache() {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    try {
        const res = await fetch('./index.html', { cache: 'reload' });
        const html = await res.text();
        const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])
            .filter((u) => !/^(https?:|data:|#)/.test(u));
        await Promise.all(refs.map((u) => cache.add(new URL(u, self.registration.scope).href).catch(() => {})));
    } catch (e) { /* offline install: the shell above is still cached */ }
}

self.addEventListener('install', (event) => {
    event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    if (req.mode === 'navigate') {
        event.respondWith((async () => {
            const cache = await caches.open(CACHE);
            try {
                const fresh = await fetch(req);
                cache.put('./index.html', fresh.clone());
                return fresh;
            } catch {
                return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
            }
        })());
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
            const res = await fetch(req);
            if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
            return res;
        } catch {
            return (await cache.match(req)) || Response.error();
        }
    })());
});
