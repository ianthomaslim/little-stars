/** What a pet can look like: three kinds, eight coats, and what it wears. */
export const PETS = ['puppy', 'kitten', 'bunny'] as const
export type Pet = (typeof PETS)[number]

/** `rim`: a fine edge, for fur that is as light as the card behind it. */
export type Coat = { name: string; main: string; dark: string; light: string; rim?: string }
export const COATS = {
  golden: { name: 'Golden', main: '#f5b95a', dark: '#d98e34', light: '#fff0d2' },
  brown: { name: 'Brown', main: '#b57a4c', dark: '#875231', light: '#f0d9bd' },
  white: { name: 'White', main: '#fdf8ef', dark: '#e4d3ba', light: '#ffffff', rim: '#d8c9b2' },
  grey: { name: 'Grey', main: '#a9b4c4', dark: '#7b889c', light: '#eef2f7' },
  black: { name: 'Black', main: '#575266', dark: '#3c384a', light: '#cfc9dc' },
  spotted: { name: 'Spotted', main: '#fffaf0', dark: '#6d5648', light: '#ffffff', rim: '#d3c5b6' },
  pink: { name: 'Pink', main: '#ffb3cf', dark: '#f083ab', light: '#ffeaf2' },
  blue: { name: 'Blue', main: '#9fcdf7', dark: '#6aa5df', light: '#eaf5ff' },
} as const satisfies Record<string, Coat>
export type CoatId = keyof typeof COATS
export const COAT_IDS = Object.keys(COATS) as CoatId[]

export const EXTRAS = ['none', 'collar', 'bow', 'scarf', 'crown', 'glasses', 'flowers', 'party'] as const
export type Extra = (typeof EXTRAS)[number]

/** What it does, and how it lies or sits while it does it. */
export const POSES = [
  'sit',
  'down',
  'roll',
  'jump',
  'spin',
  'paw',
  'speak',
  'up',
  'walk',
  'sleep',
  'shake',
  'eat',
  'no',
] as const
export type Pose = (typeof POSES)[number]
export const FACES = ['glad', 'wow', 'asleep', 'eats', 'no', 'cosy'] as const
export type Face = (typeof FACES)[number]

/** In the drawing, which is 200 wide and 200 high: where the mud sticks. */
export const SPOTS: readonly (readonly [x: number, y: number, size: number])[] = [
  [62, 54, 12],
  [140, 92, 13],
  [84, 150, 13],
  [122, 166, 12],
  [66, 184, 11],
  [140, 186, 12],
  [112, 36, 9],
  [102, 128, 10],
]

/** What it can wear, on a button: the part of the drawing where it is. */
export const EXTRA_BOX: Record<Extra, string> = {
  none: '40 20 120 120',
  collar: '58 88 84 66',
  bow: '106 2 64 54',
  scarf: '56 98 88 78',
  crown: '62 -14 76 48',
  glasses: '40 44 120 60',
  flowers: '58 104 84 42',
  party: '66 -34 68 72',
}
