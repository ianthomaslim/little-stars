/**
 * Hide and Seek: Twinkle's friends hide in a room, a garden, a farmyard, and she hears where: "The mouse is under the
 * table." Searching anywhere is fun, because there is always something under a cloth, but listening is quicker. Later
 * she puts things away herself, tells Twinkle where somebody is, and reads where to look.
 *
 * All the rules and all the words are here. The things and the places at them are in src/data/hideThings.ts, what
 * they look like is in src/components.
 */
import { emojiName, oneOf, type EmojiId } from '../data/emoji'
import {
  COVER,
  GAP,
  GROUND,
  SAID,
  THING_IDS,
  WORDS,
  reachOf,
  thing,
  type Rect,
  type ThingId,
  type Tone,
  type Word,
} from '../data/hideThings'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const SCENE_IDS = ['playroom', 'kitchen', 'garden', 'farm', 'beach'] as const
export type SceneId = (typeof SCENE_IDS)[number]

export type Side = 'left' | 'right'

/** A thing that stands in the picture. */
export type Stand = {
  thing: ThingId
  /** How big, and how far from the middle of its quarter of the picture. */
  scale: number
  dx: number
  /** Drawn the other way round, so that there is room on its right. */
  flip?: boolean
  /** The side where somebody can be next to it. */
  room?: Side
  tone?: Tone
  /** Said before its name, where there are two of them. */
  which?: 'big' | 'small' | Tone
  /** Said after its name, where there are two alike. */
  side?: Side
}

/** Where the four quarters of the picture are, or the twelve places on the shelves. */
export type Layout = 'four' | 'sides' | 'pairs' | 'solo' | 'shelves'

/** Somewhere to be, in hundredths of its quarter of the picture: the middle of the feet, and how wide a cover is. */
export type Spot = {
  word: Word
  /** The thing it is at, by its place in the picture; the first of the two for "between". */
  at: number
  x: number
  y: number
  w: number
  /** "under the table" */
  phrase: string
}

export type Picture = {
  scene: SceneId
  layout: Layout
  stands: (Stand | null)[]
  spots: Spot[]
}

/** Something small and funny that is under a cloth where nobody hides. */
export const FINDS = [
  'sock',
  'ball',
  'chicken',
  'balloon',
  'trumpet',
  'bell',
  'robot',
  'butterfly',
  'popcorn',
  'banana',
  'car',
  'duck',
  'hat',
  'bubbles',
  'drum',
] as const satisfies readonly EmojiId[]
export type FindId = (typeof FINDS)[number]

type Task = Picture & {
  /** What it practises, so that it comes back while it is shaky. */
  key: string
  /** The first one with this mark is done together. */
  guide: string
  /** In the bubble. */
  text: string
  say: string
}

/** She hears or reads where somebody is, and looks there. */
export type SeekTask = Task & {
  kind: 'seek' | 'read'
  friend: EmojiId
  /** Which of the places it is. */
  right: number
  /** What is hidden at each of the others. */
  finds: (FindId | null)[]
  /** Said to help: which thing it is about, and then what to do there. */
  help: [string, string]
  done: string
  /** For reading: what is written on the sign. */
  sign?: string
}

export type Toy = { id: EmojiId; name: string; to: number }

/** She puts something where it belongs: one toy at a time, later three. */
export type PutTask = Task & {
  kind: 'put'
  toys: Toy[]
}

/** Twinkle cannot see, and she says where somebody is. */
export type TellTask = Task & {
  kind: 'tell'
  friend: EmojiId
  right: number
  /** The words to choose from: one for each of the places. */
  sentence: [before: string, after: string]
  done: string
}

export type HideTask = SeekTask | PutTask | TellTask

export const TASKS = 5

// ---------------------------------------------------------------- the words

const capital = (text: string) => text[0].toUpperCase() + text.slice(1)

/** "the table", "the big box", "the chair on the left" */
export function the(stand: Stand): string {
  const { name } = thing(stand.thing)
  return `the ${stand.which ? `${stand.which} ` : ''}${name}${stand.side ? ` on the ${stand.side}` : ''}`
}

/** What a thing is called, when it is touched and when help begins with it. */
export const thisIs = (stand: Stand): string => `This is ${the(stand)}.`

const FRIENDS: readonly EmojiId[] = ['mouse', 'cat', 'dog', 'rabbit', 'bear', 'pig', 'fox', 'frog', 'monkey', 'lion']
/** The friends whose names she can read. */
const READ_FRIENDS: readonly EmojiId[] = ['cat', 'dog', 'pig', 'fox', 'chicken']

/** The chicken is a hen where she reads, because that is a word she can sound out. */
const readName = (id: EmojiId): string => (id === 'chicken' ? 'hen' : emojiName(id))

/**
 * Who can be where. Every sentence has to be recorded, so each place has its own few friends, spread so that a place
 * is not known by who hides there.
 */
function friendsAt(word: Word, id: ThingId): EmojiId[] {
  const first = THING_IDS.indexOf(id) * 3 + WORDS.indexOf(word) * 4
  const easy = word === 'in' || word === 'on' || word === 'under'
  return (easy ? [first, first + 5] : [first]).map((n) => FRIENDS[n % FRIENDS.length])
}

function readersAt(word: Word, id: ThingId): EmojiId[] {
  const first = THING_IDS.indexOf(id) * 2 + WORDS.indexOf(word)
  return [first, first + 2].map((n) => READ_FRIENDS[n % READ_FRIENDS.length])
}

