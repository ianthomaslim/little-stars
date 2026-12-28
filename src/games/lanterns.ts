/**
 * Lantern Night: a word is said, and she taps the paper lantern with its
 * character. This file decides which characters are asked for and what the
 * other lanterns carry; the screen makes them rise.
 */
import {
  CHARACTERS,
  CHARACTER_SETS,
  COMPOUNDS,
  FIRST_CHARACTERS,
  FIRST_CHARACTER_SETS,
  lookAlike,
  type Chinese,
} from '../data/chinese'
import { evenly, type Weigh } from '../lib/adapt'
import { pick, type Rng } from '../lib/random'
import { characterKey, clearOf, othersOf, setAt, withSet } from './chinese'
import { roundWithNew } from './newthings'

export type LanternTarget = {
  key: string
  character: Chinese
  others: Chinese[]
  /** She has not met this character yet: it is shown with its picture before the lanterns rise. */
  meet: boolean
}

/** Lanterns to light for each character, and characters in a round. */
export const LIGHTS_EACH = 2
export const LANTERN_TARGETS = 5

/** All of the first forty, then five more sets, then all there are, and at the end words of two characters. */
export const FORTY = FIRST_CHARACTER_SETS + 1
export const EVERY_ONE = CHARACTER_SETS.length + 2

function charactersAt(level: number): Chinese[] {
  const set = setAt(level, FORTY + 1)
  if (set !== null) return withSet(set)
  return level === FORTY ? FIRST_CHARACTERS : level === EVERY_ONE ? CHARACTERS : COMPOUNDS
}

export function makeLanternRound(level: number, rng: Rng, weigh: Weigh = evenly): LanternTarget[] {
  const pool = charactersAt(level)
  const turns = roundWithNew(rng, pool, (c) => weigh(characterKey(c)), LANTERN_TARGETS)
  const round = turns.map((turn) => turn.item)
  // Ones that look alike are kept apart while they are new, and brought together when all are known. Among the
  // words of two, those that share a character stand together: only the other one tells them apart.
  const all = setAt(level, FORTY + 1) === null
  const close = (a: Chinese, b: Chinese) =>
    all && (lookAlike(a.hanzi, b.hanzi) || (a.hanzi.length > 1 && [...a.hanzi].some((one) => b.hanzi.includes(one))))
  const clear = (target: Chinese) => (other: Chinese) => clearOf(target, other)
  return turns.map(({ item, meet }) => ({
    key: characterKey(item),
    character: item,
    others: othersOf(rng, item, round.filter(clear(item)), pool.filter(clear(item)), 4, close),
    meet,
  }))
}

/** What the next lantern carries: the one asked for about two times in five, and after three others always. */
export function nextLantern(target: LanternTarget, othersInARow: number, rng: Rng): Chinese {
  return othersInARow >= 3 || rng() < 0.3 ? target.character : pick(rng, target.others)
}

/** Every lantern she lights becomes a star, and at the end the stars turn out to be a picture. In a 100 × 60 box. */
export const STAR_PICTURES: { name: string; stars: [x: number, y: number][] }[] = [
  {
    name: 'a fish',
    stars: [
      [14, 30],
      [28, 16],
      [46, 11],
      [62, 18],
      [72, 28],
      [88, 14],
      [88, 44],
      [72, 32],
      [60, 43],
      [36, 46],
    ],
  },
  {
    name: 'a house',
    stars: [
      [50, 6],
      [72, 22],
      [68, 24],
      [68, 52],
      [56, 52],
      [56, 36],
      [44, 36],
      [44, 52],
      [32, 52],
      [30, 22],
    ],
  },
  {
    name: 'a heart',
    stars: [
      [50, 18],
      [60, 8],
      [73, 9],
      [78, 21],
      [70, 36],
      [50, 54],
      [30, 36],
      [22, 21],
      [27, 9],
      [40, 8],
    ],
  },
  {
    name: 'a star',
    stars: [
      [50, 4],
      [56, 21],
      [76, 22],
      [60, 33],
      [67, 53],
      [50, 41],
      [33, 53],
      [40, 33],
      [24, 22],
      [44, 21],
    ],
  },
  {
    name: 'a cat',
    stars: [
      [28, 6],
      [40, 17],
      [60, 17],
      [72, 6],
      [76, 28],
      [68, 46],
      [56, 54],
      [44, 54],
      [32, 46],
      [24, 28],
    ],
  },
]
