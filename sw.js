// Resolve assets relative to the Pages project, including /studyloop/.
// Only bundled images and fonts are cached. HTML and scripts load from the host.
const base = self.registration.scope
const bucket = 'studyloop-assets-v1:' + base
const assets = new Set([
  'lake.png', 'phone.png', 'icon.png', 'small.png',
  'DMSans_400Regular.ttf', 'DMSans_700Bold.ttf'
].map(file => new URL(file, base).href))

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || !assets.has(req.url)) return
  event.respondWith((async () => {
    let cache, stored
    try {
      cache = await caches.open(bucket)
      stored = await cache.match(req)
    } catch {}
    try {
      const response = await fetch(req)
      if (cache && response.ok && !response.redirected) {
        try { await cache.put(req, response.clone()) } catch {}
      }
      return response
    } catch (error) {
      if (stored) return stored
      throw error
    }
  })())
})
