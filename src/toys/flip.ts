/**
 * The rules of the flip book: pages with lines and pictures on them, and how what is on a page moves from one page to
 * the next. A page is square, `SIDE` wide, whatever the screen.
 */
import type { EmojiId } from '../data/emoji'

export const SIDE = 800
export const MOST_PAGES = 8
export const MOST_BOOKS = 6
/** Points of all the lines on one page, and lines and pictures on it. */
export const MOST_POINTS = 450
export const MOST_THINGS = 60

export const INKS = ['black', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'white'] as const
export type Ink = (typeof INKS)[number]
export const PENS = { thin: 11, thick: 30 } as const
export type Pen = keyof typeof PENS
export const SCENES = ['paper', 'meadow', 'sea', 'night', 'room'] as const
export type Scene = (typeof SCENES)[number]
export const ACTORS = [
  'ball',
  'cat',
  'fish',
  'bird',
  'rocket',
  'car',
  'butterfly',
  'frog',
  'tulip',
  'star',
] as const satisfies readonly EmojiId[]
export type Actor = (typeof ACTORS)[number]
/** What a whole page can be told to do, and the book does it. */
export const MOVES = ['hop', 'fly', 'grow', 'turn', 'dance'] as const
export type Move = (typeof MOVES)[number]

/** A line: its ink, how wide, and its points: x, y, x, y ... */
export type Line = { k: 'line'; ink: Ink; w: number; p: number[] }
/** A picture: where its middle is, how big, and how far it has turned, in degrees. */
export type Shown = { k: 'pic'; is: Actor; x: number; y: number; s: number; r: number }
export type Thing = Line | Shown
export type Page = readonly Thing[]
export type Book = { scene: Scene; pages: readonly Page[] }

export const PICTURE = 210
export const blank = (): Book => ({ scene: 'paper', pages: [[]] })
export const isBlank = (book: Book): boolean => book.pages.every((page) => page.length === 0)
export const pointsOf = (page: Page): number =>
  page.reduce((n, one) => n + (one.k === 'line' ? one.p.length / 2 : 0), 0)
export const isFull = (page: Page): boolean => pointsOf(page) >= MOST_POINTS || page.length >= MOST_THINGS

// ---------------------------------------------------------------- lines

/** The points of a line that it needs: one that lies as good as straight between its neighbours can go. */
export function plain(p: readonly number[], near = 2.6): number[] {
  const n = p.length / 2
  if (n < 3) return [...p]
  const needed = new Set([0, n - 1])
  const look: [number, number][] = [[0, n - 1]]
  while (look.length > 0) {
    const [a, b] = look.pop()!
    const [ax, ay, bx, by] = [p[2 * a], p[2 * a + 1], p[2 * b], p[2 * b + 1]]
    const long = Math.hypot(bx - ax, by - ay)
    let [far, at] = [near, -1]
    for (let i = a + 1; i < b; i++) {
      const [x, y] = [p[2 * i] - ax, p[2 * i + 1] - ay]
      const off = long < 1e-6 ? Math.hypot(x, y) : Math.abs(x * (by - ay) - y * (bx - ax)) / long
      // On a line that turns back, a point can be on the same straight line and yet be past its end.
      const along = long < 1e-6 ? 0 : (x * (bx - ax) + y * (by - ay)) / long
      const past = Math.max(off, -along, along - long)
      if (past > far) [far, at] = [past, i]
    }
    if (at < 0) continue
    needed.add(at)
    look.push([a, at], [at, b])
  }
  return [...needed].sort((a, b) => a - b).flatMap((i) => [p[2 * i], p[2 * i + 1]])
}

export type Box = { x0: number; y0: number; x1: number; y1: number }
export function boxOf(things: readonly Thing[]): Box {
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
  const add = (x: number, y: number, by: number) => {
    box.x0 = Math.min(box.x0, x - by)
    box.y0 = Math.min(box.y0, y - by)
    box.x1 = Math.max(box.x1, x + by)
    box.y1 = Math.max(box.y1, y + by)
  }
  for (const one of things)
    if (one.k === 'pic') add(one.x, one.y, one.s * 0.45)
    else for (let i = 0; i < one.p.length; i += 2) add(one.p[i], one.p[i + 1], one.w / 2)
  return box
}

/** How far a place is from a line or a picture: 0 when it is on it. */
export function farFrom(one: Thing, x: number, y: number): number {
  if (one.k === 'pic') return Math.max(0, Math.hypot(x - one.x, y - one.y) - one.s * 0.42)
  let best = Infinity
  for (let i = 0; i < one.p.length; i += 2) {
    const [ax, ay] = [one.p[i], one.p[i + 1]]
    const [bx, by] = i + 2 < one.p.length ? [one.p[i + 2], one.p[i + 3]] : [ax, ay]
    const long = (bx - ax) ** 2 + (by - ay) ** 2
    const t = long === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long))
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
  }
  return Math.max(0, best - one.w / 2)
}

