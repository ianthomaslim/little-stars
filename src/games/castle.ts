/**
 * Block Castle: a little dragon has no home, and she builds one.
 *
 * Thinking in space, with blocks: copying a tower, building by ear, which print a block leaves, building the same as in
 * a picture, the other half of it, or what a map with numbers says; counting blocks, also those that hide behind and
 * under others; and what a building looks like from above, from the front and from the side.
 */
import { chooseRound, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'
import type { ColorId } from '../data/shapes'
import type { SolidId } from '../data/solids'
import { twoWrong } from './near'

export const CASTLE_TASKS = 5
export const CASTLE_LEVELS = 10

// ---------------------------------------------------------------- buildings

/** How many blocks stand on each square: `plan[y][x]`, and y = 0 is the row in front. */
export type Plan = readonly (readonly number[])[]
/** Each floor has a colour of its own, so that a picture tells how high a block is. */
export const FLOORS = ['blue', 'yellow', 'red', 'green'] as const satisfies readonly ColorId[]

export const at = (plan: Plan, x: number, y: number): number => plan[y]?.[x] ?? 0
export const blocksIn = (plan: Plan): number => plan.flat().reduce((sum, n) => sum + n, 0)
export const highest = (plan: Plan): number => Math.max(...plan.flat())
const wideOf = (plan: Plan): number => plan[0].length
export const empty = (wide: number, deep: number): number[][] =>
  Array.from({ length: deep }, () => Array.from({ length: wide }, () => 0))
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)

/** Nothing stands in front of something lower: otherwise a picture could not tell what is behind. */
export const isPlain = (plan: Plan): boolean =>
  plan.every((row, y) => row.every((h, x) => h === 0 || plan.slice(0, y).every((front) => front[x] <= h)))

/** The blocks of which nothing at all is to be seen: others stand on them, before them and beside them. */
export function hiding(plan: Plan): { x: number; y: number; z: number }[] {
  const all = plan.flatMap((row, y) =>
    row.flatMap((h, x) => Array.from({ length: Math.max(0, h - 1) }, (_, z) => ({ x, y, z }))),
  )
  return all.filter(({ x, y, z }) => {
    const front = y === 0 || at(plan, x, y - 1) <= z
    const side = at(plan, x + 1, y) <= z && at(plan, x + 1, y - 1) <= z
    return !front && !side
  })
}

/** Blocks one after the other on squares where they may stand, until there are enough. */
function heap(rng: Rng, wide: number, deep: number, most: number, blocks: number, fits: (plan: Plan) => boolean): Plan {
  for (;;) {
    let plan: number[][] = empty(wide, deep)
    for (let n = 0; n < blocks; n++) {
      const open = plan.flatMap((row, y) =>
        row.flatMap((h, x) => {
          if (h >= most) return []
          const next = plan.map((line, j) => line.map((was, i) => (i === x && j === y ? was + 1 : was)))
          return isPlain(next) ? [next] : []
        }),
      )
      if (open.length === 0) break
      plan = pick(rng, open)
    }
    if (blocksIn(plan) === blocks && fits(plan)) return plan
  }
}

/** The order in which they are counted: floor by floor, from the front to the back. */
export const inFloors = (plan: Plan): { x: number; y: number; z: number }[] =>
  plan
    .flatMap((row, y) => row.flatMap((h, x) => Array.from({ length: h }, (_, z) => ({ x, y, z }))))
    .toSorted((a, b) => a.z - b.z || a.y - b.y || a.x - b.x)

/** What somebody sees who looks at it straight: floors by colour, the top row first. */
export type Sight = readonly (readonly (number | null)[])[]
export const FROM = ['top', 'front', 'side'] as const
export type From = (typeof FROM)[number]

const wall = (heights: readonly number[]): Sight =>
  Array.from({ length: Math.max(...heights) }, (_, i) => {
    const z = Math.max(...heights) - 1 - i
    return heights.map((h) => (h > z ? z : null))
  })
