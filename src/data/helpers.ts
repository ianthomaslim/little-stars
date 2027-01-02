/**
 * The people who help, for Helper Town: what they do, what they drive and need and where they work, and everything
 * that can go wrong in a small town, with what they do about it.
 */
import { emojiUrl, type EmojiId } from './emoji'

const own = import.meta.glob<string>('../assets/help/*.svg', { eager: true, query: '?url', import: 'default' })

/** Pictures that only this game has. */
export const OWN_PICS = [
  ...['firefighter', 'police', 'doctor', 'baker', 'farmer', 'mechanic', 'builder', 'teacher', 'postman', 'vet'],
  ...['abacus', 'bandage', 'bowl', 'bricks', 'crash', 'extinguisher', 'feverish', 'hurt', 'letter', 'parcel'],
  ...['phone', 'pickup', 'postbox', 'queasy', 'scooter', 'seedling', 'spanner', 'stethoscope', 'swimming', 'torch'],
  ...['trafficlight', 'tyre', 'wheat', 'wind'],
] as const
/** A picture of the app, or with a colon one of this game's own. */
export type Pic = EmojiId | `:${string}`
export const picUrl = (pic: Pic): string =>
  pic.startsWith(':') ? own[`../assets/help/${pic.slice(1)}.svg`] : emojiUrl(pic as EmojiId)

export const HELPER_IDS = [
  'firefighter',
  'doctor',
  'police',
  'baker',
  'postman',
  'farmer',
  'vet',
  'mechanic',
  'builder',
  'teacher',
] as const
export type HelperId = (typeof HELPER_IDS)[number]

export type PlaceId =
  'firestation' | 'hospital' | 'policestation' | 'bakery' | 'postoffice' | 'farm' | 'garage' | 'site' | 'school'

export type Helper = {
  id: HelperId
  name: string
  /** On a card to read. */
  word: string
  /** "The baker bakes bread and cakes." */
  does: string
  drives: Pic
  /** What is needed for the work, with the name of it, and how the need is told. */
  tool: { pic: Pic; name: string; need: string } | null
  place: PlaceId | null
  riddles: readonly [string, string]
  /** Whose work is so much like it that both would be right. */
  like?: HelperId
}

