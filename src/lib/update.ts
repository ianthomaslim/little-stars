/**
 * New versions. They are fetched in the background, and the page has to load
 * again to show one. That must never happen while she is playing, so it waits
 * for the start screen, or for the app to be out of sight with no game open.
 * If neither comes, the new version is simply there the next time.
 *
 * Until then the new version is not in charge yet either (see sw.ts): once it
 * is, the files of the old one are gone, and with them the voice of every
 * game that was not opened before.
 */
import { useSyncExternalStore } from 'react'
import { TAKES_TURNS, TAKE_OVER } from './takeover'

/** Where she is: before "play" is tapped, in a game, or anywhere in between. */
export type Moment = 'start' | 'playing' | 'between'

export const mayReload = (moment: Moment, hidden: boolean): boolean =>
  moment === 'start' || (moment === 'between' && hidden)

/** An installed app can stay open for days, so it also looks for a new version when it comes back into sight. */
const LOOK_AGAIN_MS = 60 * 60 * 1000

let moment: Moment = 'start'
let ready: ServiceWorker | null = null
/** Another version is in charge already, for example because of a second window: the files of this one are gone. */
let outdated = false

function changeIfFree(): void {
  if (outdated && moment !== 'playing') {
    outdated = false
    window.location.reload()
  } else if (ready && mayReload(moment, document.visibilityState === 'hidden')) {
    ready.postMessage(TAKE_OVER)
    ready = null
  }
}

export function nowAt(next: Moment): void {
  moment = next
  changeIfFree()
}

/** Whether the whole app is on the device yet. 'unknown' where it is not kept at all, or before that is clear. */
export type Kept = 'unknown' | 'fetching' | 'all' | 'failed'

let kept: Kept = 'unknown'
const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useKept(): Kept {
  return useSyncExternalStore(subscribe, () => kept)
}

/** A worker is only ever active once every file is stored. */
export function keptNow({ active, waiting, installing }: Partial<ServiceWorkerRegistration>): Kept {
  return active || waiting ? 'all' : installing ? 'fetching' : 'failed'
}

export function keepUpToDate(): void {
  const workers = navigator.serviceWorker as ServiceWorkerContainer | undefined
  if (!workers || !import.meta.env.PROD || import.meta.env.MODE === 'single') return
  void window.caches?.open(TAKES_TURNS).catch(() => {})
  let inCharge = workers.controller
  workers.addEventListener('controllerchange', () => {
    // The very first one takes nothing away.
    outdated = inCharge !== null
    inCharge = workers.controller
    changeIfFree()
  })

  const start = async () => {
    const registration = await workers.register('./sw.js', { scope: './' })
    const look = () => {
      kept = keptNow(registration)
      listeners.forEach((listener) => listener())
      if (!registration.waiting || !workers.controller) return
      ready = registration.waiting
      changeIfFree()
    }
    const follow = () => registration.installing?.addEventListener('statechange', look)
    look()
    follow()
    registration.addEventListener('updatefound', follow)
    let looked = Date.now()
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || Date.now() - looked < LOOK_AGAIN_MS) return
      looked = Date.now()
      void registration.update().catch(() => {})
    })
  }
  document.addEventListener('visibilitychange', changeIfFree)
  void start().catch(() => {})
}
