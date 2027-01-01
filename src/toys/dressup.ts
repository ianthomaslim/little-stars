/**
 * Dressing Up: who can be dressed, what hangs in the wardrobe, what takes whose place, and how everything can be
 * coloured. All of it without a screen. There is no right and no wrong here: sandals in the snow are allowed.
 */
import { pick, shuffle, type Rng } from '../lib/random'
import { isTongue, type Tongue } from './tongues'

// ------------------------------------------------------------ the friends

export const FRIENDS = ['girl', 'boy', 'rabbit', 'bear', 'cat', 'panda', 'dog', 'fox', 'elephant', 'frog'] as const
export type Friend = (typeof FRIENDS)[number]
export const isChild = (who: Friend): who is 'girl' | 'boy' => who === 'girl' || who === 'boy'

export const HAIRS = ['plaits', 'bob', 'curls', 'long', 'buns', 'short'] as const
export type Hair = (typeof HAIRS)[number]
/** Each colour of hair with its shade, and the light on it. */
export const HAIR_COLOURS = {
  black: ['#342c40', '#211a2b', '#5b5070'],
  darkbrown: ['#5a3825', '#40261a', '#7d5439'],
  brown: ['#94592f', '#734220', '#b87a49'],
  ginger: ['#dc7433', '#b65a20', '#f29a5c'],
  blonde: ['#f3c75c', '#d9a53a', '#ffe29a'],
  pink: ['#ff9acb', '#e5719f', '#ffc3e1'],
  blue: ['#6fa8f2', '#4b82d0', '#a4cbff'],
} as const
export type HairColour = keyof typeof HAIR_COLOURS
export const HAIR_COLOUR_IDS = Object.keys(HAIR_COLOURS) as HairColour[]
/** Skin: as it is, in the shade, and on the cheeks. */
export const SKINS = [
  ['#ffe2cd', '#f4bf9f', '#ff9d9d'],
  ['#f8cda6', '#e6a679', '#f58a80'],
  ['#e3a878', '#c98754', '#e27763'],
  ['#b97a50', '#985c37', '#c95f4b'],
  ['#835336', '#633a24', '#a84e3e'],
] as const

// ------------------------------------------------------------ colours and patterns

/** Each colour, its shade, and the light on it. */
export const COLOURS = {
  red: ['#f0555b', '#c93a47', '#ff8a8a'],
  orange: ['#ff9c42', '#e07920', '#ffc182'],
  yellow: ['#ffd24d', '#e7a91f', '#ffe895'],
  green: ['#56c176', '#379859', '#90dea5'],
  blue: ['#5199f6', '#3273d2', '#92c2ff'],
  purple: ['#a67eec', '#7f56c8', '#cdb2ff'],
  pink: ['#ff97c8', '#e7679f', '#ffc6e2'],
  brown: ['#b37d55', '#875634', '#d6a680'],
  white: ['#fcfbff', '#d3d8ea', '#ffffff'],
  black: ['#4b4868', '#302d49', '#77749a'],
} as const
export type Colour = keyof typeof COLOURS
export const COLOUR_IDS = Object.keys(COLOURS) as Colour[]

export const PATTERNS = [
  'plain',
  'dots',
  'stripes',
  'checks',
  'stars',
  'hearts',
  'flowers',
  'batik',
  'rainbow',
] as const
export type Pattern = (typeof PATTERNS)[number]

/** How a part of something looks. */
export type Paint = { colour: Colour; pattern: Pattern }
export const PARTS = ['a', 'b'] as const
/** Nearly everything has two parts to colour: the dress and its ribbon. */
export type Part = (typeof PARTS)[number]
export type Paints = Record<Part, Paint>

// ------------------------------------------------------------ the wardrobe

export const TABS = ['head', 'body', 'feet', 'extras'] as const
export type Tab = (typeof TABS)[number]
export const WEATHERS = ['sun', 'rain', 'snow', 'wind', 'night'] as const
export type Weather = (typeof WEATHERS)[number]

