/** What is said in the batik workshop. */
import type { Dye, Thing, Tool, Way } from './batik'

export const BATIK_SAYS = {
  how: 'Draw on the cloth with warm wax. The wax keeps the colour out!',
  dip: 'Now choose a colour, and dip the whole cloth in.',
  more: 'You can draw with wax again. Or wash the wax out in hot water!',
  hot: 'Into the hot water! Now the wax melts away.',
  done: 'Look, how beautiful! What shall we make with it?',
  fresh: 'A new white cloth.',
  enough: 'There is a lot of wax on it now. Dip it in a colour!',
  line: 'Look at all the cloths you have made!',
  first: 'This is your washing line. Your cloths will hang here.',
  kept: 'It hangs on your line now.',
  full: 'The line is full. Give a cloth to a friend, and there is room for a new one.',
  gift: 'For me? Thank you! It is so beautiful!',
  green: 'Yellow and blue together make green!',
  orange: 'Yellow and red together make orange!',
  purple: 'Red and blue together make purple!',
  darker: 'The same colour twice. Now it is darker!',
}

export const THING_SAYS: Record<Thing, string> = {
  dress: 'A dress! It fits very well.',
  kite: 'A kite! Look how high it flies.',
  umbrella: 'An umbrella! Nobody gets wet.',
  sail: 'A sail! The little boat goes out to sea.',
  balloon: 'A balloon! Up, up and away!',
  bag: 'A bag! Just right for a picnic.',
}

export const WAX_NAMES: Record<Tool, string> = {
  fine: 'A thin line',
  broad: 'A thick line',
  kawung: 'An old pattern from Java',
  flower: 'Flowers',
  leaf: 'Leaves',
  star: 'Stars',
  bird: 'Birds',
  butterfly: 'Butterflies',
}

export const DYE_NAMES: Record<Dye, string> = {
  yellow: 'Yellow',
  red: 'Red',
  blue: 'Blue',
  green: 'Green',
  purple: 'Purple',
  brown: 'Brown',
}

export const WAY_SAYS: Record<Way, string> = {
  mirror: 'Just like a mirror.',
  side: 'All side by side.',
  step: 'Up and down, like stairs.',
}

/** Everything that can be said here, for the recordings. */
export const BATIK_LINES: readonly string[] = [
  ...Object.values(BATIK_SAYS),
  ...Object.values(THING_SAYS),
  ...Object.values(WAX_NAMES),
  ...Object.values(DYE_NAMES),
  ...Object.values(WAY_SAYS),
]
