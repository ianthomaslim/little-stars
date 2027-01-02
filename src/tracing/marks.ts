/**
 * What a child draws on a worksheet: a circle around something, a line under it, a tick beside it, a cross through it,
 * or a line from one thing to another. Every question here is about one thing on the page, and the answer is generous:
 * a wobbly circle with a gap is a circle.
 */
import type { Pt } from './geometry'

export const MARKS = ['circle', 'tick', 'cross', 'line'] as const
export type Mark = (typeof MARKS)[number]
/** Where something is on the page, in the same measure as the drawing. */
export type Rect = { x: number; y: number; w: number; h: number }
export type Stroke = readonly Pt[]

const far = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y)
const middleOf = ({ x, y, w, h }: Rect): Pt => ({ x: x + w / 2, y: y + h / 2 })
export const inkOf = (stroke: Stroke): number => stroke.reduce((sum, p, i) => (i ? sum + far(stroke[i - 1], p) : 0), 0)
export function around(stroke: Stroke): Rect {
  const xs = stroke.map(({ x }) => x)
  const ys = stroke.map(({ y }) => y)
  const [x, y] = [Math.min(...xs), Math.min(...ys)]
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }
}
const grown = ({ x, y, w, h }: Rect, by: number): Rect => ({ x: x - by, y: y - by, w: w + 2 * by, h: h + 2 * by })
const holds = ({ x, y, w, h }: Rect, p: Pt): boolean => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h
/** How much of a is over b, from side to side. */
const overlap = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))

/** A tap is not a drawing. */
export const isTap = (stroke: Stroke, size: number): boolean => inkOf(stroke) < size * 0.3

/** How far the line goes around a place, in turns. */
function turns(stroke: Stroke, p: Pt): number {
  let sum = 0
  for (let i = 1; i < stroke.length; i++) {
    const a = Math.atan2(stroke[i - 1].y - p.y, stroke[i - 1].x - p.x)
    let by = Math.atan2(stroke[i].y - p.y, stroke[i].x - p.x) - a
    if (by > Math.PI) by -= 2 * Math.PI
    if (by < -Math.PI) by += 2 * Math.PI
    sum += by
  }
  return Math.abs(sum) / (2 * Math.PI)
}

/** All the way around it, or nearly: a gap of a fifth is no harm. A little ring in its middle is not around it. */
export function isCircled(stroke: Stroke, thing: Rect): boolean {
  const box = around(stroke)
  return turns(stroke, middleOf(thing)) > 0.78 && box.w > thing.w * 0.5 && box.h > thing.h * 0.5
}

/** How straight it is: 1 is as with a ruler. */
const straight = (stroke: Stroke): number => far(stroke[0], stroke[stroke.length - 1]) / Math.max(1, inkOf(stroke))

/** From side to side, and below it. */
export function isUnderlined(stroke: Stroke, thing: Rect): boolean {
  const box = around(stroke)
  const y = box.y + box.h / 2
  return (
    box.h < Math.max(box.w * 0.42, 9) &&
    straight(stroke) > 0.6 &&
    overlap(box, thing) > thing.w * 0.42 &&
    y > thing.y + thing.h * 0.66 &&
    y < thing.y + thing.h * 1.34 + 12
  )
}

/** One line right through it. */
export function isStruck(stroke: Stroke, thing: Rect): boolean {
  if (straight(stroke) < 0.75 || inkOf(stroke) < Math.min(thing.w, thing.h) * 0.5) return false
  const [a, b, m] = [stroke[0], stroke[stroke.length - 1], middleOf(thing)]
  const long = far(a, b)
  // Nearest to the middle of the thing, on the line from its beginning to its end.
  const t = Math.min(1, Math.max(0, ((m.x - a.x) * (b.x - a.x) + (m.y - a.y) * (b.y - a.y)) / (long * long)))
  const near = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
  // A line under it goes past its middle, too, but not through it.
  return (
    Math.abs(near.x - m.x) < thing.w * 0.3 &&
    Math.abs(near.y - m.y) < thing.h * 0.3 &&
    holds(grown(thing, Math.max(thing.w, thing.h) * 0.6), a) &&
    holds(grown(thing, Math.max(thing.w, thing.h) * 0.6), b)
  )
}
/** Two lines through it that lean to different sides; or both in one go, without lifting the finger. */
export function isCrossed(strokes: readonly Stroke[], thing: Rect): boolean {
  const through = strokes.filter((stroke) => isStruck(stroke, thing))
  const leans = through.map((stroke) => {
    const [a, b] = [stroke[0], stroke[stroke.length - 1]]
    return (b.x - a.x) * (b.y - a.y)
  })
  return through.length > 1 && Math.max(...leans) > 0 !== Math.min(...leans) > 0
}

