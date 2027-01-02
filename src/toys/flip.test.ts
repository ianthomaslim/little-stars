import { describe, expect, it } from 'vitest'
import {
  ACTORS,
  blank,
  bookOf,
  boxOf,
  doing,
  figures,
  heldAt,
  isFull,
  isGround,
  keptOf,
  MOST_BOOKS,
  MOST_PAGES,
  MOST_POINTS,
  MOVES,
  packed,
  plain,
  SIDE,
  stepOf,
  turnedOver,
  unpacked,
  without,
  type Book,
  type Line,
  type Page,
  type Shown,
} from './flip'
import { FLIP_LINES } from './flipwords'

const line = (p: number[], w = 11): Line => ({ k: 'line', ink: 'blue', w, p })
const round = (cx: number, cy: number, r: number) =>
  line(Array.from({ length: 25 }, (_, i) => [cx + r * Math.cos(i / 3.82), cy + r * Math.sin(i / 3.82)]).flat())
const pic = (x: number, y: number): Shown => ({ k: 'pic', is: 'cat', x, y, s: 200, r: 0 })
const ground = line([0, 700, 400, 690, 800, 705])
/** A face with two eyes and a mouth, a ball far from it, and the ground both are on. */
const page: Page = [
  round(200, 300, 90),
  line([170, 280, 171, 285]),
  line([230, 280, 231, 285]),
  line([170, 330, 200, 350, 230, 330]),
  ground,
  pic(600, 300),
]

describe('a line', () => {
  it('leaves out the points it does not need, and keeps its corners', () => {
    expect(plain([0, 0, 100, 1, 200, 0, 300, 0])).toEqual([0, 0, 300, 0])
    expect(plain([0, 0, 100, 0, 100, 100])).toEqual([0, 0, 100, 0, 100, 100])
    // There and back again on the same line: the far end must not be lost.
    expect(plain([0, 0, 300, 0, 10, 0])).toEqual([0, 0, 300, 0, 10, 0])
    expect(plain([5, 5])).toEqual([5, 5])
  })

  it('is kept as short text, and comes out as it went in', () => {
    const p = [-880, 0, 800, 799, 1600, -20]
    unpacked(packed(p)).forEach((n, i) => expect(Math.abs(n - p[i])).toBeLessThanOrEqual(1))
    expect(packed(p)).toHaveLength(p.length * 2)
  })
})

describe('what belongs together', () => {
  it('is what touches, and what is inside of it', () => {
    expect(figures(page)).toEqual([[0, 1, 2, 3], [5]])
    expect(isGround(ground)).toBe(true)
  })

  it('is taken hold of as a whole, also in its middle', () => {
    expect(heldAt(page, 110, 300)).toEqual([0, 1, 2, 3])
    expect(heldAt(page, 205, 305)).toEqual([0, 1, 2, 3])
    expect(heldAt(page, 600, 310)).toEqual([5])
    expect(heldAt(page, 400, 695)).toEqual([4])
    expect(heldAt(page, 400, 60)).toEqual([])
  })
})

