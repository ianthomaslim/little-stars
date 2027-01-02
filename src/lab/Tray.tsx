/** The enamel tray with the things to choose from. A thing is tapped, or carried over to the set and let go there. */
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { Hand } from '../components/Hand'
import { sfx, unlockAudio } from '../lib/sfx'
import type { Trying } from './useTrial'
import { useWiggle } from './useWiggle'
import { holdOn } from '../lib/hold'

/** Moved this far it is being carried, and no longer a tap. */
const DRAGGED = 10
/** A finger hides what is under it: what it carries is held a little above. */
const LIFT = 34

export type Choice = {
  label: string
  art: ReactNode
  /** Beside the others: 1 for most. */
  size?: number
}

type Props = {
  choices: Choice[]
  trying: Pick<Trying, 'can' | 'pick' | 'asleep' | 'lit' | 'tried' | 'solved'>
  /** Those that are not on the tray now: on their way, or in the set. */
  gone: (at: number) => boolean
  /** She has chosen it, and `from` is where it is at this moment. */
  onSend?: (at: number, from: DOMRect) => void
  className?: string
}

export function Tray({ choices, trying, gone, onSend, className = '' }: Props) {
  const { can, pick, asleep, lit, tried, solved } = trying
  const [held, setHeld] = useState<{ at: number; x: number; y: number; width: number } | null>(null)
  const wiggle = useWiggle()
  const tray = useRef<HTMLElement>(null)
  const clone = useRef<HTMLSpanElement>(null)
  const hold = useRef<{
    pointer: number
    at: number
    startX: number
    startY: number
    lift: number
    moved: boolean
  } | null>(null)

  const choose = (at: number, from: Element) => {
    // Measured before anything is sent: afterwards it is no longer there.
    const place = from.getBoundingClientRect()
    if (pick(at)) onSend?.(at, place)
    else wiggle.start(at)
  }
  const picture = (at: number) => tray.current?.querySelector(`[data-at="${at}"] .lab-pic`)

  /** Where the carried thing is, seen from the corner of the room. */
  const spot = (e: PointerEvent, lift: number) => {
    const room = tray.current!.parentElement!.getBoundingClientRect()
    return { x: e.clientX - room.left, y: e.clientY - room.top - lift }
  }

  const grab = (at: number) => (e: PointerEvent<HTMLButtonElement>) => {
    unlockAudio()
    if (hold.current || e.button !== 0) return
    hold.current = {
      pointer: e.pointerId,
      at,
      startX: e.clientX,
      startY: e.clientY,
      lift: e.pointerType === 'mouse' ? 0 : LIFT,
      moved: false,
    }
    holdOn(e.currentTarget, e.pointerId)
  }
  const carry = (e: PointerEvent<HTMLButtonElement>) => {
    const h = hold.current
    if (!h || h.pointer !== e.pointerId) return
    if (!h.moved) {
      if (Math.hypot(e.clientX - h.startX, e.clientY - h.startY) < DRAGGED || !can(h.at)) return
      h.moved = true
      sfx.flip()
      setHeld({ at: h.at, ...spot(e, h.lift), width: picture(h.at)!.getBoundingClientRect().width })
      return
    }
    const { x, y } = spot(e, h.lift)
    if (clone.current) clone.current.style.transform = `translate(${x}px, ${y}px)`
  }
  const letGo = (e: PointerEvent<HTMLButtonElement>) => {
    const h = hold.current
    if (!h || h.pointer !== e.pointerId) return
    hold.current = null
    setHeld(null)
    if (!h.moved) {
      if (e.type === 'pointerup') choose(h.at, picture(h.at) ?? e.currentTarget)
      return
    }
    // Anywhere off the tray is near enough.
    const { left, top, right, bottom } = tray.current!.getBoundingClientRect()
    const off = e.clientX < left || e.clientX > right || e.clientY - h.lift / 2 < top || e.clientY > bottom
    if (off && e.type === 'pointerup' && clone.current) choose(h.at, clone.current)
    else sfx.tap()
  }

  return (
    <section ref={tray} className={`lab-tray ${asleep ? 'asleep' : ''} ${className}`}>
      {choices.map(({ label, art, size = 1 }, i) => {
        const away = gone(i) || held?.at === i
        return (
          <button
            key={i}
            data-at={i}
            className={`lab-thing ${lit === i ? 'lit' : ''} ${away ? 'away' : ''} ${tried.includes(i) ? 'tried' : ''} ${wiggle.of(i)}`}
            style={{ '--size': Math.min(size, 1.35) } as CSSProperties}
            onPointerDown={grab(i)}
            onPointerMove={carry}
            onPointerUp={letGo}
            onPointerCancel={letGo}
            // From the keyboard: a finger or a mouse has been dealt with above.
            onClick={(e) => e.detail === 0 && choose(i, picture(i) ?? e.currentTarget)}
            aria-label={label}
          >
            <span className="lab-pic">{art}</span>
            {lit === i && !solved && !away && <Hand className="lab-hand" />}
          </button>
        )
      })}
      {held && (
        <span
          ref={clone}
          className="lab-held"
          style={{ width: held.width, transform: `translate(${held.x}px, ${held.y}px)` }}
        >
          {choices[held.at].art}
        </span>
      )}
    </section>
  )
}
