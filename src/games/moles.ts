/**
 * Word Moles: the little words that are not written as they sound ("was",
 * "said", "they"). She has to know them at a glance, and that comes from
 * seeing them often. Moles come up out of their hills, each with a word on a
 * sign, and she gives the one with the word she hears a boop on the nose.
 *
 * Every mole can read its own sign, and does: so a wrong one teaches her a
 * word as well. A word is shown to her by a single mole before it is asked
 * for.
 */
import type { EmojiId } from '../data/emoji'
import { bookOf, type Page, type RawPage } from '../books/book'
import { chooseRound, evenly, isNew, isShaky, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import { roundWithNew } from './newthings'

/** In this order: the words of the very first books come first. */
export const WORD_SETS = [
  ['I', 'the', 'to', 'he', 'she', 'we'],
  ['me', 'be', 'was', 'do', 'are', 'all'],
  ['you', 'your', 'come', 'some', 'said', 'here'],
  ['there', 'they', 'go', 'no', 'so', 'my'],
  ['one', 'by', 'like', 'have', 'live', 'give'],
  ['old', 'little', 'down', 'what', 'when', 'where'],
  ['who', 'why', 'any', 'many', 'more', 'were'],
] as const
export type Word = (typeof WORD_SETS)[number][number]
export const WORDS: readonly Word[] = WORD_SETS.flat()

const FIRST: readonly Word[] = WORD_SETS.slice(0, 3).flat()
const LATER: readonly Word[] = WORD_SETS.slice(3).flat()

export const LEVELS = 10
/** The words each of the first seven levels is about: three sets, all of them together, and the other 24 by eights. */
export const LEVEL_WORDS: readonly (readonly Word[])[] = [
  ...WORD_SETS.slice(0, 3),
  FIRST,
  LATER.slice(0, 8),
  LATER.slice(8, 16),
  LATER.slice(16),
]

/** Words that are easily taken for each other. */
export const ALIKE_PAIRS: readonly string[] = (
  'he-she he-the he-we he-me be-he she-the me-we be-we be-me the-they the-there there-they do-to go-to so-to go-no ' +
  'go-so no-so do-go do-no do-so come-some come-one one-some you-your here-there here-where here-were there-where ' +
  'there-were were-where he-here when-where what-when were-when what-where who-why what-who what-why when-why ' +
  'when-who where-who were-who was-what any-many by-my many-my any-my my-why by-why like-live give-live like-little ' +
  'little-live give-have have-here all-old no-one more-were'
).split(' ')
const ALIKE = new Set(ALIKE_PAIRS)
export const alike = (a: string, b: string): boolean => ALIKE.has([a, b].sort().join('-'))

/** Hills in the garden. Where a sentence hangs on the fence there are fewer, and they are bigger. */
export const HILLS = 5
export const HILLS_BY_FENCE = 3
/** Of the moles that go up and down by themselves, so many are up at a time. */
export const UP_AT_ONCE = 3

/**
 * A sentence with its word in brackets, and two words that do not fit there.
 * Many of the sentences are the ones she knows from the Word Train.
 */
const FILLS = (
  [
    ['Can [I] play too?', 'me', 'my'],
    ['Look at [the] moon.', 'he', 'to'],
    ['Give it [to] the dog.', 'do', 'he'],
    ['Can [he] fly?', 'the', 'me'],
    ['Is [she] a princess?', 'the', 'me'],
    ['Can [we] eat it now?', 'me', 'be'],
    ['Is this present for [me]?', 'we', 'he'],
    ['I want to [be] a pilot.', 'he', 'me'],
    ['The pizza [was] hot.', 'what', 'all'],
    ['How [do] fish sleep?', 'to', 'so'],
    ['Where [are] my socks?', 'all', 'any'],
    ['We ate it [all] up.', 'old', 'are'],
    ['I love [you].', 'your', 'he'],
    ['Put on [your] shoes.', 'you', 'they'],
    ['Please [come] to my party.', 'some', 'one'],
    ['I want [some] juice.', 'come', 'said'],
    ['The cow [said] moo.', 'some', 'are'],
    ['The bus is [here].', 'he', 'have'],
    ['Look over [there]!', 'they', 'the'],
    ['Are [they] sweet?', 'there', 'the'],
    ['Can we [go] home?', 'so', 'no'],
    ['Oh [no], it is raining!', 'go', 'so'],
    ['I am [so] happy!', 'go', 'to'],
    ['This is [my] cap.', 'by', 'they'],
    ['I ate [one] cookie.', 'are', 'go'],
    ['Come and sit [by] me.', 'my', 'why'],
    ['I [like] red apples.', 'live', 'little'],
    ['I [have] a teddy bear.', 'live', 'here'],
    ['Fish [live] in the sea.', 'like', 'give'],
    ['Can you [give] me a hug?', 'live', 'go'],
    ['This tree is very [old].', 'all', 'do'],
    ['A mouse is [little].', 'like', 'live'],
    ['The cat ran [down] the hill.', 'do', 'one'],
    ['Look [what] I found!', 'was', 'were'],
    ['I sing [when] I am happy.', 'what', 'who'],
    ['I know [where] my hat is.', 'were', 'there'],
    ['Guess [who] is at the door.', 'why', 'any'],
    ['Tell me [why] you are sad.', 'who', 'my'],
    ['We do not have [any] milk.', 'many', 'me'],
    ['I can see so [many] stars.', 'any', 'my'],
    ['Can I have [more] cake?', 'many', 'were'],
    ['We [were] at the zoo.', 'where', 'was'],
  ] as const
).map(([sentence, ...others]) => {
  const [, before, word, after] = /^(.*)\[(\w+)\](.*)$/.exec(sentence)!
  return { word: word as Word, before, after, others }
})
export type Fill = (typeof FILLS)[number]

/** How the moles that cannot write it put it down: as it sounds, and never a word of its own. */
const SPELT_WRONG: Partial<Record<Word, readonly [string, string]>> = {
  she: ['shee', 'shie'],
  was: ['wos', 'waz'],
  do: ['doo', 'dou'],
  are: ['ar', 'ahr'],
  all: ['orl', 'oll'],
  you: ['yoo', 'yuo'],
  your: ['yor', 'yur'],
  some: ['som', 'sume'],
  said: ['sed', 'sayd'],
  here: ['heer', 'hier'],
  there: ['thair', 'thare'],
  they: ['thay', 'thei'],
  go: ['goe', 'gow'],
  no: ['noe', 'nou'],
  so: ['soe', 'soa'],
  my: ['mye', 'miy'],
  one: ['wun', 'wonn'],
  like: ['lik', 'liek'],
  have: ['hav', 'haf'],
  live: ['liv', 'livv'],
  give: ['giv', 'givv'],
  old: ['oald', 'owld'],
  little: ['littel', 'litl'],
  down: ['doun', 'dowen'],
  what: ['wot', 'whot'],
  when: ['wen', 'whenn'],
  where: ['wair', 'whair'],
  who: ['hoo', 'whoo'],
  why: ['wy', 'whi'],
  any: ['eny', 'enny'],
  many: ['meny', 'menny'],
  more: ['mor', 'moar'],
  were: ['wer', 'wur'],
}
const WRITABLE = Object.keys(SPELT_WRONG) as Word[]

/**
 * A sentence she reads by herself: words she has met here, and words she can
 * sound out. The first picture fits. In each of the others one thing is
 * different, and it takes one of the words to tell.
 */
type Reading = { word: Word; sentence: string; pictures: readonly [RawPage, RawPage, RawPage] }
const READINGS: readonly Reading[] = [
  {
    word: 'he',
    sentence: 'He sat on the box.',
    pictures: [
      ['room', 'box 50 96 44, boy:sit 50 70 62'],
      ['room', 'box 50 96 44, girl:sit 50 70 62'],
      ['room', 'box 70 96 44, boy:stand 30 94 64'],
    ],
  },
  {
    word: 'she',
    sentence: 'She has a big hat.',
    pictures: [
      ['meadow', 'girl:wave 50 96 66, hat 50 42 40'],
      ['meadow', 'boy:wave 50 96 66, hat 50 42 40'],
      ['meadow', 'girl:wave 50 96 66, hat 50 38 18'],
    ],
  },
  {
    word: 'they',
    sentence: 'They have a dog.',
    pictures: [
      ['meadow', 'boy:wave 22 94 66, girl:wave 78 94 66, dog:sit 50 96 46'],
      ['meadow', 'girl:wave 30 94 66, dog:sit 68 96 50'],
      ['meadow', 'boy:wave 22 94 66, girl:wave 78 94 66, pig:sit 50 96 46'],
    ],
  },
  {
    word: 'are',
    sentence: 'The pigs are in the mud.',
    pictures: [
      ['garden', 'mud 50 99 42, pig:sit 28 90 58, pig:sit 72 90 58'],
      ['garden', 'mud 50 99 42, pig:sit 50 90 64'],
      ['garden', 'mud 50 99 42, dog:sit 28 90 58, dog:sit 72 90 58'],
    ],
  },
  {
    word: 'little',
    sentence: 'The little dog sat on the bed.',
    pictures: [
      ['bedroom', 'bed 50 97 62, dog:sit 54 73 42'],
      ['bedroom', 'bed 50 97 62, dog:sit 54 80 86'],
      ['bedroom', 'bed 50 97 62, cat:sit 54 73 42'],
    ],
  },
  {
    word: 'old',
    sentence: 'The old man has a cat.',
    pictures: [
      ['room', 'grandpa:wave 32 95 72, cat:sit 72 96 50'],
      ['room', 'man:wave 32 95 72, cat:sit 72 96 50'],
      ['room', 'grandpa:wave 32 95 72, dog:sit 72 96 50'],
    ],
  },
  {
    word: 'one',
    sentence: 'The hen has one egg.',
    pictures: [
      ['garden', 'hen 34 94 62, egg 74 94 32'],
      ['garden', 'hen 34 94 62, egg 62 95 28, egg 78 95 28, egg 92 95 28'],
      ['garden', 'dog:sit 34 94 62, egg 74 94 32'],
    ],
  },
  {
    word: 'many',
    sentence: 'He has many eggs.',
    pictures: [
      [
        'garden',
        'boy:cheer 20 94 66, egg 52 80 21, egg 66 80 21, egg 80 80 21, egg 45 97 21, egg 59 97 21, egg 73 97 21, egg 87 97 21',
      ],
      ['garden', 'boy:cheer 30 94 66, egg 68 95 28'],
      [
        'garden',
        'girl:cheer 20 94 66, egg 52 80 21, egg 66 80 21, egg 80 80 21, egg 45 97 21, egg 59 97 21, egg 73 97 21, egg 87 97 21',
      ],
    ],
  },
  {
    word: 'by',
    sentence: 'The fox is by the bus.',
    pictures: [
      ['street', 'bus 36 92 62, fox:stand 80 96 62'],
      ['street', 'bus 50 96 56, fox:sit 50 54 48'],
      ['street', 'bus 36 92 62, pig:stand 80 96 62'],
    ],
  },
  {
    word: 'like',
    sentence: 'Pigs like mud.',
    pictures: [
      ['garden', 'mud 50 99 42, pig:cheer 50 92 68'],
      ['garden', 'mud 50 99 42, cat:cheer 50 92 68'],
      ['garden', 'tub 50 97 44, pig:cheer 50 86 60, tubfront 50 97 44'],
    ],
  },
  {
    word: 'was',
    sentence: 'It was a big frog.',
    pictures: [
      ['meadow', 'frog:sit 50 97 84, ladybug 88 96 12'],
      ['meadow', 'frog:sit 46 97 34, ladybug 88 96 12'],
      ['meadow', 'pig:sit 50 97 84, ladybug 88 96 12'],
    ],
  },
  {
    word: 'all',
    sentence: 'We are all in the tub.',
    pictures: [
      ['room', 'tub 50 96 50, dog:cheer 24 84 54, pig:cheer 50 82 54, cat:cheer 76 84 54, tubfront 50 96 50'],
      ['room', 'tub 36 96 42, pig:cheer 36 86 54, tubfront 36 96 42, cat:stand 82 97 54'],
      ['room', 'dog:cheer 20 94 60, pig:cheer 50 94 60, cat:cheer 80 94 60'],
    ],
  },
  {
    word: 'there',
    sentence: 'There is a cat in the bed.',
    pictures: [
      ['bedroom', 'bed 50 94 62, cat:nap 24 62 70, blanket 50 94 62'],
      ['bedroom', 'bed 50 94 62, dog:nap 24 62 70, blanket 50 94 62'],
      ['bedroom', 'bed 38 90 50, cat:stand 82 97 58'],
    ],
  },
  {
    word: 'no',
    sentence: 'The man has no hat.',
    pictures: [
      ['street', 'man:wave 50 96 76'],
      ['street', 'man:wave 50 96 72, hat 50 36 34'],
      ['street', 'dog:stand 50 96 76'],
    ],
  },
  {
    word: 'my',
    sentence: 'My dog sat in the sun.',
    pictures: [
      ['meadow', 'sun 83 38 42, dog:sit 40 96 68'],
      ['room', 'dog:sit 50 96 68'],
      ['meadow', 'sun 83 38 42, frog:sit 40 96 68'],
    ],
  },
  {
    word: 'to',
    sentence: 'The pig ran to the bus.',
    pictures: [
      ['street', 'pig:run 24 96 58, bus 68 92 62'],
      ['street', 'cat:run 24 96 58, bus 68 92 62'],
      ['street', 'pig:run 24 96 58, bed 70 94 46'],
    ],
  },
  {
    word: 'were',
    sentence: 'The cats were on the bed.',
    pictures: [
      ['bedroom', 'bed 50 97 62, cat:sit 38 72 46, cat:sit 66 72 46'],
      ['bedroom', 'bed 50 97 62, cat:sit 54 72 46'],
      ['bedroom', 'bed 50 97 62, fox:sit 38 72 46, fox:sit 66 72 46'],
    ],
  },
]

/** The pictures of level 10 are drawn as pages of a book are; a mole's sign says which page it holds up. */
let album: Page[] | null = null
export function pictureOn(sign: string): Page {
  album ??= bookOf({
    id: 'moles',
    title: 'Word Moles',
    colour: '#7a4a2b',
    cast: {},
    cover: ['garden', ''],
    pages: READINGS.flatMap(({ pictures }) => pictures),
  }).pages
  return album[Number(sign)]
}

/** What the mole brings up out of the ground for her basket. */
export const TREATS = [
  'carrot',
  'turnip',
  'tulip',
  'potato',
  'sunflower',
  'strawberry',
  'onion',
  'rose',
] as const satisfies readonly (EmojiId | 'turnip')[]
export type Treat = (typeof TREATS)[number]

/** What the moles have on their heads, so that each is somebody. It has nothing to do with the words. */
export const HATS = ['straw', 'flower', 'glasses', 'helmet', 'bow', 'none'] as const
export type MoleHat = (typeof HATS)[number]

export type Kind = 'meet' | 'find' | 'fill' | 'write' | 'read'
export type MoleTask = {
  kind: Kind
  /** The word it practises, so that it comes back while it is shaky. */
  key: string
  word: Word
  /** What is on the signs, one for each mole. In `read` it is the page of the picture (see `pictureOn`). */
  signs: string[]
  /** The mole with the right one. */
  answer: number
  /** The hill each of them comes out of to begin with. */
  hills: number[]
  hats: MoleHat[]
  /** They go down again by themselves, and come up somewhere else. */
  lively: boolean
  /** On the fence: the sentence, in two halves where a word is missing. */
  fence: readonly [string] | readonly [before: string, after: string] | null
  treat: Treat
  /** The first one with this mark is done together. */
  guide: string
  /** In the bubble: never the word that she has to find, unless the voice is off. */
  text: string
  say: string
  /** Said when she has found it. */
  right: string
  /** Said to show her the way. */
  show: string
}

export const trickyKey = (word: string) => `tricky:${word}`
export const meetSay = (word: string) => `This word is ${word}.`
export const mineSay = (word: string) => `My word is ${word}.`
export const BOOP_IT = 'Boop the mole on the nose!'
export const NOT_LIKE_THAT = 'It sounds right, but it is not written like that.'
export const NOT_THIS_PICTURE = 'That does not fit. Read it once more.'
export const ALL_UP = 'What a lovely basket! Thank you, moles!'

/** What she hears about a wrong one: first of all, which word it is. */
export function whySay({ kind }: Pick<MoleTask, 'kind'>, sign: string): string {
  if (kind === 'write') return NOT_LIKE_THAT
  if (kind === 'read') return NOT_THIS_PICTURE
  return kind === 'fill' ? `${mineSay(sign)} It does not fit.` : mineSay(sign)
}

/** "The cow, beep, moo." A hum never sounds natural in the recorded voice. */
function withBeep({ before, after }: Fill): string {
  const rest = after.replace(/^,/, '').trim()
  return /^[.!?]$/.test(rest) ? `${before.trim()}, beep${rest}` : `${before.trim()}, beep, ${rest}`
}

type Words = Pick<MoleTask, 'kind' | 'word' | 'signs' | 'fence' | 'text' | 'say' | 'right' | 'show'>

const meeting = (word: Word): Words => ({
  kind: 'meet',
  word,
  signs: [word],
  fence: null,
  text: `A new word: ${word}`,
  say: meetSay(word),
  right: mineSay(word),
  show: BOOP_IT,
})

const finding = (word: Word, others: readonly string[], voice: boolean): Words => ({
  kind: 'find',
  word,
  signs: [word, ...others],
  fence: null,
  // Not "Find the word you hear": some of the words are in it.
  text: voice ? 'Listen, then boop!' : `Find the word: ${word}`,
  say: `Find the word ${word}.`,
  right: `Yes! ${mineSay(word)}`,
  show: meetSay(word),
})

const filling = (fill: Fill): Words => ({
  kind: 'fill',
  word: fill.word,
  signs: [fill.word, ...fill.others],
  fence: [fill.before, fill.after],
  text: 'Which word is missing?',
  say: `What is missing? ${withBeep(fill)}`,
  right: `Yes! ${fill.before}${fill.word}${fill.after}`,
  show: meetSay(fill.word),
})

const writing = (word: Word): Words => ({
  kind: 'write',
  word,
  signs: [word, ...SPELT_WRONG[word]!],
  fence: null,
  text: 'Which sign is right?',
  say: `Which mole can write ${word}?`,
  right: `Yes! That is how we write ${word}.`,
  show: 'We write it like this.',
})

const reading = (one: Reading): Words => {
  const first = READINGS.indexOf(one) * 3
  return {
    kind: 'read',
    word: one.word,
    signs: [first, first + 1, first + 2].map(String),
    fence: [one.sentence],
    text: 'Read it. Which picture?',
    say: 'Read it. Which picture?',
    right: `Yes! ${one.sentence}`,
    show: `It says: ${one.sentence}`,
  }
}

/** How many moles there are, for the nth question of a round. */
export function molesAt(level: number, nth: number): number {
  if (level === 4) return 4
  if (level > 4) return nth < 2 ? 3 : 4
  return nth === 0 ? 2 : 3
}

/**
 * The words on the other signs: rather ones she has met than ones she has
 * not, and none that looks like the right one before she knows them both.
 */
function othersFor(
  word: Word,
  count: number,
  candidates: readonly Word[],
  met: (word: Word) => boolean,
  lookalike: boolean,
  rng: Rng,
): Word[] {
  const rest = shuffle(
    rng,
    candidates.filter((other) => other !== word),
  )
  const close = rest.filter((other) => alike(word, other))
  const plain = rest.filter((other) => !alike(word, other))
  const known = close.filter(met)
  const tricky = lookalike && known.length > 0 ? [pick(rng, known)] : []
  // Two that are like each other are no trouble: she is looking for a third.
  const order = [...tricky, ...plain.filter(met), ...plain.filter((other) => !met(other)), ...known, ...close]
  return [...new Set(order)].slice(0, count)
}

const JOBS = 6
/** Reading a whole sentence takes longer. */
const READ = 5

function wordsOf(level: number, rng: Rng, voice: boolean, weigh: Weigh): Words[] {
  const weight = (word: Word) => weigh(trickyKey(word))
  if (level === 8) return chooseRound(rng, FILLS, ({ word }) => weight(word), JOBS).map(filling)
  if (level === 9) return chooseRound(rng, WRITABLE, weight, JOBS).map(writing)
  if (level === 10) return chooseRound(rng, READINGS, ({ word }) => weight(word), READ).map(reading)

  const mine = LEVEL_WORDS[level - 1]
  const earlier = WORDS.slice(0, WORDS.indexOf(mine[0]))
  const pool = [...mine, ...earlier.filter((word) => isShaky(weight(word)))]
  const metNow = new Set<Word>()
  const met = (word: Word) => metNow.has(word) || !isNew(weight(word))
  let nth = 0
  return roundWithNew(rng, pool, weight, JOBS).map(({ item, meet }) => {
    if (meet) {
      metNow.add(item)
      return meeting(item)
    }
    const count = molesAt(level, nth++) - 1
    // What she is learning now comes first; words from before fill up where there are too few.
    const near = mine.filter((word) => word !== item && met(word))
    const candidates = near.length >= count + 2 ? mine : [...mine, ...earlier]
    return finding(item, othersFor(item, count, candidates, met, level === 4 || level === 7, rng), voice)
  })
}

/** The jobs of one round. */
export function makeMolesRound(level: number, rng: Rng, voice = true, weigh: Weigh = evenly): MoleTask[] {
  const at = Math.min(Math.max(1, level), LEVELS)
  const treats = shuffle(rng, TREATS)
  let before = -1
  return wordsOf(at, rng, voice, weigh).map((words, i, all) => {
    const count = words.signs.length
    const order = shuffle(
      rng,
      words.signs.map((_, sign) => sign),
    )
    const places = Array.from({ length: words.fence ? HILLS_BY_FENCE : HILLS }, (_, hill) => hill)
    // Her finger may still be over the hill she tapped last: nobody comes up there.
    const free = words.fence ? places : places.filter((hill) => hill !== before)
    const hills = sample(rng, free, count)
    const answer = order.indexOf(0)
    before = hills[answer]
    return {
      ...words,
      key: trickyKey(words.word),
      signs: order.map((sign) => words.signs[sign]),
      answer,
      hills,
      hats: sample(rng, HATS, count),
      lively: words.kind === 'find' && (at === 4 || (at > 4 && i === all.length - 1)),
      treat: treats[i],
      guide: `moles:${words.kind}`,
    }
  })
}

/** The words of a round, for the moles to hold up when it is over: what she was asked for, and then what else she saw. */
export function wordsMet(round: readonly MoleTask[]): string[] {
  const seen = round.flatMap(({ kind, signs }) => (kind === 'find' ? signs : []))
  return [...new Set([...round.map(({ word }) => word), ...seen])].slice(0, HILLS)
}

/** Everybody who is at a hill, or was there last. */
export type Hole = { mole: number; up: boolean; /** When it came up: the higher, the later. */ turn: number } | null

/** Who is up when a job begins. */
export function firstUp({ hills, lively }: Pick<MoleTask, 'hills' | 'lively'>, places: number): Hole[] {
  const up = hills.slice(0, lively ? UP_AT_ONCE : hills.length)
  return Array.from({ length: places }, (_, hill) => {
    const mole = up.indexOf(hill)
    return mole < 0 ? null : { mole, up: true, turn: mole }
  })
}

const upIn = (holes: readonly Hole[]) => holes.filter((hole) => hole?.up)

/** Where a mole can come up: where nobody is, and never under her finger. */
function freeHill(holes: readonly Hole[], touched: number | null, rng: Rng): number {
  const free = holes.flatMap((hole, hill) => (hole?.up ? [] : [hill]))
  const clear = free.filter((hill) => hill !== touched)
  return pick(rng, clear.length > 0 ? clear : free)
}

function comesUp(holes: readonly Hole[], mole: number, touched: number | null, rng: Rng): Hole[] {
  const turn = Math.max(0, ...holes.map((hole) => hole?.turn ?? 0)) + 1
  const hill = freeHill(holes, touched, rng)
  return holes.map((hole, i) => (i === hill ? { mole, up: true, turn } : hole))
}

/** One turn further: whoever has been down comes up somewhere else, and whoever has been up longest goes down. */
export function nextTurn(holes: readonly Hole[], moles: number, touched: number | null, rng: Rng): Hole[] {
  const up = upIn(holes)
  const down = Array.from({ length: moles }, (_, mole) => mole).filter(
    (mole) => !up.some((hole) => hole!.mole === mole),
  )
  const longest = Math.min(...up.map((hole) => hole!.turn))
  const after = down.length > 0 ? comesUp(holes, down[0], touched, rng) : [...holes]
  return after.map((hole) => (hole?.up && hole.turn === longest ? { ...hole, up: false } : hole))
}

/** The same garden with this mole up in it, if it was down. */
export const withUp = (holes: readonly Hole[], mole: number, touched: number | null, rng: Rng): Hole[] =>
  upIn(holes).some((hole) => hole!.mole === mole) ? [...holes] : comesUp(holes, mole, touched, rng)
