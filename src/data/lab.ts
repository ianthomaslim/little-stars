/**
 * What there is in the Little Lab, and what really happens to it: does it
 * float, does a magnet pick it up, does it roll, does it melt? Each with the
 * reason, in one short sentence.
 *
 * Only what nobody can argue about is in here. A thing that does one thing
 * today and another tomorrow has no entry for that experiment, so it never
 * turns up there: a carrot or an egg in the tank (old eggs float), a coin or
 * a key at the magnet (some are iron, most are not) and a screw (there are
 * brass ones), a paper clip in the tank (it can lie on the skin of the water),
 * a stone at the magnet.
 */
import type { EmojiId } from './emoji'

/** What can be found out about a thing, and why it is so. */
type Fact = [does: boolean, why: string]

type Entry = {
  name: string
  /** Always spoken of in the plural: "the scissors sink". */
  many?: true
  /** From the picture library. All the others are drawn in `src/lab/Things.tsx`. */
  picture?: EmojiId
  /** Beside the others: most things are 1. Never smaller to press, only to look at. */
  size?: number
  float?: Fact
  /** Does a magnet pick it up? */
  iron?: Fact
  roll?: Fact
  /** In the sun, on a hot day. */
  melt?: Fact
  /** In the snow. */
  freeze?: Fact
  /** Dropped on a metal tray. */
  loud?: Fact
}

/** The kinds of experiment that things are put through, one at a time. */
export type Test = 'float' | 'iron' | 'roll' | 'melt' | 'freeze' | 'loud'

const WOOD = 'It is made of wood, and wood is light.'
const METAL = 'It is made of metal, and metal is heavy.'
const FULL_OF_AIR = 'It is full of air.'
const LIGHT = 'It is very light.'
const SMALL_METAL = 'It is small, but it is made of metal.'
const ROUND = 'It is round.'
const FLAT_SIDES = 'It has flat sides.'
const SNOW = 'It is made of snow.'
const RUNNY = 'It gets soft and runny when it is warm.'
const HARD = 'It is hard and heavy.'
const NO_MELT: Fact = [false, 'It only gets warm.']
const NO_ICE: Fact = [false, 'It only gets cold.']

