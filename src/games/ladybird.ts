/**
 * Ladybird Path: a ladybird in a garden wants to get to a flower. She puts
 * arrows in a row, taps go, and the ladybird does just what the arrows say,
 * wrong ones too. It is about left and right, and about thinking a few steps
 * ahead: the first of what is later called programming.
 */
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, shuffle, type Rng } from '../lib/random'

export const WAYS = ['left', 'up', 'down', 'right'] as const
export type Way = (typeof WAYS)[number]
export type Cell = { x: number; y: number }
/** One card of the plan: a way to go, and how many steps. */
export type Move = { way: Way; steps: number }

export type GardenKind = 'walk' | 'plan' | 'stones' | 'leaf' | 'fix' | 'times' | 'words'

export type Garden = {
  kind: GardenKind
  /** What it practises, so that it comes back while it is shaky. */
  key: string
  start: Cell
  flower: Cell
  stones: Cell[]
  /** To be fetched on the way, in any order. */
  leaves: Cell[]
  /** The cards to choose from. */
  cards: Move[]
  /** A plan that is there already, with one mistake in it. */
  given: Move[] | null
  /** How many cards the shortest way takes: that many places there are. */
  places: number
  /** One way that works. */
  way: Move[]
  text: string
  say: string
  /** Said with "show me", and after two plans that went wrong. */
  hint: string
}

export const GARDENS = 5
/** The garden is this many squares wide and high. */
export const SIDE = 5

const DELTA: Record<Way, Cell> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
}

/** Which way the ladybird looks, in degrees. */
export const TURN: Record<Way, number> = { up: 0, right: 90, down: 180, left: 270 }

export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y
export const next = (cell: Cell, way: Way): Cell => ({ x: cell.x + DELTA[way].x, y: cell.y + DELTA[way].y })
const inside = ({ x, y }: Cell) => x >= 0 && y >= 0 && x < SIDE && y < SIDE
const single = (way: Way): Move => ({ way, steps: 1 })
const ARROWS = WAYS.map(single)

type Level = { kind: GardenKind; steps: [number, number]; stones: number; leaves: number }

export function gardenLevel(level: number): Level {
  switch (level) {
    case 1:
      return { kind: 'walk', steps: [2, 4], stones: 0, leaves: 0 }
    case 2:
      return { kind: 'plan', steps: [2, 3], stones: 0, leaves: 0 }
    case 3:
      return { kind: 'plan', steps: [3, 4], stones: 2, leaves: 0 }
    case 4:
      return { kind: 'stones', steps: [4, 5], stones: 5, leaves: 0 }
    case 5:
      return { kind: 'leaf', steps: [4, 6], stones: 2, leaves: 1 }
    case 6:
      return { kind: 'words', steps: [3, 4], stones: 2, leaves: 0 }
    case 7:
      return { kind: 'fix', steps: [4, 5], stones: 2, leaves: 0 }
    case 8:
      return { kind: 'times', steps: [4, 7], stones: 0, leaves: 0 }
    case 9:
      return { kind: 'stones', steps: [6, 7], stones: 7, leaves: 0 }
    default:
      return { kind: 'leaf', steps: [6, 8], stones: 4, leaves: 2 }
  }
}

/** The shortest way that visits every leaf and ends at the flower, or null. */
export function shortest(start: Cell, flower: Cell, stones: readonly Cell[], leaves: readonly Cell[]): Way[] | null {
  const all = (1 << leaves.length) - 1
  const pickUp = (cell: Cell, has: number) =>
    leaves.reduce((got, leaf, i) => (same(cell, leaf) ? got | (1 << i) : got), has)
  const seen = new Set<string>()
  let edge: { cell: Cell; has: number; ways: Way[] }[] = [{ cell: start, has: 0, ways: [] }]
  while (edge.length > 0) {
    const further: typeof edge = []
    for (const { cell, has, ways } of edge) {
      if (has === all && same(cell, flower)) return ways
      for (const way of WAYS) {
        const to = next(cell, way)
        if (!inside(to) || stones.some((stone) => same(stone, to))) continue
        const got = pickUp(to, has)
        const id = `${to.x},${to.y},${got}`
        if (seen.has(id)) continue
        seen.add(id)
        further.push({ cell: to, has: got, ways: [...ways, way] })
      }
    }
    edge = further
  }
  return null
}

export type Trip = {
  /** Every square it comes to, in order, the start not among them. */
  cells: Cell[]
  /** Which card of the plan each step belongs to. */
  by: number[]
  end: 'there' | 'stone' | 'edge' | 'short' | 'leaf'
}

