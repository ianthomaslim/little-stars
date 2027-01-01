/**
 * Honey Maze: a bear cub wants to get to the honey, a mole to its bed, and
 * the way goes through a maze. She draws the way with one finger, and the cub
 * trots after it. Nothing here is wrong: at the end of a wrong way sits
 * something small and funny.
 *
 * It is practice for writing (a steady finger that stays on a path) and for
 * looking ahead. How a maze is dug is in mazeGrid.ts, how somebody walks
 * after the finger in mazeWalk.ts.
 */
import { CVC_WORDS, FIRSTS } from '../data/cvc'
import { AT_NIGHT, WORLD_IDS, WORLDS, type FunnyId, type World, type WorldId } from '../data/mazePlaces'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { randInt, sample, seededRng, shuffle, type Rng } from '../lib/random'
import {
  bridgesOf,
  cellOf,
  deadEnds,
  dig,
  isFork,
  keepOnly,
  placesOf,
  shapeFor,
  stepsFrom,
  wayTo,
  type Maze,
} from './mazeGrid'

export type MazeKind = 'path' | 'forks' | 'collect' | 'word' | 'count' | 'friend' | 'bridge' | 'night'

export type MazeTask = {
  kind: MazeKind
  key: string
  world: WorldId
  /** The maze itself is made on the screen, for the shape of the screen: from this. */
  seed: number
  cells: number
  /** On the right way she comes past about so many places where she has to choose. */
  forks: number
  /** What she picks up: letters and numbers in this order, flowers in any. */
  items: string[]
  inOrder: boolean
  /** The letters or numbers can be seen at the top from the start. Without that she has to hear them in the word. */
  shown: boolean
  /** Letters that are not in the word. */
  strays: string[]
  /** The word that the letters make. */
  word: string | null
  /** The first maze of this kind is done together. */
  guide: string
  text: string
  say: string
  /** Said at the end. */
  done: string
}

export const LEVELS = 10

type Plan = { kind: MazeKind; cells: readonly number[]; forks: readonly number[] }

/** For every level what its mazes are like, from the first one of the round to the last. */
const PLANS: readonly Plan[] = [
  { kind: 'path', cells: [9, 12, 12, 16, 16], forks: [0, 0, 0, 0, 0] },
  { kind: 'forks', cells: [12, 16, 16, 16, 16], forks: [1, 1, 1, 2, 2] },
  { kind: 'forks', cells: [20, 20, 25, 25, 25], forks: [2, 2, 2, 3, 3] },
  { kind: 'collect', cells: [16, 20, 20, 25, 25], forks: [2, 2, 2, 3, 3] },
  { kind: 'forks', cells: [30, 30, 36, 36, 36], forks: [3, 3, 4, 4, 5] },
  { kind: 'word', cells: [16, 20, 20, 25, 25], forks: [2, 2, 2, 3, 3] },
  { kind: 'count', cells: [20, 25, 25, 25, 30], forks: [2, 2, 2, 3, 3] },
  { kind: 'friend', cells: [25, 25, 30, 30, 30], forks: [2, 3, 3, 3, 4] },
  { kind: 'bridge', cells: [36, 42, 49, 49], forks: [3, 4, 5, 5] },
  { kind: 'night', cells: [20, 25, 30, 30], forks: [2, 3, 3, 4] },
]
const planOf = (level: number): Plan => PLANS[Math.min(Math.max(level, 1), LEVELS) - 1]

const KEYS: Record<MazeKind, string> = {
  path: 'maze:path',
  forks: 'maze:forks',
  collect: 'maze:collect',
  word: 'maze:word',
  count: 'maze:count',
  friend: 'maze:plan',
  bridge: 'maze:plan',
  night: 'maze:night',
}

// ------------------------------------------------------------------ what is said

