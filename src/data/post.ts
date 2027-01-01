/** Who lives in the street of the Post Office game, what comes out of the parcels, and what is written in the letters. */
import type { EmojiId } from './emoji'

/** Everybody here has a picture that is a face, so that they can look out of a window. */
export const NEIGHBOURS = {
  fox: { name: 'Fox', fur: '#FF822D', tummy: '#FFE4B8' },
  pig: { name: 'Pig', fur: '#FF8687', tummy: '#FFC9C6' },
  bear: { name: 'Bear', fur: '#A56953', tummy: '#E0B49F' },
  cat: { name: 'Cat', fur: '#FFB02E', tummy: '#FFE3AE' },
  dog: { name: 'Dog', fur: '#E9BC7C', tummy: '#FFF1DA' },
  frog: { name: 'Frog', fur: '#00C765', tummy: '#FCD53F' },
  lion: { name: 'Lion', fur: '#F59F2B', tummy: '#FFE0A6' },
  mouse: { name: 'Mouse', fur: '#CDC4D6', tummy: '#F1ECF6' },
  rabbit: { name: 'Rabbit', fur: '#CDC4D6', tummy: '#F6F1FA' },
  panda: { name: 'Panda', fur: '#433B53', tummy: '#FFFFFF' },
  tiger: { name: 'Tiger', fur: '#FF8A1F', tummy: '#FFF3E0' },
  cow: { name: 'Cow', fur: '#E4E0EA', tummy: '#FFC9C6' },
  koala: { name: 'Koala', fur: '#9C9C9C', tummy: '#DADADA' },
  monkey: { name: 'Monkey', fur: '#7D4533', tummy: '#E8AE9C' },
} as const satisfies Partial<Record<EmojiId, { name: string; fur: string; tummy: string }>>

export type Who = keyof typeof NEIGHBOURS
export const WHO = Object.keys(NEIGHBOURS) as Who[]
export const nameOf = (who: Who): string => NEIGHBOURS[who].name

/** Names that begin alike: the first letter alone does not tell them apart. */
export const ALIKE: readonly [Who, Who][] = [
  ['fox', 'frog'],
  ['cat', 'cow'],
  ['pig', 'panda'],
  ['mouse', 'monkey'],
]

/** What is in the parcels. Each of them can do something, or at least make a noise. */
export const GIFTS = [
  'trumpet',
  'drum',
  'ball',
  'balloon',
  'teddy',
  'kite',
  'robot',
  'cake',
  'umbrella',
  'bell',
  'guitar',
  'crown',
  'rocket',
  'yoyo',
] as const satisfies readonly EmojiId[]
export type Gift = (typeof GIFTS)[number]

// ------------------------------------------------------------ letters without a name

export type Riddle = {
  lines: readonly [string, string, string]
  /** Of these it could nearly be said too: they do not live in the street when this letter comes. */
  not?: readonly Who[]
}

export const RIDDLES: Record<Who, Riddle> = {
  fox: { lines: ['I am orange.', 'I have a big tail.', 'I run in the wood at night.'], not: ['tiger', 'cat'] },
  pig: { lines: ['I am pink.', 'I like to sit in the mud.', 'I say oink.'] },
  bear: { lines: ['I am big and brown.', 'I like honey.', 'I sleep all winter.'] },
  cat: { lines: ['I can purr.', 'I like milk.', 'I have soft paws.'], not: ['tiger', 'lion'] },
  dog: { lines: ['I wag my tail.', 'I like my bone.', 'I say woof.'] },
  frog: { lines: ['I am green.', 'I can hop.', 'I live in a pond.'] },
  lion: { lines: ['I can roar.', 'I am a big cat.', 'I have long hair.'], not: ['tiger'] },
  mouse: { lines: ['I am very small.', 'I like cheese.', 'I say squeak.'] },
  rabbit: { lines: ['I have long ears.', 'I can hop.', 'I like carrots.'], not: ['koala'] },
  panda: { lines: ['I am black and white.', 'I like to climb.', 'I eat bamboo.'], not: ['koala', 'cow'] },
  tiger: { lines: ['I can roar.', 'I am a big cat.', 'I have black stripes.'], not: ['lion'] },
  cow: { lines: ['I live on a farm.', 'I eat grass.', 'I give you milk.'] },
  koala: { lines: ['I am grey.', 'I live in a tree.', 'I sleep all day.'], not: ['mouse', 'panda', 'monkey'] },
  monkey: { lines: ['I swing in the trees.', 'I have a long tail.', 'I like bananas.'], not: ['koala'] },
}