/** From above the row at the back is at the top; from the side (the right one) what is in front is on the left. */
export function seenFrom(plan: Plan, from: From): Sight {
  if (from === 'top') return plan.toReversed().map((row) => row.map((h) => (h > 0 ? h - 1 : null)))
  if (from === 'side') return wall(plan.map((row) => Math.max(...row)))
  return wall(plan[0].map((_, x) => Math.max(...plan.map((row) => row[x]))))
}

/** Both halves together: what stands on the left stands on the right as well, the other way round. */
export const mirrored = (half: Plan): Plan => half.map((row) => [...row, ...row.toReversed()])

// ---------------------------------------------------------------- the tasks

type Words = {
  key: string
  /** The first one with this mark is done together. */
  guide: string
  text: string
  say: string
  done: string
  show: string
}
export type Brick = { solid: SolidId; color: ColorId }
/** One block on the other, from a picture or by ear. */
export type Tower = Words & {
  kind: 'tower'
  byEar: boolean
  bricks: Brick[]
  tray: Brick[]
  why: Record<string, string>
}
export const PRINTS = ['square', 'circle', 'rectangle'] as const
export type Print = (typeof PRINTS)[number]
/** Which block made this print in the sand? */
export type Stamp = Words & { kind: 'stamp'; brick: Brick; choices: Brick[]; right: number; why: string[] }
/** And the other way round: what print does this one make? */
export type Press = Words & { kind: 'press'; brick: Brick; choices: Print[]; right: number; why: string[] }
export const HOWS = ['same', 'mirror', 'map'] as const
export type How = (typeof HOWS)[number]
/** Block after block onto the squares of a board. */
export type Build = Words & { kind: 'build'; how: How; plan: Plan; given: Plan; empty: string; high: string }
export type Count = Words & { kind: 'count'; plan: Plan; choices: number[]; right: number; less: string; more: string }
export type Look = Words & { kind: 'look'; from: From; plan: Plan; choices: Sight[]; right: number; why: string }
export type CastleTask = Tower | Stamp | Press | Build | Count | Look

// ---------------------------------------------------------------- what is said

export const THANKS = 'The castle is ready! Now the little dragon has a home.'
/** What is at the bottom of each of them. A ball has no bottom. */
const BOTTOMS: Partial<Record<SolidId, Print>> = {
  cube: 'square',
  cuboid: 'rectangle',
  cylinder: 'circle',
  cone: 'circle',
  pyramid: 'square',
}
const bottomOf = (solid: SolidId): string => `The bottom of a ${solid} is a ${BOTTOMS[solid]}.`
const START = 'Start at the bottom. Which one is there?'
const NEXT = 'Look at the picture. Which one comes next?'
const POINT = 'Nothing can stand on a point!'
const ROLLS = 'A sphere rolls away!'

/** Towers to build by ear: what can stand on what, and a roof at the end. */
export const TOWERS = [
  ['cube', 'cylinder', 'cone'],
  ['cylinder', 'cube', 'pyramid'],
  ['cuboid', 'cube', 'cone'],
  ['cuboid', 'cylinder', 'pyramid'],
  ['cylinder', 'cuboid', 'cone'],
  ['cube', 'cuboid', 'pyramid'],
] as const satisfies readonly SolidId[][]
const towerSays = ([first, then, top]: readonly SolidId[]) => `First a ${first}, then a ${then}, and a ${top} on top.`

/** Everything that one task can say. */
export function wordsOf(task: CastleTask): string[] {
  const own = [task.say, task.done, task.show]
  switch (task.kind) {
    case 'tower':
      return [...own, ...Object.values(task.why)]
    case 'stamp':
    case 'press':
      return [...own, ...task.why]
    case 'build':
      return [...own, task.empty, task.high]
    case 'count':
      return [...own, task.less, task.more]
    case 'look':
      return [...own, task.why]
  }
}

// ---------------------------------------------------------------- the levels

type Maker = (rng: Rng, weigh: Weigh) => CastleTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), CASTLE_TASKS, { again: true })

const TOWER_COLORS = ['red', 'blue', 'yellow', 'green', 'purple', 'orange'] as const satisfies readonly ColorId[]

