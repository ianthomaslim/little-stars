/** Tracks how long this sitting has lasted, for the optional "time for a break" screen. */
import { getState } from './store'

let startedAt = Date.now()

export function startSession(): void {
  startedAt = Date.now()
}

export function breakDue(): boolean {
  const minutes = getState().settings.breakMins
  return minutes > 0 && Date.now() - startedAt >= minutes * 60_000
}
