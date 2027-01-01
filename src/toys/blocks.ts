/**
 * Little Builder: a board of squares, and on each square a stack of wooden blocks. What goes on top of a stack (a roof,
 * a tree, a flag) stays on top: a block that is put under a roof makes the house one floor higher.
 *
 * A stack is written in short, from the ground up, with dots between: `w.W.^r` is a white block, a white one with a
 * window and a red roof. This is how worlds and ideas are written below, and how her town is kept.
 */
import { pick, pickWeighted, type Rng } from '../lib/random'
import type { EmojiId } from '../data/emoji'

/** Squares along a side: on a phone fewer, so that each is wide enough for a small finger. */
export const SMALL = 6
export const LARGE = 8
/** So many blocks can stand on each other. */
export const MOST = 5

export const INKS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'white', 'wood'] as const
export type Ink = (typeof INKS)[number]
export const SOLIDS = ['block', 'window', 'door'] as const
export type Solid = (typeof SOLIDS)[number]
export const TOPS = ['roof', 'tower', 'flag', 'tree', 'flowers', 'lamp'] as const
export type Top = (typeof TOPS)[number]
export type Ground = 'grass' | 'path' | 'water'
export const TOOLS = [...SOLIDS, ...TOPS, 'path', 'water', 'hammer'] as const
export type Tool = (typeof TOOLS)[number]
/** These come in all colours. */
export const COLOURFUL: readonly Tool[] = ['block', 'window', 'door', 'roof', 'tower', 'flag']

export type Piece = { kind: Solid; ink: Ink }
export type Cap = { kind: Top; ink: Ink }
export type Cell = { ground: Ground; stack: readonly Piece[]; cap: Cap | null }

export const PLACES = ['meadow', 'island', 'village', 'castle', 'desert', 'snow'] as const
export type PlaceId = (typeof PLACES)[number]
export type Town = { side: number; place: PlaceId; cells: readonly Cell[] }

// ---------------------------------------------------------------- written in short

const LETTERS: Record<string, Ink> = {
  r: 'red',
  o: 'orange',
  y: 'yellow',
  g: 'green',
  b: 'blue',
  p: 'purple',
  w: 'white',
  n: 'wood',
}
const LETTER = Object.fromEntries(Object.entries(LETTERS).map(([letter, ink]) => [ink, letter])) as Record<Ink, string>
const CAPS: Record<string, Top> = { '^': 'roof', '#': 'tower', '*': 'flag', '@': 'tree', '%': 'flowers', '!': 'lamp' }
const CAP_MARK = Object.fromEntries(Object.entries(CAPS).map(([mark, top]) => [top, mark])) as Record<Top, string>

export const BARE: Cell = { ground: 'grass', stack: [], cap: null }