export const HAND_SAY = 'Put your finger here, and draw the way.'
export const FIREFLY_SAY = 'Follow the firefly. It knows the way.'
export const MISSING_SAY = 'Wait! Something is still missing.'
export const FRIEND_SAY = 'Wait! Somebody is still missing.'
export const PARTY_SAY = 'You found every way. Thank you!'
export const comeSay = (world: World): string => `Hooray! The ${world.friend?.name} comes along.`
/** At night they all go home. */
const homeSay = ({ name }: World) => `It is late, and the ${name} wants to go home.`
const sleepSay = ({ name }: World) => `Home again! Good night, little ${name}.`
/** What she needs next, when she comes past another one. */
export const needSay = (item: string): string => `Now find ${item}.`

const ASK: Record<Exclude<MazeKind, 'collect' | 'word' | 'count' | 'friend'>, string> = {
  path: 'Draw the way with your finger.',
  forks: 'Can you find the way?',
  bridge: 'You can go over the bridge, and under it.',
  night: 'The lantern shows a little of the way.',
}

/** Words of three different letters: with two of the same she could not know which one is meant. */
export const WORDS: readonly string[] = CVC_WORDS.filter((word) => new Set(word).size === 3)

const COUNTS: readonly { items: string[]; ask: string; text: string }[] = [
  { items: ['1', '2', '3', '4', '5'], ask: 'Pick up the numbers in order, from 1 to 5.', text: 'In order: 1 to 5' },
  { items: ['2', '4', '6', '8'], ask: 'Count in twos: 2, 4, 6, 8.', text: 'In twos: 2, 4, 6, 8' },
]

/** Here only those who walk are at home after dark. */
const NIGHTS: readonly WorldId[] = ['garden', 'pillows', 'snow', 'town']

export function makeMazeRound(level: number, rng: Rng, weigh: Weigh = evenly): MazeTask[] {
  const { kind, cells, forks } = planOf(level)
  const places =
    kind === 'night' ? NIGHTS : kind === 'friend' ? WORLD_IDS.filter((id) => WORLDS[id].friend !== null) : WORLD_IDS
  const worlds = sample(rng, places, cells.length)
  const words = kind === 'word' ? chooseRound(rng, WORDS, (word) => weigh(`w:${word}`), cells.length) : []
  return cells.map((count, i) => {
    const world = WORLDS[worlds[i]]
    const task: MazeTask = {
      kind,
      key: KEYS[kind],
      world: worlds[i],
      seed: randInt(rng, 1, 2 ** 31 - 2),
      cells: count,
      forks: forks[i],
      items: [],
      inOrder: false,
      shown: true,
      strays: [],
      word: null,
      guide: 'maze',
      text: world.text,
      say: '',
      done: world.done,
    }
    const ask = (words: string) => `${world.want} ${words}`
    if (kind === 'collect') {
      const text = `Pick up 3 ${world.picks}`
      return { ...task, items: Array<string>(3).fill(world.pick), guide: 'maze-collect', text, say: ask(`${text}.`) }
    }
    if (kind === 'word') {
      const word = words[i]
      const other = FIRSTS.filter(
        (letter) => !word.includes(letter) && !HEARD_ALIKE.some((two) => two.includes(letter)),
      )
      return {
        ...task,
        items: [...word],
        inOrder: true,
        shown: i < 2,
        // Later on there are letters as well that the word does not need.
        strays: i < 2 ? [] : sample(rng, other, i < 4 ? 1 : 2),
        word,
        guide: 'maze-word',
        text: 'Make the word',
        say: `Make the word ${word}.`,
        done: `That makes ${word}.`,
      }
    }
    if (kind === 'count') {
      const counting = COUNTS[i < 3 ? 0 : 1]
      return {
        ...task,
        items: counting.items,
        inOrder: true,
        shown: i === 0 || i === 3,
        guide: 'maze-count',
        text: counting.text,
        say: ask(counting.ask),
      }
    }
    if (kind === 'friend') {
      const name = world.friend!.name
      return {
        ...task,
        items: ['friend'],
        guide: 'maze-friend',
        text: `First to the ${name}`,
        say: ask(`First fetch the ${name}.`),
        done: world.both,
      }
    }
    if (kind === 'night') {
      const say = `${homeSay(world)} ${ASK.night}`
      return { ...task, guide: 'maze-night', text: 'Home to bed!', say, done: sleepSay(world) }
    }
    return { ...task, say: ask(ASK[kind]) }
  })
}

