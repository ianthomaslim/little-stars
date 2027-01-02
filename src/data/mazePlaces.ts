/**
 * The places of Honey Maze: who walks there, where the way leads, what lies
 * on it, and the small funny things at the ends of the wrong ways.
 */
import type { EmojiId } from './emoji'

/** Everybody who is drawn walking. */
export type WalkerId = 'bear' | 'mole' | 'kitten' | 'penguin' | 'bee' | 'puppy' | 'rabbit' | 'mouse' | 'polar'

export type WorldId = 'garden' | 'burrow' | 'pillows' | 'snow' | 'sky' | 'town'

export type World = {
  hero: WalkerId
  /** What the voice calls it. */
  name: string
  /** Who is fetched on the way, and what the voice calls it. Nobody else can fly to the flower. */
  friend: { id: WalkerId; name: string } | null
  goal: EmojiId
  /** What comes out of it when somebody gets there. */
  cheer: EmojiId
  /** In the bubble. */
  text: string
  want: string
  done: string
  /** The same with a friend. */
  both: string
  /** What she picks up on the way. */
  pick: EmojiId
  picks: string
  funny: readonly FunnyId[]
  /** What stands around the maze. */
  around: readonly EmojiId[]
}

/** What something funny does when somebody comes by. */
export type Trick = 'sleep' | 'hop' | 'fly' | 'hide' | 'bounce' | 'wiggle' | 'rise' | 'shine'

export const FUNNY = {
  hedgehog: { trick: 'sleep', say: 'Shh! The hedgehog is asleep.' },
  squirrel: { trick: 'sleep', say: 'Shh! The squirrel is asleep.' },
  frog: { trick: 'hop', say: 'Hop! Hello, little frog.' },
  butterfly: { trick: 'fly', say: 'A butterfly! Off it goes.' },
  snail: { trick: 'hide', say: 'A snail! It carries its house.' },
  worm: { trick: 'wiggle', say: 'Hello, little worm!' },
  mouse: { trick: 'hide', say: 'Squeak! A little mouse.' },
  ant: { trick: 'wiggle', say: 'An ant! It is very busy.' },
  mushroom: { trick: 'bounce', say: 'Boing! A bouncy mushroom.' },
  gem: { trick: 'shine', say: 'Ooh! A shiny stone.' },
  teddy: { trick: 'bounce', say: 'A teddy! Who has lost you?' },
  sock: { trick: 'fly', say: 'Look, a smelly sock!' },
  balloon: { trick: 'rise', say: 'A balloon! Up it goes.' },
  duck: { trick: 'wiggle', say: 'Quack! Hello, duck.' },
  snowman: { trick: 'wiggle', say: 'Brr! Hello, snowman.' },
  seal: { trick: 'bounce', say: 'A seal! It can clap.' },
  bird: { trick: 'fly', say: 'A bird! It sings for you.' },
  kite: { trick: 'rise', say: 'Whee! A kite.' },
  raincloud: { trick: 'wiggle', say: 'Drip, drop! A rain cloud.' },
  rainbow: { trick: 'shine', say: 'Ooh! A rainbow.' },
  cat: { trick: 'bounce', say: 'Miaow! The cat likes you.' },
  taxi: { trick: 'bounce', say: 'Beep, beep! A taxi.' },
  ball: { trick: 'hop', say: 'A ball! Boing, boing!' },
  trumpet: { trick: 'shine', say: 'Toot! That was a trumpet.' },
  owl: { trick: 'wiggle', say: 'Hoo, hoo! A friendly owl.' },
  fox: { trick: 'sleep', say: 'Shh! The fox is asleep.' },
  rabbit: { trick: 'sleep', say: 'Shh! The rabbit is asleep.' },
} as const satisfies Partial<Record<EmojiId, { trick: Trick; say: string }>>

export type FunnyId = keyof typeof FUNNY

/** After dark everybody is asleep, but for the owl, and that is a nice one. */
export const AT_NIGHT: readonly FunnyId[] = ['owl', 'hedgehog', 'fox', 'rabbit', 'squirrel']

export const WORLDS: Record<WorldId, World> = {
  garden: {
    hero: 'bear',
    name: 'bear',
    friend: { id: 'rabbit', name: 'rabbit' },
    goal: 'honey',
    cheer: 'heart',
    text: 'To the honey!',
    want: 'The bear is looking for honey.',
    done: 'Yum, yum! The bear has found the honey.',
    both: 'There is honey for the bear and the rabbit.',
    pick: 'tulip',
    picks: 'flowers',
    funny: ['hedgehog', 'frog', 'butterfly', 'snail'],
    around: ['tree', 'sunflower', 'mushroom', 'rose', 'tulip'],
  },
  burrow: {
    hero: 'mole',
    name: 'mole',
    friend: { id: 'mouse', name: 'mouse' },
    goal: 'bed',
    cheer: 'zzz',
    text: 'To the bed!',
    want: 'The mole is tired, and wants to go to bed.',
    done: 'Good night, little mole! Sleep well.',
    both: 'The mole and the mouse are in bed. Good night!',
    pick: 'gem',
    picks: 'shiny stones',
    funny: ['worm', 'mouse', 'ant', 'mushroom'],
    around: ['carrot', 'rock', 'onion', 'bone', 'potato'],
  },
  pillows: {
    hero: 'kitten',
    name: 'kitten',
    friend: { id: 'puppy', name: 'dog' },
    goal: 'yarn',
    cheer: 'heart',
    text: 'To the ball of wool!',
    want: 'The kitten wants to play with the wool.',
    done: 'Purr! Now the kitten can play.',
    both: 'Now the kitten and the dog can play.',
    pick: 'sock',
    picks: 'socks',
    funny: ['teddy', 'balloon', 'duck', 'mouse'],
    around: ['teddy', 'book', 'robot', 'ball', 'drum'],
  },
  snow: {
    hero: 'penguin',
    name: 'penguin',
    friend: { id: 'polar', name: 'polar bear' },
    goal: 'fish',
    cheer: 'heart',
    text: 'To the fish!',
    want: 'The penguin is hungry, and smells a fish.',
    done: 'Gulp! That was a good fish.',
    both: 'The penguin and the polar bear share the fish.',
    pick: 'glove',
    picks: 'gloves',
    funny: ['snowman', 'seal', 'squirrel', 'bird'],
    around: ['pinetree', 'snowman', 'pinetree', 'sled', 'mountain'],
  },
  sky: {
    hero: 'bee',
    name: 'bee',
    friend: null,
    goal: 'blossom',
    cheer: 'sparkles',
    text: 'To the flower!',
    want: 'The bee is looking for the flower.',
    done: 'Bzzz! The flower is full of nectar.',
    both: '',
    pick: 'star',
    picks: 'stars',
    funny: ['kite', 'raincloud', 'bird', 'rainbow'],
    around: ['balloon', 'airplane', 'helicopter', 'rainbow', 'bird'],
  },
  town: {
    hero: 'puppy',
    name: 'dog',
    friend: { id: 'kitten', name: 'cat' },
    goal: 'bone',
    cheer: 'heart',
    text: 'To the bone!',
    want: 'The dog is looking for a bone.',
    done: 'Crunch, crunch! What a good bone.',
    both: 'The dog has a bone, and the cat has a friend.',
    pick: 'ball',
    picks: 'balls',
    funny: ['cat', 'taxi', 'duck', 'trumpet'],
    around: ['house', 'tree', 'bus', 'school', 'bicycle'],
  },
}

export const WORLD_IDS = Object.keys(WORLDS) as WorldId[]
