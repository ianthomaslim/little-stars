/** What is said in the toy box and by its toys, in one place: the recordings are made from it. */
import type { Instrument } from './band'
import type { Dish } from './kitchen'
import type { Brush } from './mirror'
import type { SkyShape } from './sky'

export const TOYS_ASK = 'What shall we play with?'

export const FIREWORK_SAYS = {
  tap: 'Tap the sky, and a rocket goes up!',
  show: 'Here comes the big show!',
  end: 'What a beautiful show!',
}

/** What the fireworks are called. */
export const SHAPE_NAMES: Record<SkyShape | 'surprise', string> = {
  surprise: 'Surprise!',
  ball: 'A ball',
  heart: 'A heart',
  star: 'A star',
  flower: 'A flower',
  smile: 'A smile',
  ring: 'A ring',
  willow: 'Golden rain',
  spiral: 'A swirl',
}

export const MIRROR_SAYS = {
  how: 'Draw with your finger. The mirror draws along!',
  hung: 'Your picture hangs on your wall now!',
  empty: 'Draw something first.',
  fresh: 'A new page.',
  turn: 'Round and round it goes!',
}

export const BRUSH_NAMES: Record<Brush, string> = { line: 'A line', beads: 'Beads', stars: 'Stars' }

export const BAND_SAYS = {
  how: 'Tap an animal, and it starts to play. Tap the bars to play along!',
  which: 'Which song shall we play?',
  follow: 'Follow the star!',
  done: 'You played the whole song! Listen!',
  parrot: 'Play something first. Then the parrot plays it too!',
}

export const INSTRUMENT_NAMES: Record<Instrument, string> = {
  xylophone: 'Xylophone',
  gamelan: 'Gamelan',
  angklung: 'Angklung',
  piano: 'Piano',
}

export const DISH_NAMES: Record<Dish, string> = { cake: 'A cake', pizza: 'A pizza', icecream: 'An ice cream' }

export const KITCHEN_SAYS = {
  what: 'What shall we make?',
  how: 'Put on whatever you like!',
  full: 'There is no more room on it!',
  oven: 'Into the oven it goes!',
  wish: 'Make a wish!',
  eat: 'Here come your friends. Enjoy your meal!',
  thanks: ['Yum, yum! Thank you!', 'That was delicious! Thank you!', 'Mmm, so tasty! Thank you!'],
  next: 'All gone! What shall we make next?',
}
