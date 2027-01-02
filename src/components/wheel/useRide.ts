/** Who sits where, and how far the wheel has gone round: two at a time get in, and it turns by one cabin. */
import { useRef, useState } from 'react'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'

/** So long the wheel takes for one cabin; quicker when a long queue gets in by itself. */
export const TURN_MS = 620
const QUICK_MS = 430

export type Ride = {
  /** How many of the queue have got in. */
  aboard: number
  turn: number
  quick: boolean
}

export function useRide(many: number) {
  const later = useLater()
  const [ride, setRide] = useState<Ride>({ aboard: 0, turn: 0, quick: false })
  const s = useRef({ aboard: 0, moving: false, next: null as ((left: number) => void) | null })

  /** The next two get in, or the last one alone. A tap while the wheel is still turning is not lost: they get in next. */
  const board = (then: (left: number) => void, quick = false): void => {
    const at = s.current
    if (at.aboard >= many) return
    if (at.moving) {
      at.next = then
      return
    }
    at.moving = true
    at.aboard = Math.min(many, at.aboard + 2)
    const { aboard } = at
    const ms = quick ? QUICK_MS : TURN_MS
    sfx.hop(Math.ceil(aboard / 2) + 1)
    setRide((was) => ({ ...was, aboard, quick }))
    later(() => {
      // The last ones are at the bottom still when the others are on their way up.
      if (aboard < many) {
        sfx.tock(0.4)
        setRide((was) => ({ ...was, turn: was.turn + 1 }))
      }
      later(
        () => {
          at.moving = false
          const { next } = at
          at.next = null
          if (next && aboard < many) board(next, quick)
          else then(many - aboard)
        },
        aboard < many ? ms : 200,
      )
    }, ms * 0.7)
  }
  /** All that are left get in, one pair after the other. */
  const everybody = (then: () => void): void => {
    if (s.current.aboard >= many) then()
    else board((left) => (left ? everybody(then) : then()), many > 4)
  }
  return { ride, board, everybody }
}
