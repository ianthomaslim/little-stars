/**
 * Treasure Map: a clue is written on a scroll, nothing is said, and she
 * sails to the island with that thing on it. First one word, then two
 * ("dua kucing"), then which is on top of which. Then whole sentences, a
 * riddle of two sentences, and at last a question about a picture, with an
 * island for ya and one for tidak. This file writes the clues and says what
 * lies on each island.
 */
import {
  BESIDE,
  CLOSED_WORDS,
  KATA,
  KATA_BY_ID,
  LONGER_WORDS,
  LONG_CLOSED_WORDS,
  NG_WORDS,
  NUMBER_WORDS,
  OPEN_WORDS,
  TINTED,
  TINT_WORDS,
  idPhrase,
  kataClip,
  type BesideId,
  type Kata,
} from '../data/bahasa'
import type { Look } from '../data/chinese'
import { KALIMAT_SETS, QUESTIONS, RIDDLES, kalimatClip, riddleClip, type Question } from '../data/kalimat'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import { kataKey } from './sate'

export type Clue = {
  key: string
  /** What the scroll says: "bola", "dua kucing", "topi di atas buku". */
  text: string
  /** For one word: its syllables can be shown in two colours. */
  word?: Kata
  look: Look
  /** The clue read out, for when it is found, or when she asks for help. */
  line: Line
  /** For a riddle: what the answer is called. */
  name?: { text: string; line: Line }
  /** For a question: whether it is ya. The picture is then beside the scroll, not on an island. */
  yes?: boolean
}

export type TreasureMap = {
  /** What to find, in order. */
  clues: Clue[]
  /** What lies on the islands: the things to find and some that nobody asks for. */
  islands: Clue[]
  /** The syllables are told apart by colour while she is new to it. */
  split: boolean
  /** Questions: the islands are ya and tidak, and both stay in use. */
  asks?: boolean
}

/** The island a clue leads to. */
export const islandOf = ({ islands, asks }: TreasureMap, clue: Clue): Clue => (asks ? islands[clue.yes ? 0 : 1] : clue)

/** What is said of an island she sails to by mistake: the thing on it, and not its riddle. */
export const nameOf = (island: Clue): { text: string; line: Line } => island.name ?? island

/** What the game does with her once, before she does one of the kind by herself. */
export const treasureGuide = (map: TreasureMap): 'treasure' | 'treasure-teka' | 'treasure-tanya' =>
  map.asks ? 'treasure-tanya' : map.clues[0].name ? 'treasure-teka' : 'treasure'

/** Clues in a round. */
export const CLUES = 5
export const ISLANDS = 8

/** The levels about one word. After them come two words, and then what is on top of what. */
const WORD_LEVELS: Kata[][] = [OPEN_WORDS, LONGER_WORDS, CLOSED_WORDS, [...NG_WORDS, ...LONG_CLOSED_WORDS], KATA]
export const TWO_WORDS = WORD_LEVELS.length + 1

const asClue = (word: Kata): Clue => ({
  key: kataKey(word),
  text: word.written,
  word,
  look: word.look,
  line: [kataClip(word.id)],
})

/** How much two words look alike: the letters they have in the same place, counted from both ends. */
function likeness(a: string, b: string): number {
  let same = 0
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) same++
    if (a[a.length - 1 - i] === b[b.length - 1 - i]) same++
  }
  return same / Math.max(a.length, b.length)
}

/** A rain cloud is a cloud too: those two never lie on one map. */
const ALIKE = ['kata:awan', 'kata:hujan']

function wordMap(rng: Rng, all: readonly Kata[], islands: number, split: boolean, weigh: Weigh): TreasureMap {
  // The one that she knows better stays away.
  const [one, two] = shuffle(rng, ALIKE)
  const not = weigh(one) > weigh(two) ? two : one
  const words = all.filter((word) => kataKey(word) !== not)
  const targets = chooseRound(rng, words, (word) => weigh(kataKey(word)), CLUES)
  // The islands nobody asks for carry what looks most like one of the clues: buku beside baju.
  const others = shuffle(rng, words)
    .filter((word) => !targets.includes(word))
    .map((word) => ({ word, like: Math.max(...targets.map((t) => likeness(t.written, word.written))) }))
    .sort((a, b) => b.like - a.like)
    .slice(0, islands - targets.length)
    .map(({ word }) => word)
  const clues = targets.map(asClue)
  return { clues, islands: shuffle(rng, [...clues, ...others.map(asClue)]), split }
}