/** Where something is worn. Two things cannot be in the same place; in the hands there is room for two. */
type Slot = 'head' | 'eyes' | 'neck' | 'back' | 'coat' | 'top' | 'bottom' | 'waist' | 'feet' | 'hands' | 'held'

type Thing = {
  tab: Tab
  slots: readonly Slot[]
  paints: Paints
  /** It is made for this weather, and looks out of the wardrobe a little. */
  fits?: readonly Weather[]
  /** Only for the girl, or only for the boy. */
  only?: 'girl' | 'boy'
}

const paint = (colour: Colour, pattern: Pattern = 'plain'): Paint => ({ colour, pattern })
const both = (a: Paint, b: Paint): Paints => ({ a, b })

export const THINGS = {
  // On the head
  sunhat: { tab: 'head', slots: ['head'], paints: both(paint('pink'), paint('white', 'dots')), fits: ['sun'] },
  woolly: { tab: 'head', slots: ['head'], paints: both(paint('red'), paint('white')), fits: ['snow', 'wind'] },
  crown: { tab: 'head', slots: ['head'], paints: both(paint('yellow'), paint('red')) },
  wreath: { tab: 'head', slots: ['head'], paints: both(paint('pink'), paint('yellow')) },
  party: { tab: 'head', slots: ['head'], paints: both(paint('blue', 'stars'), paint('yellow')) },
  helmet: { tab: 'head', slots: ['head'], paints: both(paint('orange'), paint('white')) },
  bow: { tab: 'head', slots: ['head'], paints: both(paint('red', 'dots'), paint('red')) },
  straw: { tab: 'head', slots: ['head'], paints: both(paint('yellow'), paint('red', 'checks')), fits: ['sun'] },
  chef: { tab: 'head', slots: ['head'], paints: both(paint('white'), paint('white')) },
  muffs: { tab: 'head', slots: ['head'], paints: both(paint('purple'), paint('black')), fits: ['snow'] },
  hijab: { tab: 'head', slots: ['head'], paints: both(paint('purple'), paint('white')), only: 'girl' },
  peci: { tab: 'head', slots: ['head'], paints: both(paint('black'), paint('yellow')), only: 'boy' },
  // On the body
  tshirt: { tab: 'body', slots: ['top'], paints: both(paint('yellow'), paint('red')), fits: ['sun'] },
  jumper: { tab: 'body', slots: ['top'], paints: both(paint('green'), paint('white')), fits: ['snow', 'wind'] },
  batik: { tab: 'body', slots: ['top'], paints: both(paint('brown', 'batik'), paint('black')) },
  football: { tab: 'body', slots: ['top'], paints: both(paint('red', 'stripes'), paint('white')) },
  trousers: { tab: 'body', slots: ['bottom'], paints: both(paint('blue'), paint('white')), fits: ['wind'] },
  skirt: { tab: 'body', slots: ['bottom'], paints: both(paint('red', 'checks'), paint('red')), fits: ['sun'] },
  overalls: { tab: 'body', slots: ['bottom'], paints: both(paint('blue'), paint('yellow')) },
  dress: {
    tab: 'body',
    slots: ['top', 'bottom'],
    paints: both(paint('pink', 'hearts'), paint('white')),
    fits: ['sun'],
  },
  pyjamas: {
    tab: 'body',
    slots: ['top', 'bottom'],
    paints: both(paint('purple', 'stars'), paint('white')),
    fits: ['night'],
  },
  kebaya: { tab: 'body', slots: ['top', 'bottom'], paints: both(paint('pink'), paint('brown', 'batik')) },
  cheongsam: { tab: 'body', slots: ['top', 'bottom'], paints: both(paint('red', 'flowers'), paint('yellow')) },
  princess: { tab: 'body', slots: ['top', 'bottom'], paints: both(paint('blue'), paint('purple')) },
  hero: { tab: 'body', slots: ['top', 'bottom'], paints: both(paint('blue'), paint('red')) },
  tutu: { tab: 'body', slots: ['waist'], paints: both(paint('pink'), paint('purple')) },
  raincoat: { tab: 'body', slots: ['coat'], paints: both(paint('yellow'), paint('blue')), fits: ['rain'] },
  doctor: { tab: 'body', slots: ['coat'], paints: both(paint('white'), paint('red')) },
  // On the feet
  boots: { tab: 'feet', slots: ['feet'], paints: both(paint('red'), paint('white')), fits: ['rain'] },
  sandals: { tab: 'feet', slots: ['feet'], paints: both(paint('brown'), paint('yellow')), fits: ['sun'] },
  trainers: { tab: 'feet', slots: ['feet'], paints: both(paint('white'), paint('blue')) },
  ballet: { tab: 'feet', slots: ['feet'], paints: both(paint('pink'), paint('pink')) },
  socks: { tab: 'feet', slots: ['feet'], paints: both(paint('green', 'stripes'), paint('red')), fits: ['snow'] },
  slippers: { tab: 'feet', slots: ['feet'], paints: both(paint('white'), paint('pink')), fits: ['night'] },
  flippers: { tab: 'feet', slots: ['feet'], paints: both(paint('green'), paint('black')), fits: ['sun'] },
  // What else there is
  glasses: { tab: 'extras', slots: ['eyes'], paints: both(paint('red'), paint('red')) },
  shades: { tab: 'extras', slots: ['eyes'], paints: both(paint('pink'), paint('black')), fits: ['sun'] },
  scarf: {
    tab: 'extras',
    slots: ['neck'],
    paints: both(paint('orange', 'stripes'), paint('red')),
    fits: ['snow', 'wind'],
  },
  necklace: { tab: 'extras', slots: ['neck'], paints: both(paint('white'), paint('red')) },
  mittens: { tab: 'extras', slots: ['hands'], paints: both(paint('red'), paint('white')), fits: ['snow'] },
  wings: { tab: 'extras', slots: ['back'], paints: both(paint('orange'), paint('pink')) },
  backpack: { tab: 'extras', slots: ['back'], paints: both(paint('green'), paint('yellow')) },
  umbrella: { tab: 'extras', slots: ['held'], paints: both(paint('red'), paint('white')), fits: ['rain'] },
  balloon: { tab: 'extras', slots: ['held'], paints: both(paint('blue'), paint('white')), fits: ['wind'] },
  wand: { tab: 'extras', slots: ['held'], paints: both(paint('yellow'), paint('purple')) },
  teddy: { tab: 'extras', slots: ['held'], paints: both(paint('brown'), paint('red')), fits: ['night'] },
  ring: { tab: 'extras', slots: ['waist'], paints: both(paint('yellow'), paint('orange')), fits: ['sun'] },
} as const satisfies Record<string, Thing>

