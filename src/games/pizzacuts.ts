/**
 * How a pizza is cut. It is a circle of radius 100 about (0, 0), a cut is a straight line all the way across, and the
 * pieces are what the lines leave of a square around it: whoever draws them cuts them out of the circle.
 */
import type { Pt } from '../tracing/geometry'

/** A line: which way it goes, in degrees, and how far it passes beside the middle. */
export type Cut = { turn: number; off: number }
export type Cuts = readonly Cut[]

const rad = (degrees: number) => (degrees * Math.PI) / 180
/** On which side of the line something lies, and how far away. */
const beside = ({ turn, off }: Cut, { x, y }: Pt) => x * Math.sin(rad(turn)) - y * Math.cos(rad(turn)) - off

/** The part of a piece that lies on one side of a line. */
function half(piece: readonly Pt[], cut: Cut, side: 1 | -1): Pt[] {
  const out: Pt[] = []
  piece.forEach((a, i) => {
    const b = piece[(i + 1) % piece.length]
    const [da, db] = [beside(cut, a) * side, beside(cut, b) * side]
    if (da >= 0) out.push(a)
    if (da > 0 !== db > 0 && da !== db) {
      const t = da / (da - db)
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  })
  return out
}

const AROUND = 130
const SQUARE: Pt[] = [
  { x: -AROUND, y: -AROUND },
  { x: AROUND, y: -AROUND },
  { x: AROUND, y: AROUND },
  { x: -AROUND, y: AROUND },
]

export type Piece = {
  outline: Pt[]
  /** The middle of it, inside the circle: that way it goes when the pieces are pulled apart. */
  middle: Pt
  /** How much of the pizza it is, from 0 to 1. */
  share: number
}

/** The pizza itself, near enough round, to measure the pieces with. */
const ROUND: Pt[] = Array.from({ length: 120 }, (_, i) => ({
  x: 100 * Math.cos(rad(i * 3)),
  y: 100 * Math.sin(rad(i * 3)),
}))

/** How large it is, and where its middle is. */
function measured(outline: readonly Pt[]): { size: number; middle: Pt } {
  let [twice, x, y] = [0, 0, 0]
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length]
    const part = a.x * b.y - b.x * a.y
    twice += part
    x += (a.x + b.x) * part
    y += (a.y + b.y) * part
  })
  return { size: Math.abs(twice) / 2, middle: { x: x / (3 * twice || 1), y: y / (3 * twice || 1) } }
}

export function piecesOf(cuts: Cuts): Piece[] {
  const whole = measured(ROUND).size
  let pieces = [{ outline: SQUARE, round: ROUND }]
  for (const cut of cuts)
    pieces = pieces.flatMap(({ outline, round }) =>
      ([1, -1] as const).map((side) => ({ outline: half(outline, cut, side), round: half(round, cut, side) })),
    )
  return pieces
    .filter(({ outline, round }) => outline.length > 2 && round.length > 2)
    .map(({ outline, round }) => {
      const { size, middle } = measured(round)
      return { outline, middle, share: size / whole }
    })
    .filter(({ share }) => share > 0.001)
}

/** Two halves, and four quarters, in any direction. */
export const fairCuts = (pieces: 2 | 4, turn: number): Cuts =>
  pieces === 2
    ? [{ turn, off: 0 }]
    : [
        { turn, off: 0 },
        { turn: turn + 90, off: 0 },
      ]

/** As many pieces, but not fair: one is clearly bigger than another. */
export const unfairCuts = (pieces: 2 | 4, turn: number, way: 0 | 1 | 2): Cuts => {
  if (pieces === 2) return [{ turn, off: [34, 50, -42][way] }]
  return [
    // Four slices side by side, as of bread.
    [
      { turn, off: 0 },
      { turn, off: 50 },
      { turn, off: -50 },
    ],
    // A cross that is not in the middle.
    [
      { turn, off: 32 },
      { turn: turn + 90, off: 26 },
    ],
    // A cross that leans.
    [
      { turn, off: 0 },
      { turn: turn + 48, off: 0 },
    ],
  ][way]
}

/** How large the drawing of a pizza is, with its plate. */
export const ACROSS = 244
/** Where the hand has to be to point at a piece, in parts of the drawing. */
export function pieceSpot(cuts: Cuts, at: number): { left: string; top: string } {
  const { middle } = piecesOf(cuts)[at]
  return { left: `${50 + (middle.x / ACROSS) * 100}%`, top: `${50 + (middle.y / ACROSS) * 100}%` }
}
