import { describe, expect, it } from 'vitest'
import { GAMES, MAX_LEVEL } from '../data/games'
import { seededRng } from '../lib/random'
import { PAGES } from '../paint/pages'
import {
  MODEL_LEVEL,
  SHADOW_LEVEL,
  SNAP,
  SNAP_FREE,
  SNAP_LOOSE,
  cutFor,
  cutTiles,
  findPlace,
  nextPuzzle,
  puzzlePages,
  puzzleStars,
  slipsForTwo,
  wildAt,
  type Piece,
} from './puzzle'

const box = (x: number, y: number, kind: number, size = 10): Piece => ({
  x: x - size / 2,
  y: y - size / 2,
  w: size,
  h: size,
  kind,
})

describe('puzzles', () => {
  it('has pictures for every level, bigger as the levels go up', () => {
    expect(MAX_LEVEL.puzzle).toBe(GAMES.puzzle.levels.length)
    for (let level = 1; level <= MAX_LEVEL.puzzle; level++) {
      expect(puzzlePages(level).length).toBeGreaterThanOrEqual(5)
    }
    expect(Math.max(...puzzlePages(1).map((p) => p.regions.length))).toBeLessThanOrEqual(6)
    expect(Math.min(...puzzlePages(2).map((p) => p.regions.length))).toBeGreaterThanOrEqual(7)
    expect(Math.min(...puzzlePages(3).map((p) => p.regions.length))).toBeGreaterThanOrEqual(8)
    expect(puzzlePages(4)).toHaveLength(PAGES.length)
  })

  it('goes through every picture of a level before one comes back, and never the same one twice running', () => {
    for (let level = 1; level <= MAX_LEVEL.puzzle; level++) {
      const pool = puzzlePages(level).length
      const rng = seededRng(level)
      const seen: string[] = []
      const order: string[] = []
      for (let i = 0; i < pool * 3; i++) order.push(nextPuzzle(level, rng, seen).id)
      expect(new Set(order.slice(0, pool)).size).toBe(pool)
      expect(new Set(order.slice(pool, pool * 2)).size).toBe(pool)
      order.forEach((id, i) => expect(i === 0 || id !== order[i - 1]).toBe(true))
    }
  })

  it('drops a piece into its place when it is let go on it, and nowhere else', () => {
    const pieces = [box(20, 20, 0), box(60, 20, 1), box(20, 60, 2)]
    const none = [null, null, null]
    expect(findPlace(pieces, none, 0, [20, 20])).toBe(0)
    expect(findPlace(pieces, none, 0, [20 + SNAP - 1, 20])).toBe(0)
    // A little further off still counts while its own place is the nearest one...
    expect(findPlace(pieces, none, 0, [20, 20 - SNAP_LOOSE + 1])).toBe(0)
    expect(findPlace(pieces, none, 0, [20, 20 - SNAP_LOOSE - 1])).toBe(-1)
    // ...but not when it was let go on another piece's place.
    expect(findPlace(pieces, none, 0, [60, 20])).toBe(-1)
    expect(findPlace(pieces, none, 0, [42, 20])).toBe(-1)
    expect(findPlace(pieces, none, 1, [60, 22])).toBe(1)
    // A place that is taken takes nothing more.
    expect(findPlace(pieces, [0, null, null], 0, [20, 20])).toBe(-1)
  })

  it('lets pieces that look alike go in each other\u2019s places', () => {
    const pieces = [box(20, 20, 0), box(60, 20, 0), box(20, 60, 2)]
    expect(findPlace(pieces, [null, null, null], 0, [60, 20])).toBe(1)
    expect(findPlace(pieces, [null, 0, null], 1, [22, 21])).toBe(0)
    expect(findPlace(pieces, [null, 0, null], 1, [60, 20])).toBe(-1)
    // Shapes inside one another (a rainbow's bands) each go to their own.
    const nested = [box(50, 50, 0, 80), box(50, 54, 1, 60), box(50, 58, 2, 40)]
    expect(findPlace(nested, [null, null, null], 2, [50, 52])).toBe(2)
    expect(findPlace(nested, [null, null, null], 0, [50, 56])).toBe(0)
  })

  it('gives three stars for hardly a slip, and none for trying every piece everywhere', () => {
    expect(puzzleStars(6, 0)).toBe(3)
    expect(puzzleStars(6, 1)).toBe(3)
    expect(puzzleStars(6, 2)).toBe(2)
    expect(puzzleStars(6, slipsForTwo(6))).toBe(2)
    expect(puzzleStars(6, slipsForTwo(6) + 1)).toBe(1)
    expect(puzzleStars(13, 7)).toBe(2)
    expect(puzzleStars(13, 8)).toBe(1)
    expect(wildAt(5)).toBe(10)
    expect(wildAt(13)).toBe(26)
    expect(wildAt(3)).toBe(8)
  })

  it('takes the shadow away after the shadow level, and then cuts the picture in squares', () => {
    expect(MODEL_LEVEL).toBe(SHADOW_LEVEL + 1)
    expect([1, 4, 5].map(cutFor)).toEqual([null, null, null])
    expect(cutFor(6)).toEqual([3, 3])
    expect(cutFor(MAX_LEVEL.puzzle)).toEqual([4, 4])
    expect(puzzlePages(MODEL_LEVEL)).toHaveLength(PAGES.length)
  })

  it('cuts squares that lock together: a knob always meets a hollow, and the outside is straight', () => {
    for (const cut of [cutFor(6)!, cutFor(7)!]) {
      const [cols, rows] = cut
      for (let seed = 1; seed <= 20; seed++) {
        const tiles = cutTiles(cut, seededRng(seed))
        expect(tiles).toHaveLength(cols * rows)
        tiles.forEach(({ edges: [top, right, bottom, left], d, x, y }, i) => {
          const col = i % cols
          const row = Math.floor(i / cols)
          expect([x, y]).toEqual([(col * 100) / cols, (row * 100) / rows])
          expect(top === 0).toBe(row === 0)
          expect(left === 0).toBe(col === 0)
          expect(right === 0).toBe(col === cols - 1)
          expect(bottom === 0).toBe(row === rows - 1)
          if (right) expect(right + tiles[i + 1].edges[3]).toBe(0)
          if (bottom) expect(bottom + tiles[i + cols].edges[0]).toBe(0)
          expect(d).not.toMatch(/NaN|undefined/)
          expect(d.match(/A/g)).toHaveLength([top, right, bottom, left].filter(Boolean).length)
        })
      }
    }
  })

  it('takes a square let go in the middle of its own place, and never one let go on another', () => {
    for (const cut of [cutFor(6)!, cutFor(7)!]) {
      const pieces = cutTiles(cut, seededRng(3)).map(({ x, y, w, h }, i) => ({ x, y, w, h, kind: i }))
      const none = pieces.map(() => null)
      pieces.forEach((_, i) =>
        pieces.forEach((place, j) => {
          const at: [number, number] = [place.x + place.w / 2, place.y + place.h / 2]
          expect(findPlace(pieces, none, i, at)).toBe(i === j ? i : -1)
        }),
      )
    }
  })

  it('is less strict on an empty board, where there is no line to aim at', () => {
    const pieces = [box(30, 30, 0, 30), box(44, 30, 1, 30)]
    const at: [number, number] = [30 - SNAP_FREE + 1, 30]
    expect(findPlace(pieces, [null, null], 0, at, SNAP_FREE)).toBe(0)
    // Nearer to the other place, but still close to its own.
    expect(findPlace(pieces, [null, null], 0, [44, 32])).toBe(-1)
    expect(findPlace(pieces, [null, null], 0, [44, 32], SNAP_FREE)).toBe(0)
  })
})