// ------------------------------------------------------------ letters with something missing

/** As it should be. Where it begins, a name and "I" have a capital letter, and it ends in a full stop or a question mark. */
export const MENDS: readonly { text: string; pic: EmojiId }[] = [
  { text: 'The sun is hot.', pic: 'sun' },
  { text: 'My cake is big.', pic: 'cake' },
  { text: 'We can play today.', pic: 'ball' },
  { text: 'The baby is asleep.', pic: 'baby' },
  { text: 'Can you hop?', pic: 'frog' },
  { text: 'Where is my hat?', pic: 'hat' },
  { text: 'Do you like cake?', pic: 'cake' },
  { text: 'What is in the box?', pic: 'box' },
  { text: 'I like red apples.', pic: 'apple' },
  { text: 'I can see a boat.', pic: 'sailboat' },
  { text: 'Can I come too?', pic: 'bus' },
  { text: 'May I have a kite?', pic: 'kite' },
  { text: 'My friend is Bear.', pic: 'bear' },
  { text: 'We went to see Panda.', pic: 'panda' },
  { text: 'Is Frog at home?', pic: 'frog' },
  { text: 'Can Pig come to tea?', pic: 'cup' },
]

// ------------------------------------------------------------ postcards of her own

/** What is on the card, and the word for it in her sentence. */
export type Answer = { pic: EmojiId; word: string }
export type Question = {
  id: string
  /** What somebody in the street would like to know. */
  ask: string
  /** Her sentence, with a gap for the word she chooses. */
  frame: string
  answers: readonly Answer[]
  /** What comes back. */
  reply: string
  /** What it practises, for a parent. */
  about: string
}

const as = (...pics: EmojiId[]): Answer[] => pics.map((pic) => ({ pic, word: pic }))

/** The shortest sentence first. */
export const QUESTIONS: readonly Question[] = [
  {
    id: 'eat',
    ask: 'What do you like to eat?',
    frame: 'I like _.',
    answers: as('pizza', 'noodles', 'soup', 'rice', 'cake', 'honey', 'chocolate', 'corn'),
    reply: 'Yum! I like that too.',
    about: 'what she likes to eat',
  },
  {
    id: 'feel',
    ask: 'How are you today?',
    frame: 'I am _.',
    answers: [
      { pic: 'smile', word: 'happy' },
      { pic: 'asleep', word: 'sleepy' },
      { pic: 'crying', word: 'sad' },
      { pic: 'sandwich', word: 'hungry' },
    ],
    reply: 'Thank you for telling me. Here is a big hug!',
    about: 'how she is',
  },
  {
    id: 'do',
    ask: 'What can you do?',
    frame: 'I can _.',
    answers: [
      ...as('swim', 'run', 'clap'),
      { pic: 'dancer', word: 'dance' },
      { pic: 'singer', word: 'sing' },
      { pic: 'cook', word: 'cook' },
    ],
    reply: 'That is great! Will you show me?',
    about: 'what she can do',
  },
  {
    id: 'see',
    ask: 'What can you see?',
    frame: 'I can see a _.',
    answers: [...as('star', 'bird', 'tree', 'snail', 'kite', 'butterfly', 'castle'), { pic: 'sailboat', word: 'boat' }],
    reply: 'Oh, I want to see it too!',
    about: 'what she can see',
  },
  {
    id: 'play',
    ask: 'What do you play with?',
    frame: 'I play with my _.',
    answers: as('ball', 'teddy', 'kite', 'drum', 'robot', 'train', 'puzzle', 'balloon'),
    reply: 'What fun! Can I play with you?',
    about: 'what she plays with',
  },
  {
    id: 'be',
    ask: 'What do you want to be?',
    frame: 'I want to be a _.',
    answers: as('cook', 'singer', 'dancer', 'teacher', 'clown', 'robot'),
    reply: 'You will be very good at that.',
    about: 'what she wants to be',
  },
  {
    id: 'go',
    ask: 'Where do you want to go?',
    frame: 'I want to go to the _.',
    answers: [
      ...as('beach', 'moon', 'castle', 'island'),
      { pic: 'wave', word: 'sea' },
      { pic: 'tractor', word: 'farm' },
    ],
    reply: 'Hooray! Let us go there together.',
    about: 'where she wants to go',
  },
]

export const QUESTION = Object.fromEntries(QUESTIONS.map((q) => [q.id, q])) as Record<string, Question>

/** "I like pizza." */
export const sentenceOf = (question: Question, answer: Answer): string => question.frame.replace('_', answer.word)
