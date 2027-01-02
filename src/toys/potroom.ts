/** Where the pot stands on the screen, and how big it is there. */
import { ABOVE, TILT, type Place } from './potpaint'
import { kindOf, type Pot } from './pots'

/** On a shelf: as big as its place lets it be, but small pots are smaller than big ones. */
export function shelfRoom(w: number, h: number, pot: Pot): Place {
  const high = pot.h + ABOVE[kindOf(pot)] + TILT * pot.r[0]
  const unit = Math.min((h * 0.95) / high, (w * 0.96) / (Math.max(...pot.r) * 2), h * 0.86)
  return { x: w / 2, y: h * 0.99 - TILT * pot.r[0] * unit, unit }
}

export function roomFor(room: 'wheel' | 'kiln' | 'table', w: number, h: number, pot: Pot): Place {
  if (room === 'wheel') {
    // The highest pot there can be, and the wheel under it.
    const unit = Math.min(h / 1.44, w / 1.36)
    return { x: w / 2, y: h - Math.max(0.3 * unit, (h - 1.44 * unit) / 2 + 0.3 * unit), unit }
  }
  if (room === 'kiln') {
    const unit = Math.min(h / 2.12, w / 1.72)
    return { x: w / 2, y: h - Math.max(0.12 * unit, (h - 2.12 * unit) / 2 + 0.12 * unit), unit }
  }
  const widest = Math.max(...pot.r)
  const high = pot.h + ABOVE[kindOf(pot)] + TILT * pot.r[0] + 0.12
  const unit = Math.min((h * 0.8) / high, (w * 0.9) / (widest * 2 + 0.3), h / 1.2)
  return { x: w / 2, y: h * 0.84, unit }
}