// ---------------------------------------------------------------- two words

const beside = (first: string, second: BesideId): Pick<Clue, 'text' | 'line'> => ({
  text: `${first} ${BESIDE[second]}`,
  line: [kataClip(first), 40, kataClip(second)],
})

const COUNTED = ['kucing', 'ikan', 'bebek', 'ayam', 'sapi', 'burung', 'kuda']
const SIZED = ['gajah', 'ikan', 'kucing', 'ular', 'rumah', 'pohon', 'singa', 'bola']

/** Two things and two words for them, in all four ways, so that both words have to be read. */
const KINDS: { key: string; make: (rng: Rng) => Clue[] }[] = [
  {
    key: 'kata2:count',
    make: (rng) => {
      const numbers = sample(rng, NUMBER_WORDS, 2)
      return sample(rng, COUNTED, 2).flatMap((id) =>
        numbers.map(([number, count]) => ({
          key: 'kata2:count',
          text: `${BESIDE[number]} ${id}`,
          look: { ...KATA_BY_ID[id].look, count },
          line: [kataClip(number), 40, kataClip(id)],
        })),
      )
    },
  },
  {
    key: 'kata2:colour',
    make: (rng) => {
      const tints = sample(rng, TINT_WORDS, 2)
      return sample(rng, TINTED, 2).flatMap(([id, thing]) =>
        tints.map(([word, tint]) => ({ key: 'kata2:colour', look: { tint, thing }, ...beside(id, word) })),
      )
    },
  },
  {
    key: 'kata2:size',
    make: (rng) =>
      sample(rng, SIZED, 2).flatMap((id) =>
        (['besar', 'kecil'] as const).map((word) => ({
          key: 'kata2:size',
          look: { ...KATA_BY_ID[id].look, size: word === 'besar' ? ('big' as const) : ('small' as const) },
          ...beside(id, word),
        })),
      ),
  },
]

/** Things that can be on top of one another. */
const STACKED = ['bola', 'topi', 'buku', 'kado', 'roti', 'apel', 'sepatu', 'kucing', 'boneka', 'dadu']

/** Four pairs, each both ways up. The same picture can be told from the top or from the bottom. */
function stacks(rng: Rng): Clue[] {
  const things = sample(rng, STACKED, 8)
  return [0, 2, 4, 6].flatMap((i) =>
    [
      [things[i], things[i + 1]],
      [things[i + 1], things[i]],
    ].map(([top, bottom]): Clue => {
      const fromTop = rng() < 0.5
      const [first, word, second] = fromTop ? [top, 'diatas' as const, bottom] : [bottom, 'dibawah' as const, top]
      return {
        key: 'kata2:place',
        text: `${first} ${BESIDE[word]} ${second}`,
        look: { emoji: KATA_BY_ID[top].look.emoji, below: KATA_BY_ID[bottom].look.emoji },
        line: [kataClip(first), 40, kataClip(word), 40, kataClip(second)],
      }
    }),
  )
}

// ---------------------------------------------------------------- sentences

/** Two sets of sentences on a map, four islands each. */
function sentenceMap(rng: Rng, weigh: Weigh): TreasureMap {
  const keyOf = (set: (typeof KALIMAT_SETS)[number]) => `kalimat:${set[0].kind}`
  const sets = shuffle(rng, KALIMAT_SETS).sort(
    (a, b) => Number(isShaky(weigh(keyOf(b)))) - Number(isShaky(weigh(keyOf(a)))),
  )
  const first = sets[0]
  const second = sets.find((set) => set[0].kind !== first[0].kind)!
  const kinds = [first, second].map((set) => ({
    key: keyOf(set),
    clues: shuffle(rng, set).map(({ text, look }): Clue => ({
      key: keyOf(set),
      text,
      look,
      line: [kalimatClip(text)],
    })),
  }))
  const islands = shuffle(
    rng,
    kinds.flatMap((kind) => kind.clues),
  )
  const turns = chooseRound(rng, kinds, (kind) => weigh(kind.key), CLUES, { again: true })
  return { clues: turns.map((kind) => kind.clues.pop()!), islands, split: false }
}