/** Reads a stack. Whatever makes no sense is nothing. */
export function cellOf(text: string): Cell | null {
  if (text === '-') return BARE
  let ground: Ground = 'grass'
  const stack: Piece[] = []
  let cap: Cap | null = null
  for (const part of text.split('.')) {
    if (cap) return null
    const last = LETTERS[part.at(-1)?.toLowerCase() ?? '']
    if (part === '~' && !stack.length) ground = 'water'
    else if (part === '=' && !stack.length) ground = 'path'
    else if (/^[a-z]$/.test(part) && last) stack.push({ kind: 'block', ink: last })
    else if (/^[A-Z]$/.test(part) && last) stack.push({ kind: 'window', ink: last })
    else if (/^\|[a-z]$/.test(part) && last) stack.push({ kind: 'door', ink: last })
    else if (/^[\^#*][a-z]$/.test(part) && last) cap = { kind: CAPS[part[0]], ink: last }
    else if (/^[@%!]$/.test(part)) cap = { kind: CAPS[part], ink: 'green' }
    else return null
  }
  return stack.length <= MOST ? { ground, stack, cap } : null
}

export function cellText({ ground, stack, cap }: Cell): string {
  const parts = [
    ...(ground === 'water' ? ['~'] : ground === 'path' ? ['='] : []),
    ...stack.map(({ kind, ink }) =>
      kind === 'block' ? LETTER[ink] : kind === 'window' ? LETTER[ink].toUpperCase() : `|${LETTER[ink]}`,
    ),
    ...(cap ? [CAP_MARK[cap.kind] + (COLOURFUL.includes(cap.kind) ? LETTER[cap.ink] : '')] : []),
  ]
  return parts.join('.') || '-'
}

/** Rows with slashes between, stacks with spaces between. */
type Plan = { wide: number; deep: number; cells: Cell[] }
export function planOf(text: string): Plan {
  const rows = text.split('/').map((row) =>
    row
      .trim()
      .split(/\s+/)
      .map((one) => {
        const cell = cellOf(one)
        if (!cell) throw new Error(`No stack: ${one}`)
        return cell
      }),
  )
  return { wide: rows[0].length, deep: rows.length, cells: rows.flat() }
}

// ---------------------------------------------------------------- the worlds to start from

const WORLDS: Record<PlaceId, string> = {
  meadow: '- - - - - - / - - - - - - / - - - - - - / - - - - - - / - - - - - - / - - - - - -',
  island: '~ ~ ~ ~ ~ ~ / ~ - - - ~ ~ / ~ - w.r.w.! - - ~ / ~ - - - @ ~ / ~ ~ - % - ~ / ~ ~ ~ ~ ~ ~',
  village: 'w.^r - @ - y.^b - / |w.W.^r - - - |y.^b % / = = = = = = / - % = - @ - / g.^o - = - ~ ~ / |g.^o % = - ~ ~',
  castle:
    'w.w.w.#w w w |n.w.*r w w.w.w.#w / w - - - - w / w - W.W.^b - - w / w - |w.W.^b - @ w / w - - - - w / w.w.w.#w w - - w w.w.w.#w',
  desert: 'y y y y y - / y y.y y.y y.y y - / y y.y y.y.y.*r y.y y - / y y.y y.y y.y y - / y y y y y @ / - - - - ~ ~',
  snow: '@ - - - - @ / - - w.w.^w - - - / - - |w - - - / - - = - % - / @ - = = = = / - - - @ - -',
}

/** A town on a board of any side: what is smaller stands in the middle. */
export function spread(cells: readonly Cell[], from: number, side: number, rest: Cell = BARE): Cell[] {
  const gap = Math.floor((side - from) / 2)
  return Array.from({ length: side * side }, (_, i) => {
    const x = (i % side) - gap
    const y = Math.floor(i / side) - gap
    return x >= 0 && y >= 0 && x < from && y < from ? cells[y * from + x] : rest
  })
}

export function newTown(place: PlaceId, side: number): Town {
  const plan = planOf(WORLDS[place])
  return {
    side,
    place,
    cells: spread(plan.cells, plan.wide, side, place === 'island' ? { ...BARE, ground: 'water' } : BARE),
  }
}

// ---------------------------------------------------------------- building

export type Done = 'placed' | 'grown' | 'taken' | 'full' | null

/** What a tool does to a stack, and what has happened: nothing at all is null. */
export function work(cell: Cell, tool: Tool, ink: Ink): [Cell, Done] {
  const { ground, stack, cap } = cell
  if (tool === 'hammer') {
    if (cap) return [{ ...cell, cap: null }, 'taken']
    if (stack.length) return [{ ...cell, stack: stack.slice(0, -1) }, 'taken']
    return ground === 'grass' ? [cell, null] : [BARE, 'taken']
  }
  if (tool === 'path' || tool === 'water') {
    if (stack.length || cap || ground === tool) return [cell, null]
    return [{ ...cell, ground: tool }, 'placed']
  }
  if (tool === 'block' || tool === 'window' || tool === 'door') {
    if (stack.length >= MOST) return [cell, 'full']
    return [{ ...cell, stack: [...stack, { kind: tool, ink }] }, cap && stack.length ? 'grown' : 'placed']
  }
  const colour = COLOURFUL.includes(tool) ? ink : 'green'
  if (cap?.kind === tool && cap.ink === colour) return [cell, null]
  // A tree does not grow in the water.
  return [
    { ...cell, ground: ground === 'water' && !stack.length ? 'grass' : ground, cap: { kind: tool, ink: colour } },
    'placed',
  ]
}

export const cellAt = ({ cells, side }: Town, x: number, y: number): Cell | undefined =>
  x < 0 || y < 0 || x >= side || y >= side ? undefined : cells[y * side + x]

export function build(town: Town, x: number, y: number, tool: Tool, ink: Ink): [Town, Done] {
  const cell = cellAt(town, x, y)
  if (!cell) return [town, null]
  const [next, done] = work(cell, tool, ink)
  if (next === cell) return [town, done]
  const cells = [...town.cells]
  cells[y * town.side + x] = next
  return [{ ...town, cells }, done]
}

// ---------------------------------------------------------------- ideas to build from a picture

/** From easy to hard. She can build one anywhere on the board, and from any side. */
export const IDEAS = [
  'r.y.b',
  '|w.^r',
  'y @',
  'b b.b b.b.b',
  'w.r.w.!',
  '|y.Y.^b %',
  'r.o.y.g.b',
  '~ ~ / @ %',
  'g g.g / - g',
  'W.^g |w.w.^g',
  'n.*r n / n n.*b',
  'p.p.#p p p.p.#p',
  'o.^r - o.^r / o o o',
  'y y y / y y.y y / y y y',
  'B.B.B.^r |b.B.^r @',
  'w.w.#w w w.w.#w / w - w / w.w.#w |n.^r w.w.#w',
] as const

/** How many blocks it takes, without what goes on top. */
export const blocksIn = (plan: Plan): number => plan.cells.reduce((sum, { stack }) => sum + stack.length, 0)

const turned = ({ wide, deep, cells }: Plan): Plan => ({
  wide: deep,
  deep: wide,
  cells: Array.from({ length: cells.length }, (_, i) => cells[(deep - 1 - (i % deep)) * wide + Math.floor(i / deep)]),
})

/** Whether an idea stands somewhere on the board, seen from any side. Where it is empty, anything may be. */
export function stands(town: Town, plan: Plan): { x: number; y: number }[] | null {
  let seen = plan
  for (let turn = 0; turn < 4; turn++) {
    for (let y = 0; y + seen.deep <= town.side; y++)
      for (let x = 0; x + seen.wide <= town.side; x++) {
        const where: { x: number; y: number }[] = []
        const same = seen.cells.every((want, i) => {
          const text = cellText(want)
          if (text === '-') return true
          const at = { x: x + (i % seen.wide), y: y + Math.floor(i / seen.wide) }
          where.push(at)
          const have = cellAt(town, at.x, at.y)!
          // What a stack stands on does not matter.
          return cellText(want.stack.length || want.cap ? { ...have, ground: 'grass' } : have) === text
        })
        if (same) return where
      }
    seen = turned(seen)
  }
  return null
}

// ---------------------------------------------------------------- who lives there

export const PEOPLE = ['rabbit', 'bear', 'cat', 'panda', 'dog', 'monkey'] as const satisfies readonly EmojiId[]
export type Who = (typeof PEOPLE)[number] | 'duck'
export type Walker = {
  who: Who
  /** From one square to the next, and how much of the way is done. */
  x: number
  y: number
  toX: number
  toY: number
  way: number
  /** So long it stands still, and so long it still jumps, in milliseconds. */
  rest: number
  jump: number
}

const ROUND = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const

/** Squares that touch each other, as far as they are alike. */
function groups(town: Town, alike: (cell: Cell) => boolean): number[][] {
  const seen = new Set<number>()
  const found: number[][] = []
  town.cells.forEach((cell, i) => {
    if (seen.has(i) || !alike(cell)) return
    const group = [i]
    seen.add(i)
    for (const at of group)
      for (const [dx, dy] of ROUND) {
        const x = (at % town.side) + dx
        const y = Math.floor(at / town.side) + dy
        const next = cellAt(town, x, y)
        const n = y * town.side + x
        if (next && !seen.has(n) && alike(next)) {
          seen.add(n)
          group.push(n)
        }
      }
    found.push(group)
  })
  return found
}

/** Houses: blocks that touch, with a roof or a tower somewhere on them. */
export const housesIn = (town: Town): number[][] =>
  groups(town, ({ stack }) => stack.length > 0).filter((group) =>
    group.some((i) => ['roof', 'tower'].includes(town.cells[i].cap?.kind ?? '')),
  )
/** Ponds that are big enough for a duck. */
export const pondsIn = (town: Town): number[][] =>
  groups(town, ({ ground, stack, cap }) => ground === 'water' && !stack.length && !cap).filter(
    ({ length }) => length > 1,
  )

const MOST_DUCKS = 2
const open = ({ cap }: Cell) => !cap || cap.kind === 'flowers'
const canGo = (town: Town, who: Who, fromX: number, fromY: number, x: number, y: number): boolean => {
  const to = cellAt(town, x, y)
  if (!to || !open(to)) return false
  if (who === 'duck') return to.ground === 'water' && !to.stack.length
  if (to.ground === 'water' && !to.stack.length) return false
  // One block up is a step. Down, they jump.
  return to.stack.length - (cellAt(town, fromX, fromY)?.stack.length ?? 0) <= 1
}

/** Somebody moves in or out, so that there is one for each house and a duck for each pond. Returns who is new. */
export function settle(town: Town, walkers: Walker[], rng: Rng): Who[] {
  const fresh: Who[] = []
  const houses = housesIn(town)
  const ponds = pondsIn(town)
  const many = (duck: boolean) => walkers.filter(({ who }) => (who === 'duck') === duck).length
  const leave = (duck: boolean) => {
    for (let i = walkers.length - 1; i >= 0; i--)
      if ((walkers[i].who === 'duck') === duck) return void walkers.splice(i, 1)
  }
  while (many(false) > houses.length) leave(false)
  while (many(true) > Math.min(MOST_DUCKS, ponds.length)) leave(true)
  const arrive = (who: Who, places: number[]) => {
    if (!places.length) return false
    const at = pick(rng, places)
    const x = at % town.side
    const y = Math.floor(at / town.side)
    walkers.push({ who, x, y, toX: x, toY: y, way: 1, rest: 900, jump: 500 })
    fresh.push(who)
    return true
  }
  while (many(false) < Math.min(PEOPLE.length, houses.length)) {
    const who = PEOPLE.find((one) => !walkers.some((walker) => walker.who === one))!
    const house = houses[many(false)]
    const beside = house.flatMap((i) =>
      ROUND.map(([dx, dy]) => [(i % town.side) + dx, Math.floor(i / town.side) + dy] as const)
        .filter(([x, y]) => canGo(town, who, x, y, x, y) && !cellAt(town, x, y)!.stack.length)
        .map(([x, y]) => y * town.side + x),
    )
    if (!arrive(who, beside)) break
  }
  while (many(true) < Math.min(MOST_DUCKS, ponds.length)) arrive('duck', ponds[many(true)])
  // A duck whose pond is gone flies to another one.
  for (const walker of walkers)
    if (walker.who === 'duck' && !canGo(town, 'duck', walker.toX, walker.toY, walker.toX, walker.toY)) {
      const at = pick(rng, ponds[0])
      walker.x = walker.toX = at % town.side
      walker.y = walker.toY = Math.floor(at / town.side)
      walker.way = 1
    }
  return fresh
}

const STEP_MS: Record<'duck' | 'other', number> = { duck: 1700, other: 620 }
export function wander(town: Town, walkers: Walker[], ms: number, rng: Rng): void {
  for (const one of walkers) {
    one.jump = Math.max(0, one.jump - ms)
    if (one.way < 1) {
      one.way = Math.min(1, one.way + ms / STEP_MS[one.who === 'duck' ? 'duck' : 'other'])
      if (one.way < 1) continue
      one.x = one.toX
      one.y = one.toY
      if (rng() < 0.28) one.rest = 500 + rng() * 2200
      continue
    }
    if (one.rest > 0) {
      one.rest -= ms
      continue
    }
    const ways = ROUND.map(([dx, dy]) => [one.x + dx, one.y + dy] as const).filter(([x, y]) =>
      canGo(town, one.who, one.x, one.y, x, y),
    )
    if (!ways.length) {
      one.rest = 800
      continue
    }
    const [x, y] = pickWeighted(rng, ways, ([x, y]) => (cellAt(town, x, y)!.ground === 'path' ? 5 : 1))
    one.toX = x
    one.toY = y
    one.way = 0
  }
}

// ---------------------------------------------------------------- what is kept

export type Kept = { side: number; place: PlaceId; cells: string; night: boolean; turn: number; idea: number }
export const keptOf = (town: Town, night: boolean, turn: number, idea: number): Kept => ({
  side: town.side,
  place: town.place,
  cells: town.cells.map(cellText).join(' '),
  night,
  turn,
  idea,
})
/** Her town as it was kept, on a board of this side, or null when it is not one. */
export function townOf(kept: unknown, side: number): { town: Town; night: boolean; turn: number; idea: number } | null {
  const { side: from, place, cells, night, turn, idea } = (kept ?? {}) as Partial<Kept>
  if ((from !== SMALL && from !== LARGE) || !PLACES.includes(place as PlaceId) || typeof cells !== 'string') return null
  const read = cells.split(' ').map(cellOf)
  if (read.length !== from * from || read.some((cell) => !cell)) return null
  const number = (n: unknown, most: number) =>
    Number.isInteger(n) && (n as number) >= 0 && (n as number) < most ? (n as number) : 0
  return {
    town: { side, place: place!, cells: from === side ? (read as Cell[]) : spread(read as Cell[], from, side) },
    night: night === true,
    turn: number(turn, 4),
    idea: number(idea, IDEAS.length),
  }
}