export type ThingId = keyof typeof THINGS
export const THING_IDS = Object.keys(THINGS) as ThingId[]
export const thing = (id: ThingId): Thing => THINGS[id]
export const isThing = (id: unknown): id is ThingId => typeof id === 'string' && Object.hasOwn(THINGS, id)

/** Something that is worn, in its colours. What is carried is in the right hand (1) or the left one (-1). */
export type Worn = Paints & { id: ThingId; side?: 1 | -1 }
export const plainly = (id: ThingId): Worn => ({ id, ...THINGS[id].paints })

/** All that hangs in one part of the wardrobe, for somebody. */
export const hangs = (tab: Tab, who: Friend): ThingId[] =>
  THING_IDS.filter((id) => thing(id).tab === tab && (!thing(id).only || thing(id).only === who))
export const fits = (id: ThingId, weather: Weather): boolean => !!thing(id).fits?.includes(weather)
/** It is carried in a hand, and not worn. */
export const isCarried = (id: ThingId): boolean => thing(id).slots.includes('held')

// ------------------------------------------------------------ putting on and taking off

export type Look = { skin: number; hair: Hair; hairColour: HairColour; worn: readonly Worn[] }

const HANDS = 2
const clash = (one: ThingId, other: ThingId) => thing(one).slots.some((slot) => thing(other).slots.includes(slot))

