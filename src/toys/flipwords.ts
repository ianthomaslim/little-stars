/** What is said at the flip book. */
import type { Actor, Ink, Move, Pen, Scene } from './flip'

export const FLIP_SAYS = {
  how: 'Draw something small. Then we make it move!',
  next: 'Now take a new page, and change a little bit.',
  play: 'Now turn the pages fast, and watch!',
  moves: 'It moves! You made a film.',
  one: 'One page cannot move yet. Take a new page!',
  first: 'First draw something on this page.',
  full: 'That was the last page. Now watch your film!',
  much: 'This page is full. Take a new one!',
  magic: 'What shall it do?',
  pictures: 'Choose a picture, and put it on the page.',
  hand: 'Move it with your finger.',
  rubber: 'Rub out what you do not want.',
  slow: 'Slowly, like a snail.',
  fast: 'Fast, like a rabbit.',
  shelf: 'These are your flip books!',
  many: 'The shelf is full. Throw a book away, and there is room for a new one.',
  sure: 'Shall we throw this book away?',
  gone: 'It is gone. Now there is room for a new one.',
  fresh: 'A new flip book!',
}

export const PEN_SAYS: Record<Pen, string> = { thin: 'A thin pen', thick: 'A thick pen' }

export const INK_SAYS: Record<Ink, string> = {
  black: 'Black',
  red: 'Red',
  orange: 'Orange',
  yellow: 'Yellow',
  green: 'Green',
  blue: 'Blue',
  purple: 'Purple',
  white: 'White',
}

export const MOVE_SAYS: Record<Move, string> = {
  hop: 'Hop, hop, hop!',
  fly: 'It flies away, and comes back!',
  grow: 'It grows and grows!',
  turn: 'Round and round it goes!',
  dance: 'It dances!',
}

export const SCENE_SAYS: Record<Scene, string> = {
  paper: 'On white paper.',
  meadow: 'In the meadow.',
  sea: 'Under the sea.',
  night: 'In the night sky.',
  room: 'In a room.',
}

export const ACTOR_SAYS: Record<Actor, string> = {
  ball: 'A ball',
  cat: 'A cat',
  fish: 'A fish',
  bird: 'A bird',
  rocket: 'A rocket',
  car: 'A car',
  butterfly: 'A butterfly',
  frog: 'A frog',
  tulip: 'A flower',
  star: 'A star',
}

/** Everything that can be said here, for the recordings. */
export const FLIP_LINES: readonly string[] = [
  ...new Set([
    ...Object.values(FLIP_SAYS),
    ...Object.values(PEN_SAYS),
    ...Object.values(INK_SAYS),
    ...Object.values(MOVE_SAYS),
    ...Object.values(SCENE_SAYS),
    ...Object.values(ACTOR_SAYS),
  ]),
]
