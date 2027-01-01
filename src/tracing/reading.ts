/**
 * What does that look like? Reads a letter or a number that was written with a finger, without a line to follow.
 *
 * Both the writing and the letters it is held against become a cloud of points, each with the direction the line has
 * there, moved to the same middle and made the same size. How far the clouds are from each other says how much the
 * writing looks like a letter. So it does not matter how big it is, where it stands, in which order the strokes were
 * drawn, or whether the finger was lifted on the way.
 */
import { arc, curve, join, line, type Pt } from './geometry'
import { GLYPHS, LOWER_IDS, NUMBER_IDS, UPPER_IDS } from './glyphs'

/** Other ways to write them that are just as right. */
const ALSO: Record<string, Pt[][][]> = {
  '1': [[line([50, 14], [50, 86])], [line([36, 28], [52, 14], [52, 86]), line([34, 86], [70, 86])]],
  '4': [[line([30, 14], [26, 56], [78, 56]), line([64, 20], [64, 86])]],
  '5': [[join(line([72, 14], [36, 14], [34, 42]), arc(48, 62, 26, 24, -122.6, 150))]],
  '7': [[line([26, 14], [74, 14], [42, 86]), line([38, 50], [66, 50])]],
  '9': [[join(arc(50, 36, 22, 22, 0, -360), curve([72, 36], [72, 70], [50, 86]))]],
  a: [[join(arc(48, 50, 14, 8, 200, 360), line([62, 50], [62, 74])), arc(48, 65, 14, 9, -60, -360)]],
  f: [[join(arc(54, 22, 11, 12, -10, -180), line([43, 97])), line([31, 42], [57, 42])]],
  g: [[arc(48, 52, 13, 10, 0, -360), join(line([58, 60], [44, 66], [60, 72]), arc(48, 84, 14, 11, -40, 320))]],
  k: [[line([34, 10], [34, 74]), line([60, 42], [36, 58], [62, 74])]],
  q: [[arc(46, 58, 16, 16, 0, -360), line([62, 42], [62, 97], [72, 88])]],
  t: [[line([50, 18], [50, 74]), line([35, 40], [65, 40])]],
  u: [[join(line([34, 42], [34, 58]), arc(48, 58, 14, 16, 180, 0), line([62, 42]))]],
  y: [
    [
      join(line([34, 42], [34, 56]), arc(48, 56, 14, 16, 180, 0), line([62, 42])),
      join(line([62, 42], [62, 85]), arc(47, 85, 15, 12, 0, 150)),
    ],
  ],
  G: [[arc(50, 50, 30, 36, -50, -360), line([56, 52], [80, 52], [80, 86])]],
  I: [[line([50, 14], [50, 86]), line([32, 14], [68, 14]), line([32, 86], [68, 86])]],
  J: [[join(line([62, 14], [62, 64]), arc(44, 64, 18, 22, 0, 180)), line([42, 14], [80, 14])]],
}

/** A line is read as so many points, whatever its length. */
const POINTS = 44
/** How much the direction of a line counts, next to where it is. */
const TURN = 0.3

/** Where a point is, and the direction of its line: twice the angle, so that up and down are the same. */
type Dot = readonly [x: number, y: number, along: number, across: number]

const lengthOf = (stroke: readonly Pt[]) =>
  stroke.reduce((sum, p, i) => (i === 0 ? 0 : sum + Math.hypot(p.x - stroke[i - 1].x, p.y - stroke[i - 1].y)), 0)

export function boxOf(strokes: readonly (readonly Pt[])[]): { x: number; y: number; w: number; h: number } {
  const xs = strokes.flatMap((stroke) => stroke.map(({ x }) => x))
  const ys = strokes.flatMap((stroke) => stroke.map(({ y }) => y))
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }
}

const inkOf = (strokes: readonly (readonly Pt[])[]) => strokes.reduce((sum, stroke) => sum + lengthOf(stroke), 0)

