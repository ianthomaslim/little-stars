/**
 * Shape Town: pictures made of triangles, squares, half circles and other flat
 * shapes. She puts them where they belong, turns them round when they do not
 * fit yet, fills a shadow without lines, copies a small picture, and makes the
 * other half of one that is the same on both sides.
 *
 * This file knows where a shape can go; the screen lets her carry it there.
 */
import { BIG_SHAPES, BLOCK_NAMES, TOWN, TURNS, boxOf, type Block, type BlockKind, type TownPicture } from '../data/town'
import { shuffle, type Rng } from '../lib/random'

export type TownKind = 'lines' | 'shadow' | 'big' | 'copy' | 'half'

export type Task = {
  picture: TownPicture
  kind: TownKind
  /** The places show the colour of their shape. */
  tinted: boolean
  /** The shapes come any way round, and she turns them. */
  turning: boolean
  /** What lies there already: the first half of the picture. */
  laid: Block[]
  /** What is to be put in: `x`, `y` and `turn` say where each belongs. */
  pieces: Block[]
  /** How each piece lies when it comes. */
  turns: number[]
  /** The order they come in. */
  order: number[]
  text: string
  say: string
}

/** A piece that is in, and how it lies. */
export type Laid = { piece: number; x: number; y: number; turn: number }

type Level = {
  kind: TownKind
  count: number
  turning?: boolean
  tinted?: boolean
  /** Pictures with at least and at most this many pieces to put in. */
  from?: number
  to: number
  /** Only pictures with half and quarter circles. */
  round?: boolean
}

const LEVELS: Level[] = [
  { kind: 'lines', count: 3, tinted: true, to: 5 },
  { kind: 'lines', count: 3, round: true, from: 4, to: 7 },
  { kind: 'lines', count: 3, turning: true, to: 6 },
  { kind: 'shadow', count: 3, to: 6 },
  { kind: 'big', count: 5, turning: true, to: 4 },
  { kind: 'lines', count: 3, turning: true, from: 7, to: 10 },
  { kind: 'copy', count: 3, to: 7 },
  { kind: 'half', count: 3, to: 5 },
  { kind: 'shadow', count: 3, turning: true, to: 7 },
  { kind: 'copy', count: 3, turning: true, from: 4, to: 9 },
]
export const levelOf = (level: number): Level => LEVELS[Math.max(1, Math.min(LEVELS.length, level)) - 1]

const sameTurn = (kind: BlockKind, a: number, b: number): boolean => (a - b) % TURNS[kind] === 0
const isRound = (block: Block) => block.kind === 'half' || block.kind === 'quarter'

function picturesFor({ kind, from = 1, to, round }: Level): TownPicture[] {
  if (kind === 'big') return BIG_SHAPES
  return TOWN.filter((one) => {
    const toDo = kind === 'half' ? (one.half ?? 0) : one.blocks.length
    return toDo >= from && toDo <= to && (!round || one.blocks.some(isRound))
  })
}

/** "a big square with 4 triangles", for the shapes made of others: always of one or two kinds. */
function withWhat(blocks: readonly Block[]): string {
  const counts = new Map<string, number>()
  for (const { kind } of blocks) counts.set(BLOCK_NAMES[kind], (counts.get(BLOCK_NAMES[kind]) ?? 0) + 1)
  return [...counts].map(([name, n]) => `${n} ${name}${n === 1 ? '' : 's'}`).join(' and ')
}

const bare = (name: string): string => name.replace(/^an? /, '')

function wordsFor({ kind, turning }: Level, picture: TownPicture): { text: string; say: string } {
  const { name } = picture
  if (kind === 'big') {
    const what = withWhat(picture.blocks)
    return { text: `Make ${name} with ${what}`, say: `Make ${name} with ${what}.` }
  }
  if (kind === 'copy')
    return {
      text: `Build the same ${bare(name)}`,
      say: `Build the same ${bare(name)}. Look at the little picture.`,
    }
  if (kind === 'half')
    return {
      text: `The other half of the ${bare(name)}`,
      say: `Build the other half of the ${bare(name)}. Both sides look the same.`,
    }
  const how = turning
    ? 'Tap a shape to turn it round.'
    : kind === 'shadow'
      ? 'Fill the shadow with the shapes.'
      : 'Put each shape in its place.'
  return { text: `Build ${name}`, say: `Let's build ${name}. ${how}` }
}

