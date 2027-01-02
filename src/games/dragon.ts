/**
 * Dragon Dance: a character stands on the dragon's pearl, and she finds the
 * picture of what it means. Every one she reads brings another dancer, with
 * another piece of dragon.
 */
import {
  BY_HANZI,
  CHARACTERS,
  CHARACTER_SETS,
  COMPOUNDS,
  FIRST_CHARACTERS,
  FIRST_CHARACTER_SETS,
  PAIRS,
  lookAlike,
  type Chinese,
} from '../data/chinese'
import { evenly, type Weigh } from '../lib/adapt'
import { sample, shuffle, type Rng } from '../lib/random'
import { characterKey, clearOf, othersOf, setAt, withSet } from './chinese'
import { roundWithNew } from './newthings'

export type DragonTask = {
  key: string
  word: Chinese
  choices: Chinese[]
  /** She has not met this character yet: it is shown with its picture first. */
  meet: boolean
}

/** Dancers under the dragon, and so characters in a round. */
export const DANCERS = 6

/**
 * After the first eight sets comes a level with all forty, and one that puts
 * two together. Then five more sets, all there are, and words of two.
 */
export const ALL_LEVEL = FIRST_CHARACTER_SETS + 1
export const PAIR_LEVEL = ALL_LEVEL + 1
export const EVERY_ONE = CHARACTER_SETS.length + 3
export const COMPOUND_LEVEL = EVERY_ONE + 1

/** Pictures that would both be right: dad is a person as well, eyes are what one looks with, and a bird flies. */
const SAME_PICTURE = ['人爸妈吃喝走', '目看', '飞鸟', '云雨']
const clash = (a: Chinese, b: Chinese) =>
  a !== b && SAME_PICTURE.some((group) => group.includes(a.hanzi) && group.includes(b.hanzi))

const pairKey = (pair: Chinese) => (pair.look.size ? 'zitwo:size' : 'zitwo:colour')

/** Beside a big fish: a small fish, another big animal and another small one. */
function besidePair(rng: Rng, pair: Chinese): Chinese[] {
  const [first, second] = pair.hanzi
  const kin = PAIRS.filter((other) => pairKey(other) === pairKey(pair))
  const otherFirst = sample(
    rng,
    kin.filter((other) => other.hanzi[1] === second && other.hanzi[0] !== first),
    1,
  )[0]
  const otherSecond = sample(
    rng,
    kin.filter((other) => other.hanzi[0] === first && other.hanzi[1] !== second),
    1,
  )[0]
  const both = kin.find((other) => other.hanzi === otherFirst.hanzi[0] + otherSecond.hanzi[1])!
  return [otherFirst, otherSecond, both]
}

export function makeDragonRound(level: number, rng: Rng, weigh: Weigh = evenly): DragonTask[] {
  if (level === PAIR_LEVEL) {
    return roundWithNew(rng, PAIRS, (pair) => weigh(pairKey(pair)), DANCERS).map(({ item }) => ({
      key: pairKey(item),
      word: item,
      choices: shuffle(rng, [item, ...besidePair(rng, item)]),
      meet: false,
    }))
  }
  if (level === COMPOUND_LEVEL) {
    return roundWithNew(rng, COMPOUNDS, (word) => weigh(characterKey(word)), DANCERS).map(({ item, meet }) => ({
      key: characterKey(item),
      word: item,
      choices: shuffle(rng, [item, ...item.beside.map(pictured)]),
      meet,
    }))
  }
  const set = setAt(level, PAIR_LEVEL + 1)
  const pool = set !== null ? withSet(set) : level === ALL_LEVEL ? FIRST_CHARACTERS : CHARACTERS
  const turns = roundWithNew(rng, pool, (c) => weigh(characterKey(c)), DANCERS)
  const round = turns.map((turn) => turn.item)
  const close = (a: Chinese, b: Chinese) => set === null && lookAlike(a.hanzi, b.hanzi)
  return turns.map(({ item, meet }) => {
    // The pearl says its word when it is tapped: nothing beside it may sound the same.
    const fits = (other: Chinese) => clearOf(item, other) && !clash(item, other)
    const others = othersOf(rng, item, round.filter(fits), pool.filter(fits), level === 1 ? 2 : 3, close)
    return { key: characterKey(item), word: item, choices: shuffle(rng, [item, ...others]), meet }
  })
}

/** What stands beside a word of two: another one, or one of the characters. */
const pictured = (hanzi: string): Chinese => COMPOUNDS.find((word) => word.hanzi === hanzi) ?? BY_HANZI[hanzi]
