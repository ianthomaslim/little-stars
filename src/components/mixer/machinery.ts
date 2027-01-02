/** How long the machine works, and what it sounds like. */
import { hiss, sfx } from '../../lib/sfx'

export const RUN_MS = 1250
/** How long the answers rest after a wrong one. */
export const NAP_MS = 1500

export function startMachine(later: (fn: () => void, ms: number) => void) {
  sfx.whirr(true)
  for (const ms of [180, 420, 660, 900]) {
    later(() => {
      sfx.clack(false)
      hiss([{ freq: 1500, to: 900, dur: 0.12, gain: 0.05, tight: 0.6 }])
    }, ms)
  }
}
export const cough = () => {
  sfx.puff()
  sfx.boing()
}