const towers: Maker = (rng, weigh) => {
  const key = (n: number) => `cube:tower-${n}`
  return five(rng, [3, 4, 5], weigh, key).map((n): Tower => {
    const colors = sample(rng, TOWER_COLORS, 4)
    // No two of the same colour on each other: where does one end, and the next begin?
    const stack: ColorId[] = []
    while (stack.length < n)
      stack.push(
        pick(
          rng,
          colors.filter((color) => color !== stack.at(-1)),
        ),
      )
    const brick = (color: ColorId): Brick => ({ solid: 'cube', color })
    return {
      kind: 'tower',
      byEar: false,
      key: key(n),
      guide: 'castle-tower',
      bricks: stack.map(brick),
      tray: shuffle(rng, colors).map(brick),
      text: 'Build the same tower.',
      say: 'Build the same tower. Start at the bottom!',
      done: 'Just like in the picture!',
      show: 'Look at the picture, from the bottom up.',
      why: { start: START, next: NEXT },
    }
  })
}

const byEar: Maker = (rng, weigh) => {
  const key = (i: number) => `cube:ear-${i}`
  return five(rng, [...TOWERS.keys()], weigh, key).map((i): Tower => {
    const solids: readonly SolidId[] = TOWERS[i]
    const extra = pick(
      rng,
      (['cube', 'cuboid', 'cylinder', 'cone', 'pyramid', 'sphere'] as const).filter((solid) => !solids.includes(solid)),
    )
    const colors = sample(rng, TOWER_COLORS, 4)
    const tray = shuffle(rng, [...solids, extra]).map((solid, n): Brick => ({ solid, color: colors[n] }))
    const say = towerSays(solids)
    return {
      kind: 'tower',
      byEar: true,
      key: key(i),
      guide: 'castle-ear',
      bricks: solids.map((solid) => tray.find((brick) => brick.solid === solid)!),
      tray,
      text: say,
      say,
      done: 'A fine tower for the castle!',
      show: say,
      why: Object.fromEntries(
        tray.map(({ solid }) => [
          solid,
          `${solid === 'sphere' ? ROLLS : solid === 'cone' || solid === 'pyramid' ? POINT : `That is a ${solid}.`} ${say}`,
        ]),
      ),
    }
  })
}

const prints: Maker = (rng, weigh) => {
  const solids = ['cube', 'cuboid', 'cylinder', 'cone', 'pyramid'] as const satisfies readonly SolidId[]
  const pool = [
    ...solids.map((solid) => `stamp-${solid}` as const),
    ...solids.map((solid) => `press-${solid}` as const),
  ]
  const key = (one: string) => `cube:${one}`
  return five(rng, pool, weigh, key).map((one): Stamp | Press => {
    const [kind, solid] = one.split('-') as ['stamp' | 'press', SolidId]
    const print = BOTTOMS[solid]!
    const colors = sample(rng, TOWER_COLORS, 3)
    const brick: Brick = { solid, color: colors[0] }
    const words = { key: key(one), done: bottomOf(solid) }
    if (kind === 'press') {
      const choices = shuffle(rng, PRINTS)
      return {
        kind,
        ...words,
        guide: 'castle-press',
        brick,
        choices,
        right: choices.indexOf(print),
        text: 'What print does it make?',
        say: `Here is a ${solid}. What print does it make in the sand?`,
        show: 'Look at the bottom of the block.',
        why: choices.map((other) => `That is a ${other}. Look at the bottom of the block.`),
      }
    }
    // One block for each print: a cone and a cylinder would both be right.
    const others = PRINTS.filter((other) => other !== print).map((other) =>
      pick(
        rng,
        solids.filter((solid) => BOTTOMS[solid] === other),
      ),
    )
    const choices = shuffle(rng, [brick, ...others.map((other, i): Brick => ({ solid: other, color: colors[i + 1] }))])
    return {
      kind,
      ...words,
      guide: 'castle-stamp',
      brick,
      choices,
      right: choices.indexOf(brick),
      text: 'Which block made this print?',
      say: 'Look, a print in the sand! Which block made it?',
      show: 'Look at the bottom of each block.',
      why: choices.map((other) => bottomOf(other.solid)),
    }
  })
}

