/* EpiTrack service worker.
 * Keeps the app shell and its files on the device so the ward tablet can
 * open the app and work with no network.
 * The build replaces BUILD_ID and the asset list below.
 */

const BUILD_ID = 'polish-20261221'
const CACHE = `epitrack-${BUILD_ID}`
const CORE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/Icons/icon-192.png',
  '/Icons/icon-512.png',
  '/Icons/icon-maskable-512.png',
  '/Icons/apple-touch-icon.png',
  '/Icons/icon.svg',
]
const BUILD_ASSETS = [
  '/Assets/index-CyBcz1Hl.js',
  '/Assets/index-D4iYea4T.css',
  '/Assets/report-actions.js',
  '/Assets/report-actions.css',
  '/Assets/settings.js',
  '/Assets/epitrack-polish.css',
  '/Assets/epitrack-polish.js',
]
const PRECACHE = Array.from(new Set(CORE.concat(BUILD_ASSETS)))

const saveFile = async (cache, url) => {
  try {
    await cache.add(new Request(url, { cache: 'reload' }))
  } catch {
    // One more try: a ward link can drop a request.
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await cache.add(url).catch(() => {})
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      // Save the files one by one, so one failed file does not stop the rest.
      for (const url of PRECACHE) {
        await saveFile(cache, url)
      }
      await self.skipWaiting()
    }),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  )
})

const putInCache = (request, response) => {
  if (!response || (response.status !== 200 && response.type !== 'opaque')) return response
  const copy = response.clone()
  caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {})
  return response
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  // Page loads: try the network first, so a new version arrives at once.
  // With no network, open the saved copy.
  if (request.mode === 'navigate') {
    const network = fetch(request).then((response) => putInCache(request, response))
    const slowNetwork = new Promise((resolve) => setTimeout(() => resolve(null), 2500))
    event.respondWith(
      Promise.race([network, slowNetwork])
        .then((response) => response || caches.match('/index.html'))
        .catch(() => caches.match('/index.html')),
    )
    return
  }

  // Web fonts: show the saved copy and refresh it in the background.
  if (url.origin !== self.location.origin) {
    if (!/^https?:$/.test(url.protocol)) return
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request).then((response) => putInCache(request, response)).catch(() => cached)
        return cached || network
      }),
    )
    return
  }

  // App files: saved copy first, then network.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => putInCache(request, response))
    }),
  )
})