export const isOn = (look: Look, id: ThingId): boolean => look.worn.some((one) => one.id === id)
export const takenOff = (look: Look, id: ThingId): Look => ({ ...look, worn: look.worn.filter((one) => one.id !== id) })

/** Something new: what was in its place makes way. Of things to carry there may be two, and the older one goes. */
export function putOn(look: Look, one: Worn): Look {
  const others = look.worn.filter(({ id }) => id !== one.id)
  if (!isCarried(one.id)) return { ...look, worn: [...others.filter(({ id }) => !clash(id, one.id)), one] }
  const carried = others.filter(({ id }) => isCarried(id))
  const gone = carried.length < HANDS ? undefined : carried[0]
  const stays = carried.find((held) => held !== gone)
  const side = stays?.side === 1 ? -1 : 1
  return { ...look, worn: [...others.filter((held) => held !== gone), { ...one, side }] }
}

/** What she paints with: a colour, or a pattern that goes over the colour that is there. */
export type Brush = { colour: Colour } | { pattern: Pattern }
export const painted = (paints: Paints, part: Part, brush: Brush): Paints => ({
  a: paints.a,
  b: paints.b,
  [part]: { ...paints[part], ...brush },
})
export const dyed = (look: Look, id: ThingId, part: Part, brush: Brush): Look => ({
  ...look,
  worn: look.worn.map((one) => (one.id === id ? { ...one, ...painted(one, part, brush) } : one)),
})

// ------------------------------------------------------------ a surprise

/** Anything at all, but in three colours that are the same everywhere, so that even the funniest mixture is a pretty one. */
export function surprise(look: Look, who: Friend, rng: Rng): Look {
  const colours = shuffle(rng, COLOUR_IDS).slice(0, 3)
  const patterns = shuffle(
    rng,
    PATTERNS.filter((pattern) => pattern !== 'plain'),
  ).slice(0, 2)
  const some = (odds: number): Paint => ({
    colour: pick(rng, colours),
    pattern: rng() < odds ? pick(rng, patterns) : 'plain',
  })
  const dress = (id: ThingId): Worn => {
    const a = some(0.5)
    const others = colours.filter((colour) => colour !== a.colour)
    return { id, a, b: { ...some(0.15), colour: pick(rng, others) } }
  }
  const all = TABS.flatMap((tab) => hangs(tab, who))
  const where = (slot: Slot) => all.filter((id) => thing(id).slots.includes(slot))
  const only = (slot: Slot) => where(slot).filter((id) => thing(id).slots.length === 1)
  const both = where('top').filter((id) => thing(id).slots.includes('bottom'))
  const body = rng() < 0.55 ? [pick(rng, both)] : [pick(rng, only('bottom')), pick(rng, only('top'))]
  const often: [Slot, number][] = [
    ['coat', 0.15],
    ['waist', 0.25],
    ['feet', 0.95],
    ['head', 0.95],
    ['eyes', 0.3],
    ['neck', 0.35],
    ['back', 0.35],
    ['hands', 0.15],
    ['held', 0.6],
    ['held', 0.25],
  ]
  const ids = [...body, ...often.flatMap(([slot, odds]) => (rng() < odds ? [pick(rng, where(slot))] : []))]
  const next = ids.reduce((made, id) => putOn(made, dress(id)), { ...look, worn: [] } as Look)
  const names = (one: Look) => one.worn.map(({ id }) => id).join()
  return next.worn.length < 3 || names(next) === names(look) ? surprise(look, who, rng) : next
}

// ------------------------------------------------------------ the weather

const WARM: readonly ThingId[] = ['woolly', 'muffs', 'jumper', 'scarf', 'mittens', 'raincoat', 'pyjamas']
const DRY: readonly ThingId[] = ['umbrella', 'raincoat']
/** In the snow with not enough on: that makes somebody shiver, and giggle about it. */
export const shivers = (look: Look, weather: Weather): boolean =>
  weather === 'snow' && look.worn.filter(({ id }) => WARM.includes(id)).length < 2
