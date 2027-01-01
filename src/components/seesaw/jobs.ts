/** What the jobs on the seesaw share, whatever it is that she has to find out. */
import { useState, type CSSProperties } from 'react'
import { hasVoice, type Rider, type Side } from '../../games/seesaw'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import type { JobProps } from '../../lib/task'
import { bobOf } from './flight'
import { replay, type Sway } from './sway'

export type JobOf<T> = JobProps & { task: T; sway: Sway }

/** From landing until the plank has swung far enough to see what it says. */
export const SEE_MS = 1000
/** How long the answers sleep after a wrong one. */
export const NAP_MS = 2200
/** Between two jobs everybody gets off. */
const LEAVE_MS = 460

/** When the cheering is over they get off, and the plank comes to rest for the next ones. */
export function useLeaving(round: JobProps, sway: Sway): { leaving: boolean; round: JobProps } {
  const [leaving, setLeaving] = useState(false)
  const later = useLater()
  const onNext = () => {
    setLeaving(true)
    sway.clear()
    later(round.onNext, LEAVE_MS)
  }
  return { leaving, round: { ...round, onNext } }
}

/** How big a piece is drawn, in hundredths of the plank. */
export const sized = (size: number) => ({ '--size': size }) as CSSProperties

/** Touched just for fun: it hops and says something, and its side goes down a little. */
export function tickle(el: HTMLElement | null, rider: Rider, sway: Sway, side: Side | null): void {
  if (hasVoice(rider.id)) {
    replay(bobOf(el), 'hop')
    // From the mouse, which squeaks, down to the elephant.
    sfx.squeak(1 - Math.log(Math.max(1, rider.heft)) / Math.log(60))
    if (side !== null) sway.push(side, 34)
  } else jolt(el, sway, side)
}

/** The same for a thing, which has no voice. */
export function jolt(el: HTMLElement | null, sway: Sway, side: Side | null): void {
  replay(bobOf(el), 'hop')
  sfx.knock()
  if (side !== null) sway.push(side, 30)
}

/** Not now, or not this one: it shakes its head. */
export function refuse(el: HTMLElement | null): void {
  replay(bobOf(el), 'no')
  sfx.knock()
}