/** The pictures of a round: those made least lately. */
export function makeTownRound(level: number, rng: Rng, made: readonly string[] = []): Task[] {
  const rules = levelOf(level)
  const age = (one: TownPicture) => made.lastIndexOf(one.id)
  const chosen = shuffle(rng, picturesFor(rules))
    .sort((a, b) => age(a) - age(b))
    .slice(0, rules.count)
  // The small ones first.
  return chosen.sort((a, b) => a.blocks.length - b.blocks.length).map((picture) => taskOf(rules, picture, rng))
}

function taskOf(rules: Level, picture: TownPicture, rng: Rng): Task {
  const split = rules.kind === 'half' ? (picture.half ?? 0) : 0
  const pieces = picture.blocks.slice(split)
  return {
    picture,
    kind: rules.kind,
    tinted: rules.tinted ?? false,
    turning: rules.turning ?? false,
    laid: picture.blocks.slice(0, split),
    pieces,
    turns: pieces.map(({ kind, turn }) => (rules.turning ? Math.floor(rng() * TURNS[kind]) : turn)),
    order: shuffle(
      rng,
      pieces.map((_, i) => i),
    ),
    ...wordsFor(rules, picture),
  }
}

// ---------------------------------------------------------------- where a shape can go

/** Every square is looked at in this many points each way. They are a little off the middle, so that none lies on an edge. */
const FINE = 6
const OFF_X = 0.013
const OFF_Y = 0.029

/** Whether a point of its own untouched box lies in the shape. */
function inShape(kind: BlockKind, x: number, y: number): boolean {
  switch (kind) {
    case 'square':
      return x > 0 && x < 1 && y > 0 && y < 1
    case 'rectangle':
      return x > 0 && x < 2 && y > 0 && y < 1
    case 'triangle':
      return x > 0 && y < 1 && y > x
    case 'roof':
      return y > 0 && y < 1 && Math.abs(x - 1) < y
    case 'circle':
      return Math.hypot(x - 0.5, y - 0.5) < 0.5
    case 'half':
      return y < 1 && Math.hypot(x - 1, y - 1) < 1
    case 'quarter':
      return x > 0 && y < 1 && Math.hypot(x, y - 1) < 1
  }
}

type Lie = Pick<Block, 'kind' | 'size' | 'turn' | 'x' | 'y'>

/** The points of the grid that a shape covers, as numbers. The grid may be up to 6 squares wide. */
const WIDE = 8 * FINE
export function pointsOf({ kind, size, turn, x, y }: Lie): number[] {
  const { w, h } = boxOf({ kind, size, turn })
  const own = boxOf({ kind, size, turn: 0 })
  const points: number[] = []
  for (let j = 0; j < h * FINE; j++) {
    for (let i = 0; i < w * FINE; i++) {
      // From the middle, turned back, and in its own untouched box.
      let px = (i + 0.5) / FINE + OFF_X - w / 2
      let py = (j + 0.5) / FINE + OFF_Y - h / 2
      for (let t = 0; t < ((turn % 4) + 4) % 4; t++) [px, py] = [py, -px]
      if (inShape(kind, (px + own.w / 2) / size, (py + own.h / 2) / size))
        points.push((y * FINE + j) * WIDE + x * FINE + i)
    }
  }
  return points
}

/** All that is still to be covered. */
function openPoints(task: Task, laid: readonly Laid[]): Set<number> {
  const open = new Set(task.pieces.flatMap((piece) => pointsOf(piece)))
  for (const { piece, x, y, turn } of laid)
    for (const point of pointsOf({ ...task.pieces[piece], x, y, turn })) open.delete(point)
  return open
}

const fitsIn = (points: readonly number[], open: ReadonlySet<number>): boolean =>
  points.length > 0 && points.every((point) => open.has(point))

