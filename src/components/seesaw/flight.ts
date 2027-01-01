/** How things on and around the seesaw get from one place to another: in a little arc, from where they were. */
import { calm } from '../../lib/hooks'

/** How long something is in the air. */
export const FLY_MS = 480

/** Where something was on the screen, and how wide it was there. */
export type Spot = { x: number; y: number; wide: number }

export function spotOf(el: HTMLElement | null | undefined): Spot | null {
  if (!el) return null
  const box = el.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2, wide: el.offsetWidth }
}

/** The part of a piece that hops and shakes, inside the part that flies. */
export const bobOf = (el: HTMLElement | null | undefined): HTMLElement | null =>
  el?.querySelector<HTMLElement>('.seesaw-bob') ?? null

/**
 * Lets something that has just appeared come flying from where it was.
 * `tipped` says how far the seat it lands on is tipped at the moment, in
 * degrees: the way there has to be reckoned on a plank that is not level.
 * Returns how to call it off.
 */
export function flyFrom(
  me: HTMLElement | null,
  from: Spot | null | undefined,
  tipped?: () => number,
): (() => void) | undefined {
  const to = spotOf(me)
  if (!me || !from || !to || calm()) return
  const turn = (-(tipped?.() ?? 0) * Math.PI) / 180
  const [x, y] = [from.x - to.x, from.y - to.y]
  me.style.setProperty('--dx', `${x * Math.cos(turn) - y * Math.sin(turn)}px`)
  me.style.setProperty('--dy', `${x * Math.sin(turn) + y * Math.cos(turn)}px`)
  me.style.setProperty('--grow', String(from.wide / Math.max(1, to.wide)))
  me.dataset.flying = ''
  const over = setTimeout(() => delete me.dataset.flying, FLY_MS + 400)
  return () => {
    clearTimeout(over)
    delete me.dataset.flying
  }
}
