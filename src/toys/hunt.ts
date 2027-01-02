/**
 * Go and Find: what Twinkle sends her to look for, and how she goes there. Nothing of it happens on the screen: the
 * treasures are in her own room.
 */
import type { EmojiId } from '../data/emoji'

/** How many treasures there are in one hunt. Then everything goes back to its place. */
export const TREASURES = 5

export type Seek = {
  id: string
  /** What she looks for: "something red". */
  what: string
  /** Its picture: a blob of colour, a shape, a letter, or things that are like it. */
  shows:
    { tint: string } | { shape: 'circle' | 'square' | 'long' } | { letter: string } | { things: readonly EmojiId[] }
}
const tint = (id: string, colour: string): Seek => ({ id, what: `something ${id}`, shows: { tint: colour } })
const like = (id: string, what: string, ...things: EmojiId[]): Seek => ({ id, what, shows: { things } })
const letter = (l: string): Seek => ({
  id: `letter-${l}`,
  what: `something that starts with ${l}`,
  shows: { letter: l },
})

export const SEEKS: readonly Seek[] = [
  // colours
  tint('red', '#ef4444'),
  tint('blue', '#3b82f6'),
  tint('yellow', '#facc15'),
  tint('green', '#22a55b'),
  tint('pink', '#f472b6'),
  tint('orange', '#fb923c'),
  tint('purple', '#9b5de5'),
  tint('white', '#ffffff'),
  tint('black', '#33304a'),
  // shapes and sizes
  { id: 'round', what: 'something round', shows: { shape: 'circle' } },
  { id: 'square', what: 'something square', shows: { shape: 'square' } },
  { id: 'long', what: 'something longer than your arm', shows: { shape: 'long' } },
  like('tiny', 'something smaller than your thumb', 'ladybug'),
  like('hand', 'something as big as your hand', 'hand'),
  like('head', 'something bigger than your head', 'balloon'),
  like('light', 'something as light as a feather', 'feather'),
  // what it feels like
  like('soft', 'something soft', 'teddy'),
  like('hard', 'something hard', 'rock'),
  like('cold', 'something that feels cold', 'snowflake'),
  like('smooth', 'something smooth', 'mirror'),
  // how many
  like('pair', 'two things that are the same', 'sock', 'sock'),
  like('three', 'three little things', 'gem', 'star', 'nut'),
  like('number', 'something with a number on it', 'clock'),
  // what it is for, and what it can do
  like('wear', 'something to wear', 'hat'),
  like('read', 'something to read', 'book'),
  like('noise', 'something that makes a noise', 'bell'),
  like('wheels', 'something with wheels', 'car'),
  like('opens', 'something that opens and closes', 'box'),
  like('animal', 'something with an animal on it', 'cat'),
  like('wood', 'something made of wood', 'tree'),
  like('paper', 'something made of paper', 'notebook'),
  like('buttons', 'something with buttons', 'shirt'),
  like('nice', 'something that smells nice', 'rose'),
  like('draw', 'something to draw with', 'crayon'),
  // the first sound of its name
  ...['B', 'C', 'P', 'S', 'T'].map(letter),
]

/** How she goes there. */
export type Way = { id: EmojiId; say: string }
export const WAYS: readonly Way[] = [
  { id: 'frog', say: 'Hop like a frog!' },
  { id: 'mouse', say: 'Tiptoe like a mouse!' },
  { id: 'elephant', say: 'Stomp like an elephant!' },
  { id: 'bird', say: 'Fly like a bird!' },
  { id: 'penguin', say: 'Waddle like a penguin!' },
  { id: 'cat', say: 'Creep like a cat!' },
  { id: 'horse', say: 'Gallop like a horse!' },
  { id: 'crab', say: 'Walk sideways like a crab!' },
  { id: 'snail', say: 'Go slowly, like a snail!' },
]

/** What kind of search it is: the colours are one kind, the letters another. Two of a kind do not follow each other. */
export const kindOf = ({ shows }: Seek): string =>
  'tint' in shows ? 'colour' : 'letter' in shows ? 'letter' : 'shape' in shows ? 'shape' : 'thing'

const MEMORY = 20

/** What comes out of the bag next: something else than in this hunt so far, and not another colour after a colour. */
export function nextSeek(rng: () => number, all: readonly string[]): Seek {
  // Who swaps card after card gets the first ones again some time.
  const had = all.slice(-MEMORY)
  const last = SEEKS.find(({ id }) => id === had.at(-1))
  const fresh = SEEKS.filter(
    (one) => !had.includes(one.id) && (!last || kindOf(last) === 'thing' || kindOf(one) !== kindOf(last)),
  )
  // The things are many: a colour, a shape and a letter are to have their turn as well.
  const kinds = [...new Set(fresh.map(kindOf))]
  const kind = rng() < 0.45 && kinds.includes('thing') ? 'thing' : kinds[Math.floor(rng() * kinds.length)]
  const own = fresh.filter((one) => kindOf(one) === kind)
  return own[Math.floor(rng() * own.length)]
}

export const nextWay = (rng: () => number, last: EmojiId | null): Way => {
  const other = WAYS.filter(({ id }) => id !== last)
  return other[Math.floor(rng() * other.length)]
}

/** What Twinkle does while she is away. */
export const PASTIMES = ['sleeps', 'reads', 'hums'] as const
export type Pastime = (typeof PASTIMES)[number]
