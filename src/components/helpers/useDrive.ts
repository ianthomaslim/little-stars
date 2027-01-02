/** Somebody drives up, stops, and gets out. */
import { useState } from 'react'
import type { HelperId } from '../../data/helpers'
import { calm, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { driveMs, driveNoise, OUT_MS } from './noises'
import { AWAY, before, type Spot } from './where'

export function useDrive() {
  const later = useLater()
  const [spot, setSpot] = useState<Spot>(AWAY)
  const [out, setOut] = useState(false)
  return {
    spot,
    out,
    later,
    drive: (who: HelperId, to: Spot, then: () => void) => {
      driveNoise(who, later)
      setSpot(before(to))
      // A moment later, so that the car is there before it moves.
      later(() => setSpot(to), 40)
      later(() => {
        setOut(true)
        sfx.hop(1)
      }, driveMs())
      later(then, driveMs() + (calm() ? 100 : OUT_MS))
    },
  }
}