const ENTRIES = {
  // In the tank.
  rubberduck: { name: 'rubber duck', float: [true, FULL_OF_AIR], iron: [false, 'It is made of rubber.'] },
  toyboat: { name: 'toy boat', float: [true, WOOD], iron: [false, 'It is made of wood.'] },
  ball: { name: 'ball', float: [true, FULL_OF_AIR], roll: [true, ROUND], freeze: NO_ICE },
  cork: { name: 'cork', size: 0.78, float: [true, LIGHT] },
  leaf: { name: 'leaf', picture: 'leaf', size: 0.85, float: [true, LIGHT], loud: [false, LIGHT] },
  feather: { name: 'feather', size: 0.9, float: [true, LIGHT], loud: [false, LIGHT] },
  block: {
    name: 'wooden block',
    float: [true, WOOD],
    iron: [false, 'It is made of wood.'],
    roll: [false, FLAT_SIDES],
    melt: NO_MELT,
    freeze: NO_ICE,
  },
  apple: { name: 'apple', picture: 'apple', float: [true, 'It has a lot of air inside.'], melt: NO_MELT },
  stone: {
    name: 'stone',
    float: [false, HARD],
    melt: NO_MELT,
    freeze: NO_ICE,
    loud: [true, HARD],
  },
  key: { name: 'key', picture: 'key', float: [false, METAL], roll: [false, 'It is flat.'], melt: NO_MELT },
  spoon: {
    name: 'spoon',
    picture: 'spoon',
    float: [false, METAL],
    roll: [false, 'It is long and flat.'],
    melt: NO_MELT,
    freeze: NO_ICE,
  },
  hammer: {
    name: 'hammer',
    picture: 'hammer',
    float: [false, 'Its head is made of metal, and metal is heavy.'],
    iron: [true, 'There is iron in its head.'],
    loud: [true, HARD],
  },
  scissors: {
    name: 'scissors',
    many: true,
    picture: 'scissors',
    float: [false, 'Their blades are made of metal, and metal is heavy.'],
    iron: [true, 'There is iron in the blades.'],
  },
  brick: {
    name: 'brick',
    float: [false, HARD],
    roll: [false, FLAT_SIDES],
    melt: NO_MELT,
    freeze: NO_ICE,
    loud: [true, HARD],
  },
  anchor: { name: 'anchor', size: 1.25, float: [false, METAL] },

  // Big things that float, and small ones that sink.
  watermelon: {
    name: 'watermelon',
    size: 1.55,
    float: [true, 'It is big, but it has a little air inside.'],
    roll: [true, ROUND],
  },
  pumpkin: { name: 'pumpkin', size: 1.5, float: [true, 'It is big, but it has a lot of air inside.'] },
  log: { name: 'log', size: 1.6, float: [true, 'It is big, but wood is light.'] },
  beachball: {
    name: 'beach ball',
    size: 1.45,
    float: [true, 'It is big, but it is full of air.'],
    roll: [true, ROUND],
    iron: [false, 'It is made of plastic.'],
  },
  rock: { name: 'rock', picture: 'rock', size: 1.45, float: [false, HARD] },
  coin: { name: 'coin', picture: 'coin', size: 0.55, float: [false, SMALL_METAL] },
  ring: { name: 'ring', picture: 'ring', size: 0.6, float: [false, SMALL_METAL] },
  nail: { name: 'nail', size: 0.8, float: [false, SMALL_METAL], iron: [true, 'It is made of iron.'] },
  marble: {
    name: 'marble',
    size: 0.6,
    float: [false, 'It is small, but it is made of glass.'],
    roll: [true, ROUND],
    iron: [false, 'It is made of glass.'],
    melt: NO_MELT,
  },
  pebble: { name: 'pebble', size: 0.62, float: [false, 'It is small, but it is made of stone.'] },

  // At the magnet.
  paperclip: { name: 'paper clip', size: 0.8, iron: [true, 'There is iron in it.'] },
  horseshoe: {
    name: 'horseshoe',
    iron: [true, 'It is made of iron.'],
    roll: [false, 'It is flat.'],
    loud: [true, HARD],
  },
  spanner: { name: 'spanner', iron: [true, 'There is iron in it.'], loud: [true, HARD] },
  saw: { name: 'saw', size: 1.1, iron: [true, 'There is iron in its blade.'] },
  pencil: { name: 'pencil', picture: 'pencil', iron: [false, 'It is made of wood.'] },
  book: {
    name: 'book',
    iron: [false, 'It is made of paper.'],
    roll: [false, 'It is flat.'],
    melt: NO_MELT,
    freeze: NO_ICE,
  },
  scarf: { name: 'scarf', picture: 'scarf', iron: [false, 'It is made of wool.'], loud: [false, 'It is soft.'] },
  socks: {
    name: 'socks',
    many: true,
    picture: 'sock',
    iron: [false, 'They are made of cloth.'],
    loud: [false, 'They are soft.'],
  },
  crayon: { name: 'crayon', picture: 'crayon', iron: [false, 'It is made of wax.'] },
  teddy: { name: 'teddy bear', picture: 'teddy', iron: [false, 'It is made of cloth.'] },

  // On the ramp.
  basketball: { name: 'basketball', picture: 'basketball', roll: [true, ROUND] },
  orange: { name: 'orange', picture: 'orange', roll: [true, ROUND], melt: NO_MELT },
  wheel: { name: 'wheel', roll: [true, ROUND] },
  can: { name: 'tin can', roll: [true, 'It is round, like a wheel.'] },
  wool: {
    name: 'ball of wool',
    picture: 'yarn',
    roll: [true, ROUND],
    iron: [false, 'It is made of wool.'],
    loud: [false, 'It is soft.'],
  },
  silverball: { name: 'silver ball', size: 0.8, roll: [true, ROUND] },
  box: { name: 'box', picture: 'box', roll: [false, FLAT_SIDES] },
  present: { name: 'present', picture: 'gift', roll: [false, FLAT_SIDES] },

  // In the sun, and in the snow.
  icecube: { name: 'ice cube', picture: 'ice', melt: [true, 'Ice turns into water when it is warm.'] },
  icecream: { name: 'ice cream', melt: [true, 'It has to stay very cold.'] },
  icelolly: { name: 'ice lolly', melt: [true, 'It is made of ice.'] },
  snowman: { name: 'snowman', size: 1.15, melt: [true, SNOW] },
  snowball: { name: 'snowball', size: 0.9, melt: [true, SNOW] },
  chocolate: { name: 'chocolate', melt: [true, RUNNY] },
  butter: { name: 'butter', melt: [true, RUNNY] },
  bread: { name: 'bread', picture: 'bread', melt: NO_MELT },
  banana: { name: 'banana', picture: 'banana', melt: NO_MELT },
  glass: { name: 'water', freeze: [true, 'Water freezes when it is very cold.'] },
  bucket: { name: 'water', freeze: [true, 'Water freezes when it is very cold.'] },
  puddle: { name: 'water', freeze: [true, 'Water freezes when it is very cold.'] },

  // Beside the sleeping mouse.
  pan: { name: 'pan', size: 1.1, loud: [true, HARD] },
  balloon: { name: 'balloon', picture: 'balloon', loud: [false, LIGHT] },
  pillow: { name: 'pillow', size: 1.1, loud: [false, 'It is soft.'] },
} satisfies Record<string, Entry>

