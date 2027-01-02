/** Tracks how long this sitting has lasted, for the optional "time for a break" screen. */
import { getState } from './store'

/** Away for this long is a break too: what comes after it is a new sitting. */
const NEW_SITTING_MS = 10 * 60_000
/** Where the sitting is noted when the app goes out of sight: closing it and opening it again is no way round the break. */
const KEY = 'little-stars/sitting'

let startedAt = Date.now()
let leftAt: number | null = null

/** A new sitting, whatever was before. */
export function startSession(): void {
  startedAt = Date.now()
  note()
}

/** The app has just been opened: the sitting goes on that was broken off a moment ago, or a new one begins. */
export function openSession(): void {
  const now = Date.now()
  startedAt = now
  try {
    const { played, at } = JSON.parse(localStorage.getItem(KEY) ?? '{}') as { played?: number; at?: number }
    // A clock that was changed in between must not keep her out.
    if (typeof played === 'number' && typeof at === 'number' && played > 0 && at <= now && now - at < NEW_SITTING_MS)
      startedAt = now - played
  } catch {
    // Not to be read: a new sitting.
  }
}

function note(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ played: Date.now() - startedAt, at: Date.now() }))
  } catch {
    // Storage is full or switched off: closing the app then begins a new sitting.
  }
}

export function breakDue(): boolean {
  const minutes = getState().settings.breakMins
  return minutes > 0 && Date.now() - startedAt >= minutes * 60_000
}

/** The app went out of sight, or came back: only the time she is here counts. */
export function awayOrBack(away: boolean): void {
  if (away) {
    if (leftAt === null) note()
    leftAt ??= Date.now()
  } else if (leftAt !== null) {
    const gone = Date.now() - leftAt
    leftAt = null
    startedAt = gone >= NEW_SITTING_MS ? Date.now() : startedAt + gone
  }
}

export function timeOnlyInSight(): void {
  document.addEventListener('visibilitychange', () => awayOrBack(document.visibilityState === 'hidden'))
  window.addEventListener('pagehide', () => awayOrBack(true))
  window.addEventListener('pageshow', () => awayOrBack(document.visibilityState === 'hidden'))
}
