/**
 * Story Time: Twinkle reads her a little book, or she reads it herself. Then
 * the wind blows the pages about and she puts them in order again, and tells
 * who it was, where, how they felt and why. Listening to a story and telling
 * it back is a large part of the first year of English at school.
 *
 * This file chooses the books and what is asked about them.
 */
import { LONG, SHORT, type Ask, type AskKind, type Book, type Choice } from '../data/books'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { sample, shuffle, type Rng } from '../lib/random'

export type AskJob = Omit<Ask, 'right' | 'wrong'> & { key: string; choices: Choice[]; answer: number }
export type OrderJob = {
  kind: 'order'
  key: string
  /** The pages as they lie about after the wind: no page is where it belongs. */
  mixed: number[]
}
export type Job = AskJob | OrderJob

export type Telling = {
  book: Book
  /** She reads it herself; the voice helps when it is asked to. */
  alone: boolean
  /** The answers are words to read, without pictures. */
  words: boolean
  /** It is the sentences that are put in order, not the pictures. */
  sentences: boolean
  /** Asked before the last page is turned. */
  guess: AskJob | null
  jobs: Job[]
}

type Level = {
  books: 1 | 2
  long?: boolean
  alone?: boolean
  words?: boolean
  sentences?: boolean
  order?: boolean
  /** Asked every time. */
  always?: AskKind[]
  /** And this many more of these, for each book. */
  some: AskKind[]
  more: number
}

const LEVELS: Level[] = [
  { books: 2, some: ['who', 'what', 'where'], more: 3 },
  { books: 2, order: true, some: ['who', 'what', 'where'], more: 2 },
  { books: 2, order: true, always: ['feel'], some: ['who', 'what', 'where'], more: 1 },
  { books: 1, long: true, order: true, some: ['who', 'what', 'where', 'feel'], more: 4 },
  { books: 1, long: true, order: true, always: ['next'], some: ['who', 'what', 'feel'], more: 3 },
  { books: 1, long: true, order: true, always: ['next', 'why'], some: ['who', 'what', 'where', 'feel'], more: 2 },
  { books: 2, alone: true, some: ['who', 'what', 'where', 'feel'], more: 3 },
  { books: 1, long: true, alone: true, order: true, always: ['why'], some: ['who', 'what', 'where', 'feel'], more: 3 },
  {
    books: 1,
    long: true,
    alone: true,
    words: true,
    order: true,
    always: ['next', 'why'],
    some: ['who', 'what', 'feel'],
    more: 2,
  },
  {
    books: 2,
    alone: true,
    words: true,
    sentences: true,
    order: true,
    always: ['feel'],
    some: ['who', 'what', 'where'],
    more: 1,
  },
]

export const levelOf = (level: number): Level => LEVELS[Math.max(1, Math.min(LEVELS.length, level)) - 1]
export const askKey = (kind: AskKind | 'order'): string => `book:${kind}`

function askJob(ask: Ask, rng: Rng): AskJob {
  const choices = shuffle(rng, [ask.right, ...ask.wrong])
  const { kind, say, page, tell } = ask
  return { kind, say, page, tell, key: askKey(kind), choices, answer: choices.indexOf(ask.right) }
}

/** An order in which no page is in its own place, so that tapping along the row is never right. */
export function mixUp(count: number, rng: Rng): number[] {
  const pages = Array.from({ length: count }, (_, i) => i)
  let mixed = shuffle(rng, pages)
  for (let i = 0; i < 50 && mixed.some((page, at) => page === at); i++) mixed = shuffle(rng, pages)
  return mixed.some((page, at) => page === at) ? [...pages.slice(1), 0] : mixed
}

function tell(book: Book, level: Level, rng: Rng, weigh: Weigh): Telling {
  const find = (kind: AskKind) =>
    sample(
      rng,
      book.asks.filter((ask) => ask.kind === kind),
      1,
    )
  const kinds = level.some.filter((kind) => book.asks.some((ask) => ask.kind === kind))
  // A round never starts with something shaky, so with one question to choose it would never be asked:
  // choose one too many and leave out the first.
  const count = Math.min(level.more, kinds.length)
  const chosen = chooseRound(rng, kinds, (kind) => weigh(askKey(kind)), Math.min(count + 1, kinds.length))
  const more = chosen.slice(-count)
  const guess = level.always?.includes('next') ? askJob(find('next')[0], rng) : null
  const first = (level.always ?? []).filter((kind) => kind !== 'next')
  // Who and what come before how they felt and why.
  const order: AskKind[] = ['who', 'what', 'where', 'feel', 'why', 'next']
  const asks = [...more, ...first]
    .sort((a, b) => order.indexOf(a) - order.indexOf(b))
    .flatMap((kind) => find(kind).map((ask) => askJob(ask, rng)))
  return {
    book,
    alone: level.alone ?? false,
    words: level.words ?? false,
    sentences: level.sentences ?? false,
    guess,
    jobs: [
      ...(level.order ? [{ kind: 'order' as const, key: askKey('order'), mixed: mixUp(book.pages.length, rng) }] : []),
      ...asks,
    ],
  }
}

/** The books of a round: those told least often so far. */
export function makeStoryRound(
  level: number,
  rng: Rng,
  weigh: Weigh = evenly,
  told: (id: string) => number = () => 0,
): Telling[] {
  const rules = levelOf(level)
  const shelf = shuffle(rng, rules.long ? LONG : SHORT).sort((a, b) => told(a.id) - told(b.id))
  return shelf.slice(0, rules.books).map((book) => tell(book, rules, rng, weigh))
}

export const jobsIn = (round: Telling[]): number =>
  round.reduce((sum, { guess, jobs }) => sum + jobs.length + (guess ? 1 : 0), 0)

/** "The dog ran. “Wait!” said the cat." in two, so that each can light up as it is read. */
export const sentencesOf = (text: string): string[] => text.replace(/([.!?]”?) (?=[“A-Z])/g, '$1\n').split('\n')

/** The title as it is read out: "The Race." but "Splash!" */
export const titleSaid = (title: string): string => (/[.!?]$/.test(title) ? title : `${title}.`)

/** In front of the first question when the pages lie about. */
export const WIND = 'Whoosh! The wind blew the pages away!'
export const orderSay = (at: number): string => (at === 0 ? 'What happened first?' : 'And what came next?')

/** Said after a wrong answer, before the book is opened at the page that has it. */
export function lookAgainSay(ask: AskJob, at: number): string {
  const { label, pic } = ask.choices[at]
  if (ask.kind === 'why' || ask.kind === 'next') return "Not quite. Let's look again."
  if (ask.kind === 'where') return `Not ${label}. Let's look again.`
  return pic ? `Not the ${label}. Let's look again.` : `Not ${label}. Let's look again.`
}

export const NOT_YET = 'Not that one yet.'