export const HELPERS: Record<HelperId, Helper> = {
  firefighter: {
    id: 'firefighter',
    name: 'firefighter',
    word: 'firefighter',
    does: 'The firefighter puts out fires.',
    drives: 'fireengine',
    tool: { pic: ':extinguisher', name: 'fire extinguisher', need: 'There is a small fire, and I want to put it out.' },
    place: 'firestation',
    riddles: ['I wear a red helmet, and I climb up a long ladder.', 'When something burns, I come with lots of water.'],
  },
  doctor: {
    id: 'doctor',
    name: 'doctor',
    word: 'doctor',
    does: 'The doctor makes us well again.',
    drives: 'ambulance',
    tool: { pic: ':stethoscope', name: 'stethoscope', need: 'I want to hear how your heart beats.' },
    place: 'hospital',
    riddles: ['I listen to your heart, and I look into your mouth.', 'When you are ill, I make you well again.'],
    like: 'vet',
  },
  police: {
    id: 'police',
    name: 'police officer',
    word: 'police',
    does: 'The police officer keeps us safe.',
    drives: 'policecar',
    tool: { pic: ':torch', name: 'torch', need: 'It is dark, and I am looking for somebody who is lost.' },
    place: 'policestation',
    riddles: ['I wear a blue cap, and my car has a blue light.', 'If you are lost in the city, come to me.'],
  },
  baker: {
    id: 'baker',
    name: 'baker',
    word: 'baker',
    does: 'The baker bakes bread and cakes.',
    drives: 'van',
    tool: { pic: ':bowl', name: 'bowl and a spoon', need: 'I want to stir the cake mixture.' },
    place: 'bakery',
    riddles: [
      'I get up at night, so that you have bread in the morning.',
      'I wear a white hat, and my shop smells of cake.',
    ],
  },
  postman: {
    id: 'postman',
    name: 'postman',
    word: 'postman',
    does: 'The postman brings letters and parcels.',
    drives: ':scooter',
    tool: { pic: 'bag', name: 'big bag', need: 'I have a hundred letters to carry.' },
    place: 'postoffice',
    riddles: ['I go from door to door with a big bag.', 'I read the address, and I ring the bell.'],
  },
  farmer: {
    id: 'farmer',
    name: 'farmer',
    word: 'farmer',
    does: 'The farmer grows our food.',
    drives: 'tractor',
    tool: { pic: 'bucket', name: 'bucket', need: 'I want to milk my cow.' },
    place: 'farm',
    riddles: ['I have cows and hens, and I drive a tractor.', 'I put seeds in the ground, and later there is corn.'],
  },
  vet: {
    id: 'vet',
    name: 'vet',
    word: 'vet',
    does: 'The vet helps animals that are ill.',
    drives: 'car',
    tool: { pic: ':bandage', name: 'plaster', need: 'This puppy has hurt its paw.' },
    place: null,
    riddles: ['I am a doctor, but the ones I help say woof and miaow.', 'Is your rabbit ill? Then bring it to me.'],
    like: 'doctor',
  },
  mechanic: {
    id: 'mechanic',
    name: 'mechanic',
    word: 'mechanic',
    does: 'The mechanic mends cars.',
    drives: ':pickup',
    tool: { pic: ':spanner', name: 'spanner', need: 'This wheel is loose, and I want to make it tight.' },
    place: 'garage',
    riddles: ['I mend cars, and my hands get oily.', 'When a car will not go, I make it go again.'],
  },
  builder: {
    id: 'builder',
    name: 'builder',
    word: 'builder',
    does: 'The builder builds houses.',
    drives: 'truck',
    tool: { pic: ':bricks', name: 'heap of bricks', need: 'I want to build a wall.' },
    place: 'site',
    riddles: [
      'I wear a yellow helmet, and I make walls and roofs.',
      'First there is nothing, and when I am done there is a house.',
    ],
  },
  teacher: {
    id: 'teacher',
    name: 'teacher',
    word: 'teacher',
    does: 'The teacher helps us learn.',
    drives: 'bus',
    tool: { pic: 'book', name: 'book', need: 'I want to read a story to my class.' },
    place: 'school',
    riddles: ['I know all the children in my class by name.', 'I show you how to read and how to count.'],
  },
}

export const PLACES: Record<PlaceId, { name: string; sign: string; pic: Pic; color: string }> = {
  firestation: { name: 'fire station', sign: 'Fire', pic: 'fire', color: '#e0524a' },
  hospital: { name: 'hospital', sign: 'Hospital', pic: ':stethoscope', color: '#f4f7fb' },
  policestation: { name: 'police station', sign: 'Police', pic: 'policecar', color: '#5f9be0' },
  bakery: { name: 'bakery', sign: 'Bakery', pic: 'bread', color: '#f3b765' },
  postoffice: { name: 'post office', sign: 'Post', pic: ':letter', color: '#f08a4a' },
  farm: { name: 'farm', sign: 'Farm', pic: 'cow', color: '#c5563f' },
  garage: { name: 'garage', sign: 'Garage', pic: ':tyre', color: '#8e9bb3' },
  site: { name: 'building site', sign: 'Building', pic: ':bricks', color: '#f2cf63' },
  school: { name: 'school', sign: 'School', pic: 'book', color: '#9a7bd6' },
}

