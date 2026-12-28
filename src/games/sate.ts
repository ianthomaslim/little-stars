/**
 * Fruit Satay: an animal at the stall wants a word, and she puts its
 * syllables on the stick in order: bo, la. Then the animal eats them one by
 * one, and says the word. On the last level it is the words of a sentence.
 * This file chooses the words and the pieces.
 */
import {
  CLOSED_WORDS,
  DOING_WORDS,
  KATA,
  LONGER_WORDS,
  LONG_CLOSED_WORDS,
  NG_WORDS,
  OPEN_WORDS,
  SHORT_END_WORDS,
  TWICE_WORDS,
  idPhrase,
  kataClip,
  sukuClip,
  written,
  type Kata,
} from '../data/bahasa'
import { KALIMAT_SETS, kalimatClip, wordOfClip, type Kalimat } from '../data/kalimat'
import type { Look } from '../data/chinese'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { shuffle, type Rng } from '../lib/random'
import { parts } from './angklung'

export const kataKey = (word: Kata): string => `kata:${word.id}`

export type SateTask = {
  key: string
  /** What is made: a word, or a whole sentence. */
  text: string
  look: Look
  /** What goes on the stick, in order: the syllables of the word, or the words of the sentence. */
  stick: string[]
  /** The word, when it is one. */
  word?: Kata
  /** The pieces of fruit to choose from: what goes on the stick, and some that do not belong. */
  pieces: string[]
  /** The stick shows faintly which syllable goes where. */
  ghost: boolean
  /** The animal says the word. On one level there is only its picture. */
  said: boolean
}

/** Sticks in a round. */
export const STICKS = 5

type Level = { words: Kata[]; extras: number; ghost: boolean; said: boolean }

/** The level about sentences comes after all those about words. */
export const SENTENCES = 11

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
    case 7:
      return { words: KATA, extras: 3, ghost: false, said: false }
    case 8:
      return { words: SHORT_END_WORDS, extras: 2, ghost: false, said: true }
    case 9:
      return { words: DOING_WORDS, extras: 2, ghost: false, said: true }
    case 10:
      return { words: TWICE_WORDS, extras: 1, ghost: false, said: true }
    default:
      return { words: [], extras: 1, ghost: false, said: true }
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

/** A sentence, and one word too many from the others of its set: "Kucing makan ikan." and the roti of the dog. */
function sentenceTask(rng: Rng, set: readonly Kalimat[], sentence: Kalimat, { extras, ghost, said }: Level): SateTask {
  const { words, text, look, kind } = sentence
  const others = [...new Set(set.flatMap((other) => other.words))].filter((word) => !words.includes(word))
  return {
    key: `susun:${kind}`,
    text,
    look,
    stick: words,
    pieces: shuffle(rng, [...words, ...shuffle(rng, others).slice(0, extras)]),
    ghost,
    said,
  }
}

export function makeSateRound(level: number, rng: Rng, weigh: Weigh = evenly): SateTask[] {
  const made = sateLevel(level)
  if (level >= SENTENCES) {
    const kinds = [...new Set(KALIMAT_SETS.map(([first]) => first.kind))]
    const left = shuffle(
      rng,
      KALIMAT_SETS.flatMap((set) => set.map((sentence) => ({ set, sentence }))),
    )
    return chooseRound(rng, kinds, (kind) => weigh(`susun:${kind}`), STICKS, { again: true }).map((kind) => {
      const [{ set, sentence }] = left.splice(
        left.findIndex((one) => one.sentence.kind === kind),
        1,
      )
      return sentenceTask(rng, set, sentence, made)
    })
  }
  const { words, extras, ghost, said } = made
  return chooseRound(rng, words, (word) => weigh(kataKey(word)), STICKS).map((word) => ({
    key: kataKey(word),
    text: word.written,
    look: word.look,
    stick: word.suku,
    word,
    pieces: shuffle(rng, [...word.suku, ...extrasFor(rng, word, words, extras)]),
    ghost,
    said,
  }))
}

// ------------------------------------------------------------- what is said

/** "Bo... la... bola." */
export const spelledOut = (word: Kata, gap = 230): Line => [
  ...word.suku.flatMap((suku) => [sukuClip(suku), gap]),
  120,
  kataClip(word.id),
]

/** The whole of it: "bola", or "Kucing makan ikan." */
export const wholeLine = ({ word, text }: SateTask): Line => [word ? kataClip(word.id) : kalimatClip(text)]

/** One piece: a syllable, or a word of a sentence. */
export const pieceClip = ({ word }: SateTask, piece: string): string => (word ? sukuClip(piece) : wordOfClip(piece))

/** "Aku mau... bola!" A sentence is said without that. */
export const wantLine = (task: SateTask): Line =>
  task.word ? [idPhrase('mau'), 160, ...wholeLine(task)] : wholeLine(task)
