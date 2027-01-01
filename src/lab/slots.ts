/** Places beside each other on a set, wide for a big thing and narrow for a small one, so that nothing overlaps. */
import { about } from '../data/lab'
import type { Thing } from '../games/lab'

export type Slot = { /** The middle, in units of the set. */ x: number; size: number }

/** `largest` is how wide a thing of ordinary size may be, where there is room. */
export function slotsFor(things: Thing[], from: number, to: number, largest: number): Slot[] {
  const sizes = things.map(({ id }) => about(id).size ?? 1)
  // A small thing gets a place that is wide enough to be seen as one.
  const widths = sizes.map((size) => Math.max(size, 0.8))
  const unit = (to - from) / widths.reduce((sum, width) => sum + width, 0)
  let left = from
  return sizes.map((size, i) => {
    const x = left + (widths[i] * unit) / 2
    left += widths[i] * unit
    return { x: Math.round(x), size: Math.round(size * Math.min(largest, unit * 0.96)) }
  })
}
