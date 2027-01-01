/**
 * Foggy Window: the glass is misted over, and she writes on it with her finger. Through the lines she can see outside,
 * and when a letter is right, somebody is there who begins with it.
 *
 * Trace & Write has her follow a line. Here she writes by herself: first over a pale letter, then with the letter on a
 * card beside the window, then from memory, and at last a letter she only hears, the one a word begins with, and whole
 * words. `readAs` in tracing/reading.ts says whether it can be read.
 */
import { countPhrase, emojiName, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import type { Verdict } from '../tracing/reading'
import { roundWithNew } from './newthings'

/** The levels that teach the writing itself, easy strokes first. */
const SETS = [
  ['l', 't', 'i', 'c', 'o', 'v'],
  ['a', 'n', 'm', 'r', 'u', 's'],
  ['1', '2', '3', '4', '5'],
  ['h', 'b', 'p', 'd', 'e', 'k'],
  ['6', '7', '8', '9', '0'],
  ['f', 'g', 'j', 'q', 'w', 'x', 'y', 'z'],
] as const
export const TAUGHT: readonly string[] = SETS.flat()
/** These capitals do not look like their small letters. */
const CAPITALS = ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'L', 'M', 'N', 'Q', 'R', 'T'] as const
export const LEVELS = 12

/** How it is written, in words to be said along with it. */
export const HOW: Record<string, string> = {
  a: 'Go round, then up, and down.',
  b: 'Go down, then up, and round.',
  c: 'Go round, but leave it open.',
  d: 'Go round, then up high, and down.',
  e: 'Go across, then up and round.',
  f: 'Over the top, and down. Then a line across.',
  g: 'Go round, then down, with a curly tail.',
  h: 'Go down, then up, over, and down.',
  i: 'A short line down, and a dot on top.',
  j: 'Go down, with a curly tail, and a dot on top.',
  k: 'Go down. Then in, and out again.',
  l: 'One long line down.',
  m: 'Go down, then over, and over again.',
  n: 'Go down, then up, over, and down.',
  o: 'Go all the way round.',
  p: 'Go down low, then up, and round.',
  q: 'Go round, then down low.',
  r: 'Go down, then up, and a little bit over.',
  s: 'Like a snake: round this way, then round that way.',
  t: 'Go down, then a line across.',
  u: 'Go down, round, up, and down again.',
  v: 'Slide down, then slide up.',
  w: 'Down, up, down, up.',
  x: 'One line like a slide, then another one across it.',
  y: 'A short line, then a long one.',
  z: 'Across, slide down, and across.',
  A: 'Slide down, slide down, and a line across.',
  B: 'Go down. Then two round tummies.',
  D: 'Go down. Then one big tummy.',
  E: 'Go down. Then three lines across.',
  F: 'Go down. Then two lines across.',
  G: 'Go round, and then a little line in.',
  H: 'Down, down, and a line across.',
  L: 'Go down, then across.',
  M: 'Go down. Then slide down, slide up, and down.',
  N: 'Go down. Then slide down, and up.',
  Q: 'Go all the way round. Then a little tail.',
  R: 'Go down. Then a tummy, and a leg.',
  T: 'Go down. Then a line across the top.',
  '0': 'Go all the way round.',
  '1': 'A little slide up, then straight down.',
  '2': 'Over the top, slide down, and across.',
  '3': 'Go round, and round again.',
  '4': 'Slide down, and across. Then a line down.',
  '5': 'Go down, then round. And a line on top.',
  '6': 'One long curve down, and round.',
  '7': 'Go across, then slide down.',
  '8': 'Like a snake, and then back up to the top.',
  '9': 'Go round, then straight down.',
}