export const getsWet = (look: Look, weather: Weather): boolean =>
  weather === 'rain' && !look.worn.some(({ id }) => DRY.includes(id))

// ------------------------------------------------------------ what is kept

export const PLACES = ['room', 'garden', 'stage', 'beach', 'castle', 'hill', 'moon'] as const
export type Place = (typeof PLACES)[number]
/** Where the rain falls on everybody, and the wind blows. */
const OUTSIDE: readonly Place[] = ['garden', 'beach', 'hill']
export const isOutside = (place: Place): boolean => OUTSIDE.includes(place)
/** The next one in a row, and after the last one the first. */
export const after = <T extends string>(list: readonly T[], one: T): T => list[(list.indexOf(one) + 1) % list.length]

export type Dressing = {
  who: Friend
  looks: Record<Friend, Look>
  /** How she has painted things: they look like that in the wardrobe too. */
  dyes: Partial<Record<ThingId, Paints>>
  weather: Weather
  place: Place
  tongue: Tongue
}
export const paintsOf = (dyes: Dressing['dyes'], id: ThingId): Paints => dyes[id] ?? THINGS[id].paints

const FIRST_LOOK: Look = { skin: 1, hair: 'plaits', hairColour: 'black', worn: [] }
const firstLook = (who: Friend): Look =>
  who === 'girl'
    ? { ...FIRST_LOOK, worn: [plainly('tshirt'), plainly('skirt')] }
    : who === 'boy'
      ? { skin: 2, hair: 'short', hairColour: 'darkbrown', worn: [plainly('tshirt'), plainly('trousers')] }
      : FIRST_LOOK

const among = <T extends string>(list: readonly T[], one: unknown): one is T =>
  (list as readonly unknown[]).includes(one)
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}

const cleanPaint = (kept: unknown, usual: Paint): Paint => {
  const { colour, pattern } = record(kept)
  return {
    colour: among(COLOUR_IDS, colour) ? colour : usual.colour,
    pattern: among(PATTERNS, pattern) ? pattern : usual.pattern,
  }
}
const cleanPaints = (id: ThingId, kept: unknown): Paints => {
  const { a, b } = record(kept)
  const usual = THINGS[id].paints
  return { a: cleanPaint(a, usual.a), b: cleanPaint(b, usual.b) }
}

function cleanLook(who: Friend, kept: unknown): Look {
  const { skin, hair, hairColour, worn } = record(kept)
  const first = firstLook(who)
  const look: Look = {
    skin: typeof skin === 'number' && skin in SKINS ? skin : first.skin,
    hair: among(HAIRS, hair) ? hair : first.hair,
    hairColour: among(HAIR_COLOUR_IDS, hairColour) ? hairColour : first.hairColour,
    worn: [],
  }
  if (!Array.isArray(worn)) return { ...look, worn: first.worn }
  // Put on one after the other, as she does it: so there is never more than can be worn.
  return (worn as unknown[]).reduce<Look>((made, one) => {
    const { id } = record(one)
    if (!isThing(id) || (thing(id).only && thing(id).only !== who)) return made
    return putOn(made, { id, ...cleanPaints(id, one) })
  }, look)
}

/** What was kept the last time, as far as it makes sense. */
export function cleanDressing(kept: unknown): Dressing {
  const { who, looks, dyes, weather, place, tongue } = record(kept)
  return {
    who: among(FRIENDS, who) ? who : 'girl',
    looks: Object.fromEntries(FRIENDS.map((one) => [one, cleanLook(one, record(looks)[one])])) as Record<Friend, Look>,
    dyes: Object.fromEntries(
      Object.entries(record(dyes)).flatMap(([id, paints]) => (isThing(id) ? [[id, cleanPaints(id, paints)]] : [])),
    ),
    weather: among(WEATHERS, weather) ? weather : 'sun',
    place: among(PLACES, place) ? place : 'room',
    tongue: isTongue(tongue) ? tongue : 'en',
  }
}
