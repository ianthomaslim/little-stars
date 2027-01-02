/**
 * Snip and Stick: paper, scissors and glue. What she cuts is an outline, a few dozen points around its own middle, and
 * a picture is a pile of them: what lies on top of a piece is stuck to it, and goes where it goes.
 */
import type { EmojiId } from '../data/emoji'

/** The picture, and the sheet of paper to cut from, are this big in their own measure. */
export const SIZE = 1000
export const MOST_PIECES = 40
export const MOST_PICTURES = 8

export type Dot = readonly [x: number, y: number]
export const PAPERS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'brown', 'white', 'dots', 'batik'] as const
export type PaperId = (typeof PAPERS)[number]
export const PLAIN: Record<PaperId, string> = {
  red: '#f0525a',
  orange: '#ff9838',
  yellow: '#ffd23f',
  green: '#4fbf6b',
  blue: '#4a90ea',
  purple: '#9b74e0',
  brown: '#a8714a',
  white: '#fffdf7',
  dots: '#ff86b0',
  batik: '#6a3d22',
}
/** What a piece is filled with: a colour, or one of the printed patterns. */
export const inkOf = (paper: PaperId): string =>
  paper === 'dots' || paper === 'batik' ? `url(#paper-${paper})` : PLAIN[paper]
/** Little things to stick on. Those that are pictures of the app say which one. */
export const BITS = {
  eye: null,
  mouth: null,
  nose: null,
  moustache: null,
  button: null,
  bow: 'ribbon',
  feather: 'feather',
  leaf: 'leaf',
  blossom: 'blossom',
  shell: 'shell',
} as const satisfies Record<string, EmojiId | null>
export type BitId = keyof typeof BITS
export const BIT_IDS = Object.keys(BITS) as BitId[]
/** How far a thing reaches from its middle, for the finger that wants to hold it. */
const REACH: Record<BitId, number> = {
  eye: 52,
  mouth: 74,
  nose: 44,
  moustache: 94,
  button: 48,
  bow: 78,
  feather: 84,
  leaf: 76,
  blossom: 72,
  shell: 70,
}
export const reachOf = (id: BitId): number => REACH[id]
export const BACKS = ['white', 'sky', 'meadow', 'sea', 'sand', 'night'] as const
export type BackId = (typeof BACKS)[number]

type Place = { x: number; y: number; turn: number; grow: number }
export type Cut = Place & { k: 'cut'; paper: PaperId; line: readonly Dot[] }
export type Bit = Place & { k: 'bit'; is: BitId }
export type Piece = Cut | Bit
export type Picture = { back: BackId; pieces: readonly Piece[] }
export const fresh = (): Picture => ({ back: 'sky', pieces: [] })
export const isEmpty = ({ pieces }: Picture): boolean => pieces.length === 0

// ------------------------------------------------------------------ cutting

const far = ([a, b]: Dot, [c, d]: Dot): number => Math.hypot(a - c, b - d)
export const lengthOf = (line: readonly Dot[]): number =>
  line.reduce((sum, dot, i) => (i ? sum + far(line[i - 1], dot) : 0), 0)
/** With the sign of the direction in which it goes round. */
const turned = (line: readonly Dot[]): number =>
  line.reduce((sum, [x, y], i) => {
    const [a, b] = line[(i + 1) % line.length]
    return sum + x * b - a * y
  }, 0) / 2
export const areaOf = (line: readonly Dot[]): number => Math.abs(turned(line))
const middleOf = (line: readonly Dot[]): Dot => {
  const xs = line.map(([x]) => x)
  const ys = line.map(([, y]) => y)
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
}

