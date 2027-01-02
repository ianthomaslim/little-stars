/**
 * How the books of the bookshelf are written down. A page is a place, who and what is to be seen there, and its lines:
 *
 *   ['meadow', 'hare:run 30 88 44, tortoise 70 90 22 walk', 'Hare was gone.', 'hare: You are so slow!']
 *
 * A thing in the picture is its name, where the middle of its feet are and how high it is, all in hundredths of the
 * picture, and what it does. A name is one of the people of the book, a picture of the app or a thing from props.ts.
 * A `<` turns it round, `:` gives its pose and `/` what it has on. Later ones lie over earlier ones.
 *
 * In a book in Mandarin there is a space between the words, and the pinyin stands behind each, with _ for a
 * space in it: `老公公|lǎo_gōnggong 种|zhòng 萝卜。|luóbo`.
 */
import { EMOJI_IDS, emojiName, type EmojiId } from '../data/emoji'
import type { BackdropId } from './places'
import { isPose, isWho, type Outfit, type Pose, type Who } from './people'
import { isProp, PROP_NAMES, type PropId } from './props'

/** The voices of the books. Twinkle tells the story; everybody in it has another voice. */
export const VOICES = ['twinkle', 'deep', 'cheeky', 'old', 'small', 'kind', 'girl', 'gruff'] as const
export type VoiceId = (typeof VOICES)[number]

export type Someone = {
  /** What they are called when she taps them. */
  called: string
  art: Who | EmojiId | PropId
  voice: VoiceId
  wears?: Outfit
}

export const ACTS = [
  'hop',
  'sway',
  'walk',
  'run',
  'float',
  'bob',
  'shake',
  'spin',
  'snore',
  'pull',
  'blow',
  'twinkle',
  'grow',
  'fall',
  'swing',
] as const
export type Act = (typeof ACTS)[number]

export type Item = {
  /** The name it has in the book, for who is talking. */
  name: string
  /** What it is called when she taps it. */
  called: string
  pinyin?: string
  art: Who | EmojiId | PropId
  pose?: Pose
  wears?: Outfit
  x: number
  y: number
  size: number
  flip: boolean
  act?: Act
}
export type Line = {
  by: string | null
  voice: VoiceId
  text: string
  words: string[]
  /** In Mandarin, how each of the words is said. */
  pinyin?: string[]
}
export type Page = { place: BackdropId; items: Item[]; lines: Line[] }
/** Stories to be read to her, and the first books she reads herself. */
export type Row = 'stories' | 'first'
/** The language a book is in. */
export type Lang = 'en' | 'id' | 'zh'

export type Book = {
  id: string
  row: Row
  lang: Lang
  title: Line
  /** The colour of its cover. */
  colour: string
  cast: Record<string, Someone>
  cover: { place: BackdropId; items: Item[] }
  pages: Page[]
}

export type RawPage = readonly [place: BackdropId, items: string, ...lines: string[]]
export type RawBook = {
  id: string
  row?: Row
  lang?: Lang
  title: string
  colour: string
  cast: Record<string, Someone>
  /** What the other things in the pictures are called. Needed for a book that is not in English. */
  called?: Record<string, string>
  cover: readonly [place: BackdropId, items: string]
  pages: readonly RawPage[]
}

/** What stands on the last page. */
export const THE_END: Record<Lang, string> = { en: 'The End', id: 'Tamat', zh: '讲完了|jiǎng_wán_le' }

const PICTURES = new Set<string>(EMOJI_IDS)
export const isEmoji = (id: string): id is EmojiId => PICTURES.has(id)

/** A word and its pinyin. */
export function splitWord(word: string): [written: string, pinyin?: string] {
  const [written, pinyin] = word.split('|')
  return [written, pinyin?.replaceAll('_', ' ')]
}