/** Who is outside when a letter is written. None of them is there for two letters. */
const FRIENDS: Record<string, EmojiId> = {
  a: 'ant',
  b: 'bear',
  c: 'cow',
  d: 'dog',
  e: 'elephant',
  f: 'frog',
  g: 'goat',
  h: 'horse',
  i: 'insect',
  j: 'juice',
  k: 'koala',
  l: 'lion',
  m: 'monkey',
  n: 'nest',
  o: 'octopus',
  p: 'pig',
  q: 'duck',
  r: 'rabbit',
  s: 'snail',
  t: 'tiger',
  u: 'umbrella',
  v: 'van',
  w: 'worm',
  x: 'fox',
  y: 'yoyo',
  z: 'zebra',
}
/** What there is so many of when a number is written: 0 to 9. */
const SO_MANY = ['cloud', 'rainbow', 'bird', 'butterfly', 'chick', 'balloon', 'bee', 'ladybug', 'kite', 'star'] as const
/** What there is to count. */
const MANY = ['balloon', 'bird', 'butterfly', 'chick', 'bee', 'ladybug', 'star', 'kite', 'flag'] as const

/** The letters whose sound has only one way to be written at the start of a word. */
const HEARD = [
  's',
  'a',
  't',
  'p',
  'i',
  'n',
  'm',
  'd',
  'g',
  'o',
  'e',
  'u',
  'r',
  'h',
  'b',
  'f',
  'l',
  'v',
  'w',
  'z',
] as const

/** b, d and p are easily taken for each other, so they have more pictures than the rest. */
const FIRST: readonly EmojiId[] = [
  'bear',
  'bus',
  'bed',
  'balloon',
  'dog',
  'duck',
  'dinosaur',
  'door',
  'pig',
  'panda',
  'pizza',
  'pencil',
  'apple',
  'egg',
  'fish',
  'goat',
  'hat',
  'lion',
  'monkey',
  'nose',
  'orange',
  'rabbit',
  'sun',
  'tiger',
  'umbrella',
  'van',
  'worm',
  'zebra',
]

/** Words that are written as they sound, each with a picture that is called just that. */
export const WORDS = ['cat', 'dog', 'pig', 'bus', 'hat', 'cap', 'sun', 'bed', 'bat', 'van', 'nut', 'fox'] as const
type Word = (typeof WORDS)[number]

export type Kind = 'meet' | 'over' | 'see' | 'fade' | 'hear' | 'first' | 'count' | 'capital' | 'gap' | 'word'

/** What is on the card that the mouse holds up. */
export type Card =
  | { is: 'letter'; letter: string }
  | { is: 'sound'; letter: string }
  | { is: 'picture'; picture: EmojiId }
  | { is: 'things'; picture: EmojiId; count: number }
  /** The word with its picture: what is still to be written is empty. */
  | { is: 'word'; picture: EmojiId; word: string; from: number; to: number }

export type FogTask = {
  kind: Kind
  /** What it practises, so that it comes back while it is shaky. */
  key: string
  /** What is to be written, one after the other. */
  write: string[]
  card: Card
  /** Who is seen outside when it is written, and how many of them. */
  friend: EmojiId
  many: number
  guide: string
  text: string
  say: string
  right: string
}

export const writeKey = (id: string) => `write:${id}`
const isNumber = (id: string) => /\d/.test(id)
const isBig = (id: string) => /[A-Z]/.test(id)
const big = (text: string) => text[0].toUpperCase() + text.slice(1)

export const LOOK_OUT = 'Look, everybody is here! Hello!'
export const WRITE_OVER = 'Now you! Write over it.'
export const SLOWLY = 'Slowly! Stay on the letter.'
export const TURNED = 'Nearly! It is looking the other way.'
export const NO_DOT = 'Do not forget the dot on top!'
export const UNCLEAR = 'I cannot read that yet.'
export const TOO_BIG = 'That is the big letter. Write the small one.'
export const TOO_SMALL = 'That is the small letter. Write the big one.'
export const AND_THEN = 'And then?'
export const nameSay = (id: string) => (isNumber(id) ? `the number ${id}` : `the letter ${id.toUpperCase()}`)
export const meetSay = (id: string) => `This is ${isBig(id) ? `the big letter ${id}` : nameSay(id)}.`
const looksSay = (id: string) => `That looks like ${nameSay(id)}.`

