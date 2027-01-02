/**
 * Word Train: a picture, a train with one wagon for each letter of its
 * word, and letter tiles to load in order. Later a wagon carries a sound
 * that is written with two letters (sh-i-p), and then come the words that
 * are not written as they sound (said), each in a sentence. This file
 * chooses the words and the tiles; the screen drives the train.
 */
import { emojiName, type EmojiId } from '../data/emoji'
import { LOWER, LOWER_LOOKALIKES } from '../data/letters'
import { BY_LETTERS, LONG_WORDS, PAIR_WORDS, WORD_PARTS, letterSoundsOf, type WordPart } from '../data/sounds'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { shuffle, type Rng } from '../lib/random'
import { roundWithNew } from './newthings'

export type Spelling = {
  /** Tracks the word, so that it comes back while it is shaky. */
  key: string
  word: string
  /** The thing itself, or for a word that is not a thing, something from its sentence. */
  picture: EmojiId
  /** What goes in each wagon: a letter, or the two letters of one sound. */
  pieces: string[]
  /** The recording of each piece, for a word that is written as it sounds; null when it goes by the names of its letters. */
  sounds: string[] | null
  /** The pieces to choose from, mixed up: the word's own, and at some levels two that do not belong. */
  tiles: string[]
  /** True when the wagons show the letters to copy. */
  guide: boolean
  /** A word she has not met, shown to her to copy: asked for only when it comes back. */
  meet: boolean
  /** What comes before and after the word in its sentence: "The cow ... moo." */
  sentence: [before: string, after: string] | null
  /** Shown on screen. With the voice off it gives the word, since the picture alone might be called something else. */
  text: string
  say: string
}

/** Words in a round. */
export const WORDS_EACH = 5 as const

/** Pictures whose name is the word, by length. Each is one a child would call by this name. */
export const WORD_PICTURES: Record<3 | 4 | 5, EmojiId[]> = {
  3: [
    'dog',
    'cat',
    'cow',
    'pig',
    'fox',
    'bat',
    'owl',
    'bee',
    'ant',
    'egg',
    'nut',
    'car',
    'bus',
    'van',
    'hat',
    'cap',
    'sun',
    'key',
    'jar',
    'bed',
  ],
  4: [
    'bear',
    'lion',
    'frog',
    'goat',
    'wolf',
    'deer',
    'bird',
    'duck',
    'swan',
    'worm',
    'fish',
    'crab',
    'seal',
    'pear',
    'kiwi',
    'corn',
    'cake',
    'milk',
    'taxi',
    'ball',
    'kite',
    'drum',
    'shoe',
    'boot',
    'tree',
    'leaf',
    'moon',
    'star',
    'fire',
    'bell',
    'book',
    'ring',
    'nest',
    'nose',
    'door',
    'tent',
  ],
  5: [
    'panda',
    'koala',
    'tiger',
    'horse',
    'sheep',
    'mouse',
    'zebra',
    'snake',
    'snail',
    'hippo',
    'camel',
    'chick',
    'whale',
    'shark',
    'apple',
    'lemon',
    'peach',
    'mango',
    'melon',
    'onion',
    'bread',
    'pizza',
    'honey',
    'juice',
    'train',
    'truck',
    'robot',
    'piano',
    'slide',
    'shirt',
    'dress',
    'scarf',
    'crown',
    'cloud',
    'clock',
    'house',
    'heart',
    'tooth',
    'broom',
    'spoon',
    'fairy',
    'medal',
    'shell',
  ],
}

/** Words with a sound that takes two letters, for a wagon to each sound. An egg stays out: two g's make no new sound. */
export const PAIR_SPELLINGS: EmojiId[] = (Object.keys(PAIR_WORDS) as EmojiId[]).filter((id) => id !== 'egg')

/** The same with two consonants side by side as well: t-r-ai-n, c-l-ou-d. */
export const LONG_PAIR_SPELLINGS: EmojiId[] = (Object.keys(LONG_WORDS) as EmojiId[]).filter((id) =>
  LONG_WORDS[id]!.some((part) => part.letters.length > 1),
)

type Tricky = { word: string; before: string; after: string; picture: EmojiId }

/** "The cow [said] moo." with a picture to go with it. */
const tricky = (rows: [sentence: string, picture: EmojiId][]): Tricky[] =>
  rows.map(([sentence, picture]) => {
    const [, before, word, after] = /^(.*)\[(\w+)\](.*)$/.exec(sentence)!
    return { word, before, after, picture }
  })

/**
 * Words that are not written as they sound, or not yet as she knows it. They
 * are not things, so each is heard in a sentence. In two sets: the first is
 * short and in every first book.
 */
