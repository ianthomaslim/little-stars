/**
 * A tiny router. The current screen is kept in memory and mirrored to the URL
 * hash, so the device's Back button works and the app can be hosted from any
 * folder on any static host. Where the hash cannot be used (some embedded
 * previews), the app still moves between screens.
 */
import { useSyncExternalStore } from 'react'
import { GAME_IDS, type GameId } from '../data/games'
import { isPlace, type PlaceId } from '../data/places'
import { isToy, type ToyId } from '../data/toys'

export type Route =
  | { screen: 'home' }
  | { screen: 'play'; game: GameId }
  | { screen: 'stickers' }
  | { screen: 'scene'; place: PlaceId }
  | { screen: 'toys' }
  | { screen: 'toy'; toy: ToyId }
  | { screen: 'parents' }

const HOME: Route = { screen: 'home' }

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts[0] === 'play' && (GAME_IDS as readonly string[]).includes(parts[1])) {
    return { screen: 'play', game: parts[1] as GameId }
  }
  if (parts[0] === 'scene' && isPlace(parts[1])) return { screen: 'scene', place: parts[1] }
  if (parts[0] === 'stickers') return { screen: 'stickers' }
  if (parts[0] === 'toys') return { screen: 'toys' }
  if (parts[0] === 'toy' && isToy(parts[1])) return { screen: 'toy', toy: parts[1] }
  if (parts[0] === 'parents') return { screen: 'parents' }
  return HOME
}

let current: Route = parseRoute(window.location.hash)
/**
 * How many history entries we have added, so "home" can unwind instead of
 * piling them up. Each entry carries its own number: after the device's Back
 * button we are fewer steps from home than the screens we have opened.
 */
let depth = 0
const listeners = new Set<() => void>()

function same(a: Route, b: Route): boolean {
  if (a.screen === 'play' && b.screen === 'play') return a.game === b.game
  if (a.screen === 'scene' && b.screen === 'scene') return a.place === b.place
  if (a.screen === 'toy' && b.screen === 'toy') return a.toy === b.toy
  return a.screen === b.screen
}

function show(route: Route): void {
  if (same(route, current)) return
  current = route
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, () => current)
}

function clearHash(): void {
  try {
    window.history.replaceState(null, '', '#/')
  } catch {
    // Not allowed here: the screen in memory is what counts.
  }
}

export function go(path: `/${string}`): void {
  const before = window.location.hash
  try {
    window.location.hash = path
  } catch {
    // Not allowed here: carry on without a history entry.
  }
  if (window.location.hash !== before) {
    depth++
    try {
      window.history.replaceState({ depth }, '')
    } catch {
      // Not allowed here: then Back does not work either.
    }
  }
  show(parseRoute(path))
}

/** Shows another screen in place of this one, so that Back leads to where she was before both. */
export function goInstead(path: `/${string}`): void {
  try {
    window.history.replaceState({ depth }, '', `#${path}`)
  } catch {
    // Not allowed here: the screen in memory is what counts.
  }
  show(parseRoute(path))
}

export function goHome(): void {
  const steps = depth
  depth = 0
  show(HOME)
  if (steps > 0) window.history.go(-steps)
  else clearHash()
}

/** Called once at launch: always begin on the home screen. */
export function resetToHome(): void {
  depth = 0
  show(HOME)
  clearHash()
}

window.addEventListener('hashchange', () => {
  // The device Back button (or our own unwinding) moved the address: follow it.
  const steps = (window.history.state as { depth?: unknown } | null)?.depth
  depth = typeof steps === 'number' ? steps : 0
  show(parseRoute(window.location.hash))
})
