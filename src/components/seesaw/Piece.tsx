/**
 * Something she can tap, or carry to the seesaw with one finger. When it
 * changes places it flies there from where it was.
 */
import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { unlockAudio } from '../../lib/sfx'
import { flyFrom, spotOf, type Spot } from './flight'
import { holdOn } from '../../lib/hold'

/** A finger that has gone this far is carrying the thing and not tapping it. */
const DRAGGED = 10
/** Let go this close to where it began, it was a tap after all: small fingers are never quite still, and the browser sends no click then. */
const NEARLY_STILL = 24

type FlyingProps = { from?: Spot | null; tipped?: () => number; className?: string; children: ReactNode }

/** Only flies, and cannot be touched: a single block on its way to the pile. */
export function Flying({ from, tipped, className = '', children }: FlyingProps) {
  const el = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => flyFrom(el.current, from, tipped), [from, tipped])
  return (
    <span className={`seesaw-flying ${className}`} ref={el}>
      <span className="seesaw-bob">{children}</span>
    </span>
  )
}

/** The finger that is carrying something: there is never more than one. */
let carrying: number | null = null

type PieceProps = FlyingProps & {
  label: string
  style?: CSSProperties
  onTap?: (el: HTMLElement) => void
  /** Let go of somewhere. Without this it cannot be carried. */
  onDrop?: (at: Spot) => void
  /** It has just been lifted: the finger carries it now. */
  onLift?: () => void
  /** The finger is gone, after `onDrop` or `onTap`, or because the device took the touch away. */
  onRelease?: () => void
  /** It cannot be carried, but the finger went away from it all the same. */
  onPull?: (el: HTMLElement) => void
  hold?: (el: HTMLButtonElement | null) => void
  /** Lies on top of it: the hand, or a flag. */
  over?: ReactNode
}

export function Piece({
  label,
  from,
  tipped,
  className = '',
  style,
  onTap,
  onDrop,
  onLift,
  onRelease,
  onPull,
  hold,
  over,
  children,
}: PieceProps) {
  const el = useRef<HTMLButtonElement | null>(null)
  const held = useRef<{ pointer: number; x: number; y: number; lift: number; moved: boolean; far: boolean } | null>(
    null,
  )
  /** The finger has moved, and what that means was settled when it let go: a click that comes after it counts no more. */
  const settled = useRef(false)
  useLayoutEffect(() => flyFrom(el.current, from, tipped), [from, tipped])
  useLayoutEffect(
    () => () => {
      if (held.current?.pointer === carrying) carrying = null
    },
    [],
  )

  const grab = (e: PointerEvent<HTMLButtonElement>) => {
    unlockAudio()
    settled.current = false
    // A first finger on the screen means that nothing is being carried any more, whatever became of the last one.
    if (carrying !== null && !e.isPrimary) return
    holdOn(e.currentTarget, e.pointerId)
    if (onDrop) carrying = e.pointerId
    const lift = e.pointerType === 'mouse' ? 0 : e.currentTarget.offsetHeight * 0.4
    held.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, lift, moved: false, far: false }
  }

  const carry = (e: PointerEvent<HTMLButtonElement>) => {
    const h = held.current
    if (!h || h.pointer !== e.pointerId) return
    const [x, y] = [e.clientX - h.x, e.clientY - h.y]
    if (!h.moved && Math.hypot(x, y) <= DRAGGED) return
    if (!h.moved && onDrop) onLift?.()
    h.moved = true
    h.far = Math.hypot(x, y) > NEARLY_STILL
    if (!onDrop) return
    const me = e.currentTarget
    me.dataset.carried = ''
    me.closest<HTMLElement>('.seesaw-front')?.setAttribute('data-carrying', '')
    // On a plank that is tipped, the way there is a little turned.
    const turn = tipped?.() ?? 0
    me.style.transform = `rotate(${-turn}deg) translate(${x}px, ${y - h.lift}px) rotate(${turn}deg) scale(1.06)`
  }

  const letGo = (e: PointerEvent<HTMLButtonElement>) => {
    const h = held.current
    if (!h || h.pointer !== e.pointerId) return
    held.current = null
    if (onDrop) carrying = null
    if (!h.moved) return
    settled.current = true
    const me = e.currentTarget
    const spot = spotOf(me)
    delete me.dataset.carried
    me.closest<HTMLElement>('.seesaw-front')?.removeAttribute('data-carrying')
    if (e.type === 'pointerup') {
      if (!h.far) onTap?.(me)
      else if (!onDrop) onPull?.(me)
      else if (spot) onDrop(spot)
    }
    if (onDrop) onRelease?.()
    // Taken or not, it lies in its place again: if it was taken, another picture of it is on its way already.
    me.style.transform = ''
  }

  return (
    <button
      className={`seesaw-piece ${className}`}
      style={style}
      ref={(node) => {
        el.current = node
        hold?.(node)
      }}
      aria-label={label}
      onPointerDown={grab}
      onPointerMove={carry}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onClick={(e) => {
        if (!settled.current) onTap?.(e.currentTarget)
        settled.current = false
      }}
    >
      <span className="seesaw-bob">{children}</span>
      {over}
    </button>
  )
}
