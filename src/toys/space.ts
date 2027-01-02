/**
 * Space Trip: the places she can fly to, what is true about each, and the rocket.
 *
 * How high somebody jumps depends on how hard the ground pulls, and that is worked out here from the real numbers:
 * the same jump takes her six times as high on the Moon as at home, and takes six times as long.
 */
import type { EmojiId } from '../data/emoji'
import { randInt, type Rng } from '../lib/random'

export const WORLD_IDS = [
  ...(['mercury', 'venus', 'earth', 'moon', 'mars'] as const),
  ...(['jupiter', 'saturn', 'uranus', 'neptune'] as const),
] as const
export type WorldId = (typeof WORLD_IDS)[number]

type World = {
  name: string
  /** Said one after the other: the first on arrival. */
  facts: readonly string[]
  /** About jumping, or why there is no jumping. */
  jump: string
  /** Something to tap, and what it is. */
  thing: string
  size: string
  /** How many Earths wide. */
  wide: number
  /** How hard it pulls: on Earth it is 1. */
  pull: number
  /** There is something to stand on. */
  ground: boolean
}

export const WORLDS: Record<WorldId, World> = {
  mercury: {
    name: 'Mercury',
    facts: ['Mercury is the planet closest to the Sun.', 'Mercury is the smallest planet.'],
    jump: 'You can jump high here!',
    thing: 'Rocks from space made these holes. They are called craters.',
    size: 'Mercury is much smaller than Earth.',
    wide: 0.38,
    pull: 0.38,
    ground: true,
  },
  venus: {
    name: 'Venus',
    facts: ['Venus is the hottest planet.', 'Thick yellow clouds cover all of Venus.'],
    jump: 'Jumping here is almost the same as at home.',
    thing: 'Venus has lots and lots of volcanoes.',
    size: 'Venus is almost as big as Earth.',
    wide: 0.95,
    pull: 0.9,
    ground: true,
  },
  earth: {
    name: 'Earth',
    facts: ['This is Earth, our home.', 'All the animals and plants we know live here.'],
    jump: 'This is how high you can jump at home.',
    thing: 'Most of Earth is covered with water.',
    size: 'The Sun is so big that 109 Earths fit across it.',
    wide: 1,
    pull: 1,
    ground: true,
  },
  moon: {
    name: 'The Moon',
    facts: ['The Moon goes around Earth.', 'There is no air on the Moon, and no wind.'],
    jump: 'Wow! On the Moon you can jump very, very high.',
    thing: 'Look, that is Earth! We live there.',
    size: 'Earth is about as wide as 4 Moons.',
    wide: 0.27,
    pull: 0.166,
    ground: true,
  },
  mars: {
    name: 'Mars',
    facts: ['Mars is the red planet.', 'It is cold and dusty on Mars.'],
    jump: 'You can jump high here!',
    thing: 'This is a robot with wheels. It looks at the stones.',
    size: 'Mars is half as wide as Earth.',
    wide: 0.53,
    pull: 0.38,
    ground: true,
  },
  jupiter: {
    name: 'Jupiter',
    facts: ['Jupiter is the biggest planet.', 'Jupiter is made of gas.'],
    jump: 'There is no ground here. You float!',
    thing: 'The red spot is a storm. It is bigger than Earth!',
    size: '11 Earths fit side by side across Jupiter.',
    wide: 11.2,
    pull: 2.5,
    ground: false,
  },
  saturn: {
    name: 'Saturn',
    facts: ['Saturn has beautiful rings.', 'Saturn is made of gas.'],
    jump: 'There is no ground here. You float!',
    thing: 'The rings are made of ice and rocks.',
    size: '9 Earths fit side by side across Saturn.',
    wide: 9.4,
    pull: 1.07,
    ground: false,
  },
  uranus: {
    name: 'Uranus',
    facts: ['Uranus is very, very cold.', 'Uranus has thin, dark rings.'],
    jump: 'There is no ground here. You float!',
    thing: 'Uranus lies on its side, and rolls like a ball.',
    size: '4 Earths fit side by side across Uranus.',
    wide: 4,
    pull: 0.89,
    ground: false,
  },
  neptune: {
    name: 'Neptune',
    facts: ['Neptune is the planet furthest from the Sun.', 'Neptune is blue, and very, very cold.'],
    jump: 'There is no ground here. You float!',
    thing: 'The strongest winds of all the planets blow here.',
    size: '4 Earths fit side by side across Neptune.',
    wide: 3.9,
    pull: 1.14,
    ground: false,
  },
}

