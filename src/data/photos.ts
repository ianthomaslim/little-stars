/**
 * Silly Photos: the notes that say what the photo should be. Every one is read by her and not to her, so they are made
 * of words that are written as they sound, of a few small ones to know by heart, and of the names of the friends.
 *
 * In a note the words that matter are marked: {who}, <what somebody has>, @where@. A who can be said in other words
 * ({frog=hop}), a colour can come later ("<hat> is <+green>"), and <-boots> is what somebody does not have.
 */
import type { Colour, Friend, Place, Weather } from '../toys/dressup'

export const NOUNS = ['hat', 'crown', 'scarf', 'dress', 'skirt', 'bag', 'wings', 'wand', 'socks', 'boots'] as const
export type Noun = (typeof NOUNS)[number]
/** Two things for the same place cannot be worn together. */
export const WORN_ON: Record<Noun, string> = {
  hat: 'head',
  crown: 'head',
  scarf: 'neck',
  dress: 'body',
  skirt: 'body',
  bag: 'back',
  wings: 'back',
  wand: 'hand',
  socks: 'feet',
  boots: 'feet',
}
/** The colours that are written as they sound. */
export const READ_COLOURS = ['red', 'green', 'black', 'pink'] as const satisfies readonly Colour[]
export type ReadColour = (typeof READ_COLOURS)[number]

/** A green hill is drawn for this game: the one of Dressing Up lies in the snow. */
export const SPOTS = {
  moon: { place: 'moon', weather: 'sun' },
  hill: { place: null, weather: 'sun' },
  beach: { place: 'beach', weather: 'sun' },
  stage: { place: 'stage', weather: 'sun' },
  castle: { place: 'castle', weather: 'sun' },
  garden: { place: 'garden', weather: 'sun' },
  rain: { place: 'garden', weather: 'rain' },
  snow: { place: 'hill', weather: 'snow' },
} as const satisfies Record<string, { place: Place | null; weather: Weather }>
export type Spot = keyof typeof SPOTS
export const SPOT_IDS = Object.keys(SPOTS) as Spot[]
/** It rains in the garden: so these are never to choose from together. */
export const SAME_SPOT: readonly (readonly Spot[])[] = [['garden', 'rain']]

/** A dog in socks. */
export const NOTES_IN = (['cat', 'dog', 'fox', 'frog'] as const).flatMap((who) =>
  ['a <hat>', '<socks>', '<boots>', 'a <dress>'].map((what) => `A {${who}} in ${what}.`),
)

export const NOTES_COLOUR = [
  'A {cat} in <red boots>.',
  'A {dog} in a <green hat>.',
  'A {frog} in <pink socks>.',
  'A {fox} in <black boots>.',
  'A {cat} in a <pink dress>.',
  'A {dog} in <red socks>.',
  'A {frog} in a <red hat>.',
  'A {fox} in a <green dress>.',
  'A {cat} in a <black hat>.',
  'A {dog} in <pink boots>.',
  'A {frog} in a <black dress>.',
  'A {fox} in <green socks>.',
  'A {cat} in a <red scarf>.',
  'A {dog} in a <pink skirt>.',
]

export const NOTES_HAS = [
  'The {fox} has a <bag> and a <hat>.',
  'The {frog} has a <crown> and <boots>.',
  'The {cat} has <wings> and <socks>.',
  'The {dog} has a <scarf> and a <hat>.',
  'The {frog} has a <wand> and <wings>.',
  'The {cat} has a <skirt> and <boots>.',
  'The {fox} has a <scarf> and <socks>.',
  'The {dog} has a <crown> and a <wand>.',
  'The {frog} has a <bag> and a <scarf>.',
  'The {fox} has a <dress> and a <crown>.',
  'The {cat} has a <hat> and a <wand>.',
  'The {dog} has a <bag> and <boots>.',
]

export const NOTES_WHERE = [
  'The {frog} is on the @moon@.',
  'The {cat} is on the @hill@.',
  'The {dog} is in the @rain@.',
  'The {fox} is in the @snow@.',
  'The {bear} is on the @beach@.',
  'The {panda} is in the @castle@.',
  'The {rabbit} is in the @garden@.',
  'The {dog} is on the @stage@.',
  'The {cat} is in the @snow@.',
  'The {panda} is on the @moon@.',
  'The {bear} is in the @rain@.',
  'The {fox} is in the @castle@.',
  'The {rabbit} is on the @hill@.',
  'The {frog} is on the @beach@.',
]

export const NOTES_TWO = [
  'The {cat} has a <black hat>. It is on the @moon@.',
  'The {dog} has <red boots>. It is in the @rain@.',
  'The {frog} has <pink socks>. It is on the @stage@.',
  'The {bear} has a <green scarf>. It is in the @snow@.',
  'The {fox} has a <red bag>. It is on the @hill@.',
  'The {panda} has a <pink dress>. It is in the @castle@.',
  'The {rabbit} has a <green hat>. It is on the @beach@.',
  'The {cat} has <red wings>. It is in the @garden@.',
  'The {dog} has a <black scarf>. It is in the @snow@.',
  'The {frog} has a <green bag>. It is on the @hill@.',
  'The {bear} has <pink boots>. It is on the @beach@.',
  'The {panda} has <red socks>. It is on the @moon@.',
]

