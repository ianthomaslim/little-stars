/**
 * The wall of the Marble Run and what hangs on it: where a part has room, how her wall is kept, how it is shown on a
 * screen of another size, and the walls that are there to begin with. The marbles themselves are in marbles.ts.
 */
import { cellsOf, KINDS, MOST_PARTS, SHAPES, type Kind, type Part } from './marbles'

export type Wall = { cols: number; rows: number; parts: Part[] }

/** In cells: the space beside the first and the last column, the cloud above the first row and the bath below the last. */
export const SIDE = 0.45
export const ABOVE = 1
export const BELOW = 0.5
const LEAST = { cols: 6, rows: 6 }
const MOST = { cols: 16, rows: 14 }

const clamp = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value))

/** How many cells a wall has in a space of so many pixels: small screens get fewer, and not tiny ones. */
export function sizeFor(wide: number, high: number): { cols: number; rows: number } {
  const cell = Math.min(clamp(25.8 + 0.056 * Math.sqrt(wide * high), 43, 78), high / (LEAST.rows + ABOVE + BELOW))
  return {
    cols: clamp(Math.floor(wide / cell - 2 * SIDE + 0.01), LEAST.cols, MOST.cols),
    rows: clamp(Math.floor(high / cell - ABOVE - BELOW + 0.01), LEAST.rows, MOST.rows),
  }
}

// ------------------------------------------------------------------ where there is room

export type Spot = { x: number; y: number }

/** True when the part would be on the wall with all of it, and on nothing else. */
export function hasRoom(wall: Wall, kind: Kind, turn: 0 | 1, x: number, y: number, but?: number): boolean {
  return cellsOf(kind, turn).every(([dx, dy]) => {
    const [cx, cy] = [x + dx, y + dy]
    return cx >= 0 && cx < wall.cols && cy >= 0 && cy < wall.rows && !partIn(wall, cx, cy, but)
  })
}

/** The part that covers this cell. */
export function partIn({ parts }: Wall, x: number, y: number, but?: number): Part | undefined {
  return parts.find(
    (part) =>
      part.id !== but && cellsOf(part.kind, part.turn).some(([dx, dy]) => part.x + dx === x && part.y + dy === y),
  )
}

/** As far as this from where it was let go of, a part finds its place by itself. */
const NEAR = 1.7

/** The place with room that is nearest to where the upper left corner of the part is held, between the cells. */
export function placeNear(wall: Wall, kind: Kind, turn: 0 | 1, x: number, y: number, but?: number, near = NEAR) {
  let best: Spot | null = null
  let least = near
  for (let cy = Math.floor(y - near); cy <= y + near; cy++)
    for (let cx = Math.floor(x - near); cx <= x + near; cx++) {
      const far = Math.hypot(cx - x, cy - y)
      if (far >= least || !hasRoom(wall, kind, turn, cx, cy, but)) continue
      least = far
      best = { x: cx, y: cy }
    }
  return best
}

/** What a finger at this place means: the part under it, or else one right beside it. In cells. */
export function partAt(wall: Wall, x: number, y: number, near = 0.3): Part | undefined {
  const under = partIn(wall, Math.floor(x), Math.floor(y))
  if (under) return under
  let best: Part | undefined
  let least = near
  for (const part of wall.parts)
    for (const [dx, dy] of cellsOf(part.kind, part.turn)) {
      const [left, top] = [part.x + dx, part.y + dy]
      const far = Math.hypot(Math.max(left - x, 0, x - left - 1), Math.max(top - y, 0, y - top - 1))
      if (far >= least) continue
      least = far
      best = part
    }
  return best
}

/** A new part leads inwards, so that the marbles stay on the wall: on the left half down to the right, and the other way round. */
export const inward = (wall: Wall, kind: Kind, x: number): 0 | 1 =>
  SHAPES[kind].turns && x + SHAPES[kind].w / 2 > wall.cols / 2 ? 1 : 0

// ------------------------------------------------------------------ changing it

const nextId = ({ parts }: Wall) => parts.reduce((most, { id }) => Math.max(most, id), 0) + 1

/** The colours of the tunnels: there are only as many as can be told apart. */
export const RIMS = ['#ff8a3d', '#3fb7e8', '#8ccf3f', '#f06fc0'] as const
export const TUNNELS = RIMS.length

/** Where the other end of a new tunnel comes out: further down and on the other side, or wherever there is room. */
function otherEnd(wall: Wall, { x, y }: Spot): Spot | null {
  const to = { x: wall.cols - 1 - x, y: Math.min(wall.rows - 2, y + 3) }
  if (Math.abs(to.x - x) < 2) to.x = x + (x < wall.cols / 2 ? 2 : -2)
  return placeNear(wall, 'tunnel', 0, to.x, to.y, undefined, MOST.cols + MOST.rows)
}

