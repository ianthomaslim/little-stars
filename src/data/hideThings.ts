/**
 * The things of Hide and Seek: what they are called, and where somebody can be in, on, under, behind, in front of or
 * next to them.
 *
 * Each is drawn in a square of 100 by 100 and stands on the ground at 88 (src/components/HideThings.tsx). The places
 * are numbers here, so that the tests can see to it that a picture means one thing only: "on" touches, "above" does
 * not, "next to" leaves a gap, and whoever is behind something is partly covered by it.
 */

export const WORDS = ['in', 'on', 'under', 'behind', 'front', 'next', 'between', 'above', 'below'] as const
export type Word = (typeof WORDS)[number]

/** How the words are said. */
export const SAID: Record<Word, string> = {
  in: 'in',
  on: 'on',
  under: 'under',
  behind: 'behind',
  front: 'in front of',
  next: 'next to',
  between: 'between',
  above: 'above',
  below: 'below',
}

/** The colours a thing can have. */
export type Tone = 'red' | 'blue' | 'yellow' | 'green' | 'pink' | 'purple' | 'teal' | 'wood'

/** Left, top, right, bottom. */
export type Rect = readonly [number, number, number, number]

/** A place at a thing: the middle of the feet of whoever is there. */
export type Nook = {
  x: number
  y: number
  /** How wide the way in is, when a cover has to be made to fit. */
  wide?: number
}

export type Thing = {
  name: string
  body: Rect
  /** Where it ends on the ground, left and right, when that is not where its body ends. */
  foot?: readonly [number, number]
  /** How far it really goes, left and right, with its handles and other ends that stick out. */
  reach?: readonly [number, number]
  nooks: Partial<Record<Word, Nook>>
}

/** The ground everything stands on. */
export const GROUND = 88
/** What somebody hides under: this wide and high. */
export const COVER = { w: 34, h: 30 }
/** The gap that says "next to". */
export const GAP = 6

const front = (x = 50): Nook => ({ x, y: 98 })
/** How far to the side follows from where the thing ends. */
const beside: Nook = { x: 0, y: GROUND }
/** High on the wall: a cloud hangs above it, and there is room on the ground below it. */
const high = (top: number): Partial<Record<Word, Nook>> => ({ above: { x: 50, y: top - 9 }, below: { x: 50, y: 97 } })

