/** How the blocks are drawn: from a corner, and turned until somebody else sees them straight. */
import { useEffect, useRef, useState } from 'react'
import { calm } from '../../lib/hooks'
import type { From } from '../../games/castle'

/** Where one step to the right, one to the back and one up go on the screen. */
export type View = {
  /** One step to the right. */
  ux: number
  /** One step to the back: to the right, and up. */
  uy: number
  vy: number
  /** One step up. */
  vz: number
  /** Room between the floors, when they are lifted off each other. */
  gap: number
}
export const CORNER: View = { ux: 1, uy: 0.36, vy: 0.46, vz: 1, gap: 0 }
export const APART: View = { ...CORNER, gap: 1.15 }
export const VIEWS: Record<From, View> = {
  top: { ux: 1, uy: 0, vy: 1, vz: 0, gap: 0 },
  front: { ux: 1, uy: 0, vy: 0, vz: 1, gap: 0 },
  side: { ux: 0, uy: 1, vy: 0, vz: 1, gap: 0 },
}

export type Point = readonly [number, number]
export const project = ({ ux, uy, vy, vz, gap }: View, x: number, y: number, z: number, floor = 0): Point => [
  x * ux + y * uy,
  -(y * vy + (z + floor * gap) * vz),
]

/** The room a building of that size takes as it is drawn from the corner: left, top, width and height. */
export function roomOf(wide: number, deep: number, high: number, view: View = CORNER) {
  const edge = 0.3
  const [right] = project(view, wide, deep, 0)
  const [, top] = project(view, 0, deep, high, high - 1)
  return { x: -edge, y: top - edge, w: right + 2 * edge, h: -top + 2 * edge + 0.1 }
}

const TURN_MS = 1100
const easy = (t: number) => t * t * (3 - 2 * t)

/** Turns slowly from one view to the next. */
export function useView(target: View): View {
  const [view, setView] = useState(target)
  const now = useRef(target)
  useEffect(() => {
    const from = now.current
    if (from === target) return
    const began = performance.now()
    const ms = calm() ? 1 : TURN_MS
    let frame = 0
    const step = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - began) / ms))
      const between = (key: keyof View) => from[key] + (target[key] - from[key]) * easy(t)
      now.current =
        t === 1
          ? target
          : { ux: between('ux'), uy: between('uy'), vy: between('vy'), vz: between('vz'), gap: between('gap') }
      setView(now.current)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target])
  return view
}