/** The wall with one more part, which is the last in the list (of a tunnel, the last two). Null where it has no room. */
export function withPart(wall: Wall, kind: Kind, way: 0 | 1, x: number, y: number): Wall | null {
  const { parts } = wall
  // A drum, for example, has no other way round.
  const turn = SHAPES[kind].turns ? way : 0
  if (parts.length >= MOST_PARTS || !hasRoom(wall, kind, turn, x, y)) return null
  const id = nextId(wall)
  if (kind !== 'tunnel') return { ...wall, parts: [...parts, { id, kind, x, y, turn }] }
  const pair = Array.from({ length: TUNNELS }, (_, i) => i).find((n) => !parts.some((part) => part.pair === n))
  if (pair === undefined || parts.length + 2 > MOST_PARTS) return null
  const one = { ...wall, parts: [...parts, { id, kind, x, y, turn: 0 as const, pair }] }
  const other = otherEnd(one, { x, y })
  return other && { ...one, parts: [...one.parts, { id: id + 1, kind, ...other, turn: 0, pair }] }
}

export const moved = (wall: Wall, id: number, { x, y }: Spot, turn?: 0 | 1): Wall => ({
  ...wall,
  parts: wall.parts.map((part) => (part.id === id ? { ...part, x, y, turn: turn ?? part.turn } : part)),
})

/** Without this part. One end of a tunnel is nothing without the other. */
export function without(wall: Wall, id: number): Wall {
  const gone = wall.parts.find((part) => part.id === id)
  return {
    ...wall,
    parts: wall.parts.filter((part) => part.id !== id && (gone?.pair === undefined || part.pair !== gone.pair)),
  }
}

/** Turned the other way, if it can be and there is room for it. */
export function turned(wall: Wall, { id, kind, x, y, turn }: Part): Wall | null {
  const other = turn ? 0 : 1
  return SHAPES[kind].turns && hasRoom(wall, kind, other, x, y, id) ? moved(wall, id, { x, y }, other) : null
}

// ------------------------------------------------------------------ on another screen

/**
 * A wall that was built on another screen, or with the tablet held the other way: everything stays as it was to each
 * other, for it would not be the same run otherwise. Where there is more room, it hangs in the middle, and where
 * there is not enough, the wall gets more cells, which are smaller then.
 */
export function fitted(wall: Wall, size: { cols: number; rows: number }): Wall {
  if (wall.cols === size.cols && wall.rows === size.rows) return wall
  const cells = wall.parts.flatMap(({ kind, x, y, turn }) => cellsOf(kind, turn).map(([dx, dy]) => [x + dx, y + dy]))
  if (cells.length === 0) return { ...size, parts: [] }
  const across = cells.map(([x]) => x)
  const down = cells.map(([, y]) => y)
  const [left, right, top, bottom] = [Math.min(...across), Math.max(...across), Math.min(...down), Math.max(...down)]
  const cols = Math.max(size.cols, right - left + 1)
  const rows = Math.max(size.rows, bottom - top + 1)
  const dx = clamp(Math.round((cols - wall.cols) / 2), -left, cols - 1 - right)
  const dy = clamp(0, -top, rows - 1 - bottom)
  return { cols, rows, parts: wall.parts.map((part) => ({ ...part, x: part.x + dx, y: part.y + dy })) }
}

// ------------------------------------------------------------------ notes

/** Five notes that sound well together in any order, as steps of the scale in C. */
const FIVE = [1, 2, 3, 5, 6]
const NOTES = 11

/**
 * Every cell has its note: one higher for each step to the right, and one lower for each step down. So a row of bells
 * can be played like a xylophone, a marble that falls through a pile of them plays a scale, and stairs play one too.
 */
export function noteAt(x: number, y: number): number {
  const around = 2 * (NOTES - 1)
  const n = (((x - y + 3) % around) + around) % around
  return n < NOTES ? n : around - n
}
/** For the little bells in sfx.ts. */
export const stepOf = (note: number): number => FIVE[note % FIVE.length] + 7 * Math.floor(note / FIVE.length)

// ------------------------------------------------------------------ the walls there are

/** Four that are ready to play with, and two that are all hers from the start. */
export const WALL_IDS = ['zigzag', 'bells', 'tunnels', 'fair', 'mine', 'more'] as const
export type WallId = (typeof WALL_IDS)[number]