/** What happens when the ladybird does what the plan says. */
export function follow(garden: Garden, plan: readonly Move[]): Trip {
  let at = garden.start
  const cells: Cell[] = []
  const by: number[] = []
  for (const [i, move] of plan.entries()) {
    for (let step = 0; step < move.steps; step++) {
      const to = next(at, move.way)
      if (!inside(to)) return { cells, by, end: 'edge' }
      if (garden.stones.some((stone) => same(stone, to))) return { cells, by, end: 'stone' }
      at = to
      cells.push(to)
      by.push(i)
    }
  }
  if (!same(at, garden.flower)) return { cells, by, end: 'short' }
  const all = garden.leaves.every((leaf) => cells.some((cell) => same(cell, leaf)))
  return { cells, by, end: all ? 'there' : 'leaf' }
}

/** Steps the same way one after another become one card with a number. */
function together(ways: readonly Way[]): Move[] {
  return ways.reduce<Move[]>((moves, way) => {
    const last = moves[moves.length - 1]
    return last?.way === way ? [...moves.slice(0, -1), { way, steps: last.steps + 1 }] : [...moves, single(way)]
  }, [])
}

const anyCell = (rng: Rng): Cell => ({ x: Math.floor(rng() * SIDE), y: Math.floor(rng() * SIDE) })
const turns = (ways: readonly Way[]) => ways.filter((way, i) => i > 0 && way !== ways[i - 1]).length

function makeGarden(level: number, about: string, rng: Rng): Garden {
  const { kind, steps, stones: many, leaves: fetch } = gardenLevel(level)
  const ok = (ways: Way[], stones: Cell[], start: Cell, flower: Cell) => {
    if (ways.length < steps[0] || ways.length > steps[1]) return false
    if (kind === 'walk') return turns(ways) === 0 && ways[0] === about
    if (kind === 'times') return turns(ways) >= 1 && turns(ways) <= 2 && together(ways).some((move) => move.steps > 1)
    if (level >= 3 && turns(ways) === 0) return false
    // Stones that are in nobody's way are only a decoration: they have to make the way longer, or at least different.
    if (kind === 'stones' && stones.length > 0) {
      const straight = Math.abs(start.x - flower.x) + Math.abs(start.y - flower.y)
      return turns(ways) >= 2 || ways.length > straight
    }
    return true
  }
  for (;;) {
    const taken: Cell[] = []
    const place = () => {
      let cell = anyCell(rng)
      while (taken.some((other) => same(other, cell))) cell = anyCell(rng)
      taken.push(cell)
      return cell
    }
    const start = place()
    const flower = place()
    const leaves = Array.from({ length: fetch }, place)
    const stones = Array.from({ length: many }, place)
    const ways = shortest(start, flower, stones, leaves)
    if (!ways || !ok(ways, stones, start, flower)) continue

    const way = kind === 'times' ? together(ways) : ways.map(single)
    let given: Move[] | null = null
    if (kind === 'fix') {
      const at = Math.floor(rng() * way.length)
      const other = pick(
        rng,
        WAYS.filter((one) => one !== way[at].way),
      )
      given = way.map((move, i) => (i === at ? single(other) : move))
      // The mistake has to be a mistake, and putting it right the only way to mend it with one card.
      const draft = { start, flower, stones, leaves } as Garden
      const mended = given.flatMap((_, i) =>
        WAYS.filter(
          (one) =>
            follow(
              draft,
              given!.map((move, j) => (j === i ? single(one) : move)),
            ).end === 'there',
        ),
      )
      if (follow(draft, given).end === 'there' || mended.length !== 1) continue
    }
    const cards =
      kind === 'times'
        ? shuffle(rng, [
            ...way,
            ...shuffle(
              rng,
              WAYS.flatMap((one) => [1, 2, 3, 4].map((n): Move => ({ way: one, steps: n }))),
            )
              .filter((move) => !way.some((other) => other.way === move.way && other.steps === move.steps))
              .slice(0, 6 - way.length),
          ])
        : ARROWS
    return {
      kind,
      key: `way:${about}`,
      start,
      flower,
      stones,
      leaves,
      cards,
      given,
      places: way.length,
      way,
      ...words(kind, fetch, ways),
    }
  }
}

/** "right 2, then up 1": easier to keep in mind than every step by itself. */
const listed = (ways: readonly Way[]) =>
  together(ways)
    .map(({ way, steps }) => `${way} ${steps}`)
    .join(', then ')