// ---------------------------------------------------------------- what belongs together

/** The ground, a road, the rain's long streaks: a line from one side to the other stays where it is. */
export const isGround = (one: Thing): boolean => {
  if (one.k === 'pic') return false
  const box = boxOf([one])
  return box.x1 - box.x0 > SIDE * 0.74
}

const TOUCH = 26
function touch(a: Thing, b: Thing): boolean {
  const [p, q] = [boxOf([a]), boxOf([b])]
  if (p.x1 + TOUCH < q.x0 || q.x1 + TOUCH < p.x0 || p.y1 + TOUCH < q.y0 || q.y1 + TOUCH < p.y0) return false
  if (a.k === 'pic' && b.k === 'pic') return Math.hypot(a.x - b.x, a.y - b.y) < (a.s + b.s) * 0.26
  const [line, other] = a.k === 'line' ? [a, b] : [b as Line, a]
  for (let i = 0; i < line.p.length; i += 2)
    if (farFrom(other, line.p[i], line.p[i + 1]) < TOUCH + line.w / 2) return true
  // A long line may pass a short one between two of its points.
  if (other.k === 'line')
    for (let i = 0; i < other.p.length; i += 2)
      if (farFrom(line, other.p[i], other.p[i + 1]) < TOUCH + other.w / 2) return true
  // An eye in the middle of a face touches nothing, and belongs to it.
  const inside = (small: Box, big: Box) =>
    small.x0 > big.x0 && small.x1 < big.x1 && small.y0 > big.y0 && small.y1 < big.y1
  return inside(p, q) || inside(q, p)
}

/** The figures on a page, each as the places of what it is made of. Ground belongs to no figure. */
export function figures(page: Page): number[][] {
  const of = page.map((_, i) => i)
  const top = (i: number): number => (of[i] === i ? i : (of[i] = top(of[i])))
  for (let i = 0; i < page.length; i++)
    for (let j = 0; j < i; j++)
      if (!isGround(page[i]) && !isGround(page[j]) && top(i) !== top(j) && touch(page[i], page[j])) of[top(i)] = top(j)
  const groups = new Map<number, number[]>()
  page.forEach((one, i) => {
    if (!isGround(one)) groups.set(top(i), [...(groups.get(top(i)) ?? []), i])
  })
  return [...groups.values()]
}

/** What she takes hold of at a place: the whole figure there. Empty when there is nothing. */
export function heldAt(page: Page, x: number, y: number, reach = 34): number[] {
  const all = figures(page)
  let [found, near] = [[] as number[], reach]
  for (const one of all) {
    for (const i of one) {
      const far = farFrom(page[i], x, y)
      if (far < near || (far === 0 && near === 0)) [found, near] = [one, far]
    }
  }
  if (found.length > 0) return found
  // Inside of a figure is as good as on its line.
  const round = all.find((one) => {
    const box = boxOf(one.map((i) => page[i]))
    return x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1
  })
  if (round) return round
  const ground = page.findIndex((one) => farFrom(one, x, y) < reach)
  return ground < 0 ? [] : [ground]
}

// ---------------------------------------------------------------- moving

/** Moved, made bigger and turned round a point that stays where it is. */
export type Shift = { dx?: number; dy?: number; by?: number; turn?: number; cx?: number; cy?: number }
export function shifted(one: Thing, { dx = 0, dy = 0, by = 1, turn = 0, cx = 0, cy = 0 }: Shift): Thing {
  const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]
  const place = (x: number, y: number): [number, number] => {
    const [u, v] = [(x - cx) * by, (y - cy) * by]
    return [cx + u * c - v * s + dx, cy + u * s + v * c + dy]
  }
  if (one.k === 'pic') {
    const [x, y] = place(one.x, one.y)
    return { ...one, x, y, s: one.s * by, r: (one.r + turn + 720) % 360 }
  }
  const p: number[] = []
  for (let i = 0; i < one.p.length; i += 2) p.push(...place(one.p[i], one.p[i + 1]))
  return { ...one, w: one.w * by, p }
}

export const shiftAt = (page: Page, which: readonly number[], shift: Shift): Page =>
  page.map((one, i) => (which.includes(i) ? shifted(one, shift) : one))

