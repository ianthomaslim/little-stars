/**
 * How the games follow her: what she finds hard comes up more often, until
 * it is no longer hard.
 *
 * Everything the games ask about has a key: "n:7" is the number 7, "l:b" the
 * small letter b, "bond:8" the pairs that make 8. The same key is used in
 * every game that asks about the thing, so a 7 missed in Bubble Pop also
 * comes up in Numbers. The save keeps how shaky each one is, counting what
 * happened lately more than what happened long ago. A game that is about to
 * choose what to ask is given a weight for each key, and puts the shaky ones
 * into about half of its turns: often enough to learn them, with things she
 * can do in between.
 */
import type { ItemStat } from './store'
import { pick, pickWeighted, type Rng } from './random'

/** How much one answer moves the measure: a miss puts something up to 0.4, and it takes two to four right to clear it. */
const LATEST = 0.4

/** From here up (0 is steady, 1 is always missed) something counts as shaky. */
export const SHAKY = 0.2

/** How shaky something is, from 0 to 1. A save from before this was measured goes by how often it was missed. */
export function shakiness(stat: ItemStat): number {
  return stat.shaky ?? (stat.seen > 0 ? stat.missed / stat.seen : 0)
}

/** The record after one more answer. */
export function afterAnswer(stat: ItemStat | undefined, missed: boolean): ItemStat {
  const before = stat ?? { seen: 0, missed: 0 }
  const was = shakiness(before)
  return {
    seen: before.seen + 1,
    missed: before.missed + (missed ? 1 : 0),
    shaky: Math.round((was + LATEST * ((missed ? 1 : 0) - was)) * 1000) / 1000,
  }
}

/** How much a game should favour a key: 1 is ordinary, a little more is new to her, and from `SHAKY_WEIGHT` it is shaky. */
export type Weigh = (key: string) => number

export const NEW_WEIGHT = 1.6
export const SHAKY_WEIGHT = 2

export function weightOf(stat: ItemStat | undefined): number {
  if (!stat || stat.seen === 0) return NEW_WEIGHT
  const shaky = shakiness(stat)
  // 2 at the threshold, 6 for something always missed.
  return shaky < SHAKY ? 1 : SHAKY_WEIGHT + (4 * (shaky - SHAKY)) / (1 - SHAKY)
}

/** Everything alike: for tests, and for whoever has nothing to go by. */
export const evenly: Weigh = () => 1

export const isShaky = (weight: number): boolean => weight >= SHAKY_WEIGHT
export const isNew = (weight: number): boolean => weight === NEW_WEIGHT

/**
 * True for what has to be learned one by one: each letter and its sound,
 * number and word (a number written as a word too, and writing each of them from memory), each word and character of Chinese, and each syllable and
 * word of Bahasa Indonesia. Knowing some of them says nothing about the others, as it does with sums or prices.
 */
export const oneByOne = (key: string): boolean =>
  /^(L|l|sound|says|n|numword|word|tricky|write|zh|zi|brush|suku|kata):/.test(key)

/**
 * Chooses one thing to ask about: something shaky on a practice turn, and
 * something else on any other. When there is nothing of the kind wanted, any
 * will do.
 */
export function pickFor<T>(rng: Rng, pool: readonly T[], weigh: (item: T) => number, practice: boolean): T {
  const wanted = pool.filter((item) => isShaky(weigh(item)) === practice)
  return pickWeighted(rng, wanted.length > 0 ? wanted : pool, weigh)
}

/**
 * Chooses everything asked in one round of a play game, in order. Every other
 * turn goes to something shaky, never the first, and the turns between go to
 * the rest. Nothing comes up twice while there is something else to ask,
 * except that with `again` a lone shaky thing gets more than one turn.
 * The same thing never comes twice running if that can be helped.
 */
export function chooseRound<T>(
  rng: Rng,
  pool: readonly T[],
  weigh: (item: T) => number,
  count: number,
  { again = false } = {},
): T[] {
  const turns = Math.floor(count / 2)
  const hard: T[] = []
  let shaky = pool.filter((item) => isShaky(weigh(item)))
  // When everything is shaky there is nothing to put in between: take it all evenly.
  if (shaky.length === pool.length) shaky = []
  while (hard.length < turns && shaky.length > 0) {
    const item = pickWeighted(rng, shaky, weigh)
    hard.push(item)
    shaky = shaky.filter((other) => other !== item)
  }
  if (again && hard.length > 0) while (hard.length < turns) hard.push(hard[hard.length - 1])

  const uses = new Map<T, number>()
  const tally = (item: T) => uses.set(item, (uses.get(item) ?? 0) + 1)
  hard.forEach(tally)
  const round: T[] = []
  while (round.length < count) {
    if (round.length % 2 === 1 && hard.length > 0) {
      round.push(hard.shift()!)
      continue
    }
    const before = round[round.length - 1]
    const after = hard[0]
    const apart = pool.filter((item) => item !== before && item !== after)
    const open = apart.length > 0 ? apart : pool
    const least = Math.min(...open.map((item) => uses.get(item) ?? 0))
    const fresh = open.filter((item) => (uses.get(item) ?? 0) === least)
    const steady = fresh.filter((item) => !isShaky(weigh(item)))
    const item = steady.length > 0 ? pickWeighted(rng, steady, weigh) : pick(rng, fresh)
    tally(item)
    round.push(item)
  }
  return round
}

/** Up to `most` of the shaky things in a list, the shakiest first. */
export function shakyFirst<T>(items: readonly T[], weigh: (item: T) => number, most: number): T[] {
  return items
    .filter((item) => isShaky(weigh(item)))
    .sort((a, b) => weigh(b) - weigh(a))
    .slice(0, most)
}