/** Evenly spaced points over all the strokes, moved to the middle and made the same size. */
function cloudOf(strokes: readonly (readonly Pt[])[]): Dot[] {
  const long = inkOf(strokes)
  const step = long / POINTS
  const out: [number, number, number, number][] = []
  for (const stroke of strokes) {
    let next = step / 2
    let gone = 0
    for (let i = 1; i < stroke.length; i++) {
      const a = stroke[i - 1]
      const b = stroke[i]
      const piece = Math.hypot(b.x - a.x, b.y - a.y)
      const angle = 2 * Math.atan2(b.y - a.y, b.x - a.x)
      while (piece > 0 && gone + piece >= next) {
        const t = (next - gone) / piece
        out.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, Math.cos(angle), Math.sin(angle)])
        next += step
      }
      gone += piece
    }
  }
  const { x, y, w, h } = boxOf([out.map(([px, py]) => ({ x: px, y: py }))])
  const size = Math.max(w, h, 1)
  return out.map(([px, py, along, across]) => [(px - x - w / 2) / size, (py - y - h / 2) / size, along, across])
}

/** How wide a cloud is for its height. */
function shapeOf(cloud: readonly Dot[]): { w: number; h: number } {
  const xs = cloud.map(([x]) => x)
  const ys = cloud.map(([, y]) => y)
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }
}

/** A wide n is still an n: the writing may be this much wider or narrower than the letter. */
const STRETCH = 1.35
/** Something this thin is a line, and stays as thin as it is. */
const THIN = 0.3
function stretchedTo(cloud: readonly Dot[], { w, h }: { w: number; h: number }): readonly Dot[] {
  const mine = shapeOf(cloud)
  if (Math.min(w, h, mine.w, mine.h) < THIN) return cloud
  const wider = Math.max(1 / STRETCH, Math.min(STRETCH, w / h / (mine.w / mine.h)))
  const size = Math.max(mine.w * wider, mine.h)
  return cloud.map(([x, y, along, across]) => [(x * wider) / size, y / size, along, across])
}

/** So far a letter may lean to one side or the other, in radians. */
const LEAN = 0.17
const leaning = (strokes: readonly (readonly Pt[])[], by: number): Pt[][] =>
  strokes.map((stroke) => stroke.map(({ x, y }) => ({ x: x - (y - 50) * by, y })))

/** How far on average a point of one cloud is from the nearest one of the other. */
function oneWay(from: readonly Dot[], to: readonly Dot[]): number {
  let sum = 0
  for (const a of from) {
    let nearest = Infinity
    for (const b of to) {
      // Never below nothing, which rounding can make of two lines that run alike.
      const turned = Math.max(0, (1 - a[2] * b[2] - a[3] * b[3]) / 2)
      nearest = Math.min(nearest, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + turned * TURN ** 2)
    }
    sum += Math.sqrt(nearest)
  }
  return sum / from.length
}
/** Nothing may be missing and nothing may be too much: the worse of both ways counts more. */
function between(a: readonly Dot[], b: readonly Dot[]): number {
  const there = oneWay(a, b)
  const back = oneWay(b, a)
  return Math.max(there, back) * 0.7 + Math.min(there, back) * 0.3
}

/** The dot of i and j is looked for by itself: it is too small to count in the cloud. */
const DOTTED = new Set(['i', 'j'])
const bodyOf = (id: string, strokes: readonly (readonly Pt[])[]) => (DOTTED.has(id) ? strokes.slice(0, 1) : strokes)

type Model = { cloud: Dot[]; shape: { w: number; h: number } }
/** Each letter in all its ways, upright and leaning; worked out when it is first needed. */
const models = new Map<string, Model[]>()
function modelsOf(id: string): Model[] {
  const known = models.get(id)
  if (known) return known
  const made = [GLYPHS[id].strokes, ...(ALSO[id] ?? [])].flatMap((strokes) =>
    [0, LEAN, -LEAN].map((by) => {
      const cloud = cloudOf(leaning(bodyOf(id, strokes), by))
      return { cloud, shape: shapeOf(cloud) }
    }),
  )
  models.set(id, made)
  return made
}
const mirrored = (cloud: readonly Dot[]): Dot[] => cloud.map(([x, y, along, across]) => [-x, y, along, -across])