const TOYS: readonly { id: EmojiId; name: string }[] = [
  { id: 'ball', name: 'ball' },
  { id: 'apple', name: 'apple' },
  { id: 'teddy', name: 'teddy' },
  { id: 'car', name: 'car' },
  { id: 'hat', name: 'hat' },
  { id: 'duck', name: 'duck' },
  { id: 'drum', name: 'drum' },
  { id: 'book', name: 'book' },
]

/** In the same way each place has two toys that may go there. */
function toysAt(word: Word, id: ThingId) {
  const first = THING_IDS.indexOf(id) * 3 + WORDS.indexOf(word) * 5
  return [first, first + 3].map((n) => TOYS[n % TOYS.length])
}

const whereIs = (name: string, spot: Spot): string => `The ${name} is ${spot.phrase}.`
const thatIs = (spot: Spot): string => `That is ${spot.phrase}.`
const lookThere = (spot: Spot): string => `Look ${spot.phrase}.`
const putThere = (toy: Toy, spots: readonly Spot[]): string => `Put the ${toy.name} ${spots[toy.to].phrase}.`

/** What came out instead: "A chicken!", "Socks!" */
export const findSay = (id: FindId): string => `${capital(oneOf(id))}!`

/** Where she looked, and where to look. */
export const wrongSeek = (task: SeekTask, spot: number): string =>
  `${thatIs(task.spots[spot])} ${task.sign ?? task.text}`

/** Something is not where it belongs yet. */
export const wrongPut = (task: PutTask, toy: number, spot: number): string =>
  `${thatIs(task.spots[spot])} ${putThere(task.toys[toy], task.spots)}`

export const putSay = (task: PutTask, toy: number): string => putThere(task.toys[toy], task.spots)

/** Everything is where it belongs; and what is missing until then. */
export const TIDIED = 'Everything is in its place. Well done!'
export const STILL_WAITING = 'Something is still waiting to be put away.'
/** It only has to be handed in. */
export const TAP_GREEN = 'Now tap the green button.'
/** The toy is hidden well, and now the one who has to look opens her eyes. */
export const TWINKLE_LOOKS = 'Yes! Now Twinkle looks for it. There it is!'

/** Twinkle has looked where she was sent. */
export const NOBODY = 'Nobody is here.'
export const wrongTell = (task: TellTask, spot: number): string => `${thatIs(task.spots[spot])} ${NOBODY}`

// ------------------------------------------------------------ the geometry

/** Where a point of a thing is in the picture. */
const across = (stand: Stand, x: number): number => 50 + stand.dx + stand.scale * (stand.flip ? 50 - x : x - 50)
const down = (stand: Stand, y: number): number => GROUND + stand.scale * (y - GROUND)

/** What a thing takes up in its quarter of the picture. */
export function bodyOf(stand: Stand): Rect {
  const [left, top, right, bottom] = thing(stand.thing).body
  const [a, b] = [across(stand, left), across(stand, right)]
  return [Math.min(a, b), down(stand, top), Math.max(a, b), down(stand, bottom)]
}

/** A place at a thing, as the thing stands in the picture. */
function spotAt(stands: readonly (Stand | null)[], at: number, word: Word): Spot {
  const stand = stands[at]
  const nook = stand && thing(stand.thing).nooks[word]
  if (!stand || !nook) throw new Error(`nobody can be ${word} this`)
  const { body, foot = [body[0], body[2]] } = thing(stand.thing)
  const w = Math.min(COVER.w, nook.wide ? nook.wide * stand.scale : COVER.w)
  const ends = foot.map((x) => across(stand, x))
  const x =
    word !== 'next'
      ? across(stand, nook.x)
      : stand.room === 'left'
        ? Math.min(...ends) - GAP - COVER.w / 2
        : Math.max(...ends) + GAP + COVER.w / 2
  return { word, at, x, y: down(stand, nook.y), w, phrase: `${SAID[word]} ${the(stand)}` }
}

/** Between two things that stand side by side: in the middle of a place of its own. */
const between = (stands: readonly (Stand | null)[], at: number): Spot => ({
  word: 'between',
  at,
  x: 50,
  y: GROUND,
  w: COVER.w,
  phrase: `between ${the(stands[at]!)} and ${the(stands[at + 1]!)}`,
})

export const heightOf = (spot: Spot): number => (spot.w * COVER.h) / COVER.w

/**
 * Under something, in a doorway, below the leaves of a tree and up in the air there is only room to sit. The tree house
 * has a window to look out of.
 */
const DOORS: readonly ThingId[] = ['tent', 'barn', 'hut']
export function poseAt(stand: Stand | null, word: Word): 'stand' | 'sit' | 'window' {
  if (word === 'under' || word === 'above' || word === 'below') return 'sit'
  if (word === 'in' && stand?.thing === 'treehouse') return 'window'
  if (word === 'in' && stand && DOORS.includes(stand.thing)) return 'sit'
  return word === 'behind' && stand?.thing === 'tree' ? 'sit' : 'stand'
}

/** What can be tapped for a place: the cover with a little around it, and never less than a finger needs. */
export function tapOf(spot: Spot): Rect {
  const w = Math.max(spot.w, 30)
  const h = Math.max(heightOf(spot) + 2, 29)
  return [spot.x - w / 2, spot.y - h, spot.x + w / 2, spot.y + 1]
}

const overlap = (a: Rect, b: Rect): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]

