/**
 * New versions. They are fetched in the background, and the page has to load
 * again to show one. That must never happen while she is playing, so it waits
 * for the start screen, or for the app to be out of sight with no game open.
 * If neither comes, the new version is simply there the next time.
 */
import { registerSW } from 'virtual:pwa-register'

/** Where she is: before "play" is tapped, in a game, or anywhere in between. */
export type Moment = 'start' | 'playing' | 'between'

export const mayReload = (moment: Moment, hidden: boolean): boolean =>
  moment === 'start' || (moment === 'between' && hidden)

/** An installed app can stay open for days, so it also looks for a new version when it comes back into sight. */
const LOOK_AGAIN_MS = 60 * 60 * 1000

let moment: Moment = 'start'
let waiting = false

function reloadIfFree(): void {
  if (!waiting || !mayReload(moment, document.visibilityState === 'hidden')) return
  waiting = false
  window.location.reload()
}

export function nowAt(next: Moment): void {
  moment = next
  reloadIfFree()
}

export function keepUpToDate(): void {
  let looked = Date.now()
  let registration: ServiceWorkerRegistration | undefined
  registerSW({
    immediate: true,
    onNeedReload: () => {
      waiting = true
      reloadIfFree()
    },
    onRegisteredSW: (_url, found) => {
      registration = found
    },
  })
  document.addEventListener('visibilitychange', () => {
    reloadIfFree()
    if (document.visibilityState !== 'visible' || Date.now() - looked < LOOK_AGAIN_MS) return
    looked = Date.now()
    void registration?.update().catch(() => {})
  })
}