/** How far a dot is from the straight line between two others. */
const off = ([x, y]: Dot, [a, b]: Dot, [c, d]: Dot): number => {
  const long = Math.hypot(c - a, d - b)
  if (long === 0) return Math.hypot(x - a, y - b)
  const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / (long * long)))
  return Math.hypot(x - a - t * (c - a), y - b - t * (d - b))
}
/** Fewer dots, and still the same line: none of those left out is further from it than `near`. */
function thinned(line: readonly Dot[], near: number): Dot[] {
  if (line.length < 3) return [...line]
  let worst = 0
  let at = 0
  for (let i = 1; i < line.length - 1; i++) {
    const d = off(line[i], line[0], line[line.length - 1])
    if (d > worst) {
      worst = d
      at = i
    }
  }
  if (worst <= near) return [line[0], line[line.length - 1]]
  return [...thinned(line.slice(0, at + 1), near).slice(0, -1), ...thinned(line.slice(at), near)]
}
/** The same for a line that goes all the way round: it begins at the dot that is furthest out, which is never left out. */
export function around(line: readonly Dot[], near: number): Dot[] {
  const mid = middleOf(line)
  const furthest = (from: Dot) => line.reduce((best, dot, i) => (far(dot, from) > far(line[best], from) ? i : best), 0)
  const a = furthest(mid)
  const ring = [...line.slice(a), ...line.slice(0, a)]
  const b = ring.reduce((best, dot, i) => (far(dot, ring[0]) > far(ring[best], ring[0]) ? i : best), 0)
  if (b === 0) return ring.slice(0, 1)
  return [
    ...thinned(ring.slice(0, b + 1), near).slice(0, -1),
    ...thinned([...ring.slice(b), ring[0]], near).slice(0, -1),
  ]
}

/** The paper lies in the middle, with a little of the table around it. */
export const EDGE = 60
export const FOLD = SIZE / 2
const inPaper = (n: number): number => Math.max(EDGE, Math.min(SIZE - EDGE, n))
/** Smaller than this, and little fingers could not get hold of it again. */
const LEAST = 9000
/** So near to where it began, and it is closed. */
const CLOSED = 55

/** Whether the scissors are all the way round, so that she need not hit the very spot. */
export const isClosed = (line: readonly Dot[], folded: boolean): boolean => {
  if (line.length < 4) return false
  const end = line[line.length - 1]
  if (folded) return end[0] <= FOLD + 8 && lengthOf(line) > 220
  return far(line[0], end) < CLOSED && lengthOf(line) > 420
}
/** Where two short lines cross, if they do. */
function crossing([a, b]: Dot, [c, d]: Dot, [e, f]: Dot, [g, h]: Dot): Dot | null {
  const down = (c - a) * (h - f) - (d - b) * (g - e)
  if (down === 0) return null
  const t = ((e - a) * (h - f) - (f - b) * (g - e)) / down
  const u = ((e - a) * (d - b) - (f - b) * (c - a)) / down
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a + t * (c - a), b + t * (d - b)] : null
}
/**
 * What the scissors have gone around by now: back near the beginning, or across their own cut, where the paper falls out
 * too. Nothing as long as the way round is open.
 */
export function loopOf(line: readonly Dot[], folded: boolean): readonly Dot[] | null {
  if (isClosed(line, folded)) return line
  if (folded || line.length < 6) return null
  const [before, end] = [line[line.length - 2], line[line.length - 1]]
  for (let i = 0; i < line.length - 4; i++) {
    const at = crossing(line[i], line[i + 1], before, end)
    if (!at) continue
    const ring = [at, ...line.slice(i + 1, -1)]
    // A tiny curl in the line of an unsteady hand is not a piece of paper.
    if (areaOf(ring) >= LEAST * 2) return ring
  }
  return null
}
/** What is wrong with a cut: it does not begin at the fold, or there is hardly anything in it. */
export type Mis = 'fold' | 'small'
/** What falls out of the paper, as it lies there. Cut out of folded paper it opens, and has two sides that are the same. */
export function cutOut(line: readonly Dot[], folded: boolean): readonly Dot[] | Mis {
  const inside = line.map(([x, y]): Dot => [inPaper(x), inPaper(y)])
  if (!folded) {
    const ring = around(inside, 5).map(([x, y]): Dot => [Math.round(x), Math.round(y)])
    return ring.length < 3 || areaOf(ring) < LEAST ? 'small' : ring
  }
  if (inside.length < 2 || inside[0][0] > FOLD + 90) return 'fold'
  const half = thinned(
    inside.map(([x, y]): Dot => [Math.max(FOLD, x), y]),
    5,
  ).map(([x, y]): Dot => [Math.round(x), Math.round(y)])
  const right: Dot[] = [[FOLD, half[0][1]], ...half.filter(([x]) => x > FOLD), [FOLD, half[half.length - 1][1]]]
  const left = right.slice(1, -1).map(([x, y]): Dot => [SIZE - x, y])
  const ring = [...right, ...left.reverse()]
  return ring.length < 4 || areaOf(ring) < LEAST ? 'small' : ring
}

