/**
 * Word Train: a picture, a train with one wagon for each letter of its
 * word, and letter tiles to load in order. This file chooses the words and
 * the tiles; the screen drives the train.
 */
import { emojiName, type EmojiId } from '../data/emoji'
import { LOWER, LOWER_LOOKALIKES } from '../data/letters'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { shuffle, type Rng } from '../lib/random'

export type Spelling = {
  /** Tracks the word, so that it comes back while it is shaky. */
  key: string
  word: string
  picture: EmojiId
  /** The letters to choose from, mixed up: the word's own, and at some levels two that do not belong. */
  tiles: string[]
  /** True when the wagons show the letters to copy. */
  guide: boolean
  /** Shown on screen. With the voice off it gives the word, since the picture alone might be called something else. */
  text: string
  say: string
}

/** Words in a round. */
export const WORDS_EACH = 5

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

const VOWELS = ['a', 'e', 'i', 'o', 'u']

/** What each level asks: how long the words are, whether there are letters to copy, and how many do not belong. */
export function wordLevel(level: number): { length: 3 | 4 | 5; guide: boolean; extras: number } {
  switch (level) {
    case 1:
      return { length: 3, guide: true, extras: 0 }
    case 2:
      return { length: 3, guide: false, extras: 0 }
    case 3:
      return { length: 3, guide: false, extras: 2 }
    case 4:
      return { length: 4, guide: false, extras: 0 }
    case 5:
      return { length: 4, guide: false, extras: 2 }
    case 6:
      return { length: 5, guide: false, extras: 0 }
    default:
      return { length: 5, guide: false, extras: 2 }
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

function mixed(letters: string[], word: string, rng: Rng): string[] {
  for (let tries = 0; tries < 20; tries++) {
    const tiles = shuffle(rng, letters)
    // Never laid out already in order.
    if (tiles.slice(0, word.length).join('') !== word) return tiles
  }
  return [...letters].reverse()
}

const wordKey = (picture: EmojiId) => `word:${emojiName(picture)}`

export function makeSpelling(picture: EmojiId, level: number, rng: Rng, voice = true): Spelling {
  const word = emojiName(picture)
  const { guide, extras } = wordLevel(level)
  return {
    key: wordKey(picture),
    word,
    picture,
    tiles: mixed([...word.split(''), ...strays(word, extras, rng)], word, rng),
    guide,
    text: voice && !guide ? 'Spell the word you hear' : `Spell the word: ${word}`,
    say: `Spell ${word}.`,
  }
}

/**
 * The words of one round at this level, all different. A shorter word from
 * an earlier level that is still shaky can come back among them.
 */
export function makeWordRound(
  level: number,
  rng: Rng,
  voice = true,
  weigh: Weigh = evenly,
  count = WORDS_EACH,
): Spelling[] {
  const { length } = wordLevel(level)
  const weight = (picture: EmojiId) => weigh(wordKey(picture))
  const shorter = ([3, 4] as const).filter((n) => n < length).flatMap((n) => WORD_PICTURES[n])
  const pool = [...WORD_PICTURES[length], ...shorter.filter((picture) => isShaky(weight(picture)))]
  return chooseRound(rng, pool, weight, count).map((picture) => makeSpelling(picture, level, rng, voice))
}

/** "C, A, T spells cat!" */
export function spelledSay(word: string): string {
  return `${word.toUpperCase().split('').join(', ')} spells ${word}!`
}
