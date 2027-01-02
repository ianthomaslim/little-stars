/** What is said at the paper table. */
import type { BackId, BitId, PaperId, PunchId, ShapeId } from './paper'

export const PAPER_SAYS = {
  how: 'Choose a paper, and cut something out!',
  again: 'Here are your scissors, your paper and your glue!',
  cut: 'Cut with your finger, all the way around.',
  scissors: 'Or let the scissors do it by themselves.',
  fold: 'Folded in half! Begin at the fold, and end at the fold.',
  flat: 'Now the paper is flat again.',
  both: 'And open! Both sides are the same.',
  begin: 'Begin at the fold.',
  small: 'That is too small. Cut a bigger one!',
  stick: 'Push it into place, and it sticks.',
  eyes: 'Give it eyes, and it looks at you!',
  bits: 'What do you want to stick on?',
  backs: 'Where is it?',
  full: 'The picture is full. Take a new one!',
  turn: 'Turn it!',
  bigger: 'Bigger!',
  smaller: 'Smaller!',
  twin: 'And one more, just the same.',
  wake: 'Look, it is all alive!',
  none: 'First choose a paper, and cut something out.',
  over: 'Here is a new sheet.',
  more: 'What shall we cut out next?',
  away: 'Away with it!',
  shelf: 'These are your pictures!',
  many: 'The wall is full. Take a picture down, and there is room for a new one.',
  sure: 'Shall we throw this picture away?',
  gone: 'It is gone. Now there is room for a new one.',
  fresh: 'A new picture!',
  odd: 'What a funny shape! What could it be?',
  nice: 'Snip, snap! What will it be?',
} as const

export const SHAPE_SAYS: Record<ShapeId, string> = {
  circle: 'You cut out a circle!',
  oval: 'You cut out an oval!',
  triangle: 'You cut out a triangle!',
  square: 'You cut out a square!',
  rectangle: 'You cut out a rectangle!',
}
export const PUNCH_SAYS: Record<PunchId, string> = {
  circle: 'A circle',
  square: 'A square',
  triangle: 'A triangle',
  heart: 'A heart',
  star: 'A star',
  flower: 'A flower',
}
export const SHEET_SAYS: Record<PaperId, string> = {
  red: 'Red paper',
  orange: 'Orange paper',
  yellow: 'Yellow paper',
  green: 'Green paper',
  blue: 'Blue paper',
  purple: 'Purple paper',
  brown: 'Brown paper',
  white: 'White paper',
  dots: 'Paper with dots',
  batik: 'Batik paper',
}
export const BIT_SAYS: Record<BitId, string> = {
  eye: 'An eye',
  mouth: 'A mouth',
  nose: 'A red nose',
  moustache: 'A moustache',
  button: 'A button',
  bow: 'A bow',
  feather: 'A feather',
  leaf: 'A leaf',
  blossom: 'A flower',
  shell: 'A shell',
}
export const BACK_SAYS: Record<BackId, string> = {
  white: 'On white paper.',
  sky: 'Up in the sky.',
  meadow: 'In the meadow.',
  sea: 'Under the sea.',
  sand: 'On the beach.',
  night: 'In the night sky.',
}

/** Everything that can be said here, for the recordings. */
export const PAPER_LINES: readonly string[] = [
  ...new Set([
    ...Object.values(PAPER_SAYS),
    ...Object.values(SHAPE_SAYS),
    ...Object.values(PUNCH_SAYS),
    ...Object.values(SHEET_SAYS),
    ...Object.values(BIT_SAYS),
    ...Object.values(BACK_SAYS),
  ]),
]