export const NOTES_NO = [
  'The {bear} has a <hat> and <boots>, but no <-scarf>.',
  'The {cat} has a <bag> and <socks>, but no <-hat>.',
  'The {frog} has <wings> and a <crown>, but no <-wand>.',
  'The {dog} has a <scarf> and <boots>, but no <-bag>.',
  'The {fox} has a <dress> and a <hat>, but no <-socks>.',
  'The {panda} has a <crown> and a <bag>, but no <-boots>.',
  'The {rabbit} has a <hat> and a <scarf>, but no <-wings>.',
  'The {cat} has <boots> and a <wand>, but no <-dress>.',
  'The {dog} has a <skirt> and a <hat>, but no <-scarf>.',
  'The {frog} has <socks> and a <bag>, but no <-crown>.',
  'The {bear} has <wings> and a <wand>, but no <-hat>.',
  'The {panda} has a <scarf> and <socks>, but no <-skirt>.',
]

export const NOTES_CAPTION = [
  'The {dog} in the <red hat> is on the @moon@.',
  'The {cat} in the <green boots> is in the @rain@.',
  'The {frog} in the <pink dress> is on the @stage@.',
  'The {fox} in the <black scarf> is in the @snow@.',
  'The {bear} in the <red socks> is on the @beach@.',
  'The {rabbit} in the <green skirt> is in the @garden@.',
  'The {panda} in the <black hat> is on the @hill@.',
  'The {cat} in the <pink socks> is in the @castle@.',
  'The {dog} in the <green dress> is on the @beach@.',
  'The {frog} in the <red boots> is in the @snow@.',
  'The {fox} in the <pink hat> is in the @garden@.',
  'The {bear} in the <black boots> is on the @moon@.',
]

export const NOTES_PAIR = [
  'The {dog} has a <hat>. The {cat} has <boots>.',
  'The {frog} has a <wand>. The {fox} has <wings>.',
  'The {bear} has a <scarf>. The {rabbit} has a <bag>.',
  'The {panda} has <socks>. The {dog} has a <crown>.',
  'The {cat} has a <red bag>. The {frog} has a <green hat>.',
  'The {fox} has <pink boots>. The {bear} has <black socks>.',
  'The {rabbit} has a <dress>. The {panda} has a <hat>.',
  'The {dog} has a <green scarf>. The {cat} has a <red scarf>.',
  'The {frog} has a <crown>. The {bear} has a <skirt>.',
  'The {panda} has <red wings>. The {fox} has <pink wings>.',
  'The {cat} has a <black hat>. The {rabbit} has a <pink hat>.',
  'The {bear} has a <wand>. The {dog} has a <bag>.',
]

export const NOTES_SHE = [
  '{girl=She} has a <green dress>. {boy=He} has a <red hat>.',
  '{boy=He} has <black boots>. {girl=She} has <pink boots>.',
  '{girl=She} has a <crown>. {boy=He} has a <wand>.',
  '{boy=His} <hat> is <+green>. {girl=Her} <hat> is <+red>.',
  '{girl=Her} <bag> is <+pink>. {boy=His} <bag> is <+black>.',
  '{boy=He} has a <scarf>. {girl=She} has <wings>.',
  '{girl=Her} <boots> are <+red>. {boy=His} <socks> are <+green>.',
  '{girl=She} has a <red skirt>. {boy=He} has a <green scarf>.',
  '{boy=His} <scarf> is <+black>. {girl=Her} <scarf> is <+green>.',
  '{boy=He} has a <crown>, but {girl=she} has a <hat>.',
  '{girl=Her} <dress> is <+pink>. {boy=His} <boots> are <+black>.',
  '{girl=She} has a <bag>, but {boy=he} has a <wand>.',
]

/** Who wrote it? That is the first thing to find out. */
export const NOTES_RIDDLE = [
  'I am {frog=green}, and I can {frog=hop}. I have a <crown>. I am in the @castle@.',
  'I am {bear=big} and {bear=brown}. I have <red boots>. I am in the @rain@.',
  'I have {rabbit=long} {rabbit=ears}. I have a <pink bag>. I am on the @hill@.',
  'I am {panda=black} and {panda=white}. I have a <green hat>. I am on the @beach@.',
  'I have a {elephant=trunk}. I have a <wand>. I am on the @stage@.',
  'I can {dog=bark}. I have a <red scarf>. I am in the @snow@.',
  'I {fox=rhyme} with {fox=box}. I have <green socks>. I am in the @garden@.',
  'I {cat=rhyme} with {cat=hat}. I have <black boots>. I am on the @moon@.',
  'I {bear=rhyme} with {bear=chair}. I have a <pink dress>. I am on the @stage@.',
  'I can {rabbit=hop}, but I am {rabbit=not} {rabbit=green}. I have a <scarf>. I am in the @snow@.',
  'I am a {panda=bear}, but I am {panda=not} {panda=brown}. I have <red socks>. I am on the @hill@.',
  'I am {elephant=big}, but I am {elephant=not} a {elephant=bear}. I have <pink wings>. I am on the @moon@.',
]
/** Who could be taken for somebody else in a riddle: they are to choose from, too. */
export const MISTAKEN: Partial<Record<Friend, readonly Friend[]>> = {
  frog: ['rabbit'],
  bear: ['panda', 'elephant'],
  rabbit: ['frog'],
  panda: ['bear'],
  elephant: ['bear'],
  fox: ['dog'],
  cat: ['dog'],
}

/** Words that are not written as they sound, beside the small ones of the first readers: these are said whole. */
export const WHOLE_WORDS: ReadonlySet<string> = new Set(
  'are have with wand bear rabbit elephant castle stage snow white ears rhyme chair'.split(' '),
)
/** The other words of the notes were recorded for the books. */
export const NEW_WORDS = [
  ...['panda', 'elephant', 'socks', 'boots', 'dress', 'black', 'pink', 'wand', 'scarf', 'skirt', 'snow', 'beach'],
  ...['stage', 'brown', 'ears', 'trunk', 'bark', 'rhyme', 'box'],
] as const
/** As it is said by itself: "Boots." */
export const wordSaid = (word: string): string => `${word[0].toUpperCase()}${word.slice(1)}.`