const BUILD_SAYS: Record<How, Pick<Build, 'text' | 'say' | 'done' | 'show' | 'empty' | 'high'>> = {
  same: {
    text: 'Build the same.',
    say: 'Build the same. Look where each block stands.',
    done: 'Just the same!',
    show: 'One block after the other, as in the picture.',
    empty: 'Look at the picture. There is no block there.',
    high: 'Look at the picture. It is not so high there.',
  },
  mirror: {
    text: 'Build the other half.',
    say: 'Build the other half. It is just like a mirror!',
    done: 'Both halves are the same!',
    show: 'Next to the mirror here means next to the mirror there.',
    empty: 'Look at the other half. There is no block there.',
    high: 'Look at the other half. It is not so high there.',
  },
  map: {
    text: 'Build what the map says.',
    say: 'Here is a map. Each number tells you how many blocks stand there.',
    done: 'Just as the map says!',
    show: 'Find a number on the map, and build that high.',
    empty: 'Look at the map. There is no number there.',
    high: 'Look at the number on the map. That is high enough.',
  },
}
const builds =
  (how: How, sizes: readonly number[], make: (rng: Rng, blocks: number) => Plan): Maker =>
  (rng, weigh) => {
    const key = (n: number) => `cube:${how}-${n}`
    return five(rng, sizes, weigh, key).map((n): Build => {
      const plan = make(rng, n)
      const half = wideOf(plan) / 2
      // Which half is there already takes turns by itself.
      const left = rng() < 0.5
      const given =
        how === 'mirror'
          ? plan.map((row) => row.map((h, x) => (x < half === left ? h : 0)))
          : empty(wideOf(plan), plan.length)
      return { kind: 'build', how, key: key(n), guide: `castle-${how}`, plan, given, ...BUILD_SAYS[how] }
    })
  }

const counts =
  (hide: boolean, sizes: readonly number[]): Maker =>
  (rng, weigh) => {
    const key = (n: number) => `cube:${hide ? 'hidden' : 'count'}-${n}`
    return five(rng, sizes, weigh, key).map((n): Count => {
      const plan = hide
        ? heap(rng, 3, 2, 3, n, (one) => hiding(one).length > 0 && hiding(one).length < 4)
        : heap(rng, 3, 2, 2, n, (one) => hiding(one).length === 0)
      // Who counts only what is to be seen finds that number among the answers.
      const seen = n - hiding(plan).length
      const choices = shuffle(rng, [n, ...twoWrong(rng, n, [n - 2, n - 1, n + 1, n + 2], seen < n ? [seen] : [])])
      return {
        kind: 'count',
        key: key(n),
        guide: hide ? 'castle-hidden' : 'castle-count',
        plan,
        choices,
        right: choices.indexOf(n),
        text: 'How many blocks are there?',
        say: hide ? 'How many blocks are there? Some of them are hiding!' : 'How many blocks are there?',
        done: `${n} blocks.`,
        show: "Let's count them floor by floor.",
        less: hide ? 'There are more. Which ones are hiding?' : 'There are more. Count every block once.',
        more: 'Not so many. Count every block once.',
      }
    })
  }

const LOOK_SAYS: Record<From, { text: string; done: string; show: string }> = {
  top: {
    text: 'What does the bird see from above?',
    done: 'The bird sees only the tops.',
    show: "Let's fly up and have a look!",
  },
  front: {
    text: 'What does the frog see from the front?',
    done: 'The frog sees what stands in front of it.',
    show: "Let's go to the frog and have a look!",
  },
  side: {
    text: 'What does the mouse see from the side?',
    done: 'The mouse sees it from the side.',
    show: "Let's go to the mouse and have a look!",
  },
}

