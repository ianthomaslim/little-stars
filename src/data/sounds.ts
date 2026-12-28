/**
 * The sounds of the letters, and the words the sound games are made of.
 *
 * A sound is written here by the letters that make it: "s", "sh", "oa". The
 * same sound can have more than one spelling (c, k and ck), so each spelling
 * says which recording it is heard as. The recordings are in
 * src/assets/voice; scripts/voice makes them.
 */
import { emojiName, type EmojiId } from './emoji'

export type LetterSound = {
  /** The letters, as they are written: "c", "sh". */
  letters: string
  /** The recording of the sound: c and k share one. */
  sound: string
  /** A picture with the sound in its name, to remember it by. */
  picture: EmojiId
}

const taught = (rows: [letters: string, picture: EmojiId, sound?: string][]): LetterSound[] =>
  rows.map(([letters, picture, sound = letters]) => ({ letters, picture, sound }))

/**
 * In the order they are learned: not A B C, but the ones that make the most
 * words first, with letters that look or sound alike (b and d, e and i) well
 * apart. The last two sets are sounds made by two letters.
 */
export const SOUND_SETS: LetterSound[][] = [
  taught([
    ['s', 'sun'],
    ['a', 'apple'],
    ['t', 'tiger'],
    ['i', 'insect'],
    ['p', 'pig'],
    ['n', 'nest'],
  ]),
  taught([
    ['c', 'cat', 'k'],
    ['k', 'key'],
    ['e', 'egg'],
    ['h', 'hat'],
    ['r', 'robot'],
    ['m', 'moon'],
    ['d', 'dog'],
  ]),
  taught([
    ['g', 'goat'],
    ['o', 'octopus'],
    ['u', 'umbrella'],
    ['l', 'lion'],
    ['f', 'fish'],
    ['b', 'ball'],
  ]),
  taught([
    ['j', 'jar'],
    ['z', 'zebra'],
    ['w', 'worm'],
    ['v', 'van'],
    ['y', 'yoyo'],
    ['x', 'fox'],
    ['qu', 'question'],
  ]),
  taught([
    ['ai', 'train'],
    ['oa', 'sailboat'],
    ['ie', 'pie'],
    ['ee', 'bee'],
    ['or', 'corn'],
    ['oo', 'moon'],
    ['ng', 'ring'],
  ]),
  taught([
    ['ch', 'cheese'],
    ['sh', 'sheep'],
    ['th', 'tooth'],
    ['ou', 'cloud'],
    ['oi', 'coin'],
    ['er', 'mermaid'],
    ['ar', 'star'],
  ]),
]

export const LETTER_SOUNDS: LetterSound[] = SOUND_SETS.flat()

export const BY_LETTERS: Record<string, LetterSound> = Object.fromEntries(LETTER_SOUNDS.map((l) => [l.letters, l]))

/** Sounds that are easily mistaken for each other: never offered together at first, always later on. */
export const SOUNDS_ALIKE: Record<string, string[]> = {
  a: ['u', 'e', 'o'],
  ai: ['ie', 'a', 'ee'],
  ar: ['or', 'er', 'a'],
  b: ['p', 'd'],
  ch: ['sh', 'j', 't'],
  d: ['t', 'b', 'g'],
  e: ['i', 'a'],
  ee: ['ie', 'i', 'ai'],
  er: ['ar', 'or', 'u'],
  f: ['v', 'th', 's'],
  g: ['k', 'd'],
  h: ['f'],
  i: ['e', 'ee'],
  ie: ['ai', 'ee', 'oi'],
  j: ['ch', 'g', 'd'],
  k: ['g', 't'],
  l: ['r', 'w'],
  m: ['n', 'ng'],
  n: ['m', 'ng'],
  ng: ['n', 'm'],
  o: ['u', 'a', 'or'],
  oa: ['ou', 'or', 'oo'],
  oi: ['ie', 'ou', 'oa'],
  oo: ['oa', 'ou', 'uu'],
  or: ['ar', 'oa', 'o'],
  ou: ['oa', 'oi', 'oo'],
  p: ['b', 't'],
  qu: ['w', 'k'],
  r: ['w', 'l'],
  s: ['z', 'sh', 'th', 'f'],
  sh: ['s', 'ch'],
  t: ['d', 'p', 'k'],
  th: ['f', 's', 'v'],
  u: ['a', 'o'],
  uu: ['u', 'oo'],
  v: ['f', 'w'],
  w: ['v', 'r'],
  x: ['s', 'k'],
  y: ['w', 'ee'],
  z: ['s'],
}