/** A cut piece, with its outline around its own middle. */
export const pieceOf = (ring: readonly Dot[], paper: PaperId, grow = 0.6): Cut => {
  const [x, y] = middleOf(ring)
  return {
    k: 'cut',
    paper,
    line: ring.map(([a, b]): Dot => [Math.round(a - x) + 0, Math.round(b - y) + 0]),
    x: SIZE / 2,
    y: SIZE / 2,
    turn: 0,
    grow,
  }
}
/** The outline to draw: where her hand went round a bend it is round, and a real corner stays a corner. */
export function pathOf(line: readonly Dot[]): string {
  if (line.length < 3) return ''
  const at = (i: number) => line[(i + line.length) % line.length]
  const text = ([x, y]: Dot) => `${Math.round(x)} ${Math.round(y)}`
  const half = (a: Dot, b: Dot): Dot => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const way = line.map((dot, i) => {
    const on = half(dot, at(i + 1))
    return corner(at(i - 1), dot, at(i + 1)) > 138 ? `Q${text(dot)} ${text(on)}` : `L${text(dot)}L${text(on)}`
  })
  return `M${text(half(at(-1), line[0]))}${way.join('')}Z`
}

// ------------------------------------------------------------------ what shape it is

export type ShapeId = 'circle' | 'oval' | 'triangle' | 'square' | 'rectangle'
/** The smallest rubber band that goes around it. */
function band(line: readonly Dot[]): Dot[] {
  const dots = [...line].sort(([a, b], [c, d]) => a - c || b - d)
  const cross = ([a, b]: Dot, [c, d]: Dot, [e, f]: Dot) => (c - a) * (f - b) - (d - b) * (e - a)
  const half = (all: readonly Dot[]) => {
    const out: Dot[] = []
    for (const dot of all) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], dot) <= 0) out.pop()
      out.push(dot)
    }
    return out.slice(0, -1)
  }
  return [...half(dots), ...half([...dots].reverse())]
}
const corner = (a: Dot, b: Dot, c: Dot): number => {
  const one = Math.atan2(a[1] - b[1], a[0] - b[0])
  const two = Math.atan2(c[1] - b[1], c[0] - b[0])
  const wide = Math.abs(one - two)
  return ((wide > Math.PI ? 2 * Math.PI - wide : wide) * 180) / Math.PI
}
/** The name of what she cut, if it has one. A wobbly triangle is a triangle, too. */
export function shapeOf(line: readonly Dot[]): ShapeId | null {
  const area = areaOf(line)
  const hull = band(line)
  // A piece with a bay in it is something of its own.
  if (area < areaOf(hull) * 0.88) return null
  const round = lengthOf([...hull, hull[0]])
  const [xs, ys] = [hull.map(([x]) => x), hull.map(([, y]) => y)]
  const reach = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  const corners = around(hull, reach * 0.085)
  if (corners.length === 3) return 'triangle'
  if ((4 * Math.PI * area) / (round * round) > 0.89 && corners.length !== 4) return 'circle'
  if (corners.length === 4) {
    const wide = corners.map((dot, i) => corner(corners[(i + 3) % 4], dot, corners[(i + 1) % 4]))
    if (wide.every((w) => Math.abs(w - 90) < 20)) {
      // In the corners of a rectangle there is paper; those of an oval are cut off.
      if (area < areaOf(corners) * 1.14) {
        const [a, b] = [far(corners[0], corners[1]), far(corners[1], corners[2])]
        return Math.min(a, b) / Math.max(a, b) > 0.8 ? 'square' : 'rectangle'
      }
      return (4 * Math.PI * area) / (round * round) > 0.89 ? 'circle' : 'oval'
    }
  }
  return (4 * Math.PI * area) / (round * round) > 0.72 && corners.length > 3 && area > areaOf(corners) * 1.12
    ? 'oval'
    : null
}

