/**
 * Pages to print: what stands on each of them. A page is made from what the games have already, for real pencils,
 * crayons and scissors. Nothing in here knows about a screen or a printer; `SheetArt.tsx` draws the pages.
 */
import { type Card } from '../toys/cards'
import { FOR_WHOM, TITLES } from '../toys/cardwords'
import type { Lang } from '../books/book'
import { CHARACTER_SETS, type Chinese, type Look } from '../data/chinese'
import { KATA_SETS, type Kata } from '../data/bahasa'
import type { EmojiId } from '../data/emoji'
import { LETTER_PICTURES, UPPER } from '../data/letters'
import { LONG_WORDS, PAIR_WORDS, SHORT_WORDS, type WordPart } from '../data/sounds'
import { STROKES } from '../data/strokes'
import { makeDotRound, type DotPuzzle } from '../games/dots'
import { makeMazeRound, type MazeTask } from '../games/maze'
import { shakyFirst, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'
import { PAGES, type Page } from '../paint/pages'
import type { Friend, ThingId } from '../toys/dressup'
import { LITTLE_BOOKS, sheetsOf } from './booklet'

export type PatternId = 'straight' | 'wave' | 'zigzag' | 'hills' | 'towers' | 'loops'
type Trip = { from: EmojiId; to: EmojiId; pattern: PatternId }
type Pictured = { word: string; picture: EmojiId }
/** A number bond with one part missing, or the whole. */
export type Bond = { whole: number | null; parts: [number | null, number | null] }
/** A sum with one number missing. */
export type Sum = { a: number | null; sign: '+' | '−'; b: number | null; c: number | null }

export type Sheet =
  | { kind: 'lines'; trips: Trip[] }
  | { kind: 'name'; name: string }
  | { kind: 'letters'; letters: { letter: string; picture: EmojiId }[] }
  | { kind: 'numbers'; numbers: number[] }
  | { kind: 'words'; words: Pictured[] }
  | { kind: 'kata'; words: Kata[] }
  | { kind: 'hanzi'; words: Chinese[] }
  | { kind: 'sums'; frames: number[]; fill: number[]; bonds: Bond[]; sums: Sum[] }
  | { kind: 'dots'; puzzle: DotPuzzle }
  | { kind: 'maze'; task: MazeTask }
  | { kind: 'colour'; page: Page; labels: string[] | null }
  | { kind: 'doll'; who: Friend; clothes: ThingId[] }
  | { kind: 'book'; id: string; sheet: number }
  | { kind: 'greeting'; card: Card; name: string }
  | { kind: 'cards'; cards: { picture: EmojiId; word: string; above?: string }[]; chinese: boolean }

export type SheetKind = Sheet['kind']
export const SHEET_KINDS = [
  'lines',
  'name',
  'letters',
  'numbers',
  'words',
  'kata',
  'hanzi',
  'sums',
  'dots',
  'maze',
  'colour',
  'doll',
  'book',
  'cards',
  'greeting',
] as const satisfies readonly SheetKind[]

/** What a page needs to know about the child. */
export type Child = {
  name: string
  weigh: Weigh
  /** How often each letter, number or character has been traced. */
  traced: Record<string, number>
  /** The level of the games that a page follows. */
  levels: Record<'dots' | 'maze' | 'sums', number>
  /** The greeting cards on her shelf, as they were made. */
  greetings: readonly Card[]
}

export type Choice = { id: string; label: string }

const FOR_HER: Choice = { id: 'her', label: 'What needs practice' }
const inFours = Array.from({ length: 7 }, (_, i) => UPPER.slice(i * 4, i * 4 + 4))
/** The last group would have two letters only. */
const LETTER_ROWS = inFours.map((row) => (row.length < 4 ? UPPER.slice(-4) : row))

/** The picture of a word, if it is a plain one. */
export function pictureOf(look: Look): EmojiId | null {
  const { emoji, ...rest } = look
  return emoji && Object.keys(rest).length === 0 ? emoji : null
}
/** The sets of words that have a simple picture and enough of them for a page. */
const KATA_PAGES = KATA_SETS.map(({ title, words }) => ({
  title,
  words: words.filter(({ look, dash }) => pictureOf(look) && !dash),
})).filter(({ words }) => words.length >= 6)
/** The characters whose strokes are known. */
const HANZI_PAGES = CHARACTER_SETS.map(({ title, words }) => ({
  title,
  words: words.filter(({ hanzi }) => STROKES[hanzi]),
})).filter(({ words }) => words.length >= 4)

const WORD_LISTS: Record<'short' | 'pairs' | 'long', Partial<Record<EmojiId, WordPart[]>>> = {
  short: SHORT_WORDS,
  pairs: PAIR_WORDS,
  long: LONG_WORDS,
}
const wordsIn = (list: keyof typeof WORD_LISTS): Pictured[] =>
  (Object.entries(WORD_LISTS[list]) as [EmojiId, WordPart[]][]).map(([picture, word]) => ({
    picture,
    word: word.map(({ letters }) => letters).join(''),
  }))

export const DOLLS: Record<string, { who: Friend; label: string; clothes: ThingId[] }> = {
  bear: { who: 'bear', label: 'Bear', clothes: ['raincoat', 'overalls', 'jumper', 'hero', 'woolly', 'straw'] },
  rabbit: { who: 'rabbit', label: 'Rabbit', clothes: ['dress', 'princess', 'tshirt', 'skirt', 'tutu', 'bow'] },
  cat: { who: 'cat', label: 'Cat', clothes: ['princess', 'doctor', 'dress', 'pyjamas', 'crown', 'party'] },
  panda: { who: 'panda', label: 'Panda', clothes: ['cheongsam', 'batik', 'trousers', 'football', 'straw', 'helmet'] },
  girl: { who: 'girl', label: 'Girl', clothes: ['princess', 'kebaya', 'raincoat', 'dress', 'crown', 'sunhat'] },
  boy: { who: 'boy', label: 'Boy', clothes: ['batik', 'hero', 'football', 'trousers', 'peci', 'helmet'] },
}

const IN_WHICH: Record<Lang, string> = { en: '', id: ' (Bahasa)', zh: ' (Chinese)' }

/** What can be chosen for a page. The first one is taken unless a grown-up picks another. */
export const CHOICES: Record<SheetKind, Choice[]> = {
  greeting: [],
  lines: [],
  name: [],
  letters: [
    FOR_HER,
    ...LETTER_ROWS.map((row, i) => ({ id: `${i}`, label: row.map((l) => l + l.toLowerCase()).join(' ') })),
  ],
  numbers: [FOR_HER, { id: 'low', label: '1 to 5' }, { id: 'high', label: '6 to 10' }],
  words: [
    { id: 'short', label: 'Three letters: cat' },
    { id: 'pairs', label: 'Two letters, one sound: ship' },
    { id: 'long', label: 'Longer: frog' },
  ],
  kata: KATA_PAGES.map(({ title }, i) => ({ id: `${i}`, label: title })),
  hanzi: [FOR_HER, ...HANZI_PAGES.map(({ title }, i) => ({ id: `${i}`, label: title }))],
  sums: [
    { id: 'level', label: 'As in the games' },
    { id: '5', label: 'Up to 5' },
    { id: '10', label: 'Up to 10' },
    { id: '20', label: 'Up to 20' },
  ],
  dots: [
    { id: 'level', label: 'As in the game' },
    { id: '4', label: 'Numbers' },
    { id: '5', label: 'Letters' },
    { id: '6', label: 'In twos' },
    { id: '7', label: 'In tens' },
    { id: '8', label: 'In fives' },
  ],
  maze: [
    { id: 'level', label: 'As in the game' },
    { id: 'easy', label: 'Easy' },
    { id: 'middling', label: 'Middling' },
    { id: 'hard', label: 'Hard' },
  ],
  colour: [
    { id: 'free', label: 'Any colours' },
    { id: 'numbers', label: 'By numbers' },
    { id: 'sums', label: 'By sums' },
  ],
  doll: Object.entries(DOLLS).map(([id, { label }]) => ({ id, label })),
  book: LITTLE_BOOKS.map(({ id, title, lang }) => ({ id, label: `${title.text}${IN_WHICH[lang]}` })),
  cards: [
    { id: 'english', label: 'English' },
    { id: 'kata', label: 'Bahasa Indonesia' },
    { id: 'hanzi', label: 'Chinese' },
  ],
}

/** How many cells the mazes on paper have, and where there is a choice on the way. */
const ON_PAPER = { easy: { cells: 30, forks: 3 }, middling: { cells: 63, forks: 5 }, hard: { cells: 120, forks: 8 } }
/** The pictures of the first levels have five dots: that is over at once. */
const FEW_DOTS = 3

const TRIPS: readonly [from: EmojiId, to: EmojiId][] = [
  ['bee', 'sunflower'],
  ['rabbit', 'carrot'],
  ['mouse', 'cheese'],
  ['car', 'house'],
  ['dog', 'bone'],
  ['rocket', 'moon'],
  ['bird', 'nest'],
  ['monkey', 'banana'],
  ['bear', 'honey'],
  ['penguin', 'fish'],
]
/** From the easiest to the hardest. */
/** What can be chosen on a page: of her own cards, the newest first. */
export const choicesFor = (kind: SheetKind, { greetings }: Child): readonly Choice[] =>
  kind === 'greeting'
    ? greetings
        .map((card, i) => ({ id: `${i}`, label: `${TITLES[card.kind][card.tongue]} ${FOR_WHOM[card.who]}` }))
        .toReversed()
    : CHOICES[kind]

export const PATTERNS: readonly PatternId[] = ['straight', 'wave', 'zigzag', 'hills', 'towers', 'loops']

/** What is shaky first, then what has been written least, in the order it is taught. */
function need<T>(
  child: Child,
  items: readonly T[],
  keys: (item: T) => string[],
  traced: (item: T) => string,
  many: number,
): T[] {
  const weigh = (item: T) => Math.max(...keys(item).map(child.weigh))
  const hard = shakyFirst(items, weigh, many)
  const rest = items
    .filter((item) => !hard.includes(item))
    .map((item, i) => ({ item, i, times: child.traced[traced(item)] ?? 0 }))
    .sort((a, b) => a.times - b.times || a.i - b.i)
  return [...hard, ...rest.map(({ item }) => item)].slice(0, many)
}

/** No word that she knows begins with an x: this one ends with it. */
const WITH_X: EmojiId = 'fox'
const letterRow = (rng: Rng, letters: readonly string[]) =>
  letters.map((letter) => ({ letter, picture: letter === 'X' ? WITH_X : pick(rng, LETTER_PICTURES[letter]) }))

/** Three parts of a whole, each time with another one missing. */
function bondsTo(rng: Rng, most: number): Bond[] {
  const wholes = sample(
    rng,
    Array.from({ length: Math.min(most, 10) - 3 }, (_, i) => i + 4),
    3,
  )
  while (wholes.length < 3) wholes.push(most)
  return wholes.map((whole, i) => {
    const a = randInt(rng, 1, whole - 1)
    return i === 0
      ? { whole: null, parts: [a, whole - a] }
      : { whole, parts: rng() < 0.5 ? [a, null] : [null, whole - a] }
  })
}

/** Six sums, none of them twice: first adding, then taking away, and in the last two something else is missing. */
function sumsTo(rng: Rng, most: number): Sum[] {
  const sums: Sum[] = []
  const seen = new Set<string>()
  while (sums.length < 6) {
    const i = sums.length
    const c = randInt(rng, most > 10 ? 11 : 3, most)
    const a = randInt(rng, 1, c - 1)
    const b = c - a
    if (most > 10 && Math.min(a, b) > 9) continue
    const adds = i % 2 === 0
    const key = `${adds} ${Math.min(a, b)} ${c}`
    if (seen.has(key)) continue
    seen.add(key)
    const late = i >= 4
    sums.push(
      adds
        ? { a, sign: '+', b: late ? null : b, c: late ? c : null }
        : { a: c, sign: '−', b: late ? null : b, c: late ? a : null },
    )
  }
  return sums
}

/** In what range she is adding up in the games. */
const MOST = (level: number) => (level <= 3 ? 5 : level <= 7 ? 10 : 20)

function sumsSheet(rng: Rng, most: number): Sheet {
  const top = most === 20 ? 20 : 10
  const low = most === 20 ? 11 : 2
  const range = Array.from({ length: Math.min(most, top) - low + (most === 20 ? 0 : 1) }, (_, i) => low + i)
  return {
    kind: 'sums',
    frames: sample(rng, range, 3),
    fill: sample(
      rng,
      [3, 4, 5, 6, 7, 8, 9].filter((n) => most > 5 || n < 8),
      2,
    ),
    bonds: bondsTo(rng, most === 5 ? 6 : 10),
    sums: sumsTo(rng, most),
  }
}

/** A sum for a part that is painted in colour number so and so. */
function sumFor(rng: Rng, n: number): string {
  const a = randInt(rng, 0, n)
  return rng() < 0.6 || n > 7 ? `${a}+${n - a}` : `${n + 1 + (a % 3)}−${1 + (a % 3)}`
}

/** One page of this kind. The same seed gives the same page again. */
export function makeSheet(kind: SheetKind, choice: string | undefined, rng: Rng, child: Child): Sheet {
  const chosen = choice ?? CHOICES[kind][0]?.id
  const levelOr = (level: number) => (chosen === 'level' ? level : Number(chosen))
  switch (kind) {
    case 'lines':
      return {
        kind,
        trips: sample(rng, TRIPS, PATTERNS.length).map(([from, to], i) => ({ from, to, pattern: PATTERNS[i] })),
      }
    case 'name':
      return { kind, name: child.name }
    case 'letters': {
      const letters =
        chosen === 'her'
          ? need(
              child,
              UPPER,
              (l) => [`L:${l}`, `l:${l.toLowerCase()}`],
              (l) => l.toLowerCase(),
              4,
            )
          : LETTER_ROWS[Number(chosen)]
      return { kind, letters: letterRow(rng, letters) }
    }
    case 'numbers': {
      const all = Array.from({ length: 10 }, (_, i) => i + 1)
      if (chosen === 'low') return { kind, numbers: all.slice(0, 5) }
      if (chosen === 'high') return { kind, numbers: all.slice(5) }
      return {
        kind,
        numbers: need(
          child,
          all,
          (n) => [`n:${n}`],
          (n) => `${n % 10}`,
          5,
        ),
      }
    }
    case 'words': {
      const all = wordsIn(chosen as keyof typeof WORD_LISTS)
      return {
        kind,
        words: need(
          child,
          shuffle(rng, all),
          ({ word }) => [`w:${word}`],
          ({ word }) => `w:${word}`,
          6,
        ),
      }
    }
    case 'kata':
      return { kind, words: sample(rng, KATA_PAGES[Number(chosen)].words, 6) }
    case 'hanzi': {
      if (chosen !== 'her') return { kind, words: HANZI_PAGES[Number(chosen)].words.slice(0, 5) }
      const all = HANZI_PAGES.flatMap(({ words }) => words)
      return {
        kind,
        words: need(
          child,
          all,
          ({ hanzi }) => [`zi:${hanzi}`],
          ({ hanzi }) => hanzi,
          5,
        ),
      }
    }
    case 'sums':
      return sumsSheet(rng, chosen === 'level' ? MOST(child.levels.sums) : Number(chosen))
    case 'dots':
      return { kind, puzzle: makeDotRound(Math.max(FEW_DOTS, levelOr(child.levels.dots)), rng)[0] }
    case 'maze': {
      const size =
        chosen === 'level' ? (child.levels.maze <= 3 ? 'easy' : child.levels.maze <= 7 ? 'middling' : 'hard') : chosen
      // A pencil can go where a finger on glass is too thick: on paper there are far more ways.
      const [first] = makeMazeRound(3, rng)
      return { kind, task: { ...first, ...ON_PAPER[size as keyof typeof ON_PAPER] } }
    }
    case 'colour': {
      const page = pick(rng, PAGES)
      const labels =
        chosen === 'free'
          ? null
          : page.regions.map(({ slot }) => (chosen === 'numbers' ? `${slot + 1}` : sumFor(rng, slot + 1)))
      return { kind, page, labels }
    }
    case 'doll': {
      const { who, clothes } = DOLLS[chosen]
      return { kind, who, clothes }
    }
    case 'book':
      return { kind, id: chosen, sheet: 0 }
    case 'greeting':
      return { kind, card: child.greetings[Number(choice ?? child.greetings.length - 1)], name: child.name }
    case 'cards':
      if (chosen === 'english') {
        const cards = sample(rng, [...wordsIn('short'), ...wordsIn('pairs')], 6)
        return { kind, cards, chinese: false }
      }
      if (chosen === 'kata') {
        const cards = sample(rng, KATA_PAGES[0].words, 6)
        return {
          kind,
          cards: cards.map(({ look, written }) => ({ picture: pictureOf(look)!, word: written })),
          chinese: false,
        }
      }
      return {
        kind,
        cards: sample(
          rng,
          CHARACTER_SETS.flatMap(({ words }) => words).filter(({ look }) => pictureOf(look)),
          6,
        ).map(({ hanzi, pinyin, look }) => ({ picture: pictureOf(look)!, word: hanzi, above: pinyin })),
        chinese: true,
      }
  }
}

/** All the sheets of paper that one of the pages comes to: a book has three or four. */
export const papersOf = (sheet: Sheet): Sheet[] =>
  sheet.kind === 'book' ? Array.from({ length: sheetsOf(sheet.id) }, (_, i) => ({ ...sheet, sheet: i })) : [sheet]

/** A few pages that go together: something to write, something to work out, something to cut or colour. */
export function pagesForToday(rng: Rng): SheetKind[] {
  return [
    pick(rng, ['letters', 'numbers', 'name'] as const),
    pick(rng, ['words', 'hanzi', 'kata'] as const),
    'sums',
    pick(rng, ['dots', 'maze', 'colour', 'doll'] as const),
  ]
}
