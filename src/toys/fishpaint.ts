/**
 * What she paints on a fish with her finger: lines in a few colours and three thicknesses, kept as their points and
 * not as a picture, so that a whole tank of painted fish takes hardly any room. They are measured in the picture of a
 * fish, which is 120 wide and 104 high (see fish.ts).
 */
import { plain } from './flip'
import type { Paint } from './fish'

export const TIPS = { thin: 3.5, middle: 7.5, thick: 15 } as const
export type Tip = keyof typeof TIPS
/** A line: its colour, how wide it is, and its points: x, y, x, y ... */
export type Stroke = { c: Paint; w: number; p: readonly number[] }

/** Of all the lines on one fish. Twelve fish as full as this have room in the storage. */
export const MOST_POINTS = 900
export const MOST_STROKES = 90
/** Nothing of a fish is further out than this. */
const EDGE = { left: -30, top: -24, right: 126, bottom: 128 }

const half = (n: number) => Math.round(n * 2) / 2
const within = (n: number, from: number, to: number) => Math.min(to, Math.max(from, n))

export const pointsIn = (strokes: readonly Stroke[]): number => strokes.reduce((sum, { p }) => sum + p.length / 2, 0)
export const isFullOf = (strokes: readonly Stroke[]): boolean =>
  strokes.length >= MOST_STROKES || pointsIn(strokes) >= MOST_POINTS

/** A point as it is kept: to half a unit, and never far outside. */
export const spot = (x: number, y: number): [number, number] => [
  half(within(x, EDGE.left, EDGE.right)),
  half(within(y, EDGE.top, EDGE.bottom)),
]

/** A line that is finished, with only the points that it needs. */
export const finished = ({ c, w, p }: Stroke): Stroke => ({ c, w, p: plain(p, 0.6) })

/** As it is drawn: rounded from the middle of one piece to the middle of the next. */
export function pathOf(p: readonly number[]): string {
  const at = (i: number) => `${p[2 * i]} ${p[2 * i + 1]}`
  const n = p.length / 2
  // A dot is a line that goes nowhere.
  if (n === 1) return `M${at(0)}h.01`
  let path = `M${at(0)}`
  for (let i = 1; i < n - 1; i++)
    path += `Q${at(i)} ${(p[2 * i] + p[2 * i + 2]) / 2} ${(p[2 * i + 1] + p[2 * i + 3]) / 2}`
  return `${path}L${at(n - 1)}`
}

/** The lines as they were stored. What makes no sense among them is left out. */
export function cleanStrokes(raw: unknown, isPaint: (one: unknown) => one is Paint): Stroke[] {
  const strokes: Stroke[] = []
  let points = 0
  for (const one of Array.isArray(raw) ? raw : []) {
    const { c, w, p } = (one ?? {}) as Partial<Record<keyof Stroke, unknown>>
    if (!isPaint(c) || typeof w !== 'number' || !(w > 0 && w < 40)) continue
    if (!Array.isArray(p) || p.length < 2 || p.length % 2 || !p.every((n) => Number.isFinite(n))) continue
    points += p.length / 2
    if (points > MOST_POINTS * 1.5 || strokes.length >= MOST_STROKES) break
    strokes.push({ c, w, p: p as number[] })
  }
  return strokes
}
