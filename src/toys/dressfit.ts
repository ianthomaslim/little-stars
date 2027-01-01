/** Dressing Up: how everybody is made, and where things sit on them, measured on the figure (see dressshape.ts). */
import { isChild, SKINS, type Friend, type ThingId } from './dressup'

export type Fit = {
  /** How wide the body is: everything that is worn on it is made as wide. */
  girth: number
  /** The line on the forehead where a hat ends, and half the width of the head there. */
  hat: { y: number; wide: number }
  /** A wreath lies like this on the head: its middle, and how wide and high it is. */
  round: readonly [y: number, wide: number, high: number]
  /** The top of the head, where small things sit, and how wide it is there. */
  top: { y: number; wide: number }
  /** The middle of the right eye, and how big the eyes are. */
  eye: { x: number; y: number; size: number }
  mouth: number
  /** The side of the head, where people have their ears. */
  side: readonly [x: number, y: number]
  /** Ears that stick out of a hat: in front of it, or behind it. */
  ears?: 'before' | 'behind'
}

const usual: Fit = {
  girth: 1,
  hat: { y: 29, wide: 54 },
  round: [38, 53, 30],
  top: { y: 15, wide: 30 },
  eye: { x: 22, y: 64, size: 1 },
  mouth: 95,
  side: [57, 62],
}

export const FITS: Record<Friend, Fit> = {
  girl: {
    ...usual,
    girth: 0.92,
    hat: { y: 34, wide: 54 },
    round: [44, 54, 38],
    top: { y: 13, wide: 30 },
    eye: { x: 20, y: 70, size: 1 },
    mouth: 94,
    side: [53, 72],
  },
  boy: {
    ...usual,
    girth: 0.94,
    hat: { y: 34, wide: 54 },
    round: [44, 54, 38],
    top: { y: 13, wide: 30 },
    eye: { x: 20, y: 70, size: 1 },
    mouth: 94,
    side: [53, 72],
  },
  rabbit: { ...usual, girth: 0.98, ears: 'behind' },
  bear: { ...usual, girth: 1.1, hat: { y: 29, wide: 54 }, ears: 'before' },
  cat: { ...usual, girth: 0.96, hat: { y: 29, wide: 54 }, ears: 'before' },
  panda: { ...usual, girth: 1.12, hat: { y: 28, wide: 54 }, ears: 'before' },
  dog: { ...usual, girth: 1.02 },
  fox: { ...usual, girth: 0.96, hat: { y: 29, wide: 53 }, ears: 'before' },
  elephant: {
    ...usual,
    girth: 1.12,
    hat: { y: 24, wide: 50 },
    round: [34, 50, 27],
    eye: { x: 24, y: 58, size: 0.95 },
    mouth: 98,
    side: [55, 58],
  },
  frog: {
    girth: 1.04,
    hat: { y: 15, wide: 41 },
    round: [21, 47, 12],
    top: { y: 15, wide: 34 },
    eye: { x: 29, y: 44, size: 1.1 },
    mouth: 88,
    side: [57, 78],
  },
}

/** How far above the line y = 0 these things reach, and which ones reach far to the side. */
const HIGH: Partial<Record<ThingId, number>> = {
  party: 70,
  woolly: 67,
  chef: 61,
  umbrella: 55,
  balloon: 49,
  crown: 43,
  helmet: 35,
  sunhat: 32,
  straw: 29,
}
const FAR: readonly ThingId[] = ['wings', 'umbrella', 'balloon', 'wand', 'teddy']
const FOOT = 310

export type Frame = { x: number; y: number; width: number; height: number }
/** The part of the picture that somebody needs with all that is worn: so everybody is as big as can be. */
export function frameOf(who: Friend, worn: readonly { id: ThingId }[]): Frame {
  const high = Math.max(who === 'rabbit' ? 51 : 24, ...worn.map(({ id }) => HIGH[id] ?? 0))
  const half = worn.some(({ id }) => FAR.includes(id)) ? 132 : 110
  return { x: -half, y: -high, width: half * 2, height: FOOT + high }
}

/** Where a hat sits: round the whole head, on top of it, or along it like a wreath. */
export const HAT_SITS: Partial<Record<ThingId, 'brow' | 'top' | 'round'>> = {
  sunhat: 'brow',
  woolly: 'brow',
  crown: 'top',
  wreath: 'round',
  party: 'top',
  helmet: 'brow',
  bow: 'top',
  straw: 'brow',
  chef: 'brow',
  peci: 'brow',
}