function itemOf(text: string, { cast, called = {}, lang = 'en' }: RawBook): Item {
  const [what, x, y, size, act] = text.trim().split(/\s+/)
  const [, turned, name, , pose, , wears] = what.match(/^(<?)([a-z]+)(:([a-z]+))?(\/([a-z-]+))?$/) ?? []
  const one = cast[name]
  // A thing may be drawn in more ways than one: `nian:asleep` is the picture "nianasleep".
  const look = `${one?.art ?? name}${pose ?? ''}`
  const art = isProp(look) ? look : (one?.art ?? name)
  const known = art && (isWho(art) || isEmoji(art) || isProp(art))
  if (
    !known ||
    (pose && art !== look && !(isWho(art) && isPose(pose))) ||
    (act && !ACTS.includes(act as Act)) ||
    !Number(size)
  )
    throw Error(`not to be drawn: ${text}`)
  const ownName = one?.called ?? called[name]
  if (lang !== 'en' && !ownName) throw Error(`what is that called here? ${text}`)
  const [written, pinyin] = splitWord(ownName ?? (isProp(art) ? PROP_NAMES[art] : emojiName(art)))
  return {
    name,
    called: written,
    pinyin,
    art,
    pose: isWho(art) ? ((pose as Pose) ?? 'stand') : undefined,
    wears: (wears as Outfit | undefined) ?? one?.wears,
    x: Number(x),
    y: Number(y),
    size: Number(size),
    flip: turned === '<',
    act: act as Act | undefined,
  }
}

const itemsOf = (text: string, book: RawBook): Item[] =>
  text
    .split(',')
    .filter((one) => one.trim())
    .map((one) => itemOf(one, book))

/** Things in a picture that belongs to no book. */
export const itemsFrom = (text: string): Item[] =>
  itemsOf(text, { id: '', title: '', colour: '', cast: {}, cover: ['meadow', ''], pages: [] })

function lineOf(text: string, { cast, lang }: RawBook): Line {
  const [, by, said] = text.match(/^([a-z]+): (.+)$/) ?? []
  if (by && !cast[by]) throw Error(`who is that? ${text}`)
  const who = { by: by ?? null, voice: by ? cast[by].voice : 'twinkle' } as const
  const words = (said ?? text).split(' ')
  if (lang !== 'zh') return { ...who, text: said ?? text, words }
  const pairs = words.map(splitWord)
  return {
    ...who,
    text: pairs.map(([written]) => written).join(''),
    words: pairs.map(([written]) => written),
    pinyin: pairs.map(([, pinyin = '']) => pinyin),
  }
}

export function bookOf(raw: RawBook): Book {
  const { id, title, colour, cast, cover, pages, row = 'stories', lang = 'en' } = raw
  return {
    id,
    row,
    lang,
    colour,
    cast,
    title: lineOf(title, raw),
    cover: { place: cover[0], items: itemsOf(cover[1], raw) },
    pages: pages.map(([place, items, ...lines]) => ({
      place,
      items: itemsOf(items, raw),
      lines: lines.map((line) => lineOf(line, raw)),
    })),
  }
}

/** Stands for the name of the child who is reading (see named.ts). */
export const NAME = '{name}'

/** Only its letters, small: "Dig!" is "dig". */
export const bare = (word: string): string =>
  word.includes(NAME) ? NAME : word.replace(/[^\p{L}]/gu, '').toLowerCase()

/** Whatever is heard by itself in a book: every word, and in another language than English what things are called. */
export const heardAlone = (book: Book): string[] => {
  const things = [book.cover, ...book.pages].flatMap(({ items }) => items.map(({ called }) => called))
  const words = linesOf(book).flatMap((line) => line.words)
  const all = book.lang === 'en' ? words : [...words, ...things, splitWord(THE_END[book.lang])[0]]
  return [...new Set(all.map(bare))].filter(Boolean).sort()
}

/** Every line of a book in the order it is recorded: the title first, then page by page. */
export const linesOf = (book: Book): Line[] => [book.title, ...book.pages.flatMap(({ lines }) => lines)]

/** A short sign for a line and its voice: a recording made for another wording is out of date. */
export function signOf({ voice, text }: Line): string {
  let hash = 0x811c9dc5
  for (const letter of `${voice}|${text}`) hash = Math.imul(hash ^ letter.codePointAt(0)!, 0x01000193) >>> 0
  return hash.toString(36)
}

/** Where the lines of a page begin among all of the book. */
export const firstLine = (book: Book, page: number): number =>
  book.pages.slice(0, page).reduce((sum, { lines }) => sum + lines.length, 1)
