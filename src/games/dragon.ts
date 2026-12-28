/**
 * Dragon Dance: a character stands on the dragon's pearl, and she finds the
 * picture of what it means. Every one she reads brings another dancer, with
 * another piece of dragon.
 */
import { CHARACTER_SETS, PAIRS, lookAlike, type Chinese } from '../data/chinese'
import { evenly, type Weigh } from '../lib/adapt'
import { sample, shuffle, type Rng } from '../lib/random'
import { characterKey, charactersAt, othersOf } from './chinese'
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

/** The level after the last set reads any character, and the one after that two together. */
export const ALL_LEVEL = CHARACTER_SETS.length + 1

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
  if (level > ALL_LEVEL) {
    return roundWithNew(rng, PAIRS, (pair) => weigh(pairKey(pair)), DANCERS).map(({ item }) => ({
      key: pairKey(item),
      word: item,
      choices: shuffle(rng, [item, ...besidePair(rng, item)]),
      meet: false,
    }))
  }
  const pool = charactersAt(level)
  const turns = roundWithNew(rng, pool, (c) => weigh(characterKey(c)), DANCERS)
  const round = turns.map((turn) => turn.item)
  const close = (a: Chinese, b: Chinese) => level === ALL_LEVEL && lookAlike(a.hanzi, b.hanzi)
  return turns.map(({ item, meet }) => ({
    key: characterKey(item),
    word: item,
    choices: shuffle(rng, [item, ...othersOf(rng, item, round, pool, level === 1 ? 2 : 3, close)]),
    meet,
  }))
}