/** Two places that cannot be in one picture. */
function clash(a: Spot, b: Spot, stands: readonly (Stand | null)[]): boolean {
  if (a.at !== b.at) {
    // Side by side on a wide screen: two who peep out towards each other would look as if they were together.
    const peeping = a.word === 'behind' && b.word === 'behind'
    return peeping && Math.min(a.at, b.at) === 1 && Math.max(a.at, b.at) === 2
  }
  // A box is open or shut.
  if (stands[a.at]?.thing === 'box' && (a.word === 'in') !== (b.word === 'in')) return true
  return overlap(tapOf(a), tapOf(b))
}

/** A thing made to fit between two lines of its quarter, in the middle of them. */
function fit(id: ThingId, low: number, high: number, more: Partial<Stand> = {}, size = 1): Stand {
  const [left, , right] = thing(id).body
  const scale = Math.min(1, (high - low) / (right - left)) * size
  return { thing: id, scale, dx: (low + high) / 2 - 50 - scale * ((left + right) / 2 - 50), ...more }
}

/**
 * One of two things with somebody between them, on this side of them. It keeps close, but none of its handles gets in
 * the way, or sticks out of the picture on the other side.
 */
function oneSide(id: ThingId, scene: SceneId, side: Side): Stand {
  const [left, right] = reachOf(id, scene === 'kitchen')
  const scale = Math.min(1, 74 / (right - left))
  return { thing: id, scale, dx: side === 'left' ? 26 - scale * (right - 50) : -26 - scale * (left - 50) }
}

/** On a shelf, one of four side by side: neither its handles nor its flaps get to the next one, or over the edge. */
function shelved(id: ThingId, scene: SceneId): Stand {
  const [left, right] = reachOf(id, scene === 'kitchen', true)
  const scale = Math.min(1, 63 / (right - left))
  return { thing: id, scale, dx: -scale * ((left + right) / 2 - 50) }
}

/** How far whoever is behind it peeps out on the right. */
const peepsTo = (id: ThingId): number => thing(id).nooks.behind?.x ?? thing(id).body[2] - COVER.w / 2

/**
 * At the edge of the picture, with room for somebody next to it on the outside. Whoever is behind it peeps out on the
 * other side, so the two are never taken for each other.
 */
function outer(id: ThingId, room: Side, more: Partial<Stand> = {}): Stand {
  const { body, foot = [body[0], body[2]] } = thing(id)
  const free = COVER.w + GAP + 1
  const scale = Math.min(1, (100 - free) / (body[2] - foot[0]), (110 - COVER.w / 2 - free) / (peepsTo(id) - foot[0]))
  const dx = free - (50 + scale * (foot[0] - 50))
  return { thing: id, scale, dx: room === 'left' ? dx : -dx, flip: room === 'right', room, ...more }
}

/** In the middle of the picture: whoever is behind it peeps out, and does not get in the way of its neighbour. */
function inner(id: ThingId, flip = false, more: Partial<Stand> = {}, size = 1): Stand {
  const [left, , right] = thing(id).body
  const reach = Math.max(right, peepsTo(id) + COVER.w / 2)
  const scale = Math.min(1, 72 / (right - left), (101 - 14 - COVER.w / 2) / (peepsTo(id) - left)) * size
  const most = 101 - COVER.w / 2 - (50 + scale * (peepsTo(id) - 50))
  const least = 14 - (50 + scale * (left - 50))
  const dx = Math.max(least, Math.min(most, 50 - (50 + scale * ((left + reach) / 2 - 50))))
  return { thing: id, scale, dx: flip ? -dx : dx, flip, ...more }
}

// ------------------------------------------------------------ the pictures

type Twins = readonly [ThingId, readonly Word[]]

type Place = {
  /** To be on and under. */
  flat: readonly ThingId[]
  /** To be in. The first is what the place is known by, and always there. */
  deep: readonly ThingId[]
  /** To be behind, in front of and next to. */
  solid: readonly ThingId[]
  /** High up, to be above and below. */
  high: readonly ThingId[]
  /** To be between. */
  pairs: readonly (readonly [ThingId, ThingId])[]
  /** A big one and a small one, a red one and a blue one, one on the left and one on the right. There is no room
   * under a small table. */
  sizes: readonly Twins[]
  colours: readonly Twins[]
  sides: readonly Twins[]
  /** What stands on the shelves. */
  shelf: readonly ThingId[]
  /** To put things away: the first with room all around it. */
  tidy: readonly [ThingId, ThingId, ThingId, ThingId]
  /** Things whose names she can read. */
  read: readonly ThingId[]
}