/** A jump at home goes this high, in hundredths of the stage, and takes so long. */
const HOME = { high: 9, ms: 500 }
/** With the same push off the ground, both height and time go with one over the pull. */
export function jumpOn(id: WorldId): { high: number; ms: number } {
  const { pull } = WORLDS[id]
  return { high: HOME.high / pull, ms: HOME.ms / pull }
}

// ------------------------------------------------------------------ the rocket

export const PILOTS = ['girl', 'cat', 'panda', 'bear', 'rabbit', 'dog', 'fox', 'koala'] as const satisfies EmojiId[]
export const NOSES = ['round', 'sharp', 'ball'] as const
/** The body, its stripe and its fins. */
export const PAINTS = [
  ['#f4f6fb', '#e8483f', '#c42f2b'],
  ['#ffd449', '#3f7fe0', '#2b5cb0'],
  ['#ff9ec2', '#7a4fc9', '#5b369f'],
  ['#8ee0c0', '#f0852b', '#c2610f'],
  ['#9cc9ff', '#ffcf3d', '#d99f0c'],
  ['#c9a6f2', '#2f9e77', '#1f7557'],
] as const

export type Rocket = { pilot: number; nose: number; paint: number }
export const FIRST_ROCKET: Rocket = { pilot: 0, nose: 0, paint: 0 }

const among = (n: unknown, all: readonly unknown[]): number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < all.length ? n : 0

/** What was kept, as far as it makes sense. */
export function tripOf(kept: unknown): { been: WorldId[]; rocket: Rocket } {
  const { been, rocket } = (kept ?? {}) as { been?: unknown; rocket?: Partial<Record<keyof Rocket, unknown>> | null }
  return {
    been: Array.isArray(been) ? WORLD_IDS.filter((id) => been.includes(id)) : [],
    rocket: {
      pilot: among(rocket?.pilot, PILOTS),
      nose: among(rocket?.nose, NOSES),
      paint: among(rocket?.paint, PAINTS),
    },
  }
}

// ------------------------------------------------------------------ on the way

export const COUNT_FROM = 5
/** So long is she on the way, and so long does something take to drift by. */
export const WAY_MS = 11_000
export const DRIFT_MS = 2900
const FIRST_MS = 700

export type Drifting = { kind: 'star' | 'rock'; at: number; x: number }

/** What drifts towards her: ten stars, never too far from each other to catch them all, and four soft rocks. */
export function wayThere(rng: Rng): Drifting[] {
  const all: Drifting[] = []
  const last = WAY_MS - DRIFT_MS - 300
  const gap = (last - FIRST_MS) / 9
  let x = 50
  for (let n = 0; n < 10; n++) {
    const step = randInt(rng, 14, 34) * (rng() < 0.5 ? -1 : 1)
    x = x + step < 12 || x + step > 88 ? x - step : x + step
    all.push({ kind: 'star', at: Math.round(FIRST_MS + n * gap), x })
  }
  for (const n of [1, 3, 5, 7]) {
    const [a, b] = [all[n], all[n + 1]]
    // Between two stars in time, and to the side of both.
    const middle = (a.x + b.x) / 2
    all.push({ kind: 'rock', at: Math.round((a.at + b.at) / 2), x: middle > 50 ? middle - 38 : middle + 38 })
  }
  return all
}
