/**
 * Tone Birds: in Chinese the tune of a word is part of the word. Four birds sit on a wire, and each sings one of the four
 * tones. Who sang that? Later she draws the tune in the sky and the bird flies along her line, tells soup from a sweet by
 * ear, and reads and writes the marks over the letters: mā má mǎ mà.
 *
 * What is asked, and how a line drawn with a finger is read, is here. The screen has the sky.
 */
import type { Chinese } from '../data/chinese'
import {
  LONG,
  PAIRS_BY_TUNE,
  SHORT,
  soundIn,
  SOUNDS,
  sungOf,
  TONES,
  tonesOf,
  type Sung,
  type Tone,
} from '../data/tones'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import type { Pt } from '../tracing/geometry'

export const SONGS = 5
export const TONE_LEVELS = 10

export type ToneKind = 'two' | 'three' | 'four' | 'draw' | 'word' | 'pair' | 'duet' | 'read' | 'mark' | 'choir'
const KINDS: readonly ToneKind[] = ['two', 'three', 'four', 'draw', 'word', 'pair', 'duet', 'read', 'mark', 'choir']
export const toneKindOf = (level: number): ToneKind => KINDS[level - 1] ?? 'choir'

export type ToneTask = {
  key: string
  kind: ToneKind
  /** The first of a kind is done together. */
  guide: string
  /** What is sung: one thing, or a row of them by the whole choir. */
  row: Sung[]
  /** All the tunes in it, in order: what she has to find, one after the other. */
  tunes: Tone[]
  /** How she answers: with a bird on the wire, a line in the sky, a picture, or a word with its mark. */
  by: 'bird' | 'line' | 'picture' | 'written'
  /** Who sits on the wire. */
  birds: Tone[]
  /** What the word means, with its picture. */
  word?: Chinese
  /** Two pictures whose names differ only in the tune. */
  pictures?: [Chinese, Chinese]
  /** The same letters with four different marks. */
  written?: Sung[]
  /** The letters are there to be read or to get their marks. */
  letters?: boolean
  /** Nothing is sung before she has found it: it has to be read. */
  silent?: boolean
  /** The line to fly along is there from the beginning. */
  open?: boolean
}

type Made = Omit<ToneTask, 'kind' | 'guide'>
type Maker = (rng: Rng, weigh: Weigh) => Made[]

/** With two to choose from, taking turns would give it away. It begins with one that is not hard for her. */
function ofTwo(rng: Rng, pair: readonly [Tone, Tone], weight: (tone: Tone) => number): Tone[] {
  const hard = pair.filter((tone) => isShaky(weight(tone)))
  const more = hard.length === 1 ? pair.find((tone) => tone !== hard[0])! : pick(rng, pair)
  const round = pair.flatMap((tone) => Array.from({ length: tone === more ? 3 : 2 }, () => tone))
  for (;;) {
    const order = shuffle(rng, round)
    const changes = order.filter((tone, i) => i > 0 && tone !== order[i - 1]).length
    if (changes < 4 && changes > 1 && (hard.length !== 1 || order[0] === more)) return order
  }
}

/** One sound, sung in one of its tunes: who was that? */
const who =
  (birds: Tone[]): Maker =>
  (rng, weigh) => {
    const key = (tone: Tone) => `zhtone:hear-${tone}`
    const weight = (tone: Tone) => weigh(key(tone))
    const tones =
      birds.length === 2
        ? ofTwo(rng, birds as [Tone, Tone], weight)
        : chooseRound(rng, birds, weight, SONGS, { again: true })
    const sounds = [...sample(rng, SOUNDS, SONGS)]
    return tones.map((tone, i) => ({
      key: key(tone),
      row: [soundIn(sounds[i], tone)],
      tunes: [tone],
      by: 'bird',
      birds,
    }))
  }

/** The tune is a line in the sky. The first two she flies along a line that is there. */
const draw: Maker = (rng, weigh) => {
  const key = (tone: Tone) => `zhtone:draw-${tone}`
  const tones = chooseRound(rng, TONES, (tone) => weigh(key(tone)), SONGS, { again: true })
  const sounds = sample(rng, SOUNDS, SONGS)
  return tones.map((tone, i) => ({
    key: key(tone),
    row: [soundIn(sounds[i], tone)],
    tunes: [tone],
    by: 'line',
    birds: [],
    ...(i < 2 && { open: true }),
  }))
}

/** A word with its picture, chosen so that every bird gets a turn. */
const words: Maker = (rng, weigh) => {
  const key = (tone: Tone) => `zhtone:word-${tone}`
  const tones = chooseRound(rng, TONES, (tone) => weigh(key(tone)), SONGS, { again: true })
  const left = shuffle(rng, SHORT)
  return tones.map((tone) => {
    const [word] = left.splice(
      left.findIndex(({ id }) => tonesOf(id)[0] === tone),
      1,
    )
    return { key: key(tone), row: [sungOf(word.id)], tunes: [tone], by: 'bird', birds: [...TONES], word }
  })
}

