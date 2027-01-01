/**
 * The toy box: things to play with just for fun, like painting. There is
 * nothing to win and nothing to lose in it, no stars, no levels and nothing
 * that calls her back. What she makes is kept.
 */

/** In the order they stand in the box. */
export const TOY_IDS = ['books', 'house', 'fireworks', 'mirror', 'band', 'kitchen', 'tank'] as const

export type ToyId = (typeof TOY_IDS)[number]

export type ToyInfo = {
  id: ToyId
  title: string
  /** Said when it is taken out of the box. */
  say: string
  color: string
  shade: string
  /** What it is good for, in a parent's words. */
  about: string
}

export const TOYS: Record<ToyId, ToyInfo> = {
  books: {
    id: 'books',
    title: 'Bookshelf',
    say: 'Bookshelf',
    color: '#7a5bc7',
    shade: '#573d99',
    about:
      'Picture books read aloud, with every word lighting up as it is said. She can also read by herself, and tap a word she does not know, or tell the story to the pictures.',
  },
  house: {
    id: 'house',
    title: 'Little House',
    say: 'Little house',
    color: '#d96a4e',
    shade: '#a84a33',
    about:
      'A doll’s house with a garden. She decides who lives there and what they do all day: a bath, a meal, a turn on the swing, and off to bed when the lamps go out.',
  },
  fireworks: {
    id: 'fireworks',
    title: 'Fireworks',
    say: 'Fireworks',
    color: '#3b3f9e',
    shade: '#272a72',
    about: 'Shapes and colours in the night sky, wherever she taps.',
  },
  mirror: {
    id: 'mirror',
    title: 'Magic Mirror',
    say: 'Magic mirror',
    color: '#b0418f',
    shade: '#86306c',
    about: 'Drawing that is mirrored all round, into butterflies, flowers and snowflakes: symmetry to play with.',
  },
  band: {
    id: 'band',
    title: 'Animal Band',
    say: 'Animal band',
    color: '#d9622b',
    shade: '#a94517',
    about: 'Animals who play together in time, eight bars to play along on, and eleven songs to follow note by note.',
  },
  kitchen: {
    id: 'kitchen',
    title: 'Little Kitchen',
    say: 'Little kitchen',
    color: '#c23f55',
    shade: '#932a3d',
    about: 'Cakes, pizzas and ice creams made just as she likes them, for her animal friends to eat up.',
  },
  tank: {
    id: 'tank',
    title: 'Fish Tank',
    say: 'Fish tank',
    color: '#1f82cd',
    shade: '#155f99',
    about: 'Fish of her own making, each with a name. They swim, eat, and come to her finger.',
  },
}

export const isToy = (id: unknown): id is ToyId => (TOY_IDS as readonly unknown[]).includes(id)