type Plan = readonly [Kind, number, number, (0 | 1)?, number?]
/** Hangs up one part after the other. What has no room is left out, for the plans are for walls of every size. */
function hang(cols: number, rows: number, plan: readonly Plan[]): Wall {
  const wall: Wall = { cols, rows, parts: [] }
  for (const [kind, x, y, turn = 0, pair] of plan)
    if (hasRoom(wall, kind, turn, x, y))
      wall.parts.push({ id: wall.parts.length + 1, kind, x, y, turn, ...(pair === undefined ? {} : { pair }) })
  return wall
}

/** The narrowest wall, which the plans below are drawn for. A wide wall has room for two beside each other. */
const BLOCK = LEAST.cols
const mirrored = (plan: readonly Plan[]): Plan[] =>
  plan.map(([kind, x, y, turn = 0, pair]) => [
    kind,
    BLOCK - SHAPES[kind].w - x,
    y,
    SHAPES[kind].turns ? ((1 - turn) as 0 | 1) : 0,
    pair === undefined ? undefined : pair + TUNNELS / 2,
  ])
/** The plan in the middle of the wall, or the plan and its mirror image. */
function spread(cols: number, plan: readonly Plan[], second: readonly Plan[] = mirrored(plan)): Plan[] {
  const two = cols >= 2 * BLOCK
  const gap = two ? Math.floor((cols - 2 * BLOCK) / 3) : Math.floor((cols - BLOCK) / 2)
  const at = (to: number, some: readonly Plan[]) => some.map(([kind, x, ...rest]): Plan => [kind, x + to, ...rest])
  return two ? [...at(gap, plan), ...at(cols - BLOCK - gap, second)] : at(gap, plan)
}

/** `many` long ramps to and fro, each a row below the one before. They end on the left when they are an even number. */
const toAndFro = (many: number): Plan[] =>
  Array.from({ length: many }, (_, i): Plan => ['long', (i % 2) * 2, i, (i % 2) as 0 | 1])

/** Ramps to and fro, and a bell or two where the marble turns round. Whoever is at the foot of the last one gets it. */
function zigzag(cols: number, rows: number): Plan[] {
  const many = rows - 1
  const plan = (last: Kind): Plan[] => [
    ...toAndFro(many),
    ['bell', 3, 2],
    ...(rows > 6 ? ([['bell', 1, 5]] as Plan[]) : []),
    [last, many % 2 ? 3 : 0, rows - 1],
  ]
  return spread(cols, plan('cat'), mirrored(plan('basket')))
}

/**
 * Stairs with a bell at every step, which play a scale upwards; then a funnel over a pile of bells, which plays one
 * downwards; and where there is room left, more stairs the other way.
 */
function bells(cols: number, rows: number): Plan[] {
  const steps = Math.min(Math.floor((cols - 2) / 2), rows - 1)
  const end = 2 * steps
  const stairs = Array.from({ length: steps }, (_, i): Plan[] => [
    ['short', 2 * i, i, 0],
    ['bell', 2 * i + 2, i],
  ]).flat()
  const pile = (x: number, from: number, to: number): Plan[] => [
    ['funnel', x - 1, from],
    ...Array.from({ length: Math.max(0, to - from - 1) }, (_, i): Plan => ['bell', x, from + 1 + i]),
  ]
  if (cols >= 12)
    return [
      ...stairs,
      ['basket', end, rows - 1],
      ...pile(cols - 2, 0, end === cols - 2 ? steps - 1 : rows - 1),
      ['cat', cols - 2, rows - 1],
      ['cat', 1, rows - 1],
    ]
  const back = rows - steps - 1 >= 6
  const low = rows - 3
  if (!back) return [...stairs, ...pile(end, steps, rows - 1), ['basket', end, rows - 1], ['cat', 1, rows - 1]]
  return [
    ...stairs,
    ...pile(end, steps, low),
    ['long', end - 1, low, 1],
    ['bell', end - 2, low],
    ['short', end - 3, low + 1, 1],
    ['bell', end - 4, low + 1],
    ['basket', end - 4, rows - 1],
    ['cat', end, rows - 1],
  ]
}

/** In at one hole and out at another, twice. The second time it comes out higher up than it went in: that is the joke. */
function tunnels(cols: number, rows: number): Plan[] {
  // First to and fro, as far as there is room for it.
  const top = Math.floor((rows - LEAST.rows) / 2) * 2
  return spread(cols, [
    ...toAndFro(top),
    ['long', 0, top, 0],
    ['tunnel', 3, top, 0, 0],
    ['tunnel', 0, top + 1, 0, 0],
    ['long', 0, top + 2, 0],
    ['tunnel', 3, top + 2, 0, 1],
    ['tunnel', 5, top, 0, 1],
    ['bell', 5, top + 1],
    ['bell', 5, top + 2],
    ['long', 3, top + 3, 1],
    ['cat', 1, rows - 1],
  ])
}

