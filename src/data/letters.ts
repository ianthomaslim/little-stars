/** Alphabet data: picture words for each letter, and letters that are easily mixed up. */
import type { EmojiId } from './emoji'

export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
export const LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('')

/**
 * Pictures whose names start with each letter's usual sound.
 *
 * Left out on purpose:
 * - words that start with a different sound from the one the letter normally
 *   makes (giraffe, cherries, sheep, unicorn);
 * - "tr" and "dr" words (tree, drum), which young children hear as "ch" and "j";
 * - pictures a child might fairly call something else (rabbit or bunny, cookie
 *   or biscuit, taxi or car), because they would make unfair wrong answers.
 *
 * X has no fair picture.
 */
export const LETTER_PICTURES: Record<string, EmojiId[]> = {
  A: ['apple', 'ant'],
  B: [
    'banana',
    'bear',
    'bee',
    'bus',
    'butterfly',
    'balloon',
    'book',
    'bird',
    'basketball',
    'bat',
    'bed',
    'bucket',
    'broom',
  ],
  C: ['cat', 'car', 'cow', 'cake', 'carrot', 'corn', 'crab', 'camel', 'candle', 'coconut', 'castle'],
  D: ['dog', 'duck', 'dolphin', 'doughnut', 'dinosaur', 'door', 'dice'],
  E: ['egg', 'elephant'],
  F: ['fish', 'frog', 'fox', 'fire', 'flamingo', 'fairy'],
  G: ['grapes', 'goat', 'guitar', 'glasses'],
  H: ['hat', 'horse', 'house', 'hedgehog', 'heart', 'helicopter', 'hippo', 'hammer'],
  I: ['icecream', 'ice'],
  J: ['jar', 'jellyfish'],
  K: ['kite', 'key', 'koala', 'kangaroo', 'kiwi'],
  L: ['lion', 'leaf', 'lemon', 'lollipop', 'ladybug', 'ladder'],
  M: ['monkey', 'moon', 'mouse', 'mushroom', 'mango', 'milk', 'mountain', 'mermaid', 'mirror', 'melon'],
  N: ['nest', 'nose', 'ninja'],
  O: ['octopus', 'orange', 'otter'],
  P: [
    'pig',
    'penguin',
    'panda',
    'pizza',
    'pear',
    'pencil',
    'pineapple',
    'peach',
    'parrot',
    'popcorn',
    'pancakes',
    'pumpkin',
    'piano',
  ],
  Q: ['question'],
  R: ['rainbow', 'rocket', 'robot', 'ring', 'rhino'],
  S: [
    'sun',
    'star',
    'snake',
    'snail',
    'strawberry',
    'spider',
    'scissors',
    'sandwich',
    'spoon',
    'slide',
    'skateboard',
    'sled',
  ],
  T: ['tiger', 'turtle', 'tomato', 'tooth', 'tent'],
  U: ['umbrella'],
  V: ['violin', 'volcano'],
  W: ['watermelon', 'whale', 'worm', 'watch', 'window'],
  X: [],
  Y: ['yoyo'],
  Z: ['zebra'],
}

/** Letters that share a starting sound, so one is not a fair wrong answer for the other. */
export const SAME_SOUND: Record<string, string[]> = {
  C: ['K', 'Q'],
  K: ['C', 'Q'],
  Q: ['C', 'K'],
}

/** Capitals that look alike: the tricky wrong answers for later levels. */
export const UPPER_LOOKALIKES: Record<string, string> = {
  A: 'HVK',
  B: 'PRD',
  C: 'GOQ',
  D: 'OBP',
  E: 'FBL',
  F: 'EPT',
  G: 'CQO',
  H: 'NMA',
  I: 'LTJ',
  J: 'ILU',
  K: 'XRY',
  L: 'ITE',
  M: 'NWH',
  N: 'MHZ',
  O: 'QCD',
  P: 'RBF',
  Q: 'OGC',
  R: 'PBK',
  S: 'ZCG',
  T: 'ILF',
  U: 'VJO',
  V: 'UYW',
  W: 'MVN',
  X: 'KYZ',
  Y: 'VXT',
  Z: 'NSX',
}

/** Small letters that look alike, including the famous b, d, p, q. */
export const LOWER_LOOKALIKES: Record<string, string> = {
  a: 'oce',
  b: 'dpq',
  c: 'oea',
  d: 'bqp',
  e: 'cao',
  f: 'tlj',
  g: 'qyp',
  h: 'nbk',
  i: 'ljt',
  j: 'ilg',
  k: 'hxb',
  l: 'itf',
  m: 'nwu',
  n: 'mhu',
  o: 'ace',
  p: 'qbd',
  q: 'pgd',
  r: 'nvt',
  s: 'zce',
  t: 'fli',
  u: 'nvy',
  v: 'uwy',
  w: 'vmu',
  x: 'kzy',
  y: 'vgu',
  z: 'sxv',
}

export const NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
]

const TENS_WORDS = ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'one hundred']

/** A number as a word to read: "seven", "fourteen", "thirty". Up to 20, and then the tens to 100. */
export function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? TENS_WORDS[n / 10 - 2]
}

/** "first" is ORDINAL_WORDS[0]. */
export const ORDINAL_WORDS = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
  'ninth',
  'tenth',
]