/**
 * A way to fill what is open with the shapes that are left, or null. A
 * triangle and a quarter circle never share a square, so what a shape covers
 * is told apart well enough by its points.
 */
export function fillUp(task: Task, open: ReadonlySet<number>, left: readonly number[]): Laid[] | null {
  if (left.length === 0) return open.size === 0 ? [] : null
  if (open.size === 0) return null
  const first = Math.min(...open)
  const tried = new Set<string>()
  for (const piece of left) {
    const block = task.pieces[piece]
    const turns = task.turning ? Array.from({ length: TURNS[block.kind] }, (_, i) => i) : [block.turn]
    for (const turn of turns) {
      const sort = `${block.kind}${block.size}/${turn}`
      if (tried.has(sort)) continue
      tried.add(sort)
      const base = pointsOf({ ...block, turn, x: 0, y: 0 })
      // The first open point, from the top left, has to be the first point of some shape.
      const shift = first - base[0]
      const points = base.map((point) => point + shift)
      const col = (((shift % WIDE) + WIDE) % WIDE) / FINE
      const row = Math.floor(shift / WIDE) / FINE
      const x = col > 6 ? col - 8 : col
      if (!Number.isInteger(x) || !Number.isInteger(row) || x < 0 || row < 0 || !fitsIn(points, open)) continue
      const rest = new Set(open)
      for (const point of points) rest.delete(point)
      const after = fillUp(
        task,
        rest,
        left.filter((one) => one !== piece),
      )
      if (after) return [{ piece, x, y: row, turn }, ...after]
    }
  }
  return null
}

const without = (task: Task, laid: readonly Laid[]): number[] =>
  task.pieces.map((_, i) => i).filter((i) => !laid.some((one) => one.piece === i))

/** Where a piece belongs now, for the hand that shows it. */
export function wayFor(task: Task, laid: readonly Laid[], piece: number): Laid | null {
  if (task.kind === 'shadow' || task.kind === 'big') {
    const all = fillUp(task, openPoints(task, laid), without(task, laid))
    const way = all?.find(
      (one) => alike(task, one.piece, piece) && (task.turning || one.turn === task.pieces[piece].turn),
    )
    return way ? { ...way, piece } : null
  }
  // Its own place if that is free, and otherwise another just like it.
  const places = openPlaces(task, laid).filter((i) => suits(task, piece, i))
  const place = places.includes(piece) ? piece : places[0]
  if (place === undefined) return null
  const { x, y, turn } = task.pieces[place]
  return { piece, x, y, turn }
}

const alike = (task: Task, a: number, b: number): boolean =>
  task.pieces[a].kind === task.pieces[b].kind && task.pieces[a].size === task.pieces[b].size

/** The places with nothing in them yet. */
export function openPlaces(task: Task, laid: readonly Laid[]): number[] {
  return task.pieces
    .map((_, i) => i)
    .filter((i) => {
      const { x, y } = task.pieces[i]
      const { w, h } = boxOf(task.pieces[i])
      return !laid.some((one) => {
        const box = boxOf({ ...task.pieces[one.piece], turn: one.turn })
        return one.x === x && one.y === y && box.w === w && box.h === h && taken(task, one, i)
      })
    })
}

/** Two triangles can share a box: then it is the one that lies the same way. */
const taken = (task: Task, one: Laid, place: number): boolean =>
  alike(task, one.piece, place) && sameTurn(task.pieces[place].kind, one.turn, task.pieces[place].turn)

/** Where the colour is to be seen, it has to be right as well. */
const byColour = (task: Task): boolean => task.tinted || task.kind === 'copy' || task.kind === 'half'

/** Whether a piece may go in a place, turned if need be. */
function suits(task: Task, piece: number, place: number): boolean {
  if (!alike(task, piece, place)) return false
  if (byColour(task) && task.pieces[piece].color !== task.pieces[place].color) return false
  return task.turning || sameTurn(task.pieces[place].kind, task.pieces[piece].turn, task.pieces[place].turn)
}

/** How far from its place, in squares, a shape may be let go and still go in. */
const NEAR = 0.85

