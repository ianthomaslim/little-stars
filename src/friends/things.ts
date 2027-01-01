/** What there is at school that the app has no picture of (drawn in ThingArt.tsx), each with the size of its box. */
export const THINGS = {
  tower: [84, 126],
  fallen: [130, 56],
  hightower: [96, 236],
  castle: [124, 100],
  sandheap: [124, 42],
  slide: [210, 160],
  swing: [170, 160],
  easel: [112, 124],
  easelhouse: [112, 124],
  easelspoilt: [112, 124],
  easelrainbow: [112, 124],
  easelsun: [112, 124],
  puddle: [130, 30],
  splash: [130, 60],
  dropped: [84, 44],
  bench: [170, 74],
  bush: [130, 84],
  openbox: [104, 84],
  toybox: [130, 96],
  brokencar: [110, 70],
  knee: [98, 90],
  plaster: [64, 34],
  captain: [90, 56],
  piece: [80, 66],
  halves: [132, 60],
  squashed: [110, 42],
  lamp: [90, 110],
  closedbox: [88, 56],
  rug: [180, 30],
  lumpyrug: [180, 54],
  plane: [90, 50],
  noise: [70, 90],
  blackboard: [150, 100],
  tornbook: [110, 60],
  mudpicture: [90, 80],
  finish: [70, 130],
  thought: [130, 112],
} as const
export type ThingId = keyof typeof THINGS
export const isThing = (id: string): id is ThingId => Object.hasOwn(THINGS, id)

/** The places of the school (drawn in PlaceArt.tsx). The others are those of the books. */
export const PLACES = ['yard', 'class', 'lunch', 'gate', 'rain'] as const
export type PlaceId = (typeof PLACES)[number]
export const isPlace = (id: string): id is PlaceId => (PLACES as readonly string[]).includes(id)