/** Where a figure is on page `k` of `n`, when it does something. On the first page it is where she drew it. */
export function stepOf(move: Move, k: number, n: number, box: Box): Shift {
  const t = k / n
  const [cx, cy] = [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2]
  switch (move) {
    case 'hop': {
      // As high as there is room, and at least a little.
      const high = Math.max(70, Math.min(260, box.y0 - 20))
      return { dy: -high * Math.sin(Math.PI * t) }
    }
    case 'fly': {
      const wide = box.x1 - box.x0
      const go = t * (SIDE + wide)
      // Out on the right, and in again on the left.
      return { dx: box.x0 + go > SIDE ? go - SIDE - wide : go, dy: -36 * Math.sin(2 * Math.PI * t) }
    }
    case 'grow':
      // Out of the ground: what is on the last page is as she drew it.
      return { by: n < 2 ? 1 : 0.22 + (0.78 * k) / (n - 1), cx, cy: box.y1 }
    case 'turn':
      return { turn: 360 * t, cx, cy }
    case 'dance':
      return { turn: 17 * Math.sin(2 * Math.PI * t), dx: 26 * Math.sin(2 * Math.PI * t), cx, cy: box.y1 }
  }
}

/** The whole book does something: a single page becomes eight, and where there are more, each goes its step further. */
export function doing(book: Book, move: Move): Book {
  const pages = book.pages.length === 1 ? Array.from({ length: MOST_PAGES }, () => book.pages[0]) : book.pages
  return {
    ...book,
    pages: pages.map((page, k) =>
      figures(page).reduce(
        (next, which) => shiftAt(next, which, stepOf(move, k, pages.length, boxOf(which.map((i) => page[i])))),
        page,
      ),
    ),
  }
}

// ---------------------------------------------------------------- pages

/** A new page after this one, with the same on it: she changes only what shall be different. */
export function turnedOver(book: Book, at: number): Book {
  if (book.pages.length >= MOST_PAGES) return book
  return { ...book, pages: [...book.pages.slice(0, at + 1), book.pages[at], ...book.pages.slice(at + 1)] }
}

export function without(book: Book, at: number): Book {
  if (book.pages.length < 2) return { ...book, pages: [[]] }
  return { ...book, pages: book.pages.filter((_, i) => i !== at) }
}

export const withPage = (book: Book, at: number, page: Page): Book => ({
  ...book,
  pages: book.pages.map((one, i) => (i === at ? page : one)),
})

// ---------------------------------------------------------------- what is kept

/** A place in two signs each way: from -900 to 1690, in steps of two. */
const [LOW, STEP, MANY] = [-900, 2, 1296]
const sign = (n: number): string =>
  Math.max(0, Math.min(MANY - 1, Math.round((n - LOW) / STEP)))
    .toString(36)
    .padStart(2, '0')
export const packed = (p: readonly number[]): string => p.map(sign).join('')
export function unpacked(text: string): number[] {
  const p: number[] = []
  for (let i = 0; i + 1 < text.length; i += 2) p.push(parseInt(text.slice(i, i + 2), 36) * STEP + LOW)
  return p
}

type Kept = readonly [ink: number, wide: number, points: string] | readonly [is: string, number, number, number, number]
export type KeptBook = { in: Scene; on: Kept[][] }

export const keptOf = (book: Book): KeptBook => ({
  in: book.scene,
  on: book.pages.map((page) =>
    page.map((one) =>
      one.k === 'line'
        ? ([INKS.indexOf(one.ink), Math.round(one.w * 10) / 10, packed(one.p)] as const)
        : ([one.is, Math.round(one.x), Math.round(one.y), Math.round(one.s), Math.round(one.r)] as const),
    ),
  ),
})

const isNumber = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)
function thingOf(one: unknown): Thing | null {
  if (!Array.isArray(one)) return null
  if (one.length === 3) {
    const [ink, w, text] = one as unknown[]
    if (!isNumber(ink) || !(ink in INKS) || !isNumber(w) || w <= 0 || typeof text !== 'string') return null
    if (text.length < 4 || text.length % 4 !== 0 || !/^[0-9a-z]+$/.test(text)) return null
    return { k: 'line', ink: INKS[ink], w: Math.min(w, 200), p: unpacked(text) }
  }
  const [is, x, y, s, r] = one as unknown[]
  if (!ACTORS.includes(is as Actor) || ![x, y, s, r].every(isNumber)) return null
  return { k: 'pic', is: is as Actor, x: x as number, y: y as number, s: s as number, r: r as number }
}

/** A book as it was kept, when it makes sense. */
export function bookOf(kept: unknown): Book | null {
  const { in: scene, on } = (kept ?? {}) as { in?: unknown; on?: unknown }
  if (!SCENES.includes(scene as Scene) || !Array.isArray(on) || on.length === 0) return null
  const pages = on
    .slice(0, MOST_PAGES)
    .map((page) => (Array.isArray(page) ? page.map(thingOf).filter((one) => one !== null) : []))
  return { scene: scene as Scene, pages }
}