export type Verdict =
  | { is: 'in'; at: Laid }
  /** It belongs there, but the other way round. */
  | { is: 'turn' }
  /** It fits, but then the others do not. */
  | { is: 'hole' }
  | { is: 'no' }

/** What comes of letting go of a piece with its middle at (cx, cy). */
export function drop(task: Task, laid: readonly Laid[], piece: number, turn: number, cx: number, cy: number): Verdict {
  const block = task.pieces[piece]
  const far = (x: number, y: number, box: { w: number; h: number }) =>
    Math.hypot(x + box.w / 2 - cx, y + box.h / 2 - cy)
  if (task.kind === 'shadow' || task.kind === 'big') {
    const open = openPoints(task, laid)
    const spots = (way: number) => {
      const box = boxOf({ ...block, turn: way })
      const found: { x: number; y: number; far: number }[] = []
      for (let y = Math.floor(cy - box.h / 2 - 1); y <= cy - box.h / 2 + 1; y++)
        for (let x = Math.floor(cx - box.w / 2 - 1); x <= cx - box.w / 2 + 1; x++)
          if (x >= 0 && y >= 0 && x + box.w <= task.picture.w && far(x, y, box) <= NEAR)
            if (fitsIn(pointsOf({ ...block, turn: way, x, y }), open)) found.push({ x, y, far: far(x, y, box) })
      return found.sort((a, b) => a.far - b.far)
    }
    const here = spots(turn)
    for (const { x, y } of here) {
      const at = { piece, x, y, turn }
      const after = [...laid, at]
      if (fillUp(task, openPoints(task, after), without(task, after))) return { is: 'in', at }
    }
    if (here.length > 0) return { is: 'hole' }
    const other = Array.from({ length: TURNS[block.kind] }, (_, i) => i).some((way) => spots(way).length > 0)
    return { is: other ? 'turn' : 'no' }
  }
  const near = openPlaces(task, laid)
    .map((place) => ({ place, far: far(task.pieces[place].x, task.pieces[place].y, boxOf(task.pieces[place])) }))
    .filter((one) => one.far <= NEAR && alike(task, piece, one.place))
    .sort((a, b) => a.far - b.far)
  const fit = near.find(({ place }) => suits(task, piece, place) && sameTurn(block.kind, turn, task.pieces[place].turn))
  if (fit) return { is: 'in', at: { piece, x: task.pieces[fit.place].x, y: task.pieces[fit.place].y, turn } }
  // Only the way round is wrong, not the colour.
  const turned = near.some(({ place }) => !byColour(task) || task.pieces[place].color === block.color)
  return { is: turned ? 'turn' : 'no' }
}

// ---------------------------------------------------------------- what is said

export const nameOf = (block: Pick<Block, 'kind'>): string => BLOCK_NAMES[block.kind]

export function wrongSay(task: Task, piece: number, verdict: Exclude<Verdict, { is: 'in' }>['is']): string {
  const name = nameOf(task.pieces[piece])
  if (verdict === 'hole') return 'It fits, but then there is a gap left over. Try another place.'
  if (verdict === 'turn')
    return task.turning ? `Nearly! Turn the ${name} round. Tap it.` : `Nearly! Look which way the ${name} points.`
  if (task.kind === 'copy') return `The ${name} does not go there. Look at the little picture.`
  if (task.kind === 'half') return `The ${name} does not go there. Look at the other side.`
  return task.tinted
    ? `The ${name} does not go there. Look at its shape and its colour.`
    : `The ${name} does not fit there.`
}

export const showSay = (task: Task, piece: number): string => `The ${nameOf(task.pieces[piece])} goes here.`
export const turnSay = (task: Task, piece: number): string => `First turn the ${nameOf(task.pieces[piece])}. Tap it.`
export const madeSay = (task: Task): string => `You made ${task.picture.name}!`
export const TOWN_DONE = 'Look what you built!'

/** A picture gives its star when no more than this went wrong or was shown. */
export const slipsAllowed = (pieces: number): number => (pieces <= 4 ? 1 : 2)
