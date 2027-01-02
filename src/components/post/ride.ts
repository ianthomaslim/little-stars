/** Moving over the street: Twinkle riding from door to door, and a parcel that is carried there with a finger. */
import { useLayoutEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { calm } from '../../lib/hooks'
import { unlockAudio } from '../../lib/sfx'
import { spotOf, type Spot } from '../warung/spot'
import { holdOn } from '../../lib/hold'

export { spotOf, type Spot }

export const RIDE_MS = 750

/** She is in her new place already, and is seen to ride there from where she was. */
export function useRide(el: RefObject<HTMLElement | null>, from: Spot | null) {
  useLayoutEffect(() => {
    const me = el.current
    if (!me || !from || calm()) return
    const to = spotOf(me)
    const start = `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.wide / Math.max(1, to.wide)})`
    me.animate?.([{ transform: start }, { transform: 'none' }], {
      duration: RIDE_MS,
      easing: 'cubic-bezier(0.45, 0.05, 0.35, 1)',
    })
  }, [el, from])
}

/** A finger that has gone this far is carrying it and not tapping it. */
const DRAGGED = 12
/** Let go this close to where it began, it was a tap after all. */
const NEARLY_STILL = 26

/** What she can carry: `onDrop` tells where it was let go. A tap is a click, as always. */
export function useCarry(onDrop: (x: number, y: number) => void) {
  const held = useRef<{ pointer: number; x: number; y: number; moved: boolean; far: boolean } | null>(null)
  /** What the finger did was settled when it let go: the click that comes after it counts no more. */
  const settled = useRef(false)

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    unlockAudio()
    settled.current = false
    if (!e.isPrimary) return
    holdOn(e.currentTarget, e.pointerId)
    held.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: false, far: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const h = held.current
    if (!h || h.pointer !== e.pointerId) return
    const [x, y] = [e.clientX - h.x, e.clientY - h.y]
    if (!h.moved && Math.hypot(x, y) <= DRAGGED) return
    h.moved = true
    h.far = Math.hypot(x, y) > NEARLY_STILL
    const me = e.currentTarget
    me.dataset.carried = ''
    me.style.transform = `translate(${x}px, ${y}px) scale(0.8)`
  }
  const letGo = (e: PointerEvent<HTMLElement>) => {
    const h = held.current
    if (!h || h.pointer !== e.pointerId) return
    held.current = null
    if (!h.moved) return
    settled.current = h.far
    const me = e.currentTarget
    delete me.dataset.carried
    me.style.transform = ''
    if (e.type === 'pointerup' && h.far) onDrop(e.clientX, e.clientY)
  }
  /** True when this click is only the end of a drag. */
  const wasDrag = () => {
    const was = settled.current
    settled.current = false
    return was
  }
  return { wasDrag, handlers: { onPointerDown, onPointerMove, onPointerUp: letGo, onPointerCancel: letGo } }
}