/** Two sounds that a child who is new to this could mix up. */
export function soundAlike(a: string, b: string): boolean {
  return a === b || (SOUNDS_ALIKE[a]?.includes(b) ?? false) || (SOUNDS_ALIKE[b]?.includes(a) ?? false)
}

// ------------------------------------------------------- first and last sounds

/**
 * The first and the last sound of a picture's name, for I Spy. An empty last
 * sound is one that has no letters of its own to point at (tiger, panda).
 */
const ENDS: Partial<Record<EmojiId, [first: string, last: string]>> = {
  sun: ['s', 'n'],
  sock: ['s', 's'],
  seal: ['s', 'l'],
  sandwich: ['s', 'j'],
  moon: ['m', 'n'],
  mouse: ['m', 's'],
  monkey: ['m', 'ee'],
  milk: ['m', 'k'],
  mango: ['m', 'oa'],
  mushroom: ['m', 'm'],
  bee: ['b', 'ee'],
  bus: ['b', 's'],
  bed: ['b', 'd'],
  bat: ['b', 't'],
  bear: ['b', ''],
  ball: ['b', 'l'],
  banana: ['b', ''],
  book: ['b', 'k'],
  boot: ['b', 't'],
  bird: ['b', 'd'],
  bell: ['b', 'l'],
  balloon: ['b', 'n'],
  dog: ['d', 'g'],
  duck: ['d', 'k'],
  door: ['d', 'or'],
  dinosaur: ['d', 'or'],
  dolphin: ['d', 'n'],
  fish: ['f', 'sh'],
  fox: ['f', 'x'],
  fire: ['f', ''],
  pig: ['p', 'g'],
  panda: ['p', ''],
  pizza: ['p', ''],
  pear: ['p', ''],
  pencil: ['p', 'l'],
  penguin: ['p', 'n'],
  peach: ['p', 'ch'],
  parrot: ['p', 't'],
  pumpkin: ['p', 'n'],
  pie: ['p', 'ie'],
  cat: ['k', 't'],
  cow: ['k', 'ou'],
  car: ['k', 'ar'],
  cake: ['k', 'k'],
  key: ['k', 'ee'],
  kite: ['k', 't'],
  carrot: ['k', 't'],
  corn: ['k', 'n'],
  cap: ['k', 'p'],
  camel: ['k', 'l'],
  candle: ['k', 'l'],
  goat: ['g', 't'],
  guitar: ['g', 'ar'],
  hat: ['h', 't'],
  horse: ['h', 's'],
  house: ['h', 's'],
  heart: ['h', 't'],
  hippo: ['h', 'oa'],
  hammer: ['h', ''],
  hedgehog: ['h', 'g'],
  tiger: ['t', ''],
  tent: ['t', 't'],
  tooth: ['t', 'th'],
  tomato: ['t', 'oa'],
  turtle: ['t', 'l'],
  nest: ['n', 't'],
  nose: ['n', 'z'],
  nut: ['n', 't'],
  lion: ['l', 'n'],
  leaf: ['l', 'f'],
  lemon: ['l', 'n'],
  ladder: ['l', ''],
  lollipop: ['l', 'p'],
  locked: ['l', 'k'],
  rocket: ['r', 't'],
  ring: ['r', 'ng'],
  robot: ['r', 't'],
  rainbow: ['r', 'oa'],
  rose: ['r', 'z'],
  jar: ['j', 'ar'],
  jellyfish: ['j', 'sh'],
  juice: ['j', 's'],
  worm: ['w', 'm'],
  watch: ['w', 'ch'],
  window: ['w', 'oa'],
  whale: ['w', 'l'],
  watermelon: ['w', 'n'],
  van: ['v', 'n'],
  violin: ['v', 'n'],
  volcano: ['v', 'oa'],
  sheep: ['sh', 'p'],
  shoe: ['sh', 'oo'],
  ship: ['sh', 'p'],
  shark: ['sh', 'k'],
  shell: ['sh', 'l'],
  shirt: ['sh', 't'],
  chick: ['ch', 'k'],
  cheese: ['ch', 'z'],
  cherries: ['ch', 'z'],
  chicken: ['ch', 'n'],
  chocolate: ['ch', 't'],
  apple: ['a', 'l'],
  ant: ['a', 't'],
  egg: ['e', 'g'],
  elephant: ['e', 't'],
  octopus: ['o', 's'],
  orange: ['o', 'j'],
  umbrella: ['u', ''],
  // Two consonants run together at the start: harder to hear the first one.
  snake: ['s', 'k'],
  snail: ['s', 'l'],
  star: ['s', 'ar'],
  spoon: ['s', 'n'],
  spider: ['s', ''],
  scarf: ['s', 'f'],
  frog: ['f', 'g'],
  crab: ['k', 'b'],
  clock: ['k', 'k'],
  cloud: ['k', 'd'],
  broom: ['b', 'm'],
  bread: ['b', 'd'],
  // Young children hear "ch" and "j" at the start of these, so only their endings are asked about.
  drum: ['', 'm'],
  dress: ['', 's'],
  train: ['', 'n'],
}

