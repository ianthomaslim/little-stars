/** Little movements that are played once, and where things are on the screen. */

export const calm = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/** Plays a movement from the start, also when it is still going. */
export function replay(el: HTMLElement | null | undefined, name: string): void {
  if (!el) return
  delete el.dataset[name]
  // Asking for the size makes the browser notice that it was gone.
  void el.offsetWidth
  el.dataset[name] = ''
}

/** How long something is in the air on its way to the basket. */
export const FLY_MS = 760

export type Spot = { x: number; y: number }

/** The middle of something on the screen. */
export function spotOf(el: Element | null | undefined): Spot | null {
  if (!el) return null
  const box = el.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}