export type ThingId = keyof typeof ENTRIES

export const THING_IDS = Object.keys(ENTRIES) as ThingId[]

/** Everything known about a thing. */
export const about = (id: ThingId): Entry => ENTRIES[id]

/** The things that do it, or that do not, as far as anybody can be sure. */
export const thingsThat = (test: Test, does: boolean): ThingId[] =>
  THING_IDS.filter((id) => about(id)[test]?.[0] === does)

/** The toy animals that stand in the light of the torch, and what there is to see in the shadow of each. */
export const SHADOWS = {
  rabbit: 'It has long ears.',
  giraffe: 'It has a very long neck.',
  elephant: 'It has a long trunk.',
  butterfly: 'It has big wings.',
  snail: 'It has a round shell.',
  crab: 'It has 2 big claws.',
  turtle: 'It has a shell and short legs.',
  snake: 'It has no legs.',
  spider: 'It has 8 thin legs.',
  octopus: 'It has many arms.',
  swan: 'It has a curved neck.',
  flamingo: 'It has very long legs.',
  duck: 'It has a flat beak.',
  peacock: 'It has a big fan of feathers.',
  camel: 'It has a big hump.',
  deer: 'It has antlers.',
  kangaroo: 'It has a long, thick tail.',
  dinosaur: 'It has a long neck and a long tail.',
  squirrel: 'It has a big, bushy tail.',
  hedgehog: 'It has lots of spikes.',
  crocodile: 'It has a long mouth.',
} satisfies Partial<Record<EmojiId, string>>

export type ShadowId = keyof typeof SHADOWS
export const SHADOW_IDS = Object.keys(SHADOWS) as ShadowId[]

/** Shadows that look rather like each other: kept apart at first, and side by side later on. */
export const ALIKE: ShadowId[][] = [
  ['giraffe', 'camel', 'deer', 'kangaroo'],
  ['dinosaur', 'camel', 'kangaroo', 'crocodile'],
  ['swan', 'duck', 'flamingo', 'peacock'],
  ['crab', 'spider', 'octopus'],
  ['turtle', 'hedgehog', 'elephant', 'snail'],
  ['rabbit', 'squirrel', 'kangaroo'],
]