export const TRICKY_WORDS: Tricky[][] = [
  tricky([
    ['Look at [the] moon.', 'moon'],
    ['Give it [to] the dog.', 'dog'],
    ['Can we [go] home?', 'house'],
    ['Oh [no], it is raining!', 'raincloud'],
    ['Can [he] fly?', 'superhero'],
    ['Is [she] a princess?', 'princess'],
    ['Can [we] eat it now?', 'cake'],
    ['Is this present for [me]?', 'gift'],
    ['This is [my] cap.', 'cap'],
    ['I love [you].', 'heart'],
    ['The pizza [was] hot.', 'pizza'],
    ['Where [are] my socks?', 'sock'],
    ['The cow [said] moo.', 'cow'],
    ['I [have] a teddy bear.', 'teddy'],
    ['A glass [of] milk.', 'milk'],
  ]),
  tricky([
    ['Are [they] sweet?', 'cherries'],
    ['Look [what] I found!', 'shell'],
    ['We [were] at the zoo.', 'elephant'],
    ['Please [come] to my party.', 'party'],
    ['I want [some] juice.', 'juice'],
    ['Look over [there]!', 'airplane'],
    ['The bus is [here].', 'bus'],
    ['I ate [one] cookie.', 'cookie'],
    ['Guess [who] is at the door.', 'door'],
    ['Put on [your] shoes.', 'shoe'],
    ['Give [her] the flower.', 'tulip'],
    ['I [want] to fly a kite.', 'kite'],
    ['We ate it [all] up.', 'icecream'],
    ['How [do] fish sleep?', 'fish'],
  ]),
]

const VOWELS = ['a', 'e', 'i', 'o', 'u']

export type WordLevel = {
  /** Pictures spelled a letter at a time; pictures with a wagon for each sound; or words in a sentence. */
  kind: 'letters' | 'sounds' | 'tricky'
  /** How long the words are, where they are all of a length. */
  length?: 3 | 4 | 5
  /** Which words, at the levels that are not about a length. */
  pictures?: EmojiId[]
  words?: Tricky[]
  /** Whether there are letters to copy, and how many do not belong. */
  guide: boolean
  extras: number
}

const spelled = (length: 3 | 4 | 5, guide: boolean, extras: number): WordLevel => ({
  kind: 'letters',
  length,
  guide,
  extras,
})

/** What each level asks. */
export function wordLevel(level: number): WordLevel {
  switch (level) {
    case 1:
      return spelled(3, true, 0)
    case 2:
      return spelled(3, false, 0)
    case 3:
      return spelled(3, false, 2)
    case 4:
      return spelled(4, false, 0)
    case 5:
      return spelled(4, false, 2)
    case 6:
      return { kind: 'sounds', pictures: PAIR_SPELLINGS, guide: false, extras: 2 }
    case 7:
      return { kind: 'sounds', pictures: LONG_PAIR_SPELLINGS, guide: false, extras: 2 }
    case 8:
      return spelled(5, false, 0)
    case 9:
      return spelled(5, false, 2)
    case 10:
      return { kind: 'tricky', words: TRICKY_WORDS[0], guide: false, extras: 2 }
    default:
      return { kind: 'tricky', words: TRICKY_WORDS[1], guide: false, extras: 2 }
  }
}

/** Letters that do not belong: one easily mixed up with a letter of the word where there is one, and a vowel. */
function strays(word: string, count: number, rng: Rng): string[] {
  const inWord = new Set(word.split(''))
  const alike = [...new Set(word.split('').flatMap((l) => (LOWER_LOOKALIKES[l] ?? '').split('')))].filter(
    (l) => l && !inWord.has(l),
  )
  const vowels = VOWELS.filter((l) => !inWord.has(l))
  const others = LOWER.filter((l) => !inWord.has(l))
  const out: string[] = []
  // One easily mixed up and one vowel first, so the two are not the same kind of trap.
  for (const pool of [shuffle(rng, alike), shuffle(rng, vowels)]) {
    const letter = pool.find((l) => !out.includes(l))
    if (letter && out.length < count) out.push(letter)
  }
  for (const letter of shuffle(rng, others)) {
    if (out.length >= count) break
    if (!out.includes(letter)) out.push(letter)
  }
  return out
}

/** What to put beside each pair of letters: first another pair, then the single letter a child writes in its place. */
const PAIR_STRAYS: Record<string, string[]> = {
  sh: ['ch', 's'],
  ch: ['sh', 'c'],
  th: ['sh', 't'],
  ck: ['ch', 'g'],
  ng: ['ch', 'n'],
  ee: ['oo', 'e'],
  oo: ['ee', 'o'],
  oa: ['oo', 'o'],
  ai: ['ie', 'a'],
  ie: ['ee', 'i'],
  ar: ['or', 'a'],
  or: ['ar', 'o'],
  oi: ['oo', 'i'],
  ou: ['oo', 'o'],
  ll: ['ng'],
  ss: ['sh'],
}

