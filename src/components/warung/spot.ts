/** Things that move from one place to another: where they were, and the slide from there. */
import { useLayoutEffect, type RefObject } from 'react'
import { calm } from '../../lib/hooks'

/** Where something was on the screen, and how wide. */
export type Spot = { x: number; y: number; wide: number }
export const spotOf = (el: Element): Spot => {
  const box = el.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2, wide: box.width }
}

const SLIDE_MS = 360

/** It is in its new place already, and is seen to slide there from where it was. */
export function useSlide(el: RefObject<HTMLElement | null>, from: Spot | null | undefined) {
  useLayoutEffect(() => {
    const me = el.current
    if (!me || !from || calm()) return
    const to = spotOf(me)
    const start = `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.wide / Math.max(1, to.wide)})`
    me.animate?.([{ transform: start }, { transform: 'none' }], {
      duration: SLIDE_MS,
      easing: 'cubic-bezier(0.25, 0.9, 0.35, 1)',
    })
  }, [el, from])
}
