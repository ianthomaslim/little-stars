/**
 * Jungle Drums: rhythm. A big footprint is a slow step (one beat), two small ones are quick (two halves of a beat), and
 * where the owl sleeps nobody drums (a beat of silence). She drums back what the elephant drums, finds out which
 * footprints belong to what she hears, and at last drums from the footprints alone: her first music from a page.
 */
import type { EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

/** One beat: a slow step, two quick ones, or silence. */
export type Beat = 'big' | 'small' | 'hush'
export type Rhythm = readonly Beat[]
export const BEATS: readonly Beat[] = ['big', 'small', 'hush']

export type Kind = 'copy' | 'which' | 'read' | 'gap' | 'build'
export type DrumTask = {
  kind: Kind
  key: string
  rhythm: Rhythm
  /** In `which`: the rhythms to choose from. In `gap` and `build`: nothing, there she chooses from the beats. */
  cards: Rhythm[]
  /** In `which` the right card. */
  answer: number
  /** In `gap`: the beat that is missing. */
  missing: number
  /** Only the number of beats counts, and not yet how they follow each other. */
  easy: boolean
  /** One beat lasts so long. */
  beatMs: number
  /** Joins the band when it is done. */
  friend: EmojiId
  guide: string
  text: string
  say: string
}

export const LEVELS = 10
const JOBS = 5

const PLAYERS = [
  'monkey',
  'parrot',
  'tiger',
  'frog',
  'hippo',
  'zebra',
  'lion',
  'koala',
  'crocodile',
  'giraffe',
] as const

/** Every rhythm of so many beats out of these. It begins with a sound and ends with one: nobody hears a silence there. */
export function rhythmsOf(length: number, beats: readonly Beat[]): Rhythm[] {
  let all: Beat[][] = [[]]
  for (let i = 0; i < length; i++) all = all.flatMap((one) => beats.map((beat) => [...one, beat]))
  return all.filter((one) => one[0] !== 'hush' && one[length - 1] !== 'hush')
}
const has = (rhythm: Rhythm, beat: Beat) => rhythm.includes(beat)
const nameOf = (rhythm: Rhythm) => rhythm.map((beat) => beat[0]).join('')
/** In how many places two are different. */
const apart = (a: Rhythm, b: Rhythm) => a.filter((beat, i) => beat !== b[i]).length

/** The beat each hit belongs to, and for quick ones which of the two it is. */
export const placesOf = (rhythm: Rhythm): { beat: number; half: 0 | 1 }[] =>
  rhythm.flatMap((one, beat) =>
    one === 'big'
      ? [{ beat, half: 0 as const }]
      : one === 'small'
        ? [
            { beat, half: 0 as const },
            { beat, half: 1 as const },
          ]
        : [],
  )

/** When the drum is hit, in beats from the beginning. */
export const hitsOf = (rhythm: Rhythm): number[] =>
  rhythm.flatMap((beat, i) => (beat === 'big' ? [i] : beat === 'small' ? [i, i + 0.5] : []))

const LONG_SHORT: readonly Beat[] = ['big', 'small']
/** Of both kinds, so that there is something to hear. */
const MIXED = rhythmsOf(4, LONG_SHORT).filter((one) => has(one, 'small') && has(one, 'big'))
const WITH_HUSH = rhythmsOf(4, BEATS).filter((one) => one.filter((beat) => beat === 'hush').length === 1)
const STEADY: Rhythm[] = [2, 3, 4, 5].map((n) => Array.from({ length: n }, () => 'big' as const))

export const ASK: Record<Kind, string> = {
  copy: 'Listen! Then drum it back.',
  which: 'Listen! Which footprints are these?',
  read: 'Drum these footprints!',
  gap: 'Listen! What is missing?',
  build: 'Listen! Put down the footprints.',
}
const TEXTS: Record<Kind, string> = {
  copy: 'Listen, then drum it back',
  which: 'Which footprints are these?',
  read: 'Drum these footprints',
  gap: 'What is missing?',
  build: 'Put down what you hear',
}

export const TELLS = {
  you: 'Now you!',
  together: 'Let us do it together.',
  few: 'There were more than that. Listen again!',
  many: 'That was too many. Listen again!',
  steps: 'Nearly! Big feet are slow, and small feet are quick.',
  hush: 'Shh! When the owl sleeps, nobody drums.',
  other: 'That goes like this.',
  elephant: 'And now the elephant again.',
  party: 'What a band! Drum along!',
  begin: 'A big foot is one slow step.',
  small: 'Two small feet are quick.',
  owl: 'Here the owl is asleep. Shh, no drum!',
} as const

const RIGHT = ['Yes, that is it!', 'What a drummer!', 'The jungle is dancing!', 'You have good ears!'] as const
export const rightSay = (rng: Rng): string => pick(rng, RIGHT)
export const DRUM_SAYS: readonly string[] = [...Object.values(ASK), ...Object.values(TELLS), ...RIGHT]

/** Which rhythms a level is about, and what is done with them. */
const PLAN: readonly { kind: Kind; pool: readonly Rhythm[]; cards?: number; slow?: boolean }[] = [
  { kind: 'copy', pool: STEADY, slow: true },
  { kind: 'copy', pool: MIXED.filter((one) => one.filter((beat) => beat === 'small').length === 1), slow: true },
  { kind: 'which', pool: MIXED, cards: 2 },
  { kind: 'read', pool: MIXED, slow: true },
  { kind: 'copy', pool: WITH_HUSH.filter((one) => one.filter((beat) => beat === 'small').length <= 1), slow: true },
  { kind: 'which', pool: WITH_HUSH, cards: 3 },
  { kind: 'gap', pool: [...MIXED, ...WITH_HUSH] },
  { kind: 'read', pool: WITH_HUSH },
  { kind: 'build', pool: [...MIXED, ...WITH_HUSH] },
  { kind: 'read', pool: [] },
]

/** Eight beats: two lines that she knows by now, with a sleeping owl in the second one or not. */
const longOne = (rng: Rng, hush: boolean): Rhythm => [...pick(rng, MIXED), ...pick(rng, hush ? WITH_HUSH : MIXED)]

/** Cards that could be it: different from it in one or two beats, and from each other. */
function cardsFor(rhythm: Rhythm, pool: readonly Rhythm[], count: number, rng: Rng): Rhythm[] {
  const near = shuffle(
    rng,
    pool.filter((one) => one !== rhythm && apart(one, rhythm) <= 2),
  )
  const far = shuffle(
    rng,
    pool.filter((one) => one !== rhythm && !near.includes(one)),
  )
  return [...near, ...far].slice(0, count - 1)
}

/** The jobs of one round. */
export function makeDrumRound(level: number, rng: Rng, weigh: Weigh = evenly): DrumTask[] {
  const at = Math.min(Math.max(1, level), LEVELS)
  const { kind, pool, cards = 0, slow } = PLAN[at - 1]
  const friends = sample(rng, PLAYERS, JOBS)
  const keyOf = (rhythm: Rhythm) =>
    `beat:${kind === 'which' || kind === 'gap' || kind === 'build' ? 'hear' : kind === 'read' ? 'read' : 'copy'}${has(rhythm, 'hush') ? '-hush' : ''}`
  const rhythms =
    at === LEVELS
      ? chooseRound(rng, [false, true], (hush) => weigh(hush ? 'beat:read-hush' : 'beat:read'), JOBS, {
          again: true,
        }).map((hush) => longOne(rng, hush))
      : chooseRound(rng, pool, (rhythm) => weigh(keyOf(rhythm)), JOBS)
  const used: string[] = []
  return rhythms.map((rhythm, i) => {
    // Never the same twice running.
    const fresh =
      used.at(-1) === nameOf(rhythm) && pool.length > 1
        ? pick(
            rng,
            pool.filter((one) => one !== rhythm),
          )
        : rhythm
    used.push(nameOf(fresh))
    const choice = kind === 'which' ? shuffle(rng, [fresh, ...cardsFor(fresh, pool, cards, rng)]) : []
    return {
      kind,
      key: keyOf(fresh),
      rhythm: fresh,
      cards: choice,
      answer: choice.indexOf(fresh),
      missing: kind === 'gap' ? Math.floor(rng() * fresh.length) : -1,
      easy: at === 1,
      beatMs: slow ? 720 : 620,
      friend: friends[i],
      guide: `drums:${at === 1 ? 'tap' : kind}${has(fresh, 'hush') ? '-hush' : ''}`,
      text: TEXTS[kind],
      say: ASK[kind],
    }
  })
}

/** As many beats as the song at the end has: about ten seconds. */
const SONG_BEATS = 24
/** Steps that sound well together in any order. */
const FIVE = [1, 2, 3, 5, 6, 8] as const

/** The song at the end: the rhythms of the round one after the other, with a tune that wanders up and down. */
export function songOf(round: readonly Pick<DrumTask, 'rhythm'>[], rng: Rng): { rhythm: Rhythm; tune: number[] } {
  const rhythm = round
    .flatMap((task) => task.rhythm)
    .slice(0, SONG_BEATS - 1)
    .concat('big')
  let at = 2
  const tune = hitsOf(rhythm).map(() => {
    const step = FIVE[at]
    at = Math.min(FIVE.length - 1, Math.max(0, at + pick(rng, [-2, -1, -1, 1, 1, 2])))
    return step
  })
  // It comes home at the end.
  tune[tune.length - 1] = 1
  return { rhythm, tune }
}

/** In which way her drumming was different. */
export type Heard = 'right' | 'few' | 'many' | 'steps' | 'hush'

/** How much shorter or longer than it should be the time between two hits may be: small hands are not a clock. */
const SHORTEST = 0.66
const LONGEST = 1.44
/** In a long one, one of them may be a little worse than that. */
const LONG = 9
const ONCE = 0.58
/** So many times as long as the quick ones the slow ones have to be: twice would be just right. */
const SLOWER = 1.25

/**
 * Is what she has drummed that rhythm? The times are in milliseconds. How fast she drums is up to her: what counts is
 * which hits are close together and which are not. Drumming evenly is never right where there are long and short ones.
 */
export function judge({ rhythm, easy }: Pick<DrumTask, 'rhythm' | 'easy'>, times: readonly number[]): Heard {
  const hits = hitsOf(rhythm)
  if (times.length < hits.length) return 'few'
  if (times.length > hits.length) return 'many'
  if (easy || hits.length < 2) return 'right'
  const beat = (times[times.length - 1] - times[0]) / (hits[hits.length - 1] - hits[0])
  const parts = hits.slice(1).map((hit, i) => (times[i + 1] - times[i]) / beat / (hit - hits[i]))
  // Where there are quick hits and slow ones, the slow ones have to be slower.
  const gaps = hits.slice(1).map((hit, i) => ({ long: hit - hits[i], hers: times[i + 1] - times[i] }))
  const quickest = Math.min(...gaps.map(({ long }) => long))
  const mean = (some: typeof gaps) => some.reduce((sum, { hers }) => sum + hers, 0) / some.length
  const slow = gaps.filter(({ long }) => long > quickest)
  const even = slow.length > 0 && mean(slow) < SLOWER * mean(gaps.filter(({ long }) => long === quickest))
  const off = parts.filter((part) => !(part >= SHORTEST && part <= LONGEST))
  const fine = off.length === 0 || (hits.length >= LONG && off.length === 1 && off[0] >= ONCE && off[0] <= 1 / ONCE)
  if (fine && !even) return 'right'
  return has(rhythm, 'hush') ? 'hush' : 'steps'
}