/** Three sights, all different: the right one, and two that are nearly right. */
function sights(rng: Rng, plan: Plan, from: From): Sight[] {
  const right = seenFrom(plan, from)
  const near: Sight[] = []
  const add = (sight: Sight) => {
    if (![right, ...near].some((other) => same(other, sight)) && sight.length > 0) near.push(sight)
  }
  // The same one seen from behind, what somebody else sees, and then one block more or one less.
  const flipped = right.map((row) => row.toReversed())
  if (from === 'top') add(rng() < 0.5 ? flipped : right.toReversed())
  else add(rng() < 0.5 ? flipped : seenFrom(plan, from === 'front' ? 'side' : 'front'))
  while (near.length < 2) {
    const y = randInt(rng, 0, plan.length - 1)
    const x = randInt(rng, 0, wideOf(plan) - 1)
    const h = at(plan, x, y) + pick(rng, [-1, 1])
    if (h < 0 || h > 3) continue
    const other = plan.map((row, j) => row.map((was, i) => (i === x && j === y ? h : was)))
    if (blocksIn(other) > 0) add(seenFrom(other, from))
  }
  return [right, ...sample(rng, near, 2)]
}
const looks =
  (pool: readonly { from: From; n: number }[]): Maker =>
  (rng, weigh) => {
    const key = ({ from, n }: { from: From; n: number }) => `cube:${from}-${n}`
    return five(rng, pool, weigh, key).map((one): Look => {
      const { from, n } = one
      const plan =
        from === 'top'
          ? heap(rng, 3, 2, 3, n, (p) => p.every((row) => row.some(Boolean)))
          : // From the front and from the side it has to look different, or there is nothing to think about.
            heap(rng, 3, 3, 3, n, (p) => !same(seenFrom(p, 'front'), seenFrom(p, 'side')) && highest(p) > 1)
      const all = sights(rng, plan, from)
      const choices = shuffle(rng, all)
      return {
        kind: 'look',
        from,
        key: key(one),
        guide: `castle-${from}`,
        plan,
        choices,
        right: choices.indexOf(all[0]),
        say: LOOK_SAYS[from].text,
        ...LOOK_SAYS[from],
        why: 'Look again. Where is it high, and where is it low?',
      }
    })
  }

const LEVELS: readonly Maker[] = [
  towers,
  byEar,
  prints,
  builds('same', [3, 4, 5, 6], (rng, n) => heap(rng, 3, 2, 2, n, (plan) => highest(plan) > 1 || n < 4)),
  counts(false, [4, 5, 6, 7, 8]),
  builds('mirror', [2, 3, 4, 5], (rng, n) => mirrored(heap(rng, 2, 2, 2, n, () => true))),
  looks([4, 5, 6, 7].map((n) => ({ from: 'top', n }))),
  counts(true, [7, 8, 9, 10, 11, 12]),
  builds('map', [5, 6, 7, 8, 9], (rng, n) => heap(rng, 3, 2, 3, n, (plan) => highest(plan) > 1)),
  looks(
    [5, 6, 7].flatMap((n) => [
      { from: 'front' as const, n },
      { from: 'side' as const, n },
    ]),
  ),
]

export const makeCastleRound = (level: number, rng: Rng, weigh: Weigh = () => 1): CastleTask[] =>
  LEVELS[Math.min(CASTLE_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** For the grown-up's list. */
export function cubeLabel(value: string): string | null {
  const [what, more] = value.split('-')
  const n = Number(more)
  switch (what) {
    case 'tower':
      return `Copying a tower of ${n} blocks`
    case 'ear':
      return TOWERS[n] ? `Building by ear: ${TOWERS[n].join(', ')}` : null
    case 'stamp':
    case 'press':
      return BOTTOMS[more as SolidId] ? `The shape under a ${more}` : null
    case 'same':
      return `Building the same from a picture, ${n} blocks`
    case 'mirror':
      return `The other half, as in a mirror: ${n} blocks`
    case 'map':
      return `Building from a map with numbers, ${n} blocks`
    case 'count':
      return `Counting ${n} blocks`
    case 'hidden':
      return `Counting ${n} blocks when some are hidden`
    case 'top':
      return 'What a building looks like from above'
    case 'front':
      return 'What a building looks like from the front'
    case 'side':
      return 'What a building looks like from the side'
    default:
      return null
  }
}
