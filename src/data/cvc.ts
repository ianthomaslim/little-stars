/**
 * Words of three letters and three sounds, for Word Wizard: a consonant, a
 * short vowel and a consonant, written just as they sound. One letter turns
 * many of them into each other: cat, hat, hot, pot.
 *
 * Most have a picture of their own here, kept apart from the picture library.
 * Some of them are drawn for this game, so that nothing else is seen first: a
 * pan without an egg in it, a pot without soup. The rest share one with the
 * other games.
 */
import type { Line } from '../lib/clips'
import { emojiUrl, type EmojiId } from './emoji'
import { soundIn } from './sounds'

const urls = import.meta.glob<string>('../assets/words/*.svg', { eager: true, query: '?url', import: 'default' })
const OWN: Record<string, string> = {}
for (const [path, url] of Object.entries(urls)) OWN[path.slice(path.lastIndexOf('/') + 1, -'.svg'.length)] = url

const SHARED = [
  'bag',
  'bat',
  'bed',
  'bin',
  'box',
  'bus',
  'cat',
  'cup',
  'dog',
  'fan',
  'fox',
  'hat',
  'leg',
  'nut',
  'pen',
  'pig',
  'run',
  'sun',
  'van',
  'web',
] as const satisfies readonly EmojiId[]
const shared = new Set<string>(SHARED)

/** The words with a picture. */
export const CVC_WORDS: readonly string[] = [...SHARED, ...Object.keys(OWN)].sort()

export const cvcPicture = (word: string): string => (shared.has(word) ? emojiUrl(word as EmojiId) : OWN[word])

/**
 * Names for the little monsters. They mean nothing, so they cannot be
 * guessed from a picture or known by heart: they have to be read. In each
 * row only one letter is different: the vowel, the first or the last.
 */
export const MONSTERS: readonly (readonly string[])[] = [
  ['zog', 'zig', 'zag'],
  ['mip', 'mep', 'mup'],
  ['bim', 'bem', 'bam'],
  ['vek', 'vok', 'vik'],
  ['lom', 'lum', 'lim'],
  ['tov', 'tiv', 'tev'],
  ['zub', 'wub', 'yub'],
  ['rix', 'nix', 'vix'],
  ['gup', 'wup', 'zup'],
  ['yav', 'mav', 'zav'],
  ['kem', 'vem', 'zem'],
  ['wug', 'wub', 'wuv'],
  ['pim', 'pib', 'piv'],
  ['sef', 'seb', 'sem'],
  ['tuz', 'tul', 'tuv'],
  ['hib', 'hig', 'hif'],
]
export const MONSTER_NAMES: readonly string[] = [...new Set(MONSTERS.flat())]

/** How the monster of this name looks, beside the others it is shown with: a number for its colour, its eyes and its horns. */
export function monsterLook(name: string, among: readonly string[] = [name]): number {
  const row = MONSTERS.findIndex((names) => among.every((one) => names.includes(one)))
  return row * 3 + MONSTERS[row].indexOf(name)
}

/** Letters that are heard as another one: the c of cat is a k. */
const HEARD: Record<string, string> = { c: 'k' }
export const soundOfLetter = (letter: string): string => HEARD[letter] ?? letter

export const VOWELS = ['a', 'e', 'i', 'o', 'u'] as const
/** The consonants that may stand in for the right one, at the front and at the end of a word. */
export const FIRSTS = [...'bcdfghjlmnprstvwz']
export const LASTS = [...'bdgmnpstx']

export const cvcClip = (word: string): string => `w-${word}`

/** The three sounds of a word, with this pause between them. */
export const cvcSounds = (word: string, gap: number): Line =>
  [...word].flatMap((letter, i) => {
    const sound = soundIn(soundOfLetter(letter), gap)
    return i === 0 ? [sound] : [gap, sound]
  })

/** The place of the one letter that is different in two words, or null when it is not just one. */
export function changed(a: string, b: string): number | null {
  const places = [0, 1, 2].filter((i) => a[i] !== b[i])
  return places.length === 1 ? places[0] : null
}