/** Why it is not what she was asked for. Where the letter is no secret, also how it is written. */
export function whySay({ kind }: Pick<FogTask, 'kind'>, wanted: string, verdict: Verdict): string {
  const how = kind === 'see' || kind === 'fade' || kind === 'over' || kind === 'meet' ? ` ${HOW[wanted]}` : ''
  if (verdict.is === 'turned') return TURNED
  if (verdict.is === 'nodot') return NO_DOT
  if (verdict.is !== 'other') return kind === 'over' ? SLOWLY : `${UNCLEAR}${how}`
  const { id } = verdict
  if (id.toLowerCase() === wanted.toLowerCase()) return isBig(id) ? TOO_BIG : TOO_SMALL
  return `${looksSay(id)}${how}`
}

/** "B for bear!" The two letters that hardly any word begins with have something of their own. */
function friendSay(letter: string): string {
  if (letter === 'q') return 'Q for quack, quack!'
  if (letter === 'x') return 'X, as in fox!'
  return `${letter.toUpperCase()} for ${emojiName(FRIENDS[letter])}!`
}

type Plain = Omit<FogTask, 'guide' | 'key'>

/** A letter or a number that is on the card. */
function copying(kind: 'meet' | 'over' | 'see' | 'fade', id: string): Plain {
  const number = isNumber(id)
  const friend = number ? SO_MANY[Number(id)] : FRIENDS[id]
  const many = number ? Number(id) : 1
  return {
    kind,
    write: [id],
    card: { is: 'letter', letter: id },
    friend,
    many,
    text: kind === 'meet' ? `This is ${id}` : kind === 'fade' ? 'Write it from memory' : `Write: ${id}`,
    say:
      kind === 'meet'
        ? meetSay(id)
        : kind === 'fade'
          ? `Look at ${nameSay(id)}. Can you write it?`
          : `Write ${nameSay(id)}.`,
    right: number ? (many === 0 ? 'Zero! Nobody is there.' : `Yes! ${big(countPhrase(many, friend))}!`) : friendSay(id),
  }
}

const hearing = (letter: string): Plain => ({
  kind: 'hear',
  write: [letter],
  card: { is: 'sound', letter },
  friend: FRIENDS[letter],
  many: 1,
  text: 'Which letter says that?',
  say: 'Which letter says that? Write it!',
  right: friendSay(letter),
})

const starting = (picture: EmojiId): Plain => ({
  kind: 'first',
  write: [emojiName(picture)[0]],
  card: { is: 'picture', picture },
  friend: picture,
  many: 1,
  text: 'What does it start with?',
  say: `${big(emojiName(picture))}. Which letter does it start with?`,
  right: `Yes! ${emojiName(picture)[0].toUpperCase()} for ${emojiName(picture)}!`,
})

const counting = (count: number, rng: Rng): Plain => {
  const friend = pick(rng, MANY)
  return {
    kind: 'count',
    write: [String(count)],
    card: { is: 'things', picture: friend, count },
    friend,
    many: count,
    text: 'How many? Write the number',
    say: 'How many are there? Count them, and write the number.',
    right: count === 1 ? 'Yes! There is only 1.' : `Yes! There are ${count}.`,
  }
}

const capital = (letter: string): Plain => ({
  kind: 'capital',
  write: [letter],
  card: { is: 'letter', letter: letter.toLowerCase() },
  friend: FRIENDS[letter.toLowerCase()],
  many: 1,
  text: 'Write the big letter',
  say: `This is the small letter ${letter}. Write the big one!`,
  right: `Yes! That is the big letter ${letter}!`,
})

const gap = (word: Word, at: number): Plain => ({
  kind: 'gap',
  write: [word[at]],
  card: { is: 'word', picture: word, word, from: at, to: at + 1 },
  friend: word,
  many: 1,
  text: 'Which letter is missing?',
  say: `${big(word)}. Which letter is missing?`,
  right: `Yes! That is how we write ${word}.`,
})

const whole = (word: Word): Plain => ({
  kind: 'word',
  write: [...word],
  card: { is: 'word', picture: word, word, from: 0, to: word.length },
  friend: word,
  many: 1,
  text: `Write the word ${word}`,
  say: `Write the word ${word}. What does it start with?`,
  right: `You wrote the word ${word}!`,
})