const offFrom = (cloud: readonly Dot[], id: string) =>
  Math.min(...modelsOf(id).map((model) => between(stretchedTo(cloud, model.shape), model.cloud)))

/** The strokes without the dot above them, if there is one. */
function withoutDot(strokes: readonly (readonly Pt[])[]): { body: (readonly Pt[])[]; dot: boolean } {
  const all = boxOf(strokes)
  const size = Math.max(all.w, all.h)
  const small = strokes.filter((stroke) => lengthOf(stroke) < size * 0.3)
  const body = strokes.filter((stroke) => !small.includes(stroke))
  if (small.length === 0 || body.length === 0) return { body: [...strokes], dot: false }
  const { y } = boxOf(body)
  const dot = small.some((stroke) => boxOf([stroke]).y < y + size * 0.06)
  return dot ? { body, dot } : { body: [...strokes], dot: false }
}

export type Verdict =
  | { is: 'right' }
  /** It looks like this one instead. */
  | { is: 'other'; id: string }
  /** It looks the other way, as s and 3 often do at first. */
  | { is: 'turned' }
  | { is: 'nodot' }
  | { is: 'unclear' }

/** These look different as a capital. The others are the same letter, only bigger. */
const TWO_SHAPES = new Set('abdefghlmnqrt')
/** What it could be taken for. */
function othersOf(wanted: string): string[] {
  if (NUMBER_IDS.includes(wanted)) return NUMBER_IDS.filter((id) => id !== wanted)
  const letter = wanted.toLowerCase()
  return [...LOWER_IDS, ...UPPER_IDS].filter((id) =>
    // A capital I is a line, as l is.
    id === 'I' ? !'lij'.includes(letter) : id.toLowerCase() !== letter || (id !== wanted && TWO_SHAPES.has(letter)),
  )
}

/** No letter has a line this many times as long as it is high, even when half of it is written twice. */
const SCRIBBLE = 7

export type Strictness = {
  /** As far as this from the letter, it is still one. */
  near: number
  /** So much better another letter may fit before it counts as that one. */
  than: number
}
export const FAIR: Strictness = { near: 0.16, than: 1.15 }

/** How far the writing is from each, the nearest first. */
export function looksLike(strokes: readonly (readonly Pt[])[], ids: readonly string[]): [id: string, off: number][] {
  const cloud = cloudOf(strokes)
  return ids.map((id): [string, number] => [id, offFrom(cloud, id)]).sort(([, a], [, b]) => a - b)
}

/** Is that the letter (or number) she was asked for? */
export function readAs(wanted: string, strokes: readonly (readonly Pt[])[], { near, than } = FAIR): Verdict {
  const dotted = withoutDot(strokes)
  const ink = DOTTED.has(wanted) ? dotted.body : strokes
  if (lengthOf(ink.flat()) < 8) return { is: 'unclear' }
  const { w, h } = boxOf(ink)
  if (inkOf(ink) > Math.max(w, h) * SCRIBBLE) return { is: 'unclear' }
  const cloud = cloudOf(ink)
  const off = offFrom(cloud, wanted)
  const [best, bestOff] = looksLike(ink, othersOf(wanted))[0]
  const turnedOff = offFrom(mirrored(cloud), wanted)
  // An l with a dot is an i, however well the line is drawn.
  if (dotted.dot && !DOTTED.has(wanted) && LOWER_IDS.includes(wanted)) {
    const [id, offBody] = looksLike(dotted.body, [...DOTTED])[0]
    if (offBody <= near && offBody <= off) return { is: 'other', id }
  }
  // An X is the same from behind.
  if (off <= near && off <= bestOff * than && off <= turnedOff * than + 0.01)
    return DOTTED.has(wanted) && !dotted.dot ? { is: 'nodot' } : { is: 'right' }
  if (bestOff <= near && bestOff <= turnedOff * 1.05) return { is: 'other', id: best }
  if (turnedOff <= near) return { is: 'turned' }
  return { is: 'unclear' }
}