/** A long neck is what gives all of these away, so they never stand side by side. */
export const LONG_NECKS: ShadowId[] = ['giraffe', 'swan', 'dinosaur']

/** What a plant is offered that is of no use to it, and what there is to say about that. */
export const NO_GOOD = {
  cookie: 'A plant does not eat cookies.',
  hat: 'A plant does not need a hat.',
  teddy: 'A plant does not need a teddy bear.',
  sock: 'A plant does not need socks.',
  book: 'A plant cannot read a book.',
  icecream: 'A plant does not eat ice cream.',
  scarf: 'A plant does not need a scarf.',
} satisfies Partial<Record<EmojiId, string>>

export type NoGood = keyof typeof NO_GOOD
export const NO_GOOD_IDS = Object.keys(NO_GOOD) as NoGood[]

/** Paints, and what two of them make. The colours of paint: with light it is another story. */
export type Paint = 'red' | 'yellow' | 'blue' | 'white' | 'black'
export type Mixed = 'orange' | 'green' | 'purple' | 'pink' | 'light blue' | 'light yellow' | 'grey'

export const MIXES: [Paint, Paint, Mixed][] = [
  ['red', 'yellow', 'orange'],
  ['blue', 'yellow', 'green'],
  ['red', 'blue', 'purple'],
  ['red', 'white', 'pink'],
  ['blue', 'white', 'light blue'],
  ['yellow', 'white', 'light yellow'],
  ['black', 'white', 'grey'],
]

/** Mixed colours that a child could take for one another. They are never offered side by side. */
export const NEARLY_THE_SAME: [Mixed, Mixed][] = [
  ['purple', 'pink'],
  ['orange', 'light yellow'],
  ['light blue', 'grey'],
  ['light blue', 'purple'],
]

/** What there is to find out, in words for a grown-up. The names are kept in her practice list, so they have to stay. */
export const TOPICS = {
  float: 'Things that float',
  sink: 'Things that sink',
  'float-big': 'Big things that float',
  'sink-small': 'Small things that sink',
  magnet: 'What a magnet picks up',
  'magnet-not': 'What a magnet does not pick up',
  roll: 'Things that roll',
  'roll-not': 'Things that do not roll',
  far: 'From a higher ramp a car goes further',
  smooth: 'A carpet slows a car down',
  'mix-orange': 'Mixing paints: red and yellow make orange',
  'mix-green': 'Mixing paints: blue and yellow make green',
  'mix-purple': 'Mixing paints: red and blue make purple',
  'mix-pink': 'Mixing paints: red and white make pink',
  'mix-lightblue': 'Mixing paints: blue and white make light blue',
  'mix-grey': 'Mixing paints: black and white make grey',
  melt: 'Things that melt in the sun',
  'melt-not': 'Things that do not melt in the sun',
  freeze: 'Water turns into ice',
  shadow: 'Whose shadow is it?',
  bigger: 'A torch comes closer: the shadow gets bigger',
  smaller: 'A torch moves away: the shadow gets smaller',
  fit: 'Making a shadow bigger or smaller',
  'plant-water': 'A plant needs water',
  'plant-light': 'A plant needs light',
  plant: 'Water and light together make a plant grow',
  'sound-quiet': 'Things that land softly',
  'sound-loud': 'Things that make a loud bang',
  'sound-high': 'Glasses with water: the highest sound',
  'sound-low': 'Glasses with water: the lowest sound',
  'both-colour': 'Two things at once: it floats, and it is red',
  'both-size': 'Two things at once: it is big, and it floats',
  'both-metal': 'Two things at once: it rolls, and it is made of metal',
  'both-food': 'Two things at once: it melts, and it is food',
}

export type Topic = keyof typeof TOPICS
export const topicLabel = (topic: string): string | undefined => (TOPICS as Record<string, string>)[topic]