function words(kind: GardenKind, leaves: number, ways: Way[]): Pick<Garden, 'text' | 'say' | 'hint'> {
  switch (kind) {
    case 'walk':
      return {
        text: 'Which way to the flower?',
        say: 'Take the ladybird to the flower. Which way?',
        hint: `The flower is that way. That is ${ways[0]}.`,
      }
    case 'times':
      return {
        text: 'Plan the way: each card says how many steps',
        say: 'Each card says how many steps. Plan the way to the flower, and tap go.',
        hint: 'Count the squares, and find the card with the same number.',
      }
    case 'words':
      return {
        text: 'Read the words, and plan the way',
        say: 'Read the words. Plan the way to the flower, and tap go.',
        hint: `Go ${listed(ways)}.`,
      }
    case 'fix':
      return {
        text: 'One arrow is wrong. Find it, and change it',
        say: 'One arrow is wrong. Tap it, and put in the right one.',
        hint: 'Follow the arrows with your finger, one by one.',
      }
    case 'leaf':
      return {
        text: leaves > 1 ? 'Get the leaves, then go to the flower' : 'Get the leaf, then go to the flower',
        say: `First get the ${leaves > 1 ? 'leaves' : 'leaf'}, and then go to the flower.`,
        hint: `Go ${listed(ways)}.`,
      }
    default:
      return {
        text: 'Plan the way to the flower',
        say:
          kind === 'stones'
            ? 'Plan the way to the flower, around the stones. Then tap go.'
            : 'Plan the way to the flower, and tap go.',
        hint: `Go ${listed(ways)}.`,
      }
  }
}

/** What the turns of a level are about. */
function topics(level: number): readonly string[] {
  const { kind, leaves, steps } = gardenLevel(level)
  if (kind === 'walk') return WAYS
  if (kind === 'leaf' && leaves > 1) return ['leaves']
  if (kind === 'stones' && steps[1] > 5) return ['long']
  return [kind]
}

export function makeGardenRound(level: number, rng: Rng, weigh: Weigh = evenly): Garden[] {
  return chooseRound(rng, topics(level), (one) => weigh(`way:${one}`), GARDENS).map((about) =>
    makeGarden(level, about, rng),
  )
}

export type Help = {
  /** The first card that leads nowhere, or null. */
  wrong: number | null
  /** The whole way: her own cards as far as they are good, and the best way on from there. */
  way: Move[]
}

/** The cards that lead on to the flower from the end of a plan, with no more of them than there is room for. */
function onward(garden: Garden, plan: Move[]): Move[] | null {
  const trip = follow(garden, plan)
  if (trip.end === 'edge' || trip.end === 'stone') return null
  if (trip.end === 'there') return []
  const room = garden.places - plan.length
  if (garden.kind === 'times') {
    if (room === 0) return null
    for (const card of garden.cards) {
      const rest = onward(garden, [...plan, card])
      if (rest) return [card, ...rest]
    }
    return null
  }
  const at = trip.cells.at(-1) ?? garden.start
  const left = garden.leaves.filter((leaf) => !trip.cells.some((cell) => same(cell, leaf)))
  const ways = shortest(at, garden.flower, garden.stones, left)
  return ways && ways.length <= room ? ways.map(single) : null
}

/** How to go on with the plan she has made so far: any way that works is as good as another. */
export function helpWith(garden: Garden, plan: readonly (Move | null)[]): Help {
  if (garden.given) {
    const wrong = plan.findIndex((move, i) => move && move.way !== garden.way[i].way)
    return { wrong: wrong < 0 ? null : wrong, way: garden.way }
  }
  const gap = plan.indexOf(null)
  const made = plan.slice(0, gap < 0 ? plan.length : gap) as Move[]
  for (let good = made.length; good > 0; good--) {
    const rest = onward(garden, made.slice(0, good))
    if (rest) return { wrong: good < made.length ? good : null, way: [...made.slice(0, good), ...rest] }
  }
  return { wrong: made.length > 0 ? 0 : null, way: garden.way }
}

/** What is said when a plan did not get there. */
export function lostSay(garden: Garden, trip: Trip): string {
  if (trip.end === 'stone') return 'Bump! There is a stone.'
  if (trip.end === 'edge') return 'Oops! That way is out of the garden.'
  if (trip.end === 'leaf') return garden.leaves.length > 1 ? 'We forgot a leaf.' : 'We forgot the leaf.'
  return 'That is not the flower yet.'
}

/** Whether a step brings the ladybird nearer to the flower: for the first level, where it goes at once. */
export function nearer(garden: Garden, at: Cell, way: Way): boolean {
  const far = (cell: Cell) => Math.abs(cell.x - garden.flower.x) + Math.abs(cell.y - garden.flower.y)
  return far(next(at, way)) < far(at)
}