/** Shapes that are cut by themselves, for hands that are still small. */
export const PUNCHES = ['circle', 'square', 'triangle', 'heart', 'star', 'flower'] as const
export type PunchId = (typeof PUNCHES)[number]
const wheel = (many: number, at: (turn: number, i: number) => number): Dot[] =>
  Array.from({ length: many }, (_, i) => {
    const turn = (i / many) * 2 * Math.PI - Math.PI / 2
    const r = at(turn, i)
    return [Math.round(500 + r * Math.cos(turn)), Math.round(500 + r * Math.sin(turn))]
  })
export const PUNCHED: Record<PunchId, readonly Dot[]> = {
  circle: wheel(40, () => 300),
  square: [
    [230, 230],
    [770, 230],
    [770, 770],
    [230, 770],
  ],
  triangle: [
    [500, 190],
    [830, 760],
    [170, 760],
  ],
  heart: Array.from({ length: 44 }, (_, i): Dot => {
    const t = (i / 44) * 2 * Math.PI
    return [
      Math.round(500 + 19 * 16 * Math.sin(t) ** 3),
      Math.round(470 - 19 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))),
    ]
  }),
  star: wheel(10, (_, i) => (i % 2 ? 150 : 340)),
  flower: wheel(60, (turn) => 250 + 70 * Math.cos(5 * (turn + Math.PI / 2))),
}

// ------------------------------------------------------------------ the pile

