/**
 * The toy box: things to play with just for fun, like painting. There is
 * nothing to win and nothing to lose in it, no stars, no levels and nothing
 * that calls her back. What she makes is kept.
 */

/** In the order they stand in the box. */
export const TOY_IDS = ['fireworks', 'mirror'] as const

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
}

export const isToy = (id: unknown): id is ToyId => (TOY_IDS as readonly unknown[]).includes(id)
