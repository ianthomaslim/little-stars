/** Wrong tries at the grown-ups' gate. They are remembered while the app is open, also when the gate is closed in between. */
const TRIES = 3
const FIRST_WAIT_MS = 20_000
const LONGEST_WAIT_MS = 5 * 60_000

let wrong = 0
let until = 0

/** After every third wrong try there is a wait, each time twice as long. */
export function addWrongTry(now: number): void {
  wrong++
  if (wrong % TRIES === 0) until = now + Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** (wrong / TRIES - 1))
}

export function forgetWrongTries(): void {
  wrong = 0
  until = 0
}

/** How long it still has to be left alone, in ms. */
export const waitLeft = (now: number): number => Math.max(0, until - now)