/** The sound of a piece by itself, or null for one that has none of its own. */
export const soundOfPiece = (piece: string): string | null => BY_LETTERS[piece]?.sound ?? null

/**
 * Pieces that do not belong: another pair in place of the word's own (ch for
 * sh), and one single letter. Nothing that makes a sound of the word, or it
 * would be right by ear.
 */
function strayPieces(parts: readonly WordPart[], count: number, rng: Rng): string[] {
  const heard = new Set(parts.map((part) => part.sound))
  const wrong = (piece: string) => {
    const sound = soundOfPiece(piece)
    return sound !== null && !heard.has(sound)
  }
  const pairs = shuffle(
    rng,
    parts.filter((part) => part.letters.length > 1).map((part) => part.letters),
  )
  const near = pairs.flatMap((pair) => PAIR_STRAYS[pair] ?? []).filter(wrong)
  const letters = strays(parts.map((part) => part.letters).join(''), 6, rng).filter(wrong)
  return [...new Set([...near.slice(0, 1), ...letters, ...near])].slice(0, count)
}

function mixed(pieces: string[], word: string, count: number, rng: Rng): string[] {
  for (let tries = 0; tries < 20; tries++) {
    const tiles = shuffle(rng, pieces)
    // Never laid out already in order.
    if (tiles.slice(0, count).join('') !== word) return tiles
  }
  return [...pieces].reverse()
}

export const wordKey = (word: string) => `word:${word}`

export function makeSpelling(picture: EmojiId, level: number, rng: Rng, voice = true): Spelling {
  const word = emojiName(picture)
  const { kind, guide, extras } = wordLevel(level)
  const parts = kind === 'sounds' ? WORD_PARTS[picture]! : null
  const pieces = parts ? parts.map((part) => part.letters) : word.split('')
  const wrong = parts ? strayPieces(parts, extras, rng) : strays(word, extras, rng)
  return {
    key: wordKey(word),
    word,
    picture,
    pieces,
    sounds: parts ? parts.map((part) => part.sound) : letterSoundsOf(picture),
    tiles: mixed([...pieces, ...wrong], word, pieces.length, rng),
    guide,
    meet: false,
    sentence: null,
    text: voice && !guide ? 'Spell the word you hear' : `Spell the word: ${word}`,
    say: `Spell ${word}.`,
  }
}

/** A word in its sentence. The first time she meets it the letters are there to copy. */
function makeTricky(
  { word, before, after, picture }: Tricky,
  meet: boolean,
  extras: number,
  rng: Rng,
  voice: boolean,
): Spelling {
  const pieces = word.split('')
  const sentence = `${before}${word}${after}`
  return {
    key: wordKey(word),
    word,
    picture,
    pieces,
    sounds: null,
    tiles: mixed([...pieces, ...strays(word, meet ? 0 : extras, rng)], word, pieces.length, rng),
    guide: meet,
    meet,
    sentence: [before, after],
    // Not "Spell the word you hear": two of these words are in it.
    text: meet ? `A new word: ${word}` : voice ? 'Listen and spell' : `Spell the word: ${word}`,
    say: meet ? `Here is a new word: ${word}. ${sentence}` : `Spell ${word}. ${sentence}`,
  }
}

/**
 * The words of one round at this level, all different while there is nothing
 * new. A word from an earlier level that is still shaky can come back among
 * them. A tricky word is shown first, to copy, and asked for again later on.
 */
export function makeWordRound(
  level: number,
  rng: Rng,
  voice = true,
  weigh: Weigh = evenly,
  count: 5 | 6 = WORDS_EACH,
): Spelling[] {
  const { length, pictures, words, extras } = wordLevel(level)
  if (words) {
    const earlier = TRICKY_WORDS.slice(0, TRICKY_WORDS.indexOf(words)).flat()
    const weight = (tricky: Tricky) => weigh(wordKey(tricky.word))
    const pool = [...words, ...earlier.filter((tricky) => isShaky(weight(tricky)))]
    return roundWithNew(rng, pool, weight, count).map(({ item, meet }) => makeTricky(item, meet, extras, rng, voice))
  }
  const weight = (picture: EmojiId) => weigh(wordKey(emojiName(picture)))
  // At the levels with a wagon for each sound, the shaky ones that come back are those with such a sound.
  const back = length
    ? ([3, 4] as const).filter((n) => n < length).flatMap((n) => WORD_PICTURES[n])
    : pictures === LONG_PAIR_SPELLINGS
      ? PAIR_SPELLINGS
      : []
  const pool = [...(pictures ?? WORD_PICTURES[length!]), ...back.filter((picture) => isShaky(weight(picture)))]
  return chooseRound(rng, pool, weight, count).map((picture) => makeSpelling(picture, level, rng, voice))
}

/** "C, A, T spells cat!" */
export function spelledSay(word: string): string {
  return `${word.toUpperCase().split('').join(', ')} spells ${word}!`
}
