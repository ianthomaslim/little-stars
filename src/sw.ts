/**
 * Keeps the whole app on the device, so that every game works with no
 * connection. The list of files is filled in when the app is built.
 */
import { cacheNames, clientsClaim } from 'workbox-core'
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
  type PrecacheEntry,
} from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope

const files = self.__WB_MANIFEST as PrecacheEntry[]

const AT_ONCE = 12

/**
 * Workbox stores the files one after another, which takes minutes for some
 * six hundred small ones. This fetches several at a time, from the other end
 * of the list, and Workbox passes over what it finds stored already. Only
 * files with their contents in their name are fetched here: one of those can
 * never be out of date. Whatever fails is left for Workbox to try again.
 */
async function fetchAhead(): Promise<void> {
  const cache = await caches.open(cacheNames.precache)
  const stored = new Set((await cache.keys()).map((request) => request.url))
  const left = files
    .filter((file) => !file.revision)
    .map((file) => new URL(file.url, self.location.href).href)
    .filter((url) => !stored.has(url))
  const fetchSome = async () => {
    for (let url = left.pop(); url; url = left.pop()) {
      if (await cache.match(url)) continue
      const response = await fetch(url, { credentials: 'same-origin' })
      if (response.ok) await cache.put(url, response)
    }
  }
  await Promise.allSettled(Array.from({ length: AT_ONCE }, fetchSome))
}

self.addEventListener('install', (event) => {
  event.waitUntil(fetchAhead().catch(() => {}))
})

void self.skipWaiting()
clientsClaim()
precacheAndRoute(files)
cleanupOutdatedCaches()
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))