/** These are heard as another letter, or nearly: no good for a letter that does not belong. */
const HEARD_ALIKE = ['ck', 'x']

// ------------------------------------------------------------------ the maze of a task

export type Thing = {
  place: number
  /** A letter, a number, a picture or "friend". */
  what: string
  /** Where it stands in the order, or null for one that is not needed. */
  turn: number | null
}

export type Laid = {
  maze: Maze
  start: number
  goal: number
  things: Thing[]
  funny: { place: number; id: FunnyId }[]
}

/** So many mazes are dug, and the best one is taken. */
const TRIES = 26

type Candidate = { maze: Maze; start: number; goal: number; way: number[]; rating: number }

const distance = (maze: Maze, a: number, b: number) => {
  const [one, other] = [cellOf(maze, a), cellOf(maze, b)]
  return Math.hypot(one.x - other.x, one.y - other.y)
}

/** Of everything that was dug the one that comes nearest to what was asked for: the less, the better. */
function search(task: MazeTask, rng: Rng, cols: number, rows: number): Candidate {
  const wanted = task.items.length + task.strays.length
  const count = cols * rows
  let best: Candidate | null = null
  for (let i = 0; i < TRIES; i++) {
    const maze = dig(
      rng,
      cols,
      rows,
      task.kind === 'path' ? 0 : 0.12 + 0.03 * task.forks,
      task.kind === 'bridge' ? 1 : 0,
    )
    const ends = deadEnds(maze)
    // Where there is a lot to put at the ends of the ways, there should be enough of them.
    const lacking = task.kind === 'path' ? 0 : Math.max(0, wanted + 2 - ends.length)
    const bridges = bridgesOf(maze)
    for (const start of ends) {
      const steps = stepsFrom(maze, start)
      for (const goal of ends) {
        if (goal === start) continue
        const long = (steps[goal] + 1) / count
        // A quick look first: most of them are far off.
        const apart = distance(maze, start, goal) / Math.hypot(cols, rows)
        let rating = lacking * 2 + Math.max(0, 0.55 - apart) * 8
        rating += task.kind === 'path' ? (1 - long) * 30 : Math.abs(long - 0.5) * 12
        if (best && rating >= best.rating) continue
        const way = wayTo(maze, start, goal)
        if (task.kind !== 'path') rating += Math.abs(way.filter((one) => isFork(maze, one)).length - task.forks) * 3
        if (task.kind === 'bridge') {
          // The bridge is there to be used: over it, under it, and best of all both.
          if (bridges.length === 0) rating += 60
          for (const under of bridges) {
            if (!way.includes(under)) rating += 4
            if (!way.includes(under % count)) rating += 4
          }
        }
        if (!best || rating < best.rating) best = { maze, start, goal, way, rating }
      }
    }
  }
  return best!
}

/** Whether she can do it in this order without coming past something before its turn. */
function inTurn(maze: Maze, start: number, places: readonly number[]): boolean {
  let at = start
  return places.every((place, i) => {
    const way = wayTo(maze, at, place)
    at = place
    return !places.slice(i + 1).some((later) => way.includes(later))
  })
}

/** How far it is to go to all of them one after the other, and then to the goal. */
function tour(maze: Maze, start: number, places: readonly number[], goal: number): number {
  let at = start
  let steps = 0
  for (const place of [...places, goal]) {
    steps += wayTo(maze, at, place).length - 1
    at = place
  }
  return steps
}

