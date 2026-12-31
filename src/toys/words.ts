/** What is said in the toy box and by its toys, in one place: the recordings are made from it. */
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
