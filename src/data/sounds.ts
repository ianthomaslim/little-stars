/**
 * The sounds of the letters, and the words the sound games are made of.
 *
 * A sound is written here by the letters that make it: "s", "sh", "oa". The
 * same sound can have more than one spelling (c, k and ck), so each spelling
 * says which recording it is heard as. The recordings are in
 * src/assets/voice; scripts/voice makes them.
 */
import type { Line } from '../lib/clips'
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
 * apart. Then come sounds made by two letters, other ways to write those
 * sounds, and the magic e: the a and the e of cake (a_e) work together.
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
  taught([
    ['ay', 'crayon', 'ai'],
    ['ea', 'leaf', 'ee'],
    ['igh', 'bulb', 'ie'],
    ['ow', 'cow', 'ou'],
    ['ck', 'duck', 'k'],
    ['oy', 'boy', 'oi'],
    ['ir', 'bird', 'er'],
  ]),
  taught([
    ['a_e', 'cake', 'ai'],
    ['i_e', 'kite', 'ie'],
    ['o_e', 'bone', 'oa'],
  ]),
]

export const LETTER_SOUNDS: LetterSound[] = SOUND_SETS.flat()

export const BY_LETTERS: Record<string, LetterSound> = Object.fromEntries(LETTER_SOUNDS.map((l) => [l.letters, l]))

/** The capital letters, each with the sound and the picture of its small letter. Q goes with u, and is left out. */
export const CAPITALS: LetterSound[][] = SOUND_SETS.slice(0, 4).map((set) =>
  set.filter(({ letters }) => letters.length === 1).map((one) => ({ ...one, letters: one.letters.toUpperCase() })),
)