/** Where the things lie: most of them at the ends of ways that would otherwise be wrong ones. */
function spread(task: MazeTask, { maze, start, goal, way }: Candidate, rng: Rng): number[] {
  const need = task.items.length
  const ends = deadEnds(maze).filter((place) => place !== start && place !== goal)
  const near = (place: number, others: readonly number[]) =>
    others.some((other) => wayTo(maze, place, other).length - 1 < 2)
  let best: number[] = []
  let most = Infinity
  for (let i = 0; i < 70; i++) {
    const places = sample(rng, ends, need)
    const rest = shuffle(
      rng,
      placesOf(maze).filter((place) => place !== start && place !== goal && !ends.includes(place)),
    )
    for (const place of rest) if (places.length < need && !near(place, [...places, start, goal])) places.push(place)
    for (const place of rest) if (places.length < need && !places.includes(place)) places.push(place)
    const order = shuffle(rng, places)
    if (task.inOrder && !inTurn(maze, start, order)) continue
    const long = tour(maze, start, order, goal)
    // Long enough to be a trip, and not so long that she forgets what for.
    const off = Math.abs(long - way.length * 1.9)
    if (off < most) {
      most = off
      best = order
    }
  }
  // Hardly ever: then they lie along the way, one after the other.
  return best.length === need ? best : way.slice(1, -1).slice(0, need)
}

/** The maze for a task on a screen of this size. The same size always gives the same maze. */
export function layMaze(task: MazeTask, width: number, height: number): Laid {
  const rng = seededRng(task.seed)
  const { cols, rows } = shapeFor(task.cells, width, height)
  const found = search(task, rng, cols, rows)
  const { start, goal, way } = found
  const maze = task.kind === 'path' ? keepOnly(found.maze, way) : found.maze
  const world = WORLDS[task.world]
  const places = task.items.length > 0 ? spread(task, found, rng) : []
  const things: Thing[] = task.items.map((what, i) => ({ place: places[i], what, turn: i }))
  const free = shuffle(
    rng,
    deadEnds(maze).filter((place) => place !== start && place !== goal && !places.includes(place)),
  )
  for (const what of task.strays) {
    const place = free.pop()
    if (place !== undefined) things.push({ place, what, turn: null })
  }
  const pals = shuffle(
    rng,
    (task.kind === 'night' ? AT_NIGHT : world.funny).filter(
      (id) => task.kind !== 'friend' || id !== world.friend?.name,
    ),
  )
  // Where there are more wrong ways than funny things, the rest of them are just short walks.
  return { maze, start, goal, things, funny: pals.slice(0, free.length).map((id, i) => ({ place: free[i], id })) }
}

/** What she needs next of what has not been picked up yet, seen from where she is. Then comes the goal. */
export function nextPlace(laid: Laid, inOrder: boolean, taken: readonly boolean[], from: number): number {
  const open = laid.things.filter((thing, i) => thing.turn !== null && !taken[i])
  if (open.length === 0) return laid.goal
  if (inOrder) return open.reduce((a, b) => (a.turn! < b.turn! ? a : b)).place
  const steps = stepsFrom(laid.maze, from)
  return open.reduce((a, b) => (steps[a.place] <= steps[b.place] ? a : b)).place
}

/** The worlds of a round, for everybody who comes to the party at the end. */
export const heroesOf = (round: readonly MazeTask[]) => [
  ...new Set(
    round.flatMap(({ world, kind }) => [
      WORLDS[world].hero,
      ...(kind === 'friend' && WORLDS[world].friend ? [WORLDS[world].friend!.id] : []),
    ]),
  ),
]

/**
 * The same maze lying on its side, for a tablet that is turned around in the
 * middle of it: every place keeps its neighbours, and only the way it is
 * drawn changes. Done twice it is as it was.
 */
export function turnPlace({ cols, rows }: { cols: number; rows: number }, place: number): number {
  const count = cols * rows
  const cell = place % count
  return (cell % cols) * rows + Math.floor(cell / cols) + (place >= count ? count : 0)
}

export function turnMaze({ maze, start, goal, things, funny }: Laid): Laid {
  const turn = (place: number) => turnPlace(maze, place)
  const open: number[][] = maze.open.map(() => [])
  maze.open.forEach((to, place) => (open[turn(place)] = to.map(turn)))
  return {
    maze: { cols: maze.rows, rows: maze.cols, open },
    start: turn(start),
    goal: turn(goal),
    things: things.map((thing) => ({ ...thing, place: turn(thing.place) })),
    funny: funny.map((one) => ({ ...one, place: turn(one.place) })),
  }
}
