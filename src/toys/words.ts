/** What is said in the toy box and by its toys, in one place: the recordings are made from it. */
import type { Row } from '../books/book'
import type { Instrument } from './band'
import type { Body, Extra, Eyes, Paint, Pattern, Tail } from './fish'
import type { Dish } from './kitchen'
import type { Brush } from './mirror'
import type { SkyShape } from './sky'
import type { Thing } from './tank'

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

export const TANK_SAYS = {
  make: 'Make your own fish!',
  change: 'What shall we change?',
  how: 'Tap the water to feed your fish!',
  welcome: 'Welcome',
  bye: 'Goodbye',
  sea: 'Shall it swim out to the big sea? Then tap again!',
  full: 'The tank is full. Tap a fish, and let it swim out to the big sea.',
  things: 'What shall we put in the tank?',
  night: 'Good night, little fish!',
  day: 'Good morning, little fish!',
}
export const inTheTank = (many: number): string =>
  many === 1 ? 'Now 1 fish lives in your tank.' : `Now ${many} fish live in your tank.`

export const BODY_NAMES: Record<Body, string> = {
  round: 'A round fish',
  slim: 'A slim fish',
  tall: 'A tall fish',
  puffer: 'A puffer fish',
  heart: 'A heart fish',
  shark: 'A little shark',
  whale: 'A little whale',
  box: 'A box fish',
}
export const TAIL_NAMES: Record<Tail, string> = {
  fan: 'A tail like a fan',
  fork: 'A pointed tail',
  veil: 'A long, wavy tail',
  paddle: 'A round tail',
  heart: 'A heart tail',
}
export const PATTERN_NAMES: Record<Pattern, string> = {
  plain: 'One colour',
  stripes: 'Stripes',
  spots: 'Spots',
  zigzag: 'Zigzags',
  scales: 'Scales',
  hearts: 'Hearts',
  stars: 'Stars',
  half: 'Half and half',
}
export const EYE_NAMES: Record<Eyes, string> = {
  round: 'Round eyes',
  lashes: 'Long eyelashes',
  sleepy: 'Sleepy eyes',
  big: 'Big eyes',
}
export const EXTRA_NAMES: Record<Extra, string> = {
  none: 'Nothing on',
  crown: 'A crown',
  bow: 'A bow',
  partyhat: 'A party hat',
  glasses: 'Glasses',
  moustache: 'A moustache',
  lamp: 'A little lamp',
  flower: 'A flower',
}
export const PAINT_NAMES: Record<Paint, string> = {
  red: 'Red',
  orange: 'Orange',
  yellow: 'Yellow',
  green: 'Green',
  blue: 'Blue',
  purple: 'Purple',
  pink: 'Pink',
  white: 'White',
  black: 'Black',
  rainbow: 'All the colours of the rainbow',
}
export const THING_NAMES: Record<Thing, string> = {
  weed: 'Seaweed',
  castle: 'A castle',
  chest: 'A treasure chest',
  coral: 'Coral',
  clam: 'A shell with a pearl',
  starfish: 'A starfish',
  crab: 'A crab',
  octopus: 'An octopus',
  mermaid: 'A mermaid',
  volcano: 'A volcano',
  wreck: 'A sunken ship',
  snail: 'A snail',
}

export const BOOK_SAYS = {
  which: 'Which book shall we read?',
  listen: 'I will read to you.',
  self: 'You read! Tap a word if you need help.',
  tell: 'Now you tell the story! Look at the pictures.',
  end: 'The end.',
}

export const ROW_NAMES: Record<Row, string> = { stories: 'Stories', first: 'I can read' }