function riddleMap(rng: Rng, weigh: Weigh): TreasureMap {
  const targets = chooseRound(rng, RIDDLES, ({ answer }) => weigh(`teka:${answer}`), CLUES)
  const others = shuffle(rng, RIDDLES).filter((riddle) => !targets.includes(riddle))
  const all = [...targets, ...others.slice(0, ISLANDS - CLUES)].map(({ answer, lines }): Clue => ({
    key: `teka:${answer}`,
    text: lines.join(' '),
    look: KATA_BY_ID[answer].look,
    line: [riddleClip(answer)],
    name: { text: answer, line: [kataClip(answer)] },
  }))
  return { clues: all.slice(0, CLUES), islands: shuffle(rng, all), split: false }
}

/** The two islands of a question. */
const ANSWERS: Clue[] = [
  { key: '', text: 'Ya', look: {}, line: [idPhrase('ya')] },
  { key: '', text: 'Tidak', look: {}, line: [idPhrase('tidak')] },
]

/** Five questions of different kinds, two or three of them ya. */
function questionMap(rng: Rng, weigh: Weigh): TreasureMap {
  const kinds = [...new Set(QUESTIONS.map(({ kind }) => kind))]
  const answers = shuffle(rng, [true, true, false, false, rng() < 0.5])
  const left = shuffle(rng, QUESTIONS)
  const clues = chooseRound(rng, kinds, (kind) => weigh(`tanya:${kind}`), CLUES, { again: true }).map(
    (kind, i): Clue => {
      const yes = answers[i]
      const fits = (one: Question) => one.kind === kind && (yes ? one.yes : one.no).length > 0
      const [question] = left.splice(left.findIndex(fits), 1)
      return {
        key: `tanya:${kind}`,
        text: question.text,
        look: pick(rng, yes ? question.yes : question.no),
        line: [kalimatClip(question.text)],
        yes,
      }
    },
  )
  return { clues, islands: ANSWERS, split: false, asks: true }
}

/** The levels after "di atas" and "di bawah". */
export const SENTENCES = TWO_WORDS + 2
export const TEKA = SENTENCES + 1
export const TANYA = TEKA + 1

export function makeTreasureMap(level: number, rng: Rng, weigh: Weigh = evenly): TreasureMap {
  if (level === SENTENCES) return sentenceMap(rng, weigh)
  if (level === TEKA) return riddleMap(rng, weigh)
  if (level >= TANYA) return questionMap(rng, weigh)
  if (level <= WORD_LEVELS.length)
    return wordMap(rng, WORD_LEVELS[level - 1], level === 1 ? 6 : ISLANDS, level <= 2, weigh)
  if (level === TWO_WORDS) {
    // Two kinds of clue on a map, four islands each; a kind she finds hard is always one of them.
    const kinds = shuffle(rng, KINDS)
      .sort((a, b) => Number(isShaky(weigh(b.key))) - Number(isShaky(weigh(a.key))))
      .slice(0, 2)
      .map(({ key, make }) => ({ key, clues: shuffle(rng, make(rng)) }))
    const islands = shuffle(
      rng,
      kinds.flatMap((kind) => kind.clues),
    )
    const turns = chooseRound(rng, kinds, (kind) => weigh(kind.key), CLUES, { again: true })
    return { clues: turns.map((kind) => kind.clues.pop()!), islands, split: false }
  }
  const islands = shuffle(rng, stacks(rng))
  return { clues: sample(rng, islands, CLUES), islands, split: false }
}
