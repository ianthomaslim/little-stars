/** What is said at the potter's wheel. */
import type { Glaze, Kind, Tool } from './pots'

export const POT_SAYS = {
  how: 'Touch the clay while it turns. Pull it up, or push it in!',
  top: 'Pull the top up, and it gets tall.',
  paint: 'Now paint it! Hold your finger still, and you get a ring.',
  still: 'The wheel stands still. Now you can paint a picture.',
  turns: 'Round and round it goes!',
  fresh: 'A new piece of clay.',
  bake: 'Into the kiln! It gets very, very hot in there, and the clay turns hard.',
  open: 'It is ready! Open the door.',
  shelf: 'Look at all the pots you have made!',
  first: 'This is your shelf. Your pots will stand here.',
  kept: 'It has a good place on your shelf.',
  full: 'The shelf is full. Give a pot to a friend, and there is room for a new one.',
}

export const KIND_SAYS: Record<Kind, string> = {
  vase: 'You have made a vase! Look, flowers!',
  bowl: 'You have made a bowl! Look, fruit!',
  plate: 'You have made a plate! Look, a cake!',
  cup: 'You have made a cup! Look, hot chocolate!',
  jar: 'You have made a jar! Look, cookies!',
}

export const GIFT_SAYS: Record<Kind, string> = {
  vase: 'For me? Thank you! What a beautiful vase!',
  bowl: 'For me? Thank you! What a beautiful bowl!',
  plate: 'For me? Thank you! What a beautiful plate!',
  cup: 'For me? Thank you! What a beautiful cup!',
  jar: 'For me? Thank you! What a beautiful jar!',
}

/** When she takes one from the shelf. */
export const LOOK_SAYS: Record<Kind, string> = {
  vase: 'What a beautiful vase!',
  bowl: 'What a beautiful bowl!',
  plate: 'What a beautiful plate!',
  cup: 'What a beautiful cup!',
  jar: 'What a beautiful jar!',
}

export const TOOL_NAMES: Record<Tool, string> = {
  thin: 'A thin brush',
  thick: 'A thick brush',
  dot: 'Dots',
  star: 'Stars',
  heart: 'Hearts',
  flower: 'Flowers',
  leaf: 'Leaves',
  dip: 'Dip the whole pot into the paint!',
}

export const GLAZE_NAMES: Record<Glaze, string> = {
  white: 'White',
  yellow: 'Yellow',
  orange: 'Orange',
  red: 'Red',
  pink: 'Pink',
  purple: 'Purple',
  blue: 'Blue',
  turquoise: 'Turquoise',
  green: 'Green',
  brown: 'Brown',
  black: 'Black',
}

/** Everything that can be said here, for the recordings. */
export const POT_LINES: readonly string[] = [
  ...Object.values(POT_SAYS),
  ...Object.values(KIND_SAYS),
  ...Object.values(GIFT_SAYS),
  ...Object.values(LOOK_SAYS),
  ...Object.values(TOOL_NAMES),
  ...Object.values(GLAZE_NAMES),
]