const PLACES: Record<SceneId, Place> = {
  playroom: {
    flat: ['table', 'bed', 'chair'],
    deep: ['box', 'basket', 'tent', 'bag'],
    solid: ['sofa', 'box', 'tent', 'cupboard'],
    high: ['window', 'clock', 'picture'],
    pairs: [
      ['bed', 'chair'],
      ['box', 'basket'],
      ['table', 'sofa'],
    ],
    sizes: [
      ['box', ['in']],
      ['table', ['on']],
      ['basket', ['in']],
    ],
    colours: [
      ['chair', ['on', 'under']],
      ['tent', ['in']],
      ['bag', ['in']],
    ],
    sides: [
      ['box', ['in']],
      ['chair', ['on', 'under']],
      ['basket', ['in']],
    ],
    shelf: ['box', 'basket', 'bucket'],
    tidy: ['sofa', 'table', 'basket', 'chair'],
    read: ['bed', 'box', 'bag', 'mat'],
  },
  kitchen: {
    flat: ['table', 'chair'],
    deep: ['pot', 'basket', 'box', 'tub'],
    solid: ['fridge', 'cupboard', 'oven', 'box'],
    high: ['window', 'clock', 'lamp'],
    pairs: [
      ['fridge', 'table'],
      ['pot', 'basket'],
      ['oven', 'chair'],
    ],
    sizes: [
      ['pot', ['in']],
      ['basket', ['in']],
      ['table', ['on']],
    ],
    colours: [
      ['chair', ['on', 'under']],
      ['pot', ['in']],
      ['tub', ['in']],
    ],
    sides: [
      ['pot', ['in']],
      ['chair', ['on', 'under']],
      ['basket', ['in']],
    ],
    shelf: ['pot', 'basket', 'box'],
    tidy: ['fridge', 'table', 'pot', 'chair'],
    read: ['pot', 'box', 'bag', 'mat'],
  },
  garden: {
    flat: ['bench', 'table'],
    deep: ['treehouse', 'pot', 'basket', 'tub'],
    solid: ['tree', 'bush', 'tent', 'rock'],
    high: ['birdhouse', 'kite'],
    pairs: [
      ['tree', 'bush'],
      ['bench', 'pot'],
      ['tent', 'tub'],
    ],
    sizes: [
      ['tree', ['behind']],
      ['pot', ['in']],
      ['bush', ['behind']],
    ],
    colours: [
      ['pot', ['in']],
      ['tent', ['in']],
      ['tub', ['in']],
    ],
    sides: [
      ['tree', ['behind']],
      ['pot', ['in']],
      ['bush', ['behind']],
    ],
    shelf: ['pot', 'basket', 'bucket'],
    tidy: ['tree', 'treehouse', 'pot', 'bench'],
    read: ['pot', 'log', 'tub', 'box'],
  },
  farm: {
    flat: ['cart', 'bench'],
    deep: ['barn', 'barrel', 'tub', 'basket'],
    solid: ['barn', 'hay', 'tree', 'barrel'],
    high: ['birdhouse', 'flag'],
    pairs: [
      ['barn', 'hay'],
      ['cart', 'tree'],
      ['barrel', 'tub'],
    ],
    sizes: [
      ['barrel', ['in']],
      ['tree', ['behind']],
      ['basket', ['in']],
    ],
    colours: [
      ['cart', ['on', 'under']],
      ['tub', ['in']],
      ['bucket', ['in']],
    ],
    sides: [
      ['barrel', ['in']],
      ['tree', ['behind']],
      ['basket', ['in']],
    ],
    shelf: ['bucket', 'basket', 'box'],
    tidy: ['hay', 'cart', 'barrel', 'tub'],
    read: ['hut', 'tub', 'log', 'box'],
  },
  beach: {
    flat: ['chair', 'bench'],
    deep: ['boat', 'bucket', 'bag', 'hut'],
    solid: ['castle', 'rock', 'hut', 'tent'],
    high: ['kite', 'flag'],
    pairs: [
      ['castle', 'bucket'],
      ['boat', 'chair'],
      ['hut', 'umbrella'],
    ],
    sizes: [
      ['bucket', ['in']],
      ['rock', ['behind']],
      ['boat', ['in']],
    ],
    colours: [
      ['umbrella', ['under']],
      ['chair', ['on', 'under']],
      ['bucket', ['in']],
    ],
    sides: [
      ['bucket', ['in']],
      ['rock', ['behind']],
      ['chair', ['on', 'under']],
    ],
    shelf: ['bucket', 'basket', 'box'],
    tidy: ['rock', 'chair', 'boat', 'bucket'],
    read: ['hut', 'log', 'bag', 'tub'],
  },
}

/** The tall ones stand at the back, where they hide nothing. */
function tallBehind(rng: Rng, ids: readonly ThingId[]): ThingId[] {
  const sorted = [...ids].sort((a, b) => thing(a).body[1] - thing(b).body[1])
  return [...shuffle(rng, sorted.slice(0, 2)), ...shuffle(rng, sorted.slice(2))]
}

/** Every place at the things in a picture for these words. */
function placesAt(stands: readonly (Stand | null)[], words: readonly Word[]): Spot[] {
  return stands.flatMap((stand, at) =>
    stand
      ? words
          .filter((word) => thing(stand.thing).nooks[word] && (word !== 'next' || stand.room))
          .map((word) => spotAt(stands, at, word))
      : [],
  )
}

/**
 * The places for one question: the right one, its twin if there are two of a kind, then another place at the same
 * thing and the same place at another thing, so that both words have to be heard, and then any. They are shown in the
 * order of the picture.
 */
function around(
  rng: Rng,
  target: Spot,
  all: readonly Spot[],
  count: number,
  stands: readonly (Stand | null)[],
  twin?: Spot,
): Spot[] {
  const others = shuffle(
    rng,
    all.filter((spot) => spot.phrase !== target.phrase),
  )
  const near = [
    twin,
    others.find((spot) => spot.at === target.at && !clash(spot, target, stands)),
    others.find((spot) => spot.word === target.word && !clash(spot, target, stands)),
  ].filter((spot) => spot !== undefined)
  const chosen = [target]
  for (const spot of [...near, ...others]) {
    if (chosen.length >= count) break
    if (!chosen.includes(spot) && !chosen.some((one) => clash(one, spot, stands))) chosen.push(spot)
  }
  return all.filter((spot) => chosen.includes(spot))
}