/** Somebody rings, and this is why. */
export type Trouble = {
  id: string
  helper: HelperId
  /** Who is on the telephone. */
  who: EmojiId
  say: string
  /** What is wrong, and how it is when somebody has helped. */
  pics: readonly Pic[]
  after: readonly Pic[]
  done: string
}
const trouble = (
  helper: HelperId,
  id: string,
  who: EmojiId,
  say: string,
  pics: readonly Pic[],
  after: readonly Pic[],
  done: string,
): Trouble => ({ helper, id, who, say, pics, after, done })

export const TROUBLES: readonly Trouble[] = [
  trouble(
    'firefighter',
    'kitchen',
    'bear',
    'There is a fire in my kitchen!',
    ['cook', 'fire'],
    ['cook', 'sparkles'],
    'The firefighter puts out the fire with lots of water.',
  ),
  trouble(
    'firefighter',
    'tree',
    'mouse',
    'My kitten is up in the tree, and it cannot come down!',
    ['tree', 'cat'],
    ['cat', 'heart'],
    'The firefighter climbs up the ladder and gets the kitten.',
  ),
  trouble(
    'firefighter',
    'bin',
    'pig',
    'Something is burning in my bin!',
    ['bin', 'fire'],
    ['bin', 'sparkles'],
    'The firefighter puts it out, and the house is safe.',
  ),
  trouble(
    'doctor',
    'hot',
    'boy',
    'I feel so hot, and my head hurts!',
    [':feverish'],
    ['smile'],
    'The doctor gives some medicine, and soon it is better.',
  ),
  trouble(
    'doctor',
    'fell',
    'girl',
    'I fell down, and my knee hurts!',
    ['crying', ':bandage'],
    ['smile', ':bandage'],
    'The doctor puts a plaster on the knee.',
  ),
  trouble(
    'doctor',
    'tummy',
    'man',
    'My tummy feels so bad!',
    [':queasy'],
    ['smile'],
    'The doctor feels the tummy, and brings a cup of warm tea.',
  ),
  trouble(
    'police',
    'lost',
    'panda',
    'I am lost! I cannot find my mummy!',
    ['crying', 'question'],
    ['panda', 'heart'],
    'The police officer finds Mummy, and she gives a big hug.',
  ),
  trouble(
    'police',
    'bicycle',
    'fox',
    'Somebody took my bicycle!',
    ['bicycle', 'question'],
    ['bicycle', 'heart'],
    'The police officer looks everywhere, and finds the bicycle.',
  ),
  trouble(
    'police',
    'lights',
    'lion',
    'The traffic light is broken, and all the cars want to go at once!',
    [':trafficlight', 'lightning'],
    ['car', 'taxi'],
    'The police officer stands on the road and shows who can go.',
  ),
  trouble(
    'baker',
    'bread',
    'rabbit',
    'We have no bread for breakfast!',
    ['bread', 'question'],
    ['bread', 'heart'],
    'The baker brings bread that is still warm.',
  ),
  trouble(
    'baker',
    'birthday',
    'cat',
    'It is my birthday, and I have no cake!',
    ['cake', 'question'],
    ['cake', 'party'],
    'The baker brings a big cake with candles.',
  ),
  trouble(
    'baker',
    'cupcakes',
    'monkey',
    'All my friends are coming, and I want cupcakes for them!',
    ['cupcake', 'question'],
    ['cupcake', 'cupcake'],
    'The baker brings cupcakes for everybody.',
  ),
  trouble(
    'postman',
    'grandma',
    'girl',
    'I wrote a letter to Grandma. Who can take it to her?',
    [':letter', 'grandma'],
    ['grandma', 'heart'],
    'The postman takes the letter to Grandma.',
  ),
  trouble(
    'postman',
    'parcel',
    'hippo',
    'I am waiting for a big parcel!',
    [':parcel', 'question'],
    [':parcel', 'heart'],
    'The postman rings the bell. Here is the parcel!',
  ),
  trouble(
    'postman',
    'faraway',
    'koala',
    'I want to send a card to a friend far away!',
    [':letter', 'globe'],
    ['airplane', ':letter'],
    'The postman takes the card, and it flies over the sea.',
  ),
  trouble(
    'farmer',
    'milk',
    'mouse',
    'The shop has no more milk and no more eggs!',
    ['milk', 'question'],
    ['milk', 'egg'],
    'The farmer brings fresh milk and eggs.',
  ),
  trouble(
    'farmer',
    'cow',
    'dog',
    'There is a cow on the road!',
    ['wholecow', 'question'],
    ['wholecow', 'heart'],
    'The farmer takes the cow back to the farm.',
  ),
  trouble(
    'farmer',
    'corn',
    'bear',
    'The shop has no more carrots and no more corn!',
    ['corn', 'question'],
    ['carrot', 'corn'],
    'The farmer brings a whole tractor full.',
  ),
  trouble(
    'vet',
    'paw',
    'boy',
    'My dog has hurt its paw!',
    ['dog', ':bandage'],
    ['dog', 'heart'],
    'The vet puts a plaster on the paw.',
  ),
  trouble(
    'vet',
    'rabbit',
    'woman',
    'My rabbit does not want to eat!',
    ['rabbit', 'carrot'],
    ['rabbit', 'heart'],
    'The vet looks at its teeth, and now the carrot tastes good again.',
  ),
  trouble(
    'vet',
    'bird',
    'girl',
    'I found a little bird, and its wing is hurt!',
    ['bird', ':bandage'],
    ['bird', 'sun'],
    'The vet looks after the bird until it can fly again.',
  ),
  trouble(
    'mechanic',
    'start',
    'frog',
    'My car will not start!',
    ['car', 'question'],
    ['car', 'heart'],
    'The mechanic mends the engine, and off it goes.',
  ),
  trouble(
    'mechanic',
    'tyre',
    'elephant',
    'My bus has a flat tyre!',
    ['bus', ':tyre'],
    ['bus', 'heart'],
    'The mechanic puts on a new wheel.',
  ),
  trouble(
    'mechanic',
    'noise',
    'tiger',
    'My motorbike makes a funny noise!',
    ['motorbike', ':crash'],
    ['motorbike', 'heart'],
    'The mechanic looks inside, and now it runs well again.',
  ),
  trouble(
    'builder',
    'wall',
    'pig',
    'The wind blew my wall down!',
    [':wind', ':bricks'],
    [':bricks', 'heart'],
    'The builder makes a new wall, brick by brick.',
  ),
  trouble(
    'builder',
    'baby',
    'panda',
    'We have a new baby, and our house is too small!',
    ['house', 'baby'],
    ['house', 'heart'],
    'The builder builds one more room.',
  ),
  trouble(
    'builder',
    'roof',
    'cat',
    'There is a hole in my roof, and the rain comes in!',
    ['house', 'raincloud'],
    ['house', 'sun'],
    'The builder mends the roof, and it is dry inside.',
  ),
  trouble(
    'teacher',
    'read',
    'fox',
    'I want to learn to read!',
    ['book', 'question'],
    ['book', 'heart'],
    'The teacher shows the letters, one by one.',
  ),
  trouble(
    'teacher',
    'count',
    'rabbit',
    'How much is four and three? I do not know!',
    [':abacus', 'question'],
    [':abacus', 'heart'],
    'The teacher helps, and they count it together.',
  ),
  trouble(
    'teacher',
    'name',
    'monkey',
    'I want to write my name, and I do not know how!',
    ['pencil', 'question'],
    ['writing', 'heart'],
    'The teacher shows how to write it.',
  ),
]

