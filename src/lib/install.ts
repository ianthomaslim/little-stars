/**
 * Putting the app on the home screen. Some browsers (Chrome and Edge, on
 * Android and on a computer) let a page offer this itself; they say so with
 * an event, which is kept here until a grown-up taps the button. On an
 * iPhone or iPad there is no such offer: it is done from Safari's Share menu.
 */
import { useSyncExternalStore } from 'react'

/** The browser's offer to install, as far as this app needs it. */
type InstallOffer = Event & { prompt: () => Promise<unknown> }

let offer: InstallOffer | null = null
const listeners = new Set<() => void>()
const changed = () => listeners.forEach((listener) => listener())

window.addEventListener('beforeinstallprompt', (event) => {
  offer = event as InstallOffer
  changed()
})
window.addEventListener('appinstalled', () => {
  offer = null
  changed()
})

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** True when the browser has offered to install the app and a button can do it. */
export function useCanInstall(): boolean {
  return useSyncExternalStore(subscribe, () => offer !== null)
}

/** Shows the browser's own "install" question. */
export async function install(): Promise<void> {
  const mine = offer
  if (!mine) return
  try {
    await mine.prompt()
  } catch {
    // Already shown once, or not allowed just now: the menu still works.
  }
  // An offer can be used only once.
  offer = null
  changed()
}

/** True when the app was opened from the home screen rather than in a browser tab. */
export function isInstalled(): boolean {
  const shown = (mode: string) => window.matchMedia?.(`(display-mode: ${mode})`).matches ?? false
  const ios = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return ios || shown('standalone') || shown('fullscreen') || shown('minimal-ui')
}

export type Device = 'ios' | 'android' | 'computer'

/** Which kind of device this is, for telling a grown-up where the install button is on it. */
export function deviceKind(): Device {
  const agent = navigator.userAgent
  // An iPad says it is a Mac, but a Mac has no touch screen.
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return 'ios'
  return /Android/.test(agent) ? 'android' : 'computer'
}

/** True in Safari on an iPhone or iPad, the only browser there that can add the app to the home screen from its Share menu. */
export function inSafari(): boolean {
  const agent = navigator.userAgent
  return (
    /Safari\//.test(agent) && !/CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|Line\/|WhatsApp|Telegram|GSA\//.test(agent)
  )
}