/** Prefers what has not come up in this round. */
function fresh<T>(rng: Rng, options: readonly T[], used: ReadonlySet<string>, name: (option: T) => string): T {
  const open = options.filter((option) => !used.has(name(option)))
  return pick(rng, open.length > 0 ? open : options)
}

// --------------------------------------------------------------- the levels

/** What has come up in a round: places, friends and toys. */
type Used = Set<string>

/** How many places there are to look, from the first question of a round to the last. */
const MANY = [4, 5, 5, 6, 6]

const keyOf = (what: string): string => `pos:${what}`

function seek(
  rng: Rng,
  used: Used,
  picture: Picture,
  target: Spot,
  more: { key: string; guide: string; friend: EmojiId; ask: string; help: string; done: string },
): SeekTask {
  const { key, guide, friend, ask, help, done } = more
  used.add(target.phrase)
  used.add(friend)
  const right = picture.spots.findIndex((spot) => spot.phrase === target.phrase)
  const finds = sample(rng, FINDS, picture.spots.length)
  return {
    ...picture,
    kind: 'seek',
    key,
    guide,
    text: ask,
    say: `${ask} Find the ${emojiName(friend)}!`,
    friend,
    right,
    finds: finds.map((find, i) => (i === right ? null : find)),
    help: [help, `${ask} Tap here.`],
    done,
  }
}

/** "The mouse is under the table." */
function seekFriend(rng: Rng, used: Used, picture: Picture, target: Spot, guide: string, friends: EmojiId[]) {
  const friend = fresh(rng, friends, used, (id) => id)
  const ask = whereIs(emojiName(friend), target)
  return seek(rng, used, picture, target, {
    key: keyOf(target.word),
    guide,
    friend,
    ask,
    help: thisIs(picture.stands[target.at]!),
    done: `Yes! ${ask}`,
  })
}

/** "Look in the big box." Anybody can be there. */
function seekThere(rng: Rng, used: Used, picture: Picture, target: Spot, key: string, guide: string, help: string) {
  const friend = fresh(rng, FRIENDS, used, (id) => id)
  return seek(rng, used, picture, target, {
    key: keyOf(key),
    guide,
    friend,
    ask: lookThere(target),
    help,
    done: `${thatIs(target)} You found the ${emojiName(friend)}!`,
  })
}

type Make = (rng: Rng, scene: SceneId, weigh: Weigh) => HideTask[]

const words = <T extends string>(rng: Rng, pool: readonly T[], weigh: Weigh, prefix = ''): T[] =>
  chooseRound(rng, pool, (word) => weigh(keyOf(prefix + word)), TASKS)

/** The place at a thing with a friend who has not hidden yet, if there is one. */
function target(rng: Rng, used: Used, options: readonly Spot[], stands: readonly (Stand | null)[]): Spot {
  const free = options.filter((spot) => friendsAt(spot.word, stands[spot.at]!.thing).some((id) => !used.has(id)))
  return fresh(rng, free.some((spot) => !used.has(spot.phrase)) ? free : options, used, (spot) => spot.phrase)
}

/** 1. in, on, under */
const first: Make = (rng, scene, weigh) => {
  const { flat, deep } = PLACES[scene]
  const ids = [...sample(rng, flat, 2), deep[0], ...sample(rng, deep.slice(1), 1)]
  const stands = tallBehind(rng, ids).map((id) => fit(id, 4, 96))
  const all = placesAt(stands, ['in', 'on', 'under'])
  const used: Used = new Set()
  return words(rng, ['in', 'on', 'under'], weigh).map((word, i) => {
    const right = target(
      rng,
      used,
      all.filter((spot) => spot.word === word),
      stands,
    )
    const picture: Picture = { scene, layout: 'four', stands, spots: around(rng, right, all, MANY[i], stands) }
    return seekFriend(rng, used, picture, right, 'hide', friendsAt(right.word, stands[right.at]!.thing))
  })
}

/** 2. behind, in front of, next to */
const second: Make = (rng, scene, weigh) => {
  const [a, b, c, d] = tallBehind(rng, sample(rng, PLACES[scene].solid, 4))
  const stands = [outer(a, 'left'), inner(b), inner(c, true), outer(d, 'right')]
  const all = placesAt(stands, ['behind', 'front', 'next'])
  const used: Used = new Set()
  return words(rng, ['behind', 'front', 'next'], weigh).map((word, i) => {
    const right = target(
      rng,
      used,
      all.filter((spot) => spot.word === word),
      stands,
    )
    const picture: Picture = { scene, layout: 'four', stands, spots: around(rng, right, all, MANY[i], stands) }
    return seekFriend(rng, used, picture, right, 'hide-behind', friendsAt(right.word, stands[right.at]!.thing))
  })
}

const PUT_WORDS = ['in', 'on', 'under', 'behind', 'front', 'next'] as const satisfies readonly Word[]

/** The things to put away in: the first at the edge, with room around it. */
function tidyRoom(scene: SceneId): Stand[] {
  const [a, b, c, d] = PLACES[scene].tidy
  return [outer(a, 'left'), fit(b, 14, 98), fit(c, 6, 94), fit(d, 6, 94)]
}

function toyFor(rng: Rng, used: Used, stands: readonly (Stand | null)[], spot: Spot, not: readonly string[] = []) {
  const toys = toysAt(spot.word, stands[spot.at]!.thing).filter((toy) => !not.includes(toy.name))
  return toys.length > 0 ? fresh(rng, toys, used, (toy) => toy.name) : null
}