/** Soup or a sweet? Only the tune tells. */
const pairs: Maker = (rng, weigh) => {
  const key = ([a, b]: [Chinese, Chinese]) => `zhtone:pair-${a.hanzi}${b.hanzi}`
  return chooseRound(rng, PAIRS_BY_TUNE, (pair) => weigh(key(pair)), SONGS).map((pair) => {
    const word = pick(rng, pair)
    return {
      key: key(pair),
      row: [sungOf(word.id)],
      tunes: tonesOf(word.id),
      by: 'picture',
      birds: [],
      word,
      pictures: shuffle(rng, pair) as [Chinese, Chinese],
    }
  })
}

const pattern = ({ id }: Chinese) => tonesOf(id).join('')
/** Words of two syllables, each with a different pair of tunes as far as there are any. */
function long(rng: Rng, weigh: Weigh, kind: 'duet' | 'mark', count: number, easy = false): Chinese[] {
  const all = [...new Set(LONG.map(pattern))]
  const steady = all.filter((one) => !isShaky(weigh(`zhtone:${kind}-${one}`)))
  const patterns = easy && steady.length >= count ? steady : all
  const chosen = chooseRound(rng, patterns, (one) => weigh(`zhtone:${kind}-${one}`), count)
  const used: Chinese[] = []
  for (const one of chosen)
    used.push(
      pick(
        rng,
        LONG.filter((word) => pattern(word) === one && !used.includes(word)),
      ),
    )
  return used
}

/** Two birds sing a word together, one after the other. */
const duets: Maker = (rng, weigh) =>
  long(rng, weigh, 'duet', SONGS).map((word) => ({
    key: `zhtone:duet-${pattern(word)}`,
    row: [sungOf(word.id)],
    tunes: tonesOf(word.id),
    by: 'bird',
    birds: [...TONES],
    word,
  }))

/** The marks over the letters: three times she reads who sings it, and then she finds what she hears. */
const read: Maker = (rng, weigh) => {
  const key = (tone: Tone) => `zhtone:read-${tone}`
  const tones = chooseRound(rng, TONES, (tone) => weigh(key(tone)), SONGS, { again: true })
  const sounds = sample(rng, SOUNDS, SONGS)
  return tones.map((tone, i) => {
    const row = [soundIn(sounds[i], tone)]
    return i < 3
      ? { key: key(tone), row, tunes: [tone], by: 'bird', birds: [...TONES], letters: true, silent: true }
      : {
          key: key(tone),
          row,
          tunes: [tone],
          by: 'written',
          birds: [],
          written: shuffle(
            rng,
            TONES.map((one) => soundIn(sounds[i], one)),
          ),
        }
  })
}

/** She writes the marks herself: on two short words, and then on three long ones. */
const marks: Maker = (rng, weigh) => {
  const key = (word: Chinese) => `zhtone:mark-${pattern(word)}`
  const tones = chooseRound(rng, TONES, (tone) => weigh(`zhtone:mark-${tone}`), 2)
  const short = tones.map((tone) =>
    pick(
      rng,
      SHORT.filter(({ id }) => tonesOf(id)[0] === tone),
    ),
  )
  // When both short ones are hard for her, the long ones are not.
  const easy = tones.every((tone) => isShaky(weigh(`zhtone:mark-${tone}`)))
  return [...short, ...long(rng, weigh, 'mark', SONGS - 2, easy)].map((word) => ({
    key: key(word),
    row: [sungOf(word.id)],
    tunes: tonesOf(word.id),
    by: 'line',
    birds: [],
    word,
    letters: true,
  }))
}

/**
 * One after the other, and then she calls them in the same order: three birds, and at last four. Each row is made around
 * one tune, which is somewhere in it.
 */
const choir: Maker = (rng, weigh) => {
  const key = (tone: Tone) => `zhtone:row-${tone}`
  const around = chooseRound(rng, TONES, (tone) => weigh(key(tone)), SONGS, { again: true })
  const sounds = sample(rng, SOUNDS, SONGS)
  return around.map((tone, i) => {
    const count = i < 3 ? 3 : 4
    let tunes: Tone[]
    do {
      tunes = []
      while (tunes.length < count)
        tunes.push(
          pick(
            rng,
            TONES.filter((one) => one !== tunes.at(-1)),
          ),
        )
    } while (!tunes.includes(tone))
    return {
      key: key(tone),
      row: tunes.map((one) => soundIn(sounds[i], one)),
      tunes,
      by: 'bird',
      birds: [...TONES],
    }
  })
}