describe('a book that moves by itself', () => {
  const book: Book = { scene: 'meadow', pages: [page] }

  it('gets all its pages from one, and the ground stays where it is', () => {
    for (const move of MOVES) {
      const made = doing(book, move)
      expect(made.pages).toHaveLength(MOST_PAGES)
      for (const one of made.pages) {
        expect(one).toHaveLength(page.length)
        expect(one[4]).toEqual(ground)
      }
      // No two pages after each other are the same: it does move.
      for (let k = 1; k < MOST_PAGES; k++) expect(made.pages[k], `${move} ${k}`).not.toEqual(made.pages[k - 1])
    }
  })

  it('begins where she drew it; only what grows ends there', () => {
    const box = boxOf([pic(600, 300)])
    for (const move of MOVES) {
      const { dx = 0, dy = 0, by = 1, turn = 0 } = stepOf(move, move === 'grow' ? MOST_PAGES - 1 : 0, MOST_PAGES, box)
      expect([dx, dy, by, turn].map((n) => Math.round(n * 1000) / 1000 + 0)).toEqual([0, 0, 1, 0])
    }
  })

  it('leaves the pages she made herself as many as they are', () => {
    const own: Book = { scene: 'sea', pages: [[pic(200, 200)], [pic(240, 200)], [pic(280, 200)]] }
    const made = doing(own, 'hop')
    expect(made.pages.map((one) => (one[0] as Shown).x)).toEqual([200, 240, 280])
    expect((made.pages[1][0] as Shown).y).toBeLessThan(200)
  })

  it('comes in again on the left when it has gone out on the right', () => {
    const box = boxOf([pic(600, 300)])
    const wide = box.x1 - box.x0
    for (let k = 0; k < MOST_PAGES; k++) {
      const { dx = 0 } = stepOf('fly', k, MOST_PAGES, box)
      expect(box.x0 + dx).toBeLessThanOrEqual(SIDE)
      expect(box.x1 + dx).toBeGreaterThanOrEqual(-wide)
    }
  })
})

describe('the pages', () => {
  it('a new one has the same on it, and comes after the one that is open', () => {
    const book: Book = { scene: 'paper', pages: [[pic(1, 1)], [pic(2, 2)]] }
    expect(turnedOver(book, 0).pages.map((one) => (one[0] as Shown).x)).toEqual([1, 1, 2])
    let full = book
    for (let i = 0; i < 12; i++) full = turnedOver(full, 0)
    expect(full.pages).toHaveLength(MOST_PAGES)
  })

  it('the last one is only emptied', () => {
    expect(without({ scene: 'sea', pages: [page] }, 0)).toEqual({ scene: 'sea', pages: [[]] })
    expect(without({ scene: 'sea', pages: [page, []] }, 0).pages).toEqual([[]])
  })
})

describe('what is kept', () => {
  it('is found again', () => {
    const book: Book = { scene: 'night', pages: [page, []] }
    const back = bookOf(JSON.parse(JSON.stringify(keptOf(book))))!
    expect(back.scene).toBe('night')
    expect(back.pages.map((one) => one.length)).toEqual([6, 0])
    expect(back.pages[0][5]).toEqual(pic(600, 300))
    expect(bookOf(keptOf(blank()))).toEqual(blank())
  })

  it('is left out when it makes no sense', () => {
    for (const wrong of [null, 3, {}, { in: 'moon', on: [[]] }, { in: 'sea', on: [] }, { in: 'sea' }])
      expect(bookOf(wrong)).toBeNull()
    const odd = [
      [99, 11, '0000'],
      [0, 11, '???'],
      [0, 11, '000'],
      ['dragon', 1, 1, 1, 1],
      ['cat', 1, null, 1, 1],
      5,
      null,
    ]
    expect(bookOf({ in: 'sea', on: [odd] })!.pages).toEqual([[]])
  })

  it('has room for a full shelf', () => {
    const p = Array.from({ length: 300 }, (_, i) => i)
    const full: Page = Array.from({ length: Math.ceil((MOST_POINTS * 2) / 300) + 1 }, () => line(p))
    expect(isFull(full)).toBe(true)
    const book = keptOf({ scene: 'meadow', pages: Array.from({ length: MOST_PAGES }, () => full) })
    // What `keep.ts` has room for.
    expect(JSON.stringify({ mine: 0, books: Array.from({ length: MOST_BOOKS }, () => book) }).length).toBeLessThan(
      250_000,
    )
  })
})

describe('the words', () => {
  it('have something for everything, each only once', () => {
    expect(FLIP_LINES.every((one) => one.trim().length > 0)).toBe(true)
    expect(new Set(FLIP_LINES).size).toBe(FLIP_LINES.length)
    expect(FLIP_LINES.length).toBeGreaterThan(ACTORS.length + MOVES.length)
  })
})