/** 3. She puts something there herself. */
const third: Make = (rng, scene, weigh) => {
  const stands = tidyRoom(scene)
  const all = placesAt(stands, PUT_WORDS)
  const used: Used = new Set()
  return words(rng, PUT_WORDS, weigh).map((word, i) => {
    const right = fresh(
      rng,
      all.filter((spot) => spot.word === word),
      used,
      (spot) => spot.phrase,
    )
    const spots = around(rng, right, all, MANY[i], stands)
    const toy = toyFor(rng, used, stands, right)!
    used.add(right.phrase)
    used.add(toy.name)
    const toys = [{ ...toy, to: spots.indexOf(right) }]
    const ask = putThere(toys[0], spots)
    return {
      kind: 'put',
      key: keyOf(word),
      guide: 'hide-put',
      text: ask,
      say: ask,
      scene,
      layout: 'four',
      stands,
      spots,
      toys,
    }
  })
}

/** 4. between, above, below */
const fourth: Make = (rng, scene, weigh) => {
  const place = PLACES[scene]
  const used: Used = new Set()
  const [h1, h2] = sample(rng, place.high, 2)
  const flats = sample(rng, place.flat, 2)
  return words(rng, ['between', 'above', 'below'], weigh).map((word, i) => {
    if (word === 'between') {
      const name = (pair: readonly ThingId[]) => pair.join()
      const one = fresh(rng, place.pairs, used, name)
      const two = pick(
        rng,
        place.pairs.filter((pair) => pair !== one),
      )
      used.add(name(one))
      const pairs = shuffle(rng, [one, two])
      const stands = pairs.flatMap(([a, b]) => [oneSide(a, scene, 'left'), oneSide(b, scene, 'right')])
      const middle = [between(stands, 0), between(stands, 2)]
      const right = middle[pairs.indexOf(one)]
      // The other places are on, in or under things: never next to one, because between two is next to both.
      const all = [...middle, ...placesAt(stands, ['in', 'on', 'under'])]
      const picture: Picture = { scene, layout: 'pairs', stands, spots: around(rng, right, all, MANY[i] - 1, stands) }
      return seekFriend(rng, used, picture, right, 'hide-between', friendsAt('between', one[0]))
    }
    const stands = [fit(h1, 10, 90), fit(h2, 10, 90), ...flats.map((id) => fit(id, 4, 96))]
    const up = placesAt(stands.slice(0, 2), ['above', 'below'])
    // Above the bed is also below the window: so it is either about what is high up, or about what stands in front.
    const low = placesAt([null, null, ...stands.slice(2)], ['above', 'on', 'under'])
    const options = [...up, ...low].filter((spot) => spot.word === word)
    const right = target(rng, used, options, stands)
    const all = right.at < 2 ? up : low
    const picture: Picture = { scene, layout: 'four', stands, spots: around(rng, right, all, MANY[i], stands) }
    return seekFriend(rng, used, picture, right, 'hide-between', friendsAt(right.word, stands[right.at]!.thing))
  })
}

/** Behind something there has to be room to peep out. */
const roomy = (id: ThingId, spots: readonly Word[], more: Partial<Stand>, size = 1): Stand =>
  spots.includes('behind') ? inner(id, false, more, size) : fit(id, 8, 92, more, size)

/** The same place at the other one of the two. */
const twinOf = (spot: Spot, all: readonly Spot[], stands: readonly Stand[]) =>
  all.find((one) => one.at !== spot.at && one.word === spot.word && stands[one.at].thing === stands[spot.at].thing)

/** What each of the two colours is for a thing. */
const COLOURS: Partial<Record<ThingId, readonly [Tone, Tone]>> = {
  tent: ['yellow', 'blue'],
  tub: ['yellow', 'blue'],
  bucket: ['yellow', 'red'],
}
const SMALL = 0.62

/** 5. Two of a kind: the big one or the small one, the red one or the blue one. */
const fifth: Make = (rng, scene, weigh) => {
  const { sizes, colours } = PLACES[scene]
  const used: Used = new Set()
  return words(rng, ['size', 'colour'], weigh).map((what, i) => {
    const name = ([id]: Twins) => `twins ${id}`
    const size = fresh(rng, sizes, used, name)
    const colour = fresh(
      rng,
      colours.filter(([id]) => id !== size[0]),
      used,
      name,
    )
    used.add(name(size)).add(name(colour))
    const [one, two] = COLOURS[colour[0]] ?? ['red', 'blue']
    const pairs = shuffle(rng, [
      shuffle(rng, [roomy(size[0], size[1], { which: 'big' }), roomy(size[0], size[1], { which: 'small' }, SMALL)]),
      shuffle(rng, [
        roomy(colour[0], colour[1], { which: one, tone: one }, 0.9),
        roomy(colour[0], colour[1], { which: two, tone: two }, 0.9),
      ]),
    ])
    const stands = pairs.flat()
    const all = stands.flatMap((stand, at) =>
      placesAt(
        stands.map((s) => (s === stand ? s : null)),
        stand.thing === size[0] ? size[1] : colour[1],
      ).map((spot) => ({ ...spot, at })),
    )
    const about = what === 'size' ? size[0] : colour[0]
    const right = fresh(
      rng,
      all.filter((spot) => stands[spot.at].thing === about),
      used,
      (spot) => spot.phrase,
    )
    const spots = around(rng, right, all, MANY[i], stands, twinOf(right, all, stands))
    const picture: Picture = { scene, layout: 'four', stands, spots }
    return seekThere(rng, used, picture, right, what, 'hide-which', thisIs(stands[right.at]))
  })
}

