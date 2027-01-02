/** What is said on a snow day. */
import type { EmojiId } from '../data/emoji'
import type { Snowman } from './snow'

export const SNOW_SAYS = {
  yard: 'It has snowed! Build a snowman, or cut a snowflake out of paper.',
  roll: 'Roll the snow with your finger. First we need a big ball!',
  second: 'Now a ball that is a little smaller.',
  third: 'And now a small one. That is the head!',
  stands: 'A snowman! What shall he wear?',
  lovely: 'What a lovely snowman!',
  full: 'The garden is full. Let the sun melt a snowman, and there is room for a new one.',
  sun: 'The sun is warm. The snow melts, and becomes water!',
  melted: 'When it is cold again, the water becomes ice.',
  paper: 'The paper is folded many times. Cut little pieces out of it!',
  open: 'Now open the paper, and look!',
  arms: 'Look! A snowflake has six arms, and they are all the same.',
  beautiful: 'How beautiful! There is no other one like it.',
  hangs: 'It hangs in the sky now.',
  enough: 'That is a lot of holes. Open it now!',
  fresh: 'A new piece of paper.',
  tree: 'Oh! Snow falls from the tree.',
}

/** What a snowman says when she taps him. */
export const SNOW_HELLOS = [
  'Hello! It is so nice and cold today.',
  'Brr! I love the snow.',
  'Hee hee! That tickles.',
  'Will you play with me?',
] as const

/** Who looks out from behind a tree when she shakes it. */
export const SNOW_VISITS: readonly (readonly [who: EmojiId, says: string])[] = [
  ['rabbit', 'A rabbit! Its warm fur keeps out the cold.'],
  ['owl', 'An owl! Hoo, hoo!'],
  ['fox', 'A fox! It can hear a mouse under the snow.'],
  ['squirrel', 'A squirrel! It has hidden nuts for the winter.'],
  ['deer', 'A deer! It looks for grass under the snow.'],
  ['hedgehog', 'A hedgehog! It is time to go back to sleep.'],
]

export const SNOW_NAMES: { [P in keyof Snowman]: Record<Snowman[P], string> } = {
  hat: {
    topper: 'A tall black hat',
    beanie: 'A warm woolly hat',
    crown: 'A crown',
    bucket: 'A bucket',
    muffs: 'Earmuffs',
    none: 'No hat',
  },
  face: { smile: 'A smile', laugh: 'A big laugh', wink: 'A wink', sleepy: 'A sleepy face' },
  nose: { carrot: 'A carrot', berry: 'A strawberry', cone: 'A fir cone', corn: 'A corn cob' },
  scarf: { red: 'A red scarf', blue: 'A blue scarf', green: 'A green scarf', pink: 'A pink scarf' },
  arms: { twigs: 'Two twigs', gloves: 'Warm gloves', broom: 'A broom' },
  buttons: { stones: 'Stones', berries: 'Berries', stars: 'Stars', biscuits: 'Biscuits' },
}

/** Everything that can be said here, for the recordings. */
export const SNOW_LINES: readonly string[] = [
  ...new Set([
    ...Object.values(SNOW_SAYS),
    ...SNOW_HELLOS,
    ...SNOW_VISITS.map(([, says]) => says),
    ...Object.values(SNOW_NAMES).flatMap((names) => Object.values(names)),
  ]),
]