const JOBS = 5
/** A word has three letters to write. */
const WHOLE = 3

/** Level by level: how the letters of its set are asked for once they have been shown. */
const ASKED = ['over', 'see', 'see', 'fade', 'fade', 'fade'] as const

function plainRound(level: number, rng: Rng, voice: boolean, weigh: Weigh): Plain[] {
  const weight = (id: string) => weigh(writeKey(id))
  const some = <T>(pool: readonly T[], idOf: (item: T) => string, count = JOBS) =>
    chooseRound(rng, pool, (item) => weight(idOf(item)), count)
  const startOf = (picture: EmojiId) => emojiName(picture)[0]

  if (level <= SETS.length) {
    const mine: readonly string[] = SETS[level - 1]
    const earlier = TAUGHT.slice(0, TAUGHT.indexOf(mine[0])).filter((id) => isNumber(id) === isNumber(mine[0]))
    const pool = [...mine, ...earlier.filter((id) => isShaky(weight(id)))]
    return roundWithNew(rng, pool, weight, JOBS).map(({ item, meet }) =>
      copying(meet ? 'meet' : ASKED[level - 1], item),
    )
  }
  // With the voice off there is no sound to go by: the pictures are there for that.
  if (level === 7 && voice) return some(HEARD, (letter) => letter).map(hearing)
  if (level === 7 || level === 8) {
    const letters = some([...new Set(FIRST.map(startOf))], (letter) => letter)
    const used: EmojiId[] = []
    return letters.map((letter) => {
      const fitting = FIRST.filter((picture) => startOf(picture) === letter)
      const left = fitting.filter((picture) => !used.includes(picture))
      const picture = pick(rng, left.length > 0 ? left : fitting)
      used.push(picture)
      return starting(picture)
    })
  }
  if (level === 9) return some([1, 2, 3, 4, 5, 6, 7, 8, 9], String).map((count) => counting(count, rng))
  if (level === 10) return some(CAPITALS, (letter) => letter).map(capital)
  if (level === 11) {
    // First which letter, and then a word that has it.
    const words = shuffle(rng, WORDS)
    const letters = [...new Set(WORDS.flatMap((word) => [...word]))]
    return some(letters, (letter) => letter).map((letter) => {
      const word = words.find((one) => one.includes(letter))!
      // To the end with it, so that it does not come again while there are others.
      words.push(...words.splice(words.indexOf(word), 1))
      return gap(word, word.indexOf(letter))
    })
  }
  return some(WORDS, (word) => word, WHOLE).map(whole)
}

/** The jobs of one round. */
export function makeFogRound(level: number, rng: Rng, voice = true, weigh: Weigh = evenly): FogTask[] {
  return plainRound(Math.min(Math.max(1, level), LEVELS), rng, voice, weigh).map((plain) => ({
    ...plain,
    key: writeKey(plain.kind === 'word' ? plain.write.join('') : plain.write[0]),
    guide: 'fog:write',
  }))
}

/** Everything that may be said whatever the round: how each is written, and what hers looks like. */
export const FOG_SAYS: readonly string[] = [
  LOOK_OUT,
  WRITE_OVER,
  SLOWLY,
  TURNED,
  NO_DOT,
  UNCLEAR,
  TOO_BIG,
  TOO_SMALL,
  AND_THEN,
  ...Object.values(HOW),
  ...TAUGHT.flatMap((id) => [meetSay(id), looksSay(id)]),
]

/** Where the window looks out on, another place each round. */
export const VIEWS = ['garden', 'meadow', 'shore', 'wood', 'field', 'village', 'street'] as const
export type View = (typeof VIEWS)[number]

/** Everybody who came to the window in a round, for the end. No more than fit beside each other. */
export function visitors(round: readonly FogTask[], rng: Rng): EmojiId[] {
  const came = [...new Set(round.filter(({ many }) => many > 0).map(({ friend }) => friend))]
  const more = sample(rng, Object.values(FRIENDS), 5).filter((friend) => !came.includes(friend))
  return [...came, ...more].slice(0, 5)
}
