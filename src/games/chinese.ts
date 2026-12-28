/** What the Chinese games share: how new words are brought in, and what the voice says around them. */
import { CHARACTER_SETS, CHARACTERS, zhClip, zhPhrase, type Chinese } from '../data/chinese'
import { chooseRound, isNew, pickFor } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { sample, shuffle, type Rng } from '../lib/random'

/** A word she knows by ear, and a character she knows by sight. The two reading games share the characters. */
export const wordKey = (word: Chinese): string => `zh:${word.hanzi}`
export const characterKey = (character: Chinese): string => `zi:${character.hanzi}`

/** Which turns go to the new things (a, b, c) and which to ones she has met (k), by how many are new. */
const TURNS: Record<number, string[]> = {
  5: ['kakak', 'kabab', 'abacb'],
  6: ['kakakk', 'kabakb', 'abacbc'],
}

export type Turn<T> = { item: T; meet: boolean }

/**
 * Chooses what a round asks. A few new things at a time, each shown first
 * and asked for again a little later: hearing a word once does not teach it.
 * With nothing new, what is shaky takes about half of the turns, as in the
 * other games.
 */
export function chineseRound<T>(rng: Rng, pool: readonly T[], weigh: (item: T) => number, count: 5 | 6): Turn<T>[] {
  const fresh = pool.filter((item) => isNew(weigh(item)))
  if (fresh.length === 0) {
    return chooseRound(rng, pool, weigh, count, { again: true }).map((item) => ({ item, meet: false }))
  }
  const known = pool.filter((item) => !isNew(weigh(item)))
  const news = sample(rng, fresh, Math.min(fresh.length, known.length >= 2 ? 2 : 3))
  const turns = TURNS[count][news.length - 1]
  const met = new Set<T>()
  const used: T[] = []
  let familiar = 0
  return [...turns].map((turn) => {
    if (turn !== 'k') {
      const item = news['abc'.indexOf(turn)]
      const meet = !met.has(item)
      met.add(item)
      return { item, meet }
    }
    // The first one is something steady to begin with; after that, what she finds hard comes first.
    const left = known.filter((item) => !used.includes(item))
    const item = pickFor(rng, left.length > 0 ? left : known, weigh, familiar % 2 === 1)
    familiar++
    used.push(item)
    return { item, meet: false }
  })
}

/** The characters of a level of the reading games: a new set, together with the one before it. */
export function charactersAt(level: number): Chinese[] {
  const sets = CHARACTER_SETS.map((set) => set.words)
  if (level > sets.length) return CHARACTERS
  return level === 1 ? sets[0] : [...sets[level - 2], ...sets[level - 1]]
}

/** Other characters to put beside one: those of the same round first, so that they have to be told apart. */
export function othersOf(
  rng: Rng,
  target: Chinese,
  round: readonly Chinese[],
  pool: readonly Chinese[],
  count: number,
  close: (a: Chinese, b: Chinese) => boolean = () => false,
): Chinese[] {
  const different = [...new Set([...shuffle(rng, round), ...shuffle(rng, pool)])].filter((other) => other !== target)
  const near = different.filter((other) => close(other, target))
  return [...new Set([...near.slice(0, 2), ...different])].slice(0, count)
}

/** The word as it is said; twice over, with a breath in between; and by itself with the praise that follows it. */
export const said = (word: Chinese): Line => [zhClip(word.id)]
export const saidTwice = (line: Line): Line => [...line, 480, ...line]

/** "A new friend! māo... māo." */
export const meetWord = (line: Line): Line => [zhPhrase('friend'), 420, ...saidTwice(line)]

/** "This is gǒu." */
export const thisIsWord = (line: Line): Line => [zhPhrase('this'), 60, ...line]
