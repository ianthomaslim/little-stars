/**
 * Fruit Satay: an animal at the stall wants a word, and she puts its
 * syllables on the stick in order: bo, la. Then the animal eats them one by
 * one, and says the word. This file chooses the words and the pieces.
 */
import {
  CLOSED_WORDS,
  KATA,
  LONGER_WORDS,
  LONG_CLOSED_WORDS,
  NG_WORDS,
  OPEN_WORDS,
  idPhrase,
  kataClip,
  sukuClip,
  written,
  type Kata,
} from '../data/bahasa'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { shuffle, type Rng } from '../lib/random'
import { parts } from './angklung'

export const kataKey = (word: Kata): string => `kata:${word.id}`

export type SateTask = {
  key: string
  word: Kata
  /** The pieces of fruit to choose from: the word's own syllables and some that do not belong. */
  pieces: string[]
  /** The stick shows faintly which syllable goes where. */
  ghost: boolean
  /** The animal says the word. On the last level there is only its picture. */
  said: boolean
}

/** Sticks in a round. */
export const STICKS = 5

type Level = { words: Kata[]; extras: number; ghost: boolean; said: boolean }

export function sateLevel(level: number): Level {
  switch (level) {
    case 1:
      return { words: OPEN_WORDS, extras: 1, ghost: true, said: true }
    case 2:
      return { words: OPEN_WORDS, extras: 2, ghost: false, said: true }
    case 3:
      return { words: LONGER_WORDS, extras: 1, ghost: false, said: true }
    case 4:
      return { words: CLOSED_WORDS, extras: 2, ghost: false, said: true }
    case 5:
      return { words: NG_WORDS, extras: 2, ghost: false, said: true }
    case 6:
      return { words: [...LONGER_WORDS, ...LONG_CLOSED_WORDS], extras: 2, ghost: false, said: true }
    default:
      return { words: KATA, extras: 3, ghost: false, said: false }
  }
}

/** Syllables that could be taken for one of the word's: they start or end the same way. */
function extrasFor(rng: Rng, word: Kata, words: readonly Kata[], count: number): string[] {
  const own = new Set(word.suku.map(written))
  const seen = new Set<string>()
  const others = shuffle(
    rng,
    words.flatMap((other) => other.suku),
  ).filter((suku) => {
    // "se" looks the same with either of its sounds, so one is enough.
    const look = written(suku)
    if (own.has(look) || seen.has(look)) return false
    seen.add(look)
    return true
  })
  const like = (suku: string) =>
    word.suku.some((mine) => parts(mine)[0] === parts(suku)[0] || parts(mine)[1] === parts(suku)[1])
  return [...others.filter(like), ...others.filter((suku) => !like(suku))].slice(0, count)
}

export function makeSateRound(level: number, rng: Rng, weigh: Weigh = evenly): SateTask[] {
  const { words, extras, ghost, said } = sateLevel(level)
  return chooseRound(rng, words, (word) => weigh(kataKey(word)), STICKS).map((word) => ({
    key: kataKey(word),
    word,
    pieces: shuffle(rng, [...word.suku, ...extrasFor(rng, word, words, extras)]),
    ghost,
    said,
  }))
}

// ------------------------------------------------------------- what is said

export const wordLine = (word: Kata): Line => [kataClip(word.id)]

/** "Aku mau... bola!" */
export const wantLine = (word: Kata): Line => [idPhrase('mau'), 160, kataClip(word.id)]

/** "Bo... la... bola." */
export const spelledOut = (word: Kata, gap = 230): Line => [
  ...word.suku.flatMap((suku) => [sukuClip(suku), gap]),
  120,
  kataClip(word.id),
]
