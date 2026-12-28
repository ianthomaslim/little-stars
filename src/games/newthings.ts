/** How new words, characters and syllables are brought into a round, in the games that show a thing before they ask for it. */
import { chooseRound, isNew, pickFor } from '../lib/adapt'
import { sample, type Rng } from '../lib/random'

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
 * question games.
 */
export function roundWithNew<T>(rng: Rng, pool: readonly T[], weigh: (item: T) => number, count: 5 | 6): Turn<T>[] {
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
