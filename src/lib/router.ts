/**
 * A tiny router. The current screen is kept in memory and mirrored to the URL
 * hash, so the device's Back button works and the app can be hosted from any
 * folder on any static host. Where the hash cannot be used (some embedded
 * previews), the app still moves between screens.
 */
import { useSyncExternalStore } from 'react'
import { GAME_IDS, type GameId } from '../data/games'

export type Route =
  { screen: 'home' } | { screen: 'play'; game: GameId } | { screen: 'stickers' } | { screen: 'parents' }

const HOME: Route = { screen: 'home' }

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts[0] === 'play' && (GAME_IDS as readonly string[]).includes(parts[1])) {
    return { screen: 'play', game: parts[1] as GameId }
  }
  if (parts[0] === 'stickers') return { screen: 'stickers' }
  if (parts[0] === 'parents') return { screen: 'parents' }
  return HOME
}

let current: Route = parseRoute(window.location.hash)
/** How many history entries we have added, so "home" can unwind instead of piling them up. */
let depth = 0
const listeners = new Set<() => void>()

function same(a: Route, b: Route): boolean {
  return a.screen === b.screen && (a.screen !== 'play' || (b.screen === 'play' && a.game === b.game))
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
  if (window.location.hash !== before) depth++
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
  const route = parseRoute(window.location.hash)
  if (route.screen === 'home') depth = 0
  show(route)
})