/** Three pictures in the order in which it happens. */
export type Story = { id: string; pics: readonly [Pic, Pic, Pic]; parts: readonly [string, string, string] }
export const STORIES: readonly Story[] = [
  {
    id: 'bread',
    pics: [':wheat', ':bowl', 'bread'],
    parts: ['First the farmer cuts the wheat.', 'Then the baker mixes the dough.', 'And then there is bread.'],
  },
  {
    id: 'letter',
    pics: ['writing', ':postbox', 'grandma'],
    parts: ['First she writes a letter.', 'Then it goes into the postbox.', 'And then Grandma reads it.'],
  },
  {
    id: 'milk',
    pics: ['wholecow', 'bucket', 'milk'],
    parts: ['First the farmer milks the cow.', 'Then there is milk in the bucket.', 'And then we drink it.'],
  },
  {
    id: 'fire',
    pics: ['fire', ':phone', 'fireengine'],
    parts: ['First there is a fire.', 'Then somebody rings for help.', 'And then the fire engine comes.'],
  },
  {
    id: 'house',
    pics: [':bricks', ':builder', 'house'],
    parts: ['First there is a heap of bricks.', 'Then the builder comes.', 'And then there is a house.'],
  },
  {
    id: 'corn',
    pics: [':seedling', 'raincloud', 'corn'],
    parts: ['First there is a little plant.', 'Then the rain falls on it.', 'And then there is corn.'],
  },
  {
    id: 'ill',
    pics: [':feverish', ':doctor', 'smile'],
    parts: ['First he feels ill.', 'Then the doctor comes.', 'And then he is well again.'],
  },
  {
    id: 'cake',
    pics: ['egg', ':bowl', 'cake'],
    parts: ['First the baker takes some eggs.', 'Then he stirs the mixture.', 'And then there is a cake.'],
  },
  {
    id: 'car',
    pics: [':crash', ':mechanic', 'car'],
    parts: ['First there is a loud bang.', 'Then the mechanic comes.', 'And then the car works again.'],
  },
]

