/** Tracks how long this sitting has lasted, for the optional "time for a break" screen. */
import { getState } from './store'

/** Away for this long is a break too: what comes after it is a new sitting. */
const NEW_SITTING_MS = 10 * 60_000

let startedAt = Date.now()
let leftAt: number | null = null

export function startSession(): void {
  startedAt = Date.now()
}

export function breakDue(): boolean {
  const minutes = getState().settings.breakMins
  return minutes > 0 && Date.now() - startedAt >= minutes * 60_000
}

/** The app went out of sight, or came back: only the time she is here counts. */
export function awayOrBack(away: boolean): void {
  if (away) {
    leftAt ??= Date.now()
  } else if (leftAt !== null) {
    const gone = Date.now() - leftAt
    leftAt = null
    startedAt = gone >= NEW_SITTING_MS ? Date.now() : startedAt + gone
  }
}

export function timeOnlyInSight(): void {
  document.addEventListener('visibilitychange', () => awayOrBack(document.visibilityState === 'hidden'))
}
