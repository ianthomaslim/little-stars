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
      if (!registration.waiting || !workers.controller) return
      ready = registration.waiting
      changeIfFree()
    }
    look()
    registration.addEventListener('updatefound', () => registration.installing?.addEventListener('statechange', look))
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