/** When to ring 112, and when Mummy or Daddy can help. */
export type Case = { id: string; pics: readonly Pic[]; say: string }
export const URGENT: readonly (Case & { sends: HelperId })[] = [
  { id: 'house', pics: ['house', 'fire'], say: 'A house is on fire.', sends: 'firefighter' },
  { id: 'crash', pics: ['car', ':crash'], say: 'Two cars had a bad crash.', sends: 'doctor' },
  { id: 'fall', pics: ['ladder', ':hurt'], say: 'A man fell off a ladder, and he cannot get up.', sends: 'doctor' },
  { id: 'lost', pics: ['girl', 'question'], say: 'A little girl is all alone in the big city.', sends: 'police' },
  {
    id: 'water',
    pics: ['wave', ':swimming'],
    say: 'Somebody is in deep water, and cannot swim.',
    sends: 'firefighter',
  },
  { id: 'forest', pics: ['pinetree', 'fire'], say: 'There is a fire in the forest.', sends: 'firefighter' },
]
export const NOT_URGENT: readonly Case[] = [
  { id: 'teddy', pics: ['teddy', 'question'], say: 'Teddy is lost.' },
  { id: 'hungry', pics: ['sandwich', 'question'], say: 'Somebody is hungry.' },
  { id: 'juice', pics: ['juice', 'bubbles'], say: 'The juice is on the floor.' },
  { id: 'crayon', pics: ['crayon', 'lightning'], say: 'The crayon is broken.' },
  { id: 'rain', pics: ['raincloud', 'umbrella'], say: 'It is raining, and the umbrella is at home.' },
  { id: 'ball', pics: ['ball', 'house'], say: 'The ball is on the roof.' },
  { id: 'sock', pics: ['sock', 'question'], say: 'One sock is gone.' },
  { id: 'bored', pics: ['dice', 'question'], say: 'Nobody wants to play.' },
]

export const HOUSE_COLORS = ['red', 'blue', 'yellow', 'green', 'purple'] as const
export type HouseColor = (typeof HOUSE_COLORS)[number]
/** Who can look out of a window, to know a house by. */
export const PETS = ['cat', 'dog', 'parrot', 'rabbit'] as const
export type Pet = (typeof PETS)[number]