/** What helps to tell left from right: her own hands are in the picture. */
export const LEFT_HELP = 'Your left hand makes an L.'

/** 6. left and right */
const sixth: Make = (rng, scene, weigh) => {
  const { sides } = PLACES[scene]
  const used: Used = new Set()
  return words(rng, ['left', 'right'], weigh).map((side, i) => {
    const pairs = sample(rng, sides, 2)
    // Both on the left first, then both on the right: a picture with a left half and a right half.
    const stands = pairs.flatMap(([id, at]) => [roomy(id, at, { side: 'left' }), roomy(id, at, { side: 'right' })])
    const all = stands.flatMap((stand, at) =>
      placesAt(
        stands.map((s) => (s === stand ? s : null)),
        pairs[at < 2 ? 0 : 1][1],
      ),
    )
    const right = fresh(
      rng,
      all.filter((spot) => stands[spot.at].side === side),
      used,
      (spot) => spot.phrase,
    )
    const spots = around(rng, right, all, MANY[i], stands, twinOf(right, all, stands))
    const picture: Picture = { scene, layout: 'sides', stands, spots }
    return seekThere(rng, used, picture, right, side, 'hide-side', LEFT_HELP)
  })
}

export const SHELVES = ['top', 'middle', 'bottom'] as const
export const ORDER = ['first', 'second', 'third', 'last'] as const
/** A row is counted aloud, one word at a time, as far as the one that is meant. */
export const COUNT_ALONG = 'Count from the left.'
export const countSay = (at: number): string => `${capital(ORDER[at])}.`

/** On a shelf, counted from the left: "in the second pot from the left". */
const inRow = (stands: readonly (Stand | null)[], at: number): Spot => ({
  ...spotAt(stands, at, 'in'),
  phrase: `in the ${ORDER[at % 4]} ${thing(stands[at]!.thing).name} from the left`,
})
const onShelf = (at: number): Spot => ({
  word: 'on',
  at,
  x: 50,
  y: GROUND,
  w: COVER.w,
  phrase: `on the ${SHELVES[Math.floor(at / 4)]} shelf`,
})

/** 7. Shelves: top, middle and bottom, and first to last from the left. The last question of a round has both. */
const seventh: Make = (rng, scene, weigh) => {
  const { shelf } = PLACES[scene]
  const used: Used = new Set()
  return words(rng, [...SHELVES, ...ORDER], weigh).map((what, i) => {
    const row = (SHELVES as readonly string[]).indexOf(what)
    const both = i === TASKS - 1
    if (row >= 0 && !both) {
      // One place on each shelf. Where, does not matter.
      const spots = SHELVES.map((_, r) => onShelf(r * 4 + Math.floor(rng() * 4)))
      const picture: Picture = { scene, layout: 'shelves', stands: Array.from({ length: 12 }, () => null), spots }
      return seekThere(rng, used, picture, spots[row], what, 'hide-shelf', `This is the ${what} shelf.`)
    }
    const one = pick(rng, shelf)
    const kinds = both ? [one, one, one] : shuffle(rng, shelf)
    const stands = kinds.flatMap((id) => ORDER.map(() => shelved(id, scene)))
    const spots = stands.map((_, at) => inRow(stands, at))
    const r = row >= 0 ? row : Math.floor(rng() * 3)
    const at = r * 4 + (row >= 0 ? Math.floor(rng() * 4) : (ORDER as readonly string[]).indexOf(what))
    const picture: Picture = { scene, layout: 'shelves', stands, spots }
    if (!both) return seekThere(rng, used, picture, spots[at], what, 'hide-shelf', COUNT_ALONG)
    // All pots alike: which shelf has to be said as well.
    const level = onShelf(r * 4)
    const task = seekThere(rng, used, picture, spots[at], what, 'hide-shelf', `This is the ${SHELVES[r]} shelf.`)
    const ask = `${lookThere(level)} ${task.text}`
    return {
      ...task,
      right: at,
      finds: spots.map((_, k) => (k === at ? null : FINDS[(k + at) % FINDS.length])),
      text: ask,
      say: `${ask} Find the ${emojiName(task.friend)}!`,
      help: [task.help[0], `${ask} Tap here.`],
      spots: spots.map((spot, k) => (Math.floor(k / 4) === r ? spot : { ...onShelf(k), ...where(spot) })),
    }
  })
}

/** Where a place is, without what it is called. */
const where = ({ x, y, w }: Spot) => ({ x, y, w })

/** Words that could both be said of the same picture are never offered together. */
const ALIKE: readonly (readonly [Word, Word])[] = [['behind', 'next']]