const MAKERS: Record<ToneKind, Maker> = {
  two: who([1, 4]),
  three: who([1, 2, 4]),
  four: who([1, 2, 3, 4]),
  draw,
  word: words,
  pair: pairs,
  duet: duets,
  read,
  mark: marks,
  choir,
}

export function makeToneRound(level: number, rng: Rng, weigh: Weigh = evenly): ToneTask[] {
  const kind = toneKindOf(level)
  return MAKERS[kind](rng, weigh).map((made) => ({
    ...made,
    kind,
    // Finding the written word is another thing to do than reading it.
    guide: `tones:${made.by === 'written' ? 'find' : kind}`,
  }))
}

// ------------------------------------------------------------- a line in the sky

/** What she drew: one of the four tunes, something too short to tell, a flight from right to left, or none of these. */
export type Drawn = Tone | 'short' | 'back' | null

/** Shorter than this, in a sky that is 100 wide, it was only a touch. */
const SHORTEST = 9

export function readLine(points: readonly Pt[]): Drawn {
  if (points.length < 2) return 'short'
  const xs = points.map(({ x }) => x)
  const ys = points.map(({ y }) => -y)
  const wide = Math.max(...xs) - Math.min(...xs)
  const size = Math.max(wide, Math.max(...ys) - Math.min(...ys))
  if (size < SHORTEST) return 'short'
  const [start, end] = [ys[0], ys[ys.length - 1]]
  if (xs[xs.length - 1] - xs[0] < -0.3 * size) return 'back'
  const dip = Math.min(start, end) - Math.min(...ys)
  const bump = Math.max(...ys) - Math.max(start, end)
  if (bump > 0.24 * size) return null
  if (dip > 0.15 * size) return 3
  const climb = (end - start) / size
  if (Math.abs(climb) < 0.25) return 1
  return climb > 0 ? 2 : 4
}

// ------------------------------------------------------------------ for a grown-up

const TONE_NAMES: Record<string, string> = {
  1: 'first tone, high (ˉ)',
  2: 'second tone, rising (ˊ)',
  3: 'third tone, dipping (ˇ)',
  4: 'fourth tone, falling (ˋ)',
}
const DOES: Record<string, string> = {
  hear: 'hears the',
  draw: 'draws the',
  word: 'hears in a word the',
  read: 'reads the mark of the',
  mark: 'writes the mark of the',
  row: 'keeps a row in mind, with the',
}
/** "zhtone:hear-4" in words a parent can read. */
export function toneLabel(value: string): string | null {
  const [kind, what = ''] = value.split('-')
  if (kind === 'pair') return `Chinese tones: ${[...what].join(' or ')}`
  if (/^[1-4]{2}$/.test(what))
    return `Chinese tones: ${kind === 'mark' ? 'writes the marks of' : 'hears'} a word with tones ${[...what].join(' and ')}`
  return kind in DOES && what in TONE_NAMES ? `Chinese tones: ${DOES[kind]} ${TONE_NAMES[what]}` : null
}

// -------------------------------------------------------------------- in English

/** Said the first time that something new comes, before the birds sing. */
export const TONE_TELLS: Record<ToneKind | 'find', string> = {
  two: 'In Chinese, every word has a tune.',
  three: 'A new bird is here!',
  four: 'One more bird! Now all four are here.',
  draw: 'Draw the tune in the sky with your finger. The bird flies along your line!',
  word: 'Every word has its own bird. Listen to the word. Which bird sings it?',
  pair: 'These two sound nearly the same. Only the tune tells them apart! Which one do you hear?',
  duet: 'This word has two parts. Two birds sing it. Who comes first, and who comes next?',
  read: 'The little mark shows the tune. Look at the mark. Which bird sings it?',
  find: 'Now listen. Which one has the right mark?',
  mark: 'The word has lost its mark! Listen, and write it over the letters.',
  choir: 'The birds are a choir! Listen to the whole row. Then call them in the same order.',
}
/** Each bird, when it is there for the first time: it sings right after this. */
export const TONE_MEETS: Record<Tone, string> = {
  1: 'This bird sings high and straight.',
  2: 'It climbs up, like a question.',
  3: 'It dips down, and comes up again.',
  4: 'This bird dives down!',
}
/** ...and then the question. */
export const TONE_WHO = 'Listen! Who sang it?'
/** Who comes for the first time at this level. */
export const newBirds = (kind: ToneKind): Tone[] =>
  kind === 'two' ? [1, 4] : kind === 'three' ? [2] : kind === 'four' ? [3] : []
/** When a line cannot be read. */
export const TONE_BACK = 'Birds fly from this side to that side. Start on the left.'
export const TONE_AGAIN = 'That tune is new to me! Try it once more.'
/** The egg in the nest opens after the fifth song. */
export const TONE_HATCHED = 'Look! A little bird has come out. It likes your songs!'
