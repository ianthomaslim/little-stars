/** Somebody walks through the school: to the lift, up or down in it, and along the floor into a room. */
import { useState } from 'react'
import { ACROSS } from '../../games/tour'
import { calm, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'

/** The lift has this much of the width; the rooms share the rest. */
export const SHAFT = 13
const ROOM = (100 - SHAFT) / ACROSS
const ROOM_MS = 460
const FLOOR_MS = 560
const DOOR_MS = 220

/** Where somebody stands: in hundredths of the width, and on which floor, from the top. */
export type Spot = { x: number; floor: number }
export const spotOf = (cell: number, part = 0.66): Spot => ({
  x: SHAFT + ((cell % ACROSS) + part) * ROOM,
  floor: Math.floor(cell / ACROSS),
})
const LIFT = SHAFT / 2
const DOOR: Spot = { x: LIFT, floor: ACROSS - 1 }

export type Trip = Spot & { ms: number; walks: boolean; rides: boolean; left: boolean; lift: number }

export function useTrip(from: number | null) {
  const later = useLater()
  const [at, setAt] = useState<Trip>(() => {
    const spot = from === null ? DOOR : spotOf(from)
    return { ...spot, ms: 0, walks: false, rides: false, left: false, lift: spot.floor }
  })
  const go = (cell: number, then: () => void) => {
    const to = spotOf(cell)
    const quick = calm()
    const legs: { to: Spot; ms: number; rides: boolean }[] = []
    let here: Spot = at
    const walk = (x: number) => {
      const ms = (Math.abs(x - here.x) / ROOM) * ROOM_MS
      if (ms > 1) legs.push({ to: { x, floor: here.floor }, ms, rides: false })
      here = { x, floor: here.floor }
    }
    if (here.floor !== to.floor) {
      walk(LIFT)
      legs.push({ to: { x: LIFT, floor: to.floor }, ms: Math.abs(to.floor - here.floor) * FLOOR_MS, rides: true })
      here = { x: LIFT, floor: to.floor }
    }
    walk(to.x)
    let ms = 0
    let x = at.x
    for (const leg of legs) {
      const before = x
      // The doors of the lift open and close.
      const pause = leg.rides && !quick ? DOOR_MS : 0
      later(() => {
        setAt((was) => ({
          ...leg.to,
          ms: quick ? 0 : leg.ms,
          walks: !leg.rides,
          rides: leg.rides,
          left: leg.rides ? was.left : leg.to.x < before,
          lift: leg.rides ? leg.to.floor : was.lift,
        }))
        if (leg.rides) sfx.whirr(leg.to.floor < at.floor)
      }, ms + pause)
      if (!leg.rides && !quick)
        for (let step = 0; step * 230 < leg.ms; step++) later(() => sfx.hop(step % 4), ms + step * 230)
      ms += pause + (quick ? 120 : leg.ms)
      if (leg.rides) {
        later(() => sfx.ding(), ms)
        ms += pause
      }
      x = leg.to.x
    }
    later(() => {
      setAt((was) => ({ ...was, walks: false, rides: false, left: false }))
      then()
    }, ms + 40)
  }
  return { at, go }
}