/** Where each thing is, when it is drawn by itself: x, y, and how wide and high. */
export const BOXES: Record<ThingId, readonly [number, number, number, number]> = {
  sunhat: [-94, -58, 188, 86],
  woolly: [-66, -90, 132, 116],
  crown: [-48, -56, 96, 76],
  wreath: [-74, -10, 148, 66],
  party: [-36, -80, 72, 102],
  helmet: [-64, -60, 128, 78],
  bow: [-52, -38, 104, 66],
  straw: [-94, -54, 188, 90],
  chef: [-76, -84, 152, 104],
  muffs: [-82, -6, 164, 92],
  hijab: [-70, 0, 140, 190],
  peci: [-58, -52, 116, 70],
  tshirt: [-68, 104, 136, 122],
  jumper: [-76, 104, 152, 128],
  batik: [-68, 104, 136, 122],
  football: [-68, 104, 136, 122],
  trousers: [-64, 184, 128, 114],
  skirt: [-70, 190, 140, 78],
  overalls: [-52, 116, 104, 176],
  dress: [-76, 104, 152, 166],
  pyjamas: [-76, 104, 152, 188],
  kebaya: [-78, 104, 156, 192],
  cheongsam: [-58, 104, 116, 170],
  princess: [-90, 104, 180, 194],
  hero: [-90, 104, 180, 200],
  tutu: [-92, 184, 184, 60],
  raincoat: [-78, 100, 156, 164],
  doctor: [-76, 104, 152, 156],
  boots: [-62, 232, 124, 76],
  sandals: [-58, 254, 116, 54],
  trainers: [-60, 250, 120, 58],
  ballet: [-56, 238, 112, 68],
  socks: [-56, 238, 112, 68],
  slippers: [-60, 244, 120, 64],
  flippers: [-76, 262, 152, 46],
  glasses: [-64, 40, 128, 48],
  shades: [-64, 38, 128, 56],
  scarf: [-48, 110, 96, 110],
  necklace: [-38, 114, 76, 76],
  mittens: [-52, 174, 104, 56],
  wings: [-120, 72, 240, 172],
  backpack: [-88, 90, 176, 142],
  umbrella: [-144, -194, 150, 240],
  balloon: [-32, -190, 72, 200],
  wand: [-34, -94, 68, 122],
  teddy: [-20, -18, 60, 92],
  ring: [-86, 164, 172, 90],
}

/** How somebody looks. */
export type Mood = 'calm' | 'glad' | 'brr' | 'sleepy' | 'wow'

type Fur = {
  main: string
  deep: string
  light: string
  /** The belly, and the lighter places in the face. */
  soft: string
  /** Inside the ears. */
  inner: string
  /** Arms, legs and ears, where they are of another colour. */
  limb?: string
  limbDeep?: string
  cheek: string
}
export const FURS: Record<Exclude<Friend, 'girl' | 'boy'>, Fur> = {
  rabbit: { main: '#e2d6e6', deep: '#bfaecb', light: '#f7f0f8', soft: '#fbf6fb', inner: '#ffb3c6', cheek: '#ff9db4' },
  bear: { main: '#b4764f', deep: '#8c5537', light: '#d09a70', soft: '#f4cf9f', inner: '#f0bd88', cheek: '#f08a6c' },
  cat: { main: '#ffb648', deep: '#e88c24', light: '#ffd585', soft: '#fff1d6', inner: '#ffb1a1', cheek: '#ff8f74' },
  panda: {
    main: '#fbf9fd',
    deep: '#cfcadd',
    light: '#ffffff',
    soft: '#ffffff',
    inner: '#6a6188',
    limb: '#4b4366',
    limbDeep: '#332c4a',
    cheek: '#ffa9bb',
  },
  dog: { main: '#f4cf9b', deep: '#d3a264', light: '#ffe6c2', soft: '#fff6e6', inner: '#b87d4b', cheek: '#ff9f86' },
  fox: { main: '#fb8a3c', deep: '#d9661d', light: '#ffb274', soft: '#fff3e2', inner: '#5b3f45', cheek: '#ff7f62' },
  elephant: { main: '#a9bcd9', deep: '#7f95b9', light: '#cbd8ec', soft: '#c6d4ea', inner: '#f7b9c9', cheek: '#f59db2' },
  frog: { main: '#7ccc5c', deep: '#54a53c', light: '#aee58f', soft: '#e9f6b4', inner: '#54a53c', cheek: '#ffa07e' },
}

/** What somebody is made of, for everything that is not the face. */
export function coatOf(who: Friend, skin: number): { main: string; deep: string; limb: string; limbDeep: string } {
  if (isChild(who)) {
    const [main, deep] = SKINS[skin]
    return { main, deep, limb: main, limbDeep: deep }
  }
  const { main, deep, limb = main, limbDeep = deep } = FURS[who]
  return { main, deep, limb, limbDeep }
}