export const THINGS = {
  // to be on or under
  table: {
    name: 'table',
    body: [4, 38, 96, 88],
    nooks: { on: { x: 50, y: 46 }, under: { x: 50, y: 88 }, next: beside, above: { x: 50, y: 9 } },
  },
  chair: {
    name: 'chair',
    body: [21, 8, 79, 88],
    nooks: { on: { x: 50, y: 49 }, under: { x: 50, y: 88 }, next: beside },
  },
  bed: {
    name: 'bed',
    body: [3, 16, 97, 88],
    nooks: { on: { x: 60, y: 43 }, under: { x: 50, y: 88 }, next: beside, above: { x: 60, y: 6 } },
  },
  bench: {
    name: 'bench',
    body: [5, 24, 95, 88],
    nooks: { on: { x: 50, y: 50 }, under: { x: 50, y: 88 }, next: beside, above: { x: 50, y: 12 } },
  },
  cart: {
    name: 'cart',
    body: [0, 38, 100, 88],
    nooks: { on: { x: 50, y: 46 }, under: { x: 50, y: 88, wide: 30 }, next: beside, above: { x: 50, y: 9 } },
  },
  umbrella: { name: 'umbrella', body: [6, 4, 94, 88], nooks: { under: { x: 50, y: 90 } } },
  log: { name: 'log', body: [8, 60, 92, 88], nooks: { on: { x: 45, y: 65 } } },
  mat: { name: 'mat', body: [4, 74, 96, 96], nooks: { on: { x: 50, y: 89 } } },

  // to be in
  basket: { name: 'basket', body: [13, 48, 87, 88], reach: [4, 96], nooks: { in: { x: 50, y: 63, wide: 56 } } },
  tub: { name: 'tub', body: [10, 54, 90, 88], reach: [4, 96], nooks: { in: { x: 50, y: 68, wide: 60 } } },
  pot: { name: 'pot', body: [22, 46, 78, 88], nooks: { in: { x: 50, y: 60, wide: 42 } } },
  bucket: { name: 'bucket', body: [24, 46, 76, 88], nooks: { in: { x: 50, y: 60, wide: 42 } } },
  bag: { name: 'bag', body: [20, 44, 80, 88], nooks: { in: { x: 50, y: 59, wide: 42 } } },
  boat: { name: 'boat', body: [3, 48, 97, 88], nooks: { in: { x: 46, y: 66, wide: 50 } } },
  treehouse: {
    name: 'tree house',
    body: [4, 2, 96, 88],
    nooks: { in: { x: 60, y: 53, wide: 34 }, under: { x: 54, y: 88 } },
  },

  // to be behind, in front of or next to
  sofa: {
    name: 'sofa',
    body: [8, 38, 92, 88],
    nooks: { on: { x: 50, y: 70 }, behind: { x: 66, y: 58 }, front: front(42), next: beside },
  },
  box: {
    name: 'box',
    body: [20, 38, 86, 88],
    nooks: {
      in: { x: 52, y: 61, wide: 42 },
      on: { x: 50, y: 46 },
      behind: { x: 82, y: 67 },
      front: front(46),
      next: beside,
    },
  },
  tent: {
    name: 'tent',
    body: [8, 8, 92, 88],
    nooks: { in: { x: 50, y: 86, wide: 32 }, behind: { x: 80, y: 70 }, front: front(), next: beside },
  },
  cupboard: {
    name: 'cupboard',
    body: [22, 8, 76, 88],
    nooks: { behind: { x: 76, y: 81 }, front: front(46), next: beside },
  },
  fridge: {
    name: 'fridge',
    body: [24, 8, 74, 88],
    nooks: { behind: { x: 74, y: 81 }, front: front(46), next: beside },
  },
  oven: {
    name: 'oven',
    body: [18, 34, 82, 88],
    nooks: { behind: { x: 80, y: 72 }, front: front(46), next: beside },
  },
  tree: {
    name: 'tree',
    body: [10, 4, 90, 88],
    foot: [38, 62],
    nooks: { behind: { x: 64, y: 81 }, front: front(48), next: beside },
  },
  bush: {
    name: 'bush',
    body: [12, 44, 88, 88],
    nooks: { behind: { x: 72, y: 66 }, front: front(44), next: beside },
  },
  rock: {
    name: 'rock',
    body: [12, 46, 88, 88],
    nooks: { on: { x: 42, y: 53 }, behind: { x: 77, y: 68 }, front: front(44), next: beside },
  },
  hay: {
    name: 'hay',
    body: [11, 42, 89, 88],
    reach: [5, 95],
    nooks: { on: { x: 44, y: 48 }, behind: { x: 78, y: 66 }, front: front(44), next: beside },
  },
  castle: {
    name: 'sandcastle',
    body: [12, 20, 88, 88],
    reach: [9, 91],
    nooks: { behind: { x: 84, y: 74 }, front: front(46), next: beside },
  },
  barrel: {
    name: 'barrel',
    body: [25, 42, 75, 88],
    nooks: { in: { x: 50, y: 57, wide: 36 }, behind: { x: 74, y: 72 }, front: front(44), next: beside },
  },
  barn: {
    name: 'barn',
    body: [8, 6, 92, 88],
    foot: [13, 87],
    reach: [5, 95],
    nooks: { in: { x: 50, y: 87, wide: 32 }, behind: { x: 87, y: 79 }, front: front(), next: beside },
  },
  hut: {
    name: 'hut',
    body: [10, 6, 90, 88],
    foot: [18, 82],
    nooks: { in: { x: 50, y: 87, wide: 30 }, behind: { x: 82, y: 79 }, front: front(), next: beside },
  },

  // high up
  window: { name: 'window', body: [20, 26, 80, 60], nooks: high(26) },
  clock: { name: 'clock', body: [32, 26, 68, 60], nooks: high(26) },
  picture: { name: 'picture', body: [26, 28, 74, 58], nooks: high(28) },
  lamp: { name: 'lamp', body: [32, 26, 68, 60], nooks: high(26) },
  kite: { name: 'kite', body: [30, 20, 70, 62], nooks: high(20) },
  flag: { name: 'flag', body: [28, 22, 76, 88], nooks: high(22) },
  birdhouse: { name: 'birdhouse', body: [30, 22, 70, 88], nooks: high(22) },
} satisfies Record<string, Thing>

export type ThingId = keyof typeof THINGS

export const THING_IDS = Object.keys(THINGS) as ThingId[]
export const thing = (id: ThingId): Thing => THINGS[id]

/** The flower pot has no handles, but the cooking pot has two. And an open box has flaps. */
const COOKING_POT = [8, 92] as const
const OPEN_BOX = [7, 97] as const
export const reachOf = (id: ThingId, cooking: boolean, open = false): readonly [number, number] => {
  const { body, reach = [body[0], body[2]] } = thing(id)
  return id === 'pot' && cooking ? COOKING_POT : id === 'box' && open ? OPEN_BOX : reach
}
