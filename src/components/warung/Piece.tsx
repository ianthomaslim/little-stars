/** A note or a coin that she can tap, or carry with one finger. When it changes places, it slides there from where it was. */
import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import type { Money } from '../../data/warung'
import { unlockAudio } from '../../lib/sfx'
import { moneyName } from './beads'
import { MoneyArt } from './MoneyArt'
import { spotOf, useSlide, type Spot } from './spot'
import { holdOn } from '../../lib/hold'

/** A finger that has gone this far is carrying it and not tapping it. */
const DRAGGED = 10
/** Let go this close to where it began, it was a tap after all: small fingers are never quite still. */
const NEARLY_STILL = 22

type Props = {
  money: Money
  from?: Spot | null
  className?: string
  style?: CSSProperties
  /** Tapped. */
  onTap: (from: Spot) => void
  /** Let go of somewhere else. */
  onDrop: (at: Spot) => void
  label?: string
  children?: ReactNode
}

export function Piece({ money, from, className = '', style, onTap, onDrop, label, children }: Props) {
  const el = useRef<HTMLButtonElement>(null)
  const held = useRef<{ pointer: number; x: number; y: number; moved: boolean; far: boolean } | null>(null)
  /** What the finger did was settled when it let go: the click that comes after it counts no more. */
  const settled = useRef(false)

  useSlide(el, from)

  const grab = (e: PointerEvent<HTMLButtonElement>) => {
    unlockAudio()
    settled.current = false
    if (!e.isPrimary) return
    holdOn(e.currentTarget, e.pointerId)
    held.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: false, far: false }
  }
  const carry = (e: PointerEvent<HTMLButtonElement>) => {
    const h = held.current
    if (!h || h.pointer !== e.pointerId) return
    const [x, y] = [e.clientX - h.x, e.clientY - h.y]
    if (!h.moved && Math.hypot(x, y) <= DRAGGED) return
    h.moved = true
    h.far = Math.hypot(x, y) > NEARLY_STILL
    const me = e.currentTarget
    me.dataset.carried = ''
    // Under a finger it would not be seen: it goes a little above it.
    const lift = e.pointerType === 'mouse' ? 0 : me.offsetHeight * 0.45
    me.style.transform = `translate(${x}px, ${y - lift}px) scale(1.08)`
  }
  const letGo = (e: PointerEvent<HTMLButtonElement>) => {
    const h = held.current
    if (!h || h.pointer !== e.pointerId) return
    held.current = null
    if (!h.moved) return
    settled.current = true
    const me = e.currentTarget
    const spot = spotOf(me)
    delete me.dataset.carried
    me.style.transform = ''
    if (e.type !== 'pointerup') return
    if (h.far) onDrop(spot)
    else onTap(spot)
  }

  return (
    <button
      ref={el}
      className={`warung-piece ${money[0] === 'c' ? 'is-coin' : 'is-note'} ${className}`}
      style={style}
      aria-label={label ?? moneyName(money)}
      onPointerDown={grab}
      onPointerMove={carry}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onClick={(e) => {
        if (!settled.current) onTap(spotOf(e.currentTarget))
        settled.current = false
      }}
    >
      <MoneyArt money={money} />
      {children}
    </button>
  )
}

/** The same on its way into the cash box, where nobody can take it any more. */
export function Flown({ money, from }: { money: Money; from: Spot | null }) {
  const el = useRef<HTMLSpanElement>(null)
  useSlide(el, from)
  return (
    <span ref={el} className="warung-flown" aria-hidden="true">
      <MoneyArt money={money} />
    </span>
  )
}
