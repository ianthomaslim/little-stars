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
/** On the first level each place is tinted with the colour that goes there. */
export const TINT_LEVEL = 1

/** A piece let go this near its place drops in; a little further still does, if no other place is nearer. */
export const SNAP = 12
export const SNAP_LOOSE = 20

export function puzzlePages(level: number): Page[] {
  if (level <= 1) return PAGES.filter((p) => p.regions.length <= 6)
  if (level === 2) return PAGES.filter((p) => p.regions.length >= 7 && p.regions.length <= 8)
  if (level === 3) return PAGES.filter((p) => p.regions.length >= 8)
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
export function findPlace(pieces: Piece[], filled: (number | null)[], piece: number, at: [number, number]): number {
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
  if (ownFar <= SNAP) return own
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