/** One of everything that moves. The seesaw sends one marble to the windmill and the next one into the curve. */
function fair(cols: number, rows: number): Plan[] {
  const more = Math.min(2, rows - LEAST.rows)
  const low = 2 + more
  const plan: Plan[] = [
    ['funnel', 1, 0],
    ['seesaw', 1, 1],
    ...(more
      ? ([
          ['bell', 0, 2],
          ['bell', 4, 2],
        ] as Plan[])
      : []),
    ['windmill', 0, low],
    ['curve', 3, low, 0],
    ['bell', 5, low + 1],
    ['trampoline', 0, rows - 2, 0],
    ['drum', 5, rows - 2],
    ['cat', 2, rows - 1],
    ['basket', 4, rows - 1],
  ]
  // Two drums side by side would make a hollow, where a marble lies for a while.
  return spread(cols, plan, mirrored(plan.filter(([kind]) => kind !== 'drum')))
}

const READY: Partial<Record<WallId, (cols: number, rows: number) => Plan[]>> = { zigzag, bells, tunnels, fair }
/** These are there from the start; the others are empty until she hangs something on them. */
export const isReady = (id: WallId): boolean => id in READY

export const readyWall = (id: WallId, size: { cols: number; rows: number }): Wall =>
  hang(size.cols, size.rows, READY[id]?.(size.cols, size.rows) ?? [])

/** Where a marble has the most before it: above the part that hangs highest. Null if there is none. */
export function startOf({ parts }: Wall): number | null {
  if (parts.length === 0) return null
  const { kind, x, turn } = parts.reduce((top, part) =>
    part.y < top.y || (part.y === top.y && part.x < top.x) ? part : top,
  )
  const { w } = SHAPES[kind]
  return w === 1 ? x + 0.5 : turn ? x + w - 0.8 : x + 0.8
}

// ------------------------------------------------------------------ what is kept

/** Every wall as she left it: those she has never touched are not in it. */
export type Kept = { at: WallId; walls: Partial<Record<WallId, Wall>> }

const isWhole = (n: unknown, least: number, most: number): n is number =>
  Number.isInteger(n) && Number(n) >= least && Number(n) <= most

/** A wall as it was kept, without whatever makes no sense or lies on something else. */
function cleanWall(raw: unknown): Wall | null {
  const { cols, rows, parts } = (raw ?? {}) as Partial<Record<keyof Wall, unknown>>
  if (!isWhole(cols, 1, MOST.cols) || !isWhole(rows, 1, MOST.rows) || !Array.isArray(parts)) return null
  const wall: Wall = { cols, rows, parts: [] }
  for (const one of parts as (Partial<Record<keyof Part, unknown>> | null)[]) {
    const { kind, x, y, turn, pair } = one ?? {}
    if (wall.parts.length === MOST_PARTS) break
    if (!KINDS.includes(kind as Kind) || !isWhole(x, 0, cols - 1) || !isWhole(y, 0, rows - 1)) continue
    const lies = turn === 1 && SHAPES[kind as Kind].turns ? 1 : 0
    if (!hasRoom(wall, kind as Kind, lies, x, y)) continue
    const part: Part = { id: wall.parts.length + 1, kind: kind as Kind, x, y, turn: lies }
    if (kind === 'tunnel') {
      if (!isWhole(pair, 0, TUNNELS - 1) || wall.parts.filter((other) => other.pair === pair).length > 1) continue
      part.pair = pair
    }
    wall.parts.push(part)
  }
  wall.parts = wall.parts.filter(
    ({ pair }) => pair === undefined || wall.parts.filter((other) => other.pair === pair).length === 2,
  )
  return wall
}

export function cleanKept(raw: unknown): Kept {
  const { at, walls } = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<Record<keyof Kept, unknown>>
  const found = (typeof walls === 'object' && walls !== null ? walls : {}) as Record<string, unknown>
  const kept: Kept = { at: WALL_IDS.includes(at as WallId) ? (at as WallId) : WALL_IDS[0], walls: {} }
  for (const id of WALL_IDS) {
    const wall = Object.hasOwn(found, id) ? cleanWall(found[id]) : null
    if (wall) kept.walls[id] = wall
  }
  return kept
}

/** The wall with this name on a screen of this size: hers, or the one that is ready. One that she has emptied is ready again. */
export function wallOf({ walls }: Kept, id: WallId, size: { cols: number; rows: number }): Wall {
  const hers = walls[id]
  return hers && (hers.parts.length > 0 || !READY[id]) ? fitted(hers, size) : readyWall(id, size)
}