/** Sounds that can be written in more than one way, which she has met by then. */
export const TWO_WAYS: string[][] = [
  ['ai', 'ay', 'a_e'],
  ['ee', 'ea'],
  ['ie', 'igh', 'i_e'],
  ['oa', 'o_e'],
  ['ou', 'ow'],
  ['oi', 'oy'],
  ['er', 'ir'],
  ['c', 'k', 'ck'],
]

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
export function parts(spelled: string): WordPart[] {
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

/** Two consonants at the start or the end that the first long words do not have, and some with both. */
export const LONGER_WORDS: Partial<Record<EmojiId, WordPart[]>> = {
  hand: parts('h a n d'),
  flag: parts('f l a g'),
  plug: parts('p l u g'),
  clap: parts('c l a p'),
  swim: parts('s w i m'),
  brick: parts('b r i ck'),
  squid: parts('s qu i d'),
  skunk: parts('s k u n:ng k'),
  shrimp: parts('sh r i m p'),
}

/**
 * Words with a magic e: it says nothing itself, and the vowel before it says
 * its name. "a_e" is that vowel and the e with one letter between them, and is
 * heard where the vowel is.
 */
export const MAGIC_WORDS: Partial<Record<EmojiId, WordPart[]>> = {
  cake: parts('c a_e:ai k'),
  snake: parts('s n a_e:ai k'),
  wave: parts('w a_e:ai v'),
  kite: parts('k i_e:ie t'),
  slide: parts('s l i_e:ie d'),
  smile: parts('s m i_e:ie l'),
  nose: parts('n o_e:oa s:z'),
  rose: parts('r o_e:oa s:z'),
  bone: parts('b o_e:oa n'),
  globe: parts('g l o_e:oa b'),
}

/** More words of three sounds, for the games that are only listened to. */
export const MORE_WORDS: Partial<Record<EmojiId, WordPart[]>> = {
  bag: parts('b a g'),
  fan: parts('f a n'),
  leg: parts('l e g'),
  pen: parts('p e n'),
  bin: parts('b i n'),
  king: parts('k i ng'),
  wing: parts('w i ng'),
  rock: parts('r o ck'),
  cup: parts('c u p'),
  run: parts('r u n'),
}

export const WORD_PARTS: Partial<Record<EmojiId, WordPart[]>> = {
  ...SHORT_WORDS,
  ...PAIR_WORDS,
  ...LONG_WORDS,
  ...HEARD_WORDS,
  ...LONGER_WORDS,
  ...MAGIC_WORDS,
  ...MORE_WORDS,
}

/** Pictures whose names rhyme. "at" is only what the group is called: moon and spoon are "oon". */
export const RHYMES: Record<string, EmojiId[]> = {
  at: ['cat', 'hat', 'bat'],
  og: ['dog', 'frog'],
  oon: ['moon', 'spoon', 'balloon'],
  ouse: ['house', 'mouse'],
  ee: ['bee', 'tree', 'key'],
  ar: ['car', 'star', 'jar'],
  oat: ['goat', 'sailboat', 'coat'],
  ake: ['snake', 'cake'],
  ed: ['bed', 'bread'],
  air: ['bear', 'chair', 'pear'],
  ose: ['nose', 'rose'],
  uck: ['duck', 'truck'],
  ock: ['clock', 'rock', 'locked'],
  un: ['sun', 'run'],
  an: ['van', 'fan'],
  ing: ['king', 'ring', 'wing'],
  own: ['crown', 'clown'],
  ox: ['fox', 'box'],
  ag: ['flag', 'bag'],
  y: ['fly', 'pie', 'sky', 'eye'],
  ell: ['bell', 'shell'],
  ook: ['book', 'cook'],
  ail: ['snail', 'whale'],
}
const RHYME_OF: Partial<Record<EmojiId, string>> = Object.fromEntries(
  Object.entries(RHYMES).flatMap(([rhyme, pictures]) => pictures.map((id) => [id, rhyme])),
)
export const rhymeOf = (id: EmojiId): string => RHYME_OF[id] ?? ''

/** Words of three sounds with a short vowel between the two others. */
export const MIDDLES: Record<string, EmojiId[]> = {
  a: ['cat', 'bat', 'hat', 'van', 'bag', 'fan'],
  e: ['bed', 'bell', 'shell', 'leg', 'pen'],
  i: ['pig', 'fish', 'ship', 'chick', 'ring', 'king', 'wing', 'bin'],
  o: ['dog', 'locked', 'rock'],
  u: ['sun', 'bus', 'duck', 'nut', 'cup'],
}
export const middleSound = (id: EmojiId): string => WORD_PARTS[id]?.[1].sound ?? ''

/** Pictures by the two consonants their names start with. (tr and dr are left out: they are heard as chr and jr.) */
export const TWO_STARTS: Record<string, EmojiId[]> = {
  fr: ['frog'],
  st: ['star'],
  sn: ['snake', 'snail', 'snowman'],
  sp: ['spoon', 'spider', 'speaker'],
  sk: ['skunk', 'sky'],
  sl: ['slide', 'sled'],
  sw: ['swan', 'candy', 'swim'],
  cr: ['crab', 'crown', 'crayon', 'crocodile'],
  cl: ['clock', 'cloud', 'clown'],
  br: ['bread', 'broom', 'brick', 'broccoli'],
  fl: ['flag', 'sunflower', 'fly', 'flamingo'],
  gl: ['globe', 'glasses', 'glove'],
  gr: ['grapes'],
  pl: ['plant', 'plug'],
  pr: ['gift', 'princess'],
}
const TWO_START_OF: Partial<Record<EmojiId, string>> = Object.fromEntries(
  Object.entries(TWO_STARTS).flatMap(([start, pictures]) => pictures.map((id) => [id, start])),
)
export const twoStart = (id: EmojiId): string => TWO_START_OF[id] ?? ''
/** The two sounds themselves: the c of crab is heard as k. */
export const twoSounds = (start: string): [string, string] => [HEARD_AS[start[0]] ?? start[0], start[1]]

/** Words by how many sounds are heard in them. Left out: x and qu, which are two sounds in one, and tr and dr. */
export const SOUND_COUNTS: Record<number, EmojiId[]> = {
  2: ['bee', 'car', 'pie', 'cow', 'key', 'shoe', 'jar', 'door'],
  3: ['cat', 'dog', 'pig', 'bus', 'sun', 'hat', 'bed', 'fish', 'ship', 'sheep', 'duck', 'moon', 'book', 'goat', 'cake'],
  4: ['frog', 'crab', 'flag', 'hand', 'nest', 'tent', 'milk', 'snail', 'spoon', 'clock', 'cloud', 'snake', 'slide'],
}

/** The letters of a word in the order they are written, each with the part it belongs to: c, a, k, e of "c a_e k". */
export function lettersOf(word: readonly WordPart[]): { letters: string; part: number }[] {
  const out: { letters: string; part: number }[] = []
  /** The e of a vowel that has gone before, waiting for the letter between them. */
  let owed: { letters: string; part: number } | null = null
  word.forEach(({ letters }, part) => {
    const [first, last] = letters.split('_')
    out.push({ letters: first, part })
    if (owed) out.push(owed)
    owed = last ? { letters: last, part } : null
  })
  return out
}

/** How a word in parts is written: "cake". */
export const spelledOut = (word: readonly WordPart[]): string =>
  lettersOf(word)
    .map(({ letters }) => letters)
    .join('')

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
  twoways: 'Two different fish can make the same sound. Find them both!',
  spy: 'I spy something that starts with',
  spytwo: 'I spy two things that start with',
  spyend: 'I spy something that ends with',
  rhyme: 'I spy something that rhymes with',
  rhymes: 'rhymes with',
  middle: 'I spy something with this sound in the middle.',
  twostart: 'I spy something that starts with these two sounds.',
  count: 'How many sounds do you hear in',
  starts: 'starts with',
  ends: 'ends with',
  more: 'One more!',
  robot: 'What is the robot saying?',
  read: 'Tap the letters, and read the word.',
  readtwo: 'Read the two words.',
  magic: 'The e at the end is quiet. Listen!',
  change: 'Change one letter to make the word',
  which: 'Which letter has to change to make the word',
  build: 'Make the word',
  makes: 'That makes',
  spell: 'Read the magic word.',
  monster: 'Find the monster called',
  called: 'This little monster is called',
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

/** The pause between the sounds of a word: well apart, closer, and run together. */
export const GAPS = [430, 150, -40] as const

/** These have a second recording, shorter than the one for the sound by itself, to be run together with others. */
export const QUICK_SOUNDS = ['b', 'd', 'g', 'j', 'l', 'm', 'n', 'p', 'qu', 'r', 'v', 'w', 'y', 'z'] as const
const quick = new Set<string>(QUICK_SOUNDS)

/** The recording of a sound in a row of sounds with this pause between them. */
export const soundIn = (sound: string, gap: number): string =>
  gap <= GAPS[1] && quick.has(sound) ? `c-${sound}` : soundClip(sound)

/** Whether a part of a line is a single sound, and not a word, a phrase or a pause. */
export const isSound = (part: Line[number]): boolean => /^[sc]-/.test(String(part))

/** The sounds of a word, one after another, with this pause between them. */
export function sounds(word: readonly WordPart[], gap: number): Line {
  return word.flatMap((part, i) => (i === 0 ? [soundIn(part.sound, gap)] : [gap, soundIn(part.sound, gap)]))
}
