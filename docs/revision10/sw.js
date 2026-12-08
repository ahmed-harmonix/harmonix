// Harmonix revision site worker (revision10 mount).
// Navigation is network-first so a new build shows up immediately; the
// content-hashed assets are stale-while-revalidate so the site still opens offline.
const CACHE = 'harmonix-revision10-v1';
const SHELL = ['./', './index.html', './dev.js', './dev.html', './dev.css'];

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        for (const url of SHELL) {
            try { await cache.add(new Request(url, { cache: 'reload' })); } catch (e) { /* offline install */ }
        }
        try {
            const res = await fetch('./index.html', { cache: 'reload' });
            const html = await res.text();
            const refs = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1])
                .filter((u) => u.indexOf('./assets/') === 0);
            await Promise.all(refs.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
        } catch (e) { /* the shell above is still cached */ }
        await self.skipWaiting();
    })());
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
                if (fresh && fresh.ok) cache.put('./index.html', fresh.clone());
                return fresh;
            } catch (e) {
                return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
            }
        })());
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(req);
        const network = fetch(req).then((res) => {
            if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
            return res;
        }).catch(() => null);
        return hit || (await network) || Response.error();
    })());
});
