/**
 * Puzzles: a picture from the painting pages, taken apart. The rules that
 * need no screen live here: which pictures a level uses, where a piece that
 * is let go belongs, and what a finished puzzle is worth.
 */
import type { Rng } from '../lib/random'
import { pick } from '../lib/random'
import { PAGES, type Page } from '../paint/pages'

/** What can be seen of one part of the picture: the box round it, in page units. */
export type Piece = {
  x: number
  y: number
  w: number
  h: number
  /** Pieces of the same kind look alike, so each fits the other's place. */
  kind: number
}

/** From this level on the board shows only the picture's shadow, with no lines to match. */
export const SHADOW_LEVEL = 4
/** From this level on the board is empty, with the finished picture in small beside it to look at. */
export const MODEL_LEVEL = 5
/** On the first level each place is tinted with the colour that goes there. */
export const TINT_LEVEL = 1

/** A piece let go this near its place drops in; a little further still does, if no other place is nearer. */
export const SNAP = 12
export const SNAP_LOOSE = 20
/** On an empty board there is nothing to aim at: near enough is good enough. */
export const SNAP_FREE = 17

/** How many squares across and down the picture is cut into; null when it comes apart in its own parts. */
export function cutFor(level: number): [cols: number, rows: number] | null {
  return level < 6 ? null : level === 6 ? [3, 3] : [4, 4]
}

/** One square of a cut-up picture, with its knobs and hollows. */
export type Tile = {
  d: string
  x: number
  y: number
  w: number
  h: number
  /** Top, right, bottom, left: 1 is a knob, -1 a hollow, 0 the edge of the picture. */
  edges: [number, number, number, number]
}

/** Cuts the 100 × 100 page into squares that lock together, with a knob or a hollow on every inner side. */
export function cutTiles([cols, rows]: [number, number], rng: Rng): Tile[] {
  const flip = () => (rng() < 0.5 ? 1 : -1)
  const across = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, flip))
  const down = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, flip))
  const w = 100 / cols
  const h = 100 / rows
  const round = (n: number) => +n.toFixed(2)
  const unit = Math.min(w, h) / 25
  /** One side, walked clockwise: a knob sticks out to the left of the way, a hollow goes in. */
  const side = (x0: number, y0: number, x1: number, y1: number, sign: number): string => {
    if (sign === 0) return `L${round(x1)} ${round(y1)}`
    const far = Math.hypot(x1 - x0, y1 - y0)
    const at = (t: number) => `${round(x0 + ((x1 - x0) / far) * t)} ${round(y0 + ((y1 - y0) / far) * t)}`
    const r = round(3.5 * unit)
    return `L${at(far / 2 - 2.6 * unit)}A${r} ${r} 0 1 ${sign > 0 ? 1 : 0} ${at(far / 2 + 2.6 * unit)}L${round(x1)} ${round(y1)}`
  }
  const tiles: Tile[] = []
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      const x = col * w
      const y = row * h
      const edges: Tile['edges'] = [
        row === 0 ? 0 : -down[row - 1][col],
        col === cols - 1 ? 0 : across[row][col],
        row === rows - 1 ? 0 : down[row][col],
        col === 0 ? 0 : -across[row][col - 1],
      ]
      const d =
        `M${round(x)} ${round(y)}` +
        side(x, y, x + w, y, edges[0]) +
        side(x + w, y, x + w, y + h, edges[1]) +
        side(x + w, y + h, x, y + h, edges[2]) +
        side(x, y + h, x, y, edges[3]) +
        'Z'
      tiles.push({ d, x, y, w, h, edges })
    }
  return tiles
}

/** Pictures that fill the page well enough to be cut into squares: hardly a square without something on it. */
const CUT_UP = [
  'hero',
  'princess',
  'spider',
  'castle',
  'crown',
  'butterfly',
  'caterpillar',
  'rocket',
  'house',
  'cat',
  'flower',
  'train',
]

export function puzzlePages(level: number): Page[] {
  if (level <= 1) return PAGES.filter((p) => p.regions.length <= 6)
  if (level === 2) return PAGES.filter((p) => p.regions.length >= 7 && p.regions.length <= 8)
  if (level === 3) return PAGES.filter((p) => p.regions.length >= 8)
  if (cutFor(level)) return PAGES.filter((p) => CUT_UP.includes(p.id))
  return PAGES
}

/** The next picture: one not made lately, while there are any. `seen` is added to. */
export function nextPuzzle(level: number, rng: Rng, seen: string[]): Page {
  const pool = puzzlePages(level)
  let fresh = pool.filter((p) => !seen.includes(p.id))
  if (fresh.length === 0) {
    // All made: start again, but not with the one just finished.
    const last = seen[seen.length - 1]
    seen.length = 0
    fresh = pool.length > 1 ? pool.filter((p) => p.id !== last) : pool
  }
  const page = pick(rng, fresh)
  seen.push(page.id)
  return page
}

const middle = (p: Piece): [number, number] => [p.x + p.w / 2, p.y + p.h / 2]

/**
 * Where a piece let go at this point belongs: the empty place of its own kind
 * that it is on, or -1 when it is not on one.
 */
export function findPlace(
  pieces: Piece[],
  filled: (number | null)[],
  piece: number,
  at: [number, number],
  snap = SNAP,
): number {
  let own = -1
  let ownFar = Infinity
  let otherFar = Infinity
  pieces.forEach((place, i) => {
    if (filled[i] !== null) return
    const [cx, cy] = middle(place)
    const d = Math.hypot(at[0] - cx, at[1] - cy)
    if (place.kind === pieces[piece].kind) {
      if (d < ownFar) {
        ownFar = d
        own = i
      }
    } else if (d < otherFar) {
      otherFar = d
    }
  })
  if (own < 0) return -1
  if (ownFar <= snap) return own
  return ownFar <= SNAP_LOOSE && ownFar <= otherFar ? own : -1
}

/** How many pieces put in the wrong place (or shown) still leave two stars. */
export function slipsForTwo(pieces: number): number {
  return Math.max(2, Math.ceil(pieces / 2))
}

/** Three stars for a puzzle made with hardly a slip, two for a few, one for many. */
export function puzzleStars(pieces: number, slips: number): number {
  return slips <= 1 ? 3 : slips <= slipsForTwo(pieces) ? 2 : 1
}

/** This many wrong places, and every piece was tried everywhere: no stars for that. */
export function wildAt(pieces: number): number {
  return Math.max(8, pieces * 2)
}