/** 8. She tells it. */
const eighth: Make = (rng, scene, weigh) => {
  const { flat, solid } = PLACES[scene]
  const used: Used = new Set()
  return words(rng, PUT_WORDS, weigh, 'tell-').map((word) => {
    /** The words that do not fit, at this thing. */
    const wrongAt = (id: ThingId) =>
      PUT_WORDS.filter(
        (other) =>
          other !== word &&
          thing(id).nooks[other] &&
          !ALIKE.some((two) => two.includes(word) && two.includes(other)) &&
          // Nobody can sit on a box that is open because somebody is in it, and whoever stands in front hides who is in.
          !(id === 'box' && word === 'in' && other === 'on') &&
          !(word === 'front' && other === 'in'),
      )
    // One thing, big, in the middle of the picture, and somebody to be seen at it.
    const rooms = [...new Set([...flat, ...solid])]
      .filter((id) => thing(id).nooks[word] && wrongAt(id).length >= 2)
      .map((id) => ({ id, friends: friendsAt(word, id).filter((friend) => !used.has(friend)) }))
    const known = rooms.filter(({ friends }) => friends.length > 0)
    const { id } = fresh(rng, known.length > 0 ? known : rooms, used, (room) => room.id)
    const friend = fresh(rng, friendsAt(word, id), used, (one) => one)
    used.add(friend).add(id)
    const stands = [outer(id, 'left')]
    const cards = shuffle(rng, [word, ...sample(rng, wrongAt(id), 2)])
    const spots = cards.map((card) => spotAt(stands, 0, card))
    const right = cards.indexOf(word)
    const name = emojiName(friend)
    return {
      kind: 'tell',
      key: keyOf(`tell-${word}`),
      guide: 'hide-tell',
      text: `Where is the ${name}?`,
      say: `I can't see. Where is the ${name}?`,
      scene,
      layout: 'solo',
      stands,
      spots,
      friend,
      right,
      sentence: [`The ${name} is`, `${the(stands[0])}.`],
      done: `Yes! ${whereIs(name, spots[right])}`,
    }
  })
}

/** 9. Three things to put away, heard once. */
const ninth: Make = (rng, scene) => {
  const stands = tidyRoom(scene)
  const all = placesAt(stands, PUT_WORDS)
  const used: Used = new Set()
  return Array.from({ length: TASKS }, () => {
    let toys: Toy[] = []
    let spots: Spot[] = []
    while (toys.length < 3) {
      toys = []
      spots = around(rng, pick(rng, all), all, 6, stands)
      for (const spot of shuffle(rng, spots)) {
        if (toys.length === 3) break
        const names = toys.map((toy) => toy.name)
        const toy = toyFor(rng, used, stands, spot, names)
        if (toy) toys.push({ ...toy, to: spots.indexOf(spot) })
      }
    }
    toys.forEach((toy) => used.add(toy.name))
    if (used.size >= TOYS.length) used.clear()
    return {
      kind: 'put',
      key: keyOf('three'),
      guide: 'hide-three',
      text: 'Listen. Where does it all go?',
      say: toys.map((toy) => putThere(toy, spots)).join(' '),
      scene,
      layout: 'four',
      stands,
      spots,
      toys,
    }
  })
}

export const READ_IT = 'Read it and find me!'

/** 10. She reads where to look. */
const tenth: Make = (rng, scene) => {
  const stands = tallBehind(rng, PLACES[scene].read).map((id) => fit(id, 6, 94))
  const all = placesAt(stands, ['in', 'on', 'under'])
  const used: Used = new Set()
  return MANY.map((many) => {
    const right = fresh(rng, all, used, (spot) => spot.phrase)
    const picture: Picture = { scene, layout: 'four', stands, spots: around(rng, right, all, many, stands) }
    const friend = fresh(rng, readersAt(right.word, stands[right.at].thing), used, (id) => id)
    const sign = whereIs(readName(friend), right)
    const task = seek(rng, used, picture, right, {
      key: keyOf('read'),
      guide: 'hide-read',
      friend,
      ask: sign,
      help: thisIs(stands[right.at]),
      done: `Yes! ${sign}`,
    })
    // The hen is a friend here, so no chicken comes out anywhere else.
    const finds = task.finds.map((find) => (find === 'chicken' ? spare(task.finds) : find))
    return { ...task, kind: 'read', finds, sign, text: READ_IT, say: READ_IT }
  })
}

const spare = (finds: readonly (FindId | null)[]): FindId =>
  FINDS.find((find) => find !== 'chicken' && !finds.includes(find))!

const LEVELS: readonly Make[] = [first, second, third, fourth, fifth, sixth, seventh, eighth, ninth, tenth]

/** A round of five, all in one place. */
export function makeHideRound(level: number, rng: Rng, weigh: Weigh = evenly): HideTask[] {
  return LEVELS[Math.max(0, Math.min(LEVELS.length, level) - 1)](rng, pick(rng, SCENE_IDS), weigh)
}

// ------------------------------------------------- how a round begins and ends

type List = 'seek' | 'put' | 'tell' | 'three'

/** What kind of round it is: what is said before it and after it. */
export const listFor = (task: HideTask): List =>
  task.kind === 'put' ? (task.toys.length > 1 ? 'three' : 'put') : task.kind === 'tell' ? 'tell' : 'seek'

export const HELLO: Record<List, string> = {
  seek: "Let's play hide and seek! Shut your eyes.",
  put: "Now you hide the toys. Twinkle won't look.",
  tell: 'Now Twinkle has to look, and you help her.',
  three: "It's time to tidy up. Listen well.",
}

export const PARTY: Record<List, string> = {
  seek: 'You found everybody!',
  put: 'What good hiding places!',
  tell: 'You told her where everybody was!',
  three: 'What a tidy place this is!',
}

/** Who comes to the party: everybody who was found, or some friends who like to come. */
export function dancers(round: readonly HideTask[]): EmojiId[] {
  const found = new Set(round.flatMap((task) => (task.kind === 'put' ? [] : [task.friend])))
  const from = FRIENDS.findIndex((id) => found.has(id))
  const first = from < 0 ? SCENE_IDS.indexOf(round[0].scene) * 2 : from
  for (let i = 0; found.size < TASKS; i++) found.add(FRIENDS[(first + i * 3) % FRIENDS.length])
  return [...found].slice(0, TASKS)
}