/** Pictures whose name starts with two consonants run together. */
export const RUN_TOGETHER: ReadonlySet<EmojiId> = new Set<EmojiId>([
  'snake',
  'snail',
  'star',
  'spoon',
  'spider',
  'scarf',
  'frog',
  'crab',
  'clock',
  'cloud',
  'broom',
  'bread',
])

export const SPY_PICTURES = Object.keys(ENDS) as EmojiId[]

export const firstSound = (id: EmojiId): string => ENDS[id]?.[0] ?? ''
export const lastSound = (id: EmojiId): string => ENDS[id]?.[1] ?? ''

// ------------------------------------------------------------ words in sounds

export type WordPart = { letters: string; sound: string }

/** How a spelling is heard where it is not simply its own recording. */
const HEARD_AS: Record<string, string> = { c: 'k', ck: 'k', ll: 'l', gg: 'g', ss: 's' }

/** "b oo:uu k" is three parts: b, then oo heard as in book, then k. */
function parts(spelled: string): WordPart[] {
  return spelled.split(' ').map((part) => {
    const [letters, sound] = part.split(':')
    return { letters, sound: sound ?? HEARD_AS[letters] ?? letters }
  })
}

/** Words that are spelled just as they sound, one letter for each sound. */
export const SHORT_WORDS: Partial<Record<EmojiId, WordPart[]>> = {
  cat: parts('c a t'),
  dog: parts('d o g'),
  pig: parts('p i g'),
  fox: parts('f o x'),
  bat: parts('b a t'),
  nut: parts('n u t'),
  bus: parts('b u s'),
  van: parts('v a n'),
  hat: parts('h a t'),
  cap: parts('c a p'),
  sun: parts('s u n'),
  bed: parts('b e d'),
  ant: parts('a n t'),
}

/** Words with a sound that is made by two letters. */
export const PAIR_WORDS: Partial<Record<EmojiId, WordPart[]>> = {
  fish: parts('f i sh'),
  ship: parts('sh i p'),
  sheep: parts('sh ee p'),
  duck: parts('d u ck'),
  chick: parts('ch i ck'),
  shell: parts('sh e ll'),
  bell: parts('b e ll'),
  egg: parts('e gg'),
  moon: parts('m oo n'),
  boot: parts('b oo t'),
  book: parts('b oo:uu k'),
  tooth: parts('t oo th'),
  ring: parts('r i ng'),
  goat: parts('g oa t'),
  sailboat: parts('b oa t'),
  coat: parts('c oa t'),
  bee: parts('b ee'),
  car: parts('c ar'),
  jar: parts('j ar'),
  shark: parts('sh ar k'),
  corn: parts('c or n'),
  locked: parts('l o ck'),
  coin: parts('c oi n'),
  pie: parts('p ie'),
}