/** From the picture into the measure of a piece. */
const within = ({ x, y, turn, grow }: Place, [a, b]: Dot): Dot => {
  const t = (-turn * Math.PI) / 180
  const [dx, dy] = [a - x, b - y]
  return [(dx * Math.cos(t) - dy * Math.sin(t)) / grow, (dx * Math.sin(t) + dy * Math.cos(t)) / grow]
}
export const isInside = (line: readonly Dot[], [x, y]: Dot): boolean => {
  let inside = false
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
    const [a, b] = line[i]
    const [c, d] = line[j]
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) inside = !inside
  }
  return inside
}
/** A piece with everything that is stuck on it: what lies on top of it with its middle, and so on. */
export function stuckTo(pieces: readonly Piece[], at: number): number[] {
  const all = [at]
  for (let i = at + 1; i < pieces.length; i++) {
    const { x, y } = pieces[i]
    if (
      all.some((n) => {
        const under = pieces[n]
        return under.k === 'cut' && isInside(under.line, within(under, [x, y]))
      })
    )
      all.push(i)
  }
  return all
}
/** The topmost piece under a finger. Small things are easier to get hold of than they look. */
export function hitAt(pieces: readonly Piece[], dot: Dot, reach: (bit: BitId) => number): number {
  for (let i = pieces.length - 1; i >= 0; i--) {
    const one = pieces[i]
    if (
      one.k === 'cut'
        ? isInside(one.line, within(one, dot))
        : far([one.x, one.y], dot) < Math.max(46, reach(one.is) * one.grow)
    )
      return i
  }
  // Nothing right there: then what is near.
  let best = -1
  let least = 60
  pieces.forEach((one, i) => {
    const d =
      one.k === 'cut'
        ? Math.min(...one.line.map((edge) => far(edge, within(one, dot)))) * one.grow
        : far([one.x, one.y], dot)
    if (d < least) {
      least = d
      best = i
    }
  })
  return best
}
/** For each piece, the lowest one it goes with. */
export function rootsOf(pieces: readonly Piece[]): number[] {
  const roots = pieces.map((_, i) => i)
  pieces.forEach((_, i) => {
    if (roots[i] === i) for (const n of stuckTo(pieces, i)) if (roots[n] === n) roots[n] = i
  })
  return roots
}
export const GROWN = [0.18, 2.6] as const
const keepIn = (n: number): number => Math.round(Math.max(0, Math.min(SIZE, n)))
/** All of them together, moved, turned and made bigger around the middle of the first. */
export function changed(
  pieces: readonly Piece[],
  held: readonly number[],
  { dx = 0, dy = 0, turn = 0, grow = 1 }: { dx?: number; dy?: number; turn?: number; grow?: number },
): Piece[] {
  const first = pieces[held[0]]
  const big = Math.max(GROWN[0] / first.grow, Math.min(GROWN[1] / first.grow, grow))
  const t = (turn * Math.PI) / 180
  // It never goes all the way out of the picture, where no finger could fetch it back.
  const [mx, my] = [keepIn(first.x + dx) - first.x, keepIn(first.y + dy) - first.y]
  return pieces.map((one, i) => {
    if (!held.includes(i)) return one
    const [ax, ay] = [(one.x - first.x) * big, (one.y - first.y) * big]
    return {
      ...one,
      x: Math.round(first.x + mx + ax * Math.cos(t) - ay * Math.sin(t)),
      y: Math.round(first.y + my + ax * Math.sin(t) + ay * Math.cos(t)),
      turn: Math.round(one.turn + turn) % 360,
      grow: Math.round(one.grow * big * 1000) / 1000,
    }
  })
}
/** On top of everything else, with all that is stuck on it. */
export const onTop = (pieces: readonly Piece[], held: readonly number[]): Piece[] => [
  ...pieces.filter((_, i) => !held.includes(i)),
  ...held.map((i) => pieces[i]),
]
export const without = (pieces: readonly Piece[], held: readonly number[]): Piece[] =>
  pieces.filter((_, i) => !held.includes(i))

// ------------------------------------------------------------------ what is kept

const isNumber = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)
const isOne = <T extends string>(all: readonly T[], id: unknown): id is T => (all as readonly unknown[]).includes(id)
/** As short as it can be: the outline as one row of numbers. */
export const keptOf = ({ back, pieces }: Picture) => ({
  b: back,
  p: pieces.map((one) => [
    one.k === 'cut' ? one.paper : `+${one.is}`,
    one.x,
    one.y,
    one.turn,
    one.grow,
    ...(one.k === 'cut' ? one.line.flat() : []),
  ]),
})
function readPiece(kept: unknown): Piece | null {
  if (!Array.isArray(kept)) return null
  const [is, x, y, turn, grow, ...line] = kept as unknown[]
  if (![x, y, turn, grow, ...line].every(isNumber) || typeof is !== 'string') return null
  const place = { x, y, turn, grow } as Place
  if (place.grow <= 0) return null
  if (is.startsWith('+')) {
    const bit = is.slice(1)
    return isOne(BIT_IDS, bit) ? { k: 'bit', is: bit, ...place } : null
  }
  if (!isOne(PAPERS, is) || line.length < 6 || line.length % 2) return null
  const dots = Array.from({ length: line.length / 2 }, (_, i): Dot => [
    line[i * 2] as number,
    line[i * 2 + 1] as number,
  ])
  return { k: 'cut', paper: is, line: dots, ...place }
}
export function pictureOf(kept: unknown): Picture | null {
  if (typeof kept !== 'object' || kept === null) return null
  const { b, p } = kept as { b?: unknown; p?: unknown }
  if (!isOne(BACKS, b) || !Array.isArray(p)) return null
  return {
    back: b,
    pieces: p
      .map(readPiece)
      .filter((one) => one !== null)
      .slice(0, MOST_PIECES),
  }
}
