/** The noises of the town: the telephone, and everybody's car. */
import type { HelperId } from '../../data/helpers'
import { calm } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'

/** How long a car takes to get there, and how long the helper needs to get out. */
export const DRIVE_MS = 1500
export const OUT_MS = 500

export function ring(later: (fn: () => void, ms: number) => void): void {
  for (const ms of [0, 130, 260, 620, 750, 880]) later(() => sfx.bell(ms % 260 === 0 ? 5 : 4), ms)
}

/** The fire engine, the ambulance and the police say nee-naw; the others hum, and toot when they are there. */
export function driveNoise(who: HelperId, later: (fn: () => void, ms: number) => void): void {
  if (['firefighter', 'doctor', 'police'].includes(who)) for (const ms of [0, 420, 840]) later(() => sfx.siren(), ms)
  else {
    sfx.zoom()
    later(() => sfx.honk(), DRIVE_MS - 150)
  }
}
export const driveMs = (): number => (calm() ? 300 : DRIVE_MS)