/** Words with two consonants run together: four sounds, or three with one of them made by two letters. */
export const LONG_WORDS: Partial<Record<EmojiId, WordPart[]>> = {
  frog: parts('f r o g'),
  crab: parts('c r a b'),
  drum: parts('d r u m'),
  nest: parts('n e s t'),
  tent: parts('t e n t'),
  milk: parts('m i l k'),
  star: parts('s t ar'),
  tree: parts('t r ee'),
  train: parts('t r ai n'),
  snail: parts('s n ai l'),
  spoon: parts('s p oo n'),
  broom: parts('b r oo m'),
  truck: parts('t r u ck'),
  dress: parts('d r e ss'),
  clock: parts('c l o ck'),
  cloud: parts('c l ou d'),
}

/** Words that are easy to put together by ear, but not spelled as they sound: only ever listened to. */
export const HEARD_WORDS: Partial<Record<EmojiId, WordPart[]>> = {
  cake: parts('k ai k'),
  kite: parts('k ie t'),
  house: parts('h ou s'),
  mouse: parts('m ou s'),
  horse: parts('h or s'),
  nose: parts('n oa z'),
  heart: parts('h ar t'),
  bird: parts('b er d'),
  shirt: parts('sh er t'),
  worm: parts('w er m'),
  ball: parts('b or l'),
  leaf: parts('l ee f'),
  seal: parts('s ee l'),
  peach: parts('p ee ch'),
  cheese: parts('ch ee z'),
  key: parts('k ee'),
  cow: parts('k ou'),
  door: parts('d or'),
  shoe: parts('sh oo'),
  whale: parts('w ai l'),
}

export const WORD_PARTS: Partial<Record<EmojiId, WordPart[]>> = {
  ...SHORT_WORDS,
  ...PAIR_WORDS,
  ...LONG_WORDS,
  ...HEARD_WORDS,
}

/** The sounds of a word that is spelled as it sounds, a letter at a time, or null for any other word. */
export function letterSoundsOf(picture: EmojiId): string[] | null {
  const word = SHORT_WORDS[picture] ?? LONG_WORDS[picture]
  return word && word.every((part) => part.letters.length === 1) ? word.map((part) => part.sound) : null
}

// ---------------------------------------------------------------- recordings

/** The recording of a sound, of a picture's name, and of a phrase. */
export const soundClip = (sound: string): string => `s-${sound}`
export const wordClip = (id: EmojiId): string =>
  `w-${emojiName(id)
    .replace(/ .*/, '')
    .replace(/[^a-z]/g, '')}`

/** What Twinkle says in the sound games, and before the Chinese ones. The words are here for captions and for tests; the voice is recorded. */
export const PHRASES = {
  catch: 'Catch the fish that says',
  this: 'This one says',
  find: 'Now find',
  new: 'Here is a new sound.',
  spy: 'I spy something that starts with',
  spytwo: 'I spy two things that start with',
  spyend: 'I spy something that ends with',
  starts: 'starts with',
  ends: 'ends with',
  more: 'One more!',
  robot: 'What is the robot saying?',
  read: 'Tap the letters, and read the word.',
  buschn: 'Who gets on the bus? The driver only speaks Chinese. Listen!',
  lanterns: 'Listen to the Chinese word, and tap its lantern.',
  dragon: 'Read the word, and find its picture. Then the dragon can dance!',
  listen: 'Listen again.',
  yes: 'Yes!',
  well: 'Well done!',
  gotit: 'You got it!',
  brilliant: 'Brilliant!',
  right: "That's right!",
} as const

export type PhraseId = keyof typeof PHRASES

export const phraseClip = (id: PhraseId): string => `p-${id}`