/** Down a little, and up a long way: in the box, or on the thing itself. Some children draw it the other way round. */
export function isTicked(stroke: Stroke, place: Rect): boolean {
  let low = 0
  stroke.forEach((p, i) => {
    if (p.y > stroke[low].y) low = i
  })
  const box = around(stroke)
  const corner = stroke[low]
  const end = stroke[stroke.length - 1]
  const size = Math.max(place.w, place.h)
  return (
    low > 0 &&
    low < stroke.length - 1 &&
    corner.y - stroke[0].y > box.h * 0.12 &&
    corner.y - end.y > box.h * 0.45 &&
    Math.abs(end.x - stroke[0].x) > box.w * 0.3 &&
    box.h > size * 0.25 &&
    straight(stroke.slice(low)) > 0.8 &&
    holds(grown(place, size * 0.55), corner)
  )
}

/** In a row of boxes a tick reaches over the edge: it belongs to the place its corner is nearest to. */
export function tickedAt(stroke: Stroke, places: readonly (readonly Rect[])[]): number {
  const corner = stroke.reduce((low, p) => (p.y > low.y ? p : low))
  const away = ({ x, y, w, h }: Rect) =>
    Math.hypot(Math.max(x - corner.x, 0, corner.x - x - w), Math.max(y - corner.y, 0, corner.y - y - h))
  const reach = places.map((all) => Math.min(...all.map(away)))
  return reach.indexOf(Math.min(...reach))
}

/** Which marks these lines are for this thing: what it is ticked in may be a box beside it. */
export function marksOn(strokes: readonly Stroke[], thing: Rect, box?: Rect): Mark[] {
  const last = strokes[strokes.length - 1]
  const marks: Mark[] = []
  if (isCircled(last, thing)) marks.push('circle')
  if (isCrossed(strokes, thing)) marks.push('cross')
  if (isUnderlined(last, thing)) marks.push('line')
  if (!marks.length && ((box && isTicked(last, box)) || isTicked(last, thing))) marks.push('tick')
  return marks
}

/** From which thing to which: where it begins and where it ends. */
export function joined(stroke: Stroke, from: readonly Rect[], to: readonly Rect[]): [number, number] | null {
  const at = (all: readonly Rect[], p: Pt): number => {
    const reach = all.map((one) =>
      holds(grown(one, Math.min(one.w, one.h) * 0.35), p) ? far(middleOf(one), p) : Infinity,
    )
    const best = Math.min(...reach)
    return best < Infinity ? reach.indexOf(best) : -1
  }
  const [a, b] = [stroke[0], stroke[stroke.length - 1]]
  for (const [p, q] of [
    [a, b],
    [b, a],
  ]) {
    const [i, j] = [at(from, p), at(to, q)]
    if (i >= 0 && j >= 0) return [i, j]
  }
  return null
}

/** How it is drawn: for the finger that shows it. */
export function pathOf(mark: Mark, thing: Rect, box?: Rect): Pt[][] {
  const { x, y, w, h } = thing
  switch (mark) {
    case 'circle': {
      const [cx, cy, rx, ry] = [x + w / 2, y + h / 2, w * 0.62 + 4, h * 0.6 + 4]
      return [
        Array.from({ length: 41 }, (_, i) => {
          const a = -Math.PI / 2 - (i / 40) * 2 * Math.PI
          return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }
        }),
      ]
    }
    case 'line':
      return [
        [
          { x: x + w * 0.02, y: y + h + 5 },
          { x: x + w * 0.5, y: y + h + 6 },
          { x: x + w * 0.98, y: y + h + 5 },
        ],
      ]
    case 'cross':
      return [
        [
          { x: x + w * 0.1, y: y + h * 0.1 },
          { x: x + w * 0.9, y: y + h * 0.9 },
        ],
        [
          { x: x + w * 0.9, y: y + h * 0.1 },
          { x: x + w * 0.1, y: y + h * 0.9 },
        ],
      ]
    case 'tick': {
      const b = box ?? thing
      return [
        [
          { x: b.x + b.w * 0.14, y: b.y + b.h * 0.5 },
          { x: b.x + b.w * 0.42, y: b.y + b.h * 0.84 },
          { x: b.x + b.w * 1.06, y: b.y - b.h * 0.1 },
        ],
      ]
    }
  }
}
