/**
 * Dot to Dot: numbered dots that join up into a picture. The pictures are
 * outlines drawn here, in a 100 × 100 box, one dot at each corner.
 *
 * The level decides how many dots there are and what is written on them:
 * 1, 2, 3; then A, B, C; then counting in twos, in tens and in fives, back
 * from 20, and on from 21.
 */
import { UPPER } from '../data/letters'
import type { ColorId } from '../data/shapes'
import { shuffle, type Rng } from '../lib/random'

type Point = [number, number]

export type DotPicture = {
  id: string
  /** As said when it is found: "It is a rocket!" */
  name: string
  /** What it is filled with once every dot is joined. */
  color: ColorId
  /** The dots, in joining order. The last joins back to the first. */
  points: Point[]
  /** Parts in another colour, drawn on top once the picture is found. */
  patches?: { d: string; color: ColorId | 'white' }[]
  /** Lines and small solid shapes drawn on top once the picture is found (a smile, an eye). */
  lines?: string[]
  solids?: string[]
}

export type DotPuzzle = {
  picture: DotPicture
  /** The first picture of a new kind of counting is begun together. */
  guide: string
  /** What is written on each dot, and how each is said. */
  labels: string[]
  says: string[]
  /** What to do, as shown and as said. */
  text: string
  say: string
}

/** Pictures in a round. */
export const DOT_PICTURES = 3

function ellipse(cx: number, cy: number, rx: number, ry = rx): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`
}

/** A star with this many points: its tips and the dips between them, starting at the top. */
function star(tips: number, cx: number, cy: number, outer: number, inner: number): Point[] {
  return Array.from({ length: tips * 2 }, (_, i) => {
    const a = (Math.PI / tips) * i - Math.PI / 2
    const r = i % 2 === 0 ? outer : inner
    return [+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)] as Point
  })
}

/** A flower of six blunt petals: a dip, then the two corners of each petal. */
function flower(cx: number, cy: number, outer: number, inner: number): Point[] {
  const points: Point[] = []
  const at = (r: number, deg: number): Point => {
    const a = (deg * Math.PI) / 180
    return [+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)]
  }
  for (let k = 0; k < 6; k++) {
    const mid = k * 60 - 90
    points.push(at(inner, mid - 30), at(outer, mid - 12), at(outer, mid + 12))
  }
  return points
}

export const DOT_PICTURE_LIST: DotPicture[] = [
  // ---- 4 to 6 dots
  {
    id: 'kite',
    name: 'a kite',
    color: 'red',
    points: [
      [50, 6],
      [84, 38],
      [50, 94],
      [16, 38],
    ],
    lines: ['M50 6V94', 'M16 38H84'],
  },
  {
    id: 'house',
    name: 'a house',
    color: 'orange',
    points: [
      [50, 8],
      [90, 42],
      [90, 92],
      [10, 92],
      [10, 42],
    ],
    patches: [
      { d: 'M42 64h16v28h-16Z', color: 'brown' },
      { d: 'M20 52h14v14h-14Z', color: 'white' },
      { d: 'M66 52h14v14h-14Z', color: 'white' },
    ],
    lines: ['M10 42H90'],
  },
  {
    id: 'gem',
    name: 'a diamond',
    color: 'blue',
    points: [
      [28, 14],
      [72, 14],
      [94, 40],
      [50, 92],
      [6, 40],
    ],
    lines: ['M6 40H94', 'M28 14 40 40 50 92 60 40 72 14', 'M40 40 50 14 60 40'],
  },
  {
    id: 'boat',
    name: 'a boat',
    color: 'red',
    points: [
      [6, 58],
      [94, 58],
      [76, 92],
      [24, 92],
    ],
    patches: [{ d: 'M54 10 88 50H54Z', color: 'yellow' }],
    lines: ['M50 58V8'],
  },
  {
    id: 'pencil',
    name: 'a pencil',
    color: 'yellow',
    points: [
      [8, 34],
      [66, 34],
      [94, 50],
      [66, 66],
      [8, 66],
    ],
    patches: [{ d: 'M8 34h13v32h-13Z', color: 'pink' }],
    lines: ['M66 34V66', 'M21 34V66'],
    solids: ['M83 43.7 94 50 83 56.3Z'],
  },
  {
    id: 'mountain',
    name: 'a mountain',
    color: 'brown',
    points: [
      [4, 90],
      [34, 28],
      [50, 54],
      [68, 12],
      [96, 90],
    ],
    patches: [
      { d: 'M68 12 58.5 34 64 30 68 36 72 30 76.3 34Z', color: 'white' },
      { d: 'M34 28 27.2 42 31 39 34.5 44 38.5 39 42.6 42Z', color: 'white' },
    ],
  },
  {
    id: 'bucket',
    name: 'a bucket',
    color: 'blue',
    points: [
      [12, 26],
      [88, 26],
      [74, 92],
      [26, 92],
    ],
    lines: ['M12 26Q50 -18 88 26', 'M15 40H85'],
  },
  // ---- 7 to 10 dots
  {
    id: 'star',
    name: 'a star',
    color: 'yellow',
    points: star(5, 50, 53, 47, 20),
    solids: [ellipse(43, 50, 2.4), ellipse(57, 50, 2.4)],
    lines: ['M43 59q7 6 14 0'],
  },
  {
    id: 'tree',
    name: 'a tree',
    color: 'green',
    points: [
      [50, 6],
      [86, 56],
      [59, 56],
      [59, 94],
      [41, 94],
      [41, 56],
      [14, 56],
    ],
    patches: [{ d: 'M41 56h18v38h-18Z', color: 'brown' }],
  },
  {
    id: 'rocket',
    name: 'a rocket',
    color: 'red',
    points: [
      [50, 4],
      [70, 30],
      [70, 64],
      [88, 94],
      [50, 80],
      [12, 94],
      [30, 64],
      [30, 30],
    ],
    patches: [{ d: ellipse(50, 40, 9), color: 'white' }],
    lines: ['M30 64H70'],
  },
  {
    id: 'crown',
    name: 'a crown',
    color: 'yellow',
    points: [
      [8, 24],
      [29, 54],
      [50, 16],
      [71, 54],
      [92, 24],
      [84, 88],
      [16, 88],
    ],
    patches: [
      { d: ellipse(50, 72, 6), color: 'red' },
      { d: ellipse(28, 74, 4.5), color: 'blue' },
      { d: ellipse(72, 74, 4.5), color: 'blue' },
    ],
  },
  {
    id: 'fish',
    name: 'a fish',
    color: 'orange',
    points: [
      [6, 50],
      [26, 28],
      [52, 22],
      [72, 40],
      [94, 22],
      [94, 78],
      [72, 60],
      [52, 78],
      [26, 72],
    ],
    solids: [ellipse(22, 44, 2.8)],
    lines: ['M38 34q8 16 0 32'],
  },
  {
    id: 'cat',
    name: 'a cat',
    color: 'orange',
    points: [
      [14, 8],
      [36, 28],
      [64, 28],
      [86, 8],
      [90, 54],
      [72, 82],
      [50, 92],
      [28, 82],
      [10, 54],
    ],
    solids: [ellipse(36, 50, 3.2), ellipse(64, 50, 3.2), 'M45 62h10l-5 6Z'],
    lines: ['M50 68q-6 8-12 3', 'M50 68q6 8 12 3', 'M30 64 14 60', 'M30 69 14 72', 'M70 64 86 60', 'M70 69 86 72'],
  },
  {
    id: 'mushroom',
    name: 'a mushroom',
    color: 'red',
    points: [
      [8, 52],
      [20, 26],
      [50, 10],
      [80, 26],
      [92, 52],
      [62, 52],
      [62, 92],
      [38, 92],
      [38, 52],
    ],
    patches: [
      { d: 'M38 52h24v40h-24Z', color: 'white' },
      { d: ellipse(50, 26, 6), color: 'white' },
      { d: ellipse(28, 38, 5), color: 'white' },
      { d: ellipse(72, 38, 5), color: 'white' },
    ],
  },
  {
    id: 'lolly',
    name: 'an ice lolly',
    color: 'pink',
    points: [
      [26, 6],
      [74, 6],
      [74, 62],
      [57, 62],
      [57, 94],
      [43, 94],
      [43, 62],
      [26, 62],
    ],
    patches: [{ d: 'M43 62h14v32h-14Z', color: 'brown' }],
    lines: ['M38 16V50', 'M62 16V50'],
  },
  {
    id: 'yacht',
    name: 'a sailing boat',
    color: 'blue',
    points: [
      [6, 62],
      [44, 62],
      [44, 8],
      [86, 50],
      [56, 50],
      [56, 62],
      [94, 62],
      [78, 92],
      [22, 92],
    ],
    patches: [{ d: 'M44 8 86 50H44Z', color: 'yellow' }],
    lines: ['M44 8V62', 'M6 62H94'],
  },
  {
    id: 'heart',
    name: 'a heart',
    color: 'red',
    points: [
      [50, 28],
      [62, 12],
      [80, 10],
      [93, 26],
      [90, 48],
      [50, 92],
      [10, 48],
      [7, 26],
      [20, 10],
      [38, 12],
    ],
  },
  {
    id: 'car',
    name: 'a car',
    color: 'red',
    points: [
      [4, 74],
      [4, 52],
      [24, 48],
      [34, 26],
      [66, 26],
      [78, 48],
      [96, 54],
      [96, 74],
    ],
    patches: [
      { d: 'M38 32h11v15h-17Z', color: 'white' },
      { d: 'M53 32h10l8 15h-18Z', color: 'white' },
      { d: ellipse(26, 76, 10), color: 'black' },
      { d: ellipse(74, 76, 10), color: 'black' },
      { d: ellipse(26, 76, 4), color: 'white' },
      { d: ellipse(74, 76, 4), color: 'white' },
    ],
  },
  // ---- 11 to 15 dots
  {
    id: 'castle',
    name: 'a castle',
    color: 'purple',
    points: [
      [8, 92],
      [8, 20],
      [26, 20],
      [26, 38],
      [42, 38],
      [42, 20],
      [58, 20],
      [58, 38],
      [74, 38],
      [74, 20],
      [92, 20],
      [92, 92],
    ],
    patches: [
      { d: 'M39 92V72a11 11 0 0 1 22 0V92Z', color: 'brown' },
      { d: 'M16 50h10v12h-10Z', color: 'yellow' },
      { d: 'M74 50h10v12h-10Z', color: 'yellow' },
    ],
  },
  {
    id: 'butterfly',
    name: 'a butterfly',
    color: 'purple',
    points: [
      [50, 32],
      [68, 10],
      [90, 14],
      [92, 42],
      [74, 54],
      [90, 70],
      [76, 90],
      [50, 74],
      [24, 90],
      [10, 70],
      [26, 54],
      [8, 42],
      [10, 14],
      [32, 10],
    ],
    patches: [
      { d: ellipse(74, 30, 7), color: 'yellow' },
      { d: ellipse(26, 30, 7), color: 'yellow' },
      { d: ellipse(72, 72, 5), color: 'pink' },
      { d: ellipse(28, 72, 5), color: 'pink' },
    ],
    solids: [ellipse(50, 53, 4, 23)],
    lines: ['M48 31q-4-14-12-14', 'M52 31q4-14 12-14'],
  },
  {
    id: 'whale',
    name: 'a whale',
    color: 'blue',
    points: [
      [6, 54],
      [14, 36],
      [32, 26],
      [54, 24],
      [72, 34],
      [80, 48],
      [94, 30],
      [96, 54],
      [84, 62],
      [72, 78],
      [48, 84],
      [22, 78],
    ],
    solids: [ellipse(24, 50, 2.6)],
    lines: ['M10 62q9 7 18 2', 'M42 22q-2-10-10-12', 'M42 22q2-10 10-12'],
  },
  {
    id: 'shirt',
    name: 'a T-shirt',
    color: 'green',
    points: [
      [32, 10],
      [44, 20],
      [56, 20],
      [68, 10],
      [94, 30],
      [82, 48],
      [72, 40],
      [72, 92],
      [28, 92],
      [28, 40],
      [18, 48],
      [6, 30],
    ],
    patches: [
      {
        d: 'M50 46 53.5 55.2 63.3 55.7 55.7 61.9 58.2 71.3 50 66 41.8 71.3 44.3 61.9 36.7 55.7 46.5 55.2Z',
        color: 'yellow',
      },
    ],
  },
  {
    id: 'apple',
    name: 'an apple',
    color: 'red',
    points: [
      [50, 28],
      [66, 18],
      [84, 26],
      [92, 48],
      [86, 72],
      [70, 90],
      [50, 86],
      [30, 90],
      [14, 72],
      [8, 48],
      [16, 26],
      [34, 18],
    ],
    patches: [{ d: 'M56 12Q70 0 82 10Q68 22 56 12Z', color: 'green' }],
    lines: ['M50 28Q49 14 56 6'],
  },
  {
    id: 'xmastree',
    name: 'a Christmas tree',
    color: 'green',
    points: [
      [50, 4],
      [72, 28],
      [60, 28],
      [80, 52],
      [66, 52],
      [90, 76],
      [58, 76],
      [58, 94],
      [42, 94],
      [42, 76],
      [10, 76],
      [34, 52],
      [20, 52],
      [40, 28],
      [28, 28],
    ],
    patches: [
      { d: 'M42 76h16v18h-16Z', color: 'brown' },
      { d: ellipse(50, 22, 3.6), color: 'red' },
      { d: ellipse(42, 44, 3.6), color: 'yellow' },
      { d: ellipse(60, 42, 3.6), color: 'blue' },
      { d: ellipse(34, 67, 3.6), color: 'red' },
      { d: ellipse(52, 64, 3.6), color: 'pink' },
      { d: ellipse(70, 68, 3.6), color: 'yellow' },
    ],
  },
  {
    id: 'duck',
    name: 'a duck',
    color: 'yellow',
    points: [
      [4, 30],
      [18, 22],
      [26, 8],
      [42, 8],
      [50, 22],
      [46, 38],
      [64, 46],
      [90, 34],
      [92, 58],
      [80, 80],
      [54, 90],
      [30, 84],
      [20, 64],
      [28, 44],
      [18, 36],
    ],
    patches: [{ d: 'M4 30 18 22V36Z', color: 'orange' }],
    solids: [ellipse(33, 20, 2.6)],
    lines: ['M42 62q16 16 32 0'],
  },
  {
    id: 'bunny',
    name: 'a bunny',
    color: 'pink',
    points: [
      [30, 40],
      [24, 10],
      [36, 6],
      [44, 34],
      [56, 34],
      [64, 6],
      [76, 10],
      [70, 40],
      [84, 58],
      [76, 82],
      [50, 92],
      [24, 82],
      [16, 58],
    ],
    solids: [ellipse(40, 58, 2.8), ellipse(60, 58, 2.8), 'M46 66h8l-4 5Z'],
    lines: ['M50 71q-5 7-10 3', 'M50 71q5 7 10 3'],
  },
  {
    id: 'cupcake',
    name: 'a cupcake',
    color: 'pink',
    points: [
      [30, 94],
      [22, 58],
      [8, 50],
      [14, 34],
      [28, 34],
      [32, 18],
      [50, 8],
      [68, 18],
      [72, 34],
      [86, 34],
      [92, 50],
      [78, 58],
      [70, 94],
    ],
    patches: [
      { d: 'M22 58H78L70 94H30Z', color: 'yellow' },
      { d: ellipse(50, 10, 6), color: 'red' },
    ],
    lines: ['M22 58H78', 'M38 58 40 94', 'M50 58V94', 'M62 58 60 94'],
  },
  {
    id: 'submarine',
    name: 'a submarine',
    color: 'yellow',
    points: [
      [5, 62],
      [16, 46],
      [35, 42],
      [39, 26],
      [59, 26],
      [63, 42],
      [81, 49],
      [95, 34],
      [95, 88],
      [81, 75],
      [60, 84],
      [36, 84],
      [16, 78],
    ],
    patches: [
      { d: ellipse(26, 62, 6.5), color: 'blue' },
      { d: ellipse(46, 62, 6.5), color: 'blue' },
      { d: ellipse(66, 62, 6.5), color: 'blue' },
    ],
    lines: ['M49 26V8H62', 'M35 42H63', 'M81 49V75'],
  },
  // ---- 16 to 20 dots
  {
    id: 'snowman',
    name: 'a snowman',
    color: 'black',
    points: [
      [40, 4],
      [60, 4],
      [60, 17],
      [73, 17],
      [71, 33],
      [62, 45],
      [82, 56],
      [90, 74],
      [80, 91],
      [62, 97],
      [38, 97],
      [20, 91],
      [10, 74],
      [18, 56],
      [38, 45],
      [29, 33],
      [27, 17],
      [40, 17],
    ],
    patches: [
      { d: 'M27.4 20.5H72.6L71 33 62 45H38L29 33Z', color: 'white' },
      { d: 'M38 45H62L82 56 90 74 80 91 62 97H38L20 91 10 74 18 56Z', color: 'white' },
      { d: 'M40 11H60V17H40Z', color: 'red' },
      { d: 'M50 31 66 35 50 37.5Z', color: 'orange' },
      { d: 'M35 42H65L63.5 50H36.5Z', color: 'red' },
      { d: 'M56 50 66 50 69 66 58 66Z', color: 'red' },
    ],
    solids: [
      ellipse(43, 28, 2.2),
      ellipse(57, 28, 2.2),
      ellipse(47, 62, 2.6),
      ellipse(47, 74, 2.6),
      ellipse(47, 86, 2.6),
    ],
  },
  {
    id: 'turtle',
    name: 'a turtle',
    color: 'green',
    points: [
      [4, 70],
      [18, 62],
      [22, 42],
      [36, 27],
      [55, 23],
      [71, 34],
      [77, 51],
      [86, 38],
      [97, 50],
      [92, 64],
      [78, 71],
      [78, 91],
      [64, 91],
      [60, 78],
      [40, 78],
      [36, 91],
      [22, 91],
      [18, 76],
    ],
    patches: [{ d: 'M17 65 22 42 36 27 55 23 71 34 78 65Z', color: 'brown' }],
    lines: ['M36 27 40 46 31 65', 'M71 34 58 46 40 46', 'M58 46 63 65', 'M22 42 40 46'],
    solids: [ellipse(89, 48, 2.4)],
  },
  {
    id: 'sun',
    name: 'the sun',
    color: 'yellow',
    points: star(8, 50, 50, 47, 27),
    patches: [{ d: ellipse(50, 50, 22), color: 'orange' }],
    solids: [ellipse(42, 46, 2.6), ellipse(58, 46, 2.6)],
    lines: ['M41 56q9 8 18 0'],
  },
  {
    id: 'plane',
    name: 'an aeroplane',
    color: 'blue',
    points: [
      [50, 4],
      [59, 18],
      [59, 38],
      [94, 54],
      [94, 67],
      [59, 58],
      [57, 76],
      [73, 85],
      [73, 97],
      [50, 90],
      [27, 97],
      [27, 85],
      [43, 76],
      [41, 58],
      [6, 67],
      [6, 54],
      [41, 38],
      [41, 18],
    ],
    patches: [{ d: 'M45 16 50 9 55 16V22H45Z', color: 'white' }],
  },
  {
    id: 'robot',
    name: 'a robot',
    color: 'green',
    points: [
      [34, 4],
      [66, 4],
      [66, 30],
      [88, 30],
      [88, 60],
      [74, 60],
      [74, 94],
      [57, 94],
      [57, 72],
      [43, 72],
      [43, 94],
      [26, 94],
      [26, 60],
      [12, 60],
      [12, 30],
      [34, 30],
    ],
    patches: [
      { d: ellipse(43, 14, 4), color: 'white' },
      { d: ellipse(57, 14, 4), color: 'white' },
      { d: 'M38 38h24v16h-24Z', color: 'yellow' },
    ],
    lines: ['M43 23h14', 'M34 30H66'],
    solids: [ellipse(43, 14, 1.6), ellipse(57, 14, 1.6), ellipse(44, 46, 2.2), ellipse(56, 46, 2.2)],
  },
  {
    id: 'palace',
    name: 'a palace',
    color: 'pink',
    points: [
      [6, 94],
      [6, 36],
      [18, 10],
      [30, 36],
      [30, 50],
      [42, 50],
      [42, 62],
      [58, 62],
      [58, 50],
      [70, 50],
      [70, 36],
      [82, 10],
      [94, 36],
      [94, 94],
      [60, 94],
      [60, 78],
      [40, 78],
      [40, 94],
    ],
    patches: [
      { d: 'M6 36 18 10 30 36Z', color: 'purple' },
      { d: 'M70 36 82 10 94 36Z', color: 'purple' },
      { d: 'M13 48h10v13h-10Z', color: 'yellow' },
      { d: 'M77 48h10v13h-10Z', color: 'yellow' },
    ],
  },
  {
    id: 'dinosaur',
    name: 'a dinosaur',
    color: 'green',
    points: [
      [4, 20],
      [14, 8],
      [28, 10],
      [32, 26],
      [36, 44],
      [54, 38],
      [74, 46],
      [96, 36],
      [82, 60],
      [78, 92],
      [64, 92],
      [62, 70],
      [46, 70],
      [44, 92],
      [30, 92],
      [26, 62],
      [20, 40],
      [16, 28],
    ],
    solids: [ellipse(17, 17, 2.2)],
    lines: ['M7 22q5 3 9 1'],
  },
  {
    id: 'flower',
    name: 'a flower',
    color: 'pink',
    points: flower(50, 50, 46, 24),
    patches: [{ d: ellipse(50, 50, 14), color: 'yellow' }],
  },
  {
    id: 'elephant',
    name: 'an elephant',
    color: 'blue',
    points: [
      [14, 94],
      [8, 60],
      [12, 30],
      [26, 14],
      [46, 16],
      [70, 12],
      [90, 24],
      [94, 50],
      [92, 92],
      [76, 92],
      [74, 68],
      [56, 68],
      [54, 92],
      [38, 92],
      [36, 58],
      [24, 58],
      [26, 82],
    ],
    solids: [ellipse(21, 36, 2.4)],
    lines: ['M33 24q18 0 16 20q-9 12-17-2'],
  },
]

/** How many dots each level's pictures have, fewest and most. */
const DOT_RANGE: [number, number][] = [
  [4, 6],
  [7, 10],
  [11, 15],
  [16, 20],
  [7, 15],
  [5, 10],
  [5, 10],
  [6, 10],
  [11, 15],
  [11, 18],
  [16, 20],
]

type Style = 'numbers' | 'letters' | 'twos' | 'tens' | 'fives' | 'back' | 'after20'
const STYLES: Style[] = [
  'numbers',
  'numbers',
  'numbers',
  'numbers',
  'letters',
  'twos',
  'tens',
  'fives',
  'twos',
  'back',
  'after20',
]

/** The pictures a level draws from. */
export function picturesFor(level: number): DotPicture[] {
  const [least, most] = DOT_RANGE[Math.min(Math.max(level, 1), DOT_RANGE.length) - 1]
  return DOT_PICTURE_LIST.filter((p) => p.points.length >= least && p.points.length <= most)
}

const LABELS: Record<Style, (i: number) => string> = {
  numbers: (i) => String(i + 1),
  letters: (i) => UPPER[i],
  twos: (i) => String((i + 1) * 2),
  tens: (i) => String((i + 1) * 10),
  fives: (i) => String((i + 1) * 5),
  back: (i) => String(20 - i),
  after20: (i) => String(21 + i),
}

/** What to do, as shown and as said. */
function askFor(style: Style, labels: string[]): { text: string; say: string } {
  const [first, second, third] = labels
  const last = labels[labels.length - 1]
  switch (style) {
    case 'numbers':
    case 'after20':
      return { text: `Join the dots from ${first} to ${last}`, say: `Join the dots. Start at ${first}.` }
    case 'letters':
      return { text: `Join the letters from ${first} to ${last}`, say: `Join the letters in order. Start at ${first}.` }
    case 'back':
      return {
        text: `Count back: ${first}, ${second}, ${third}...`,
        say: `Count back. Start at ${first}, then ${second}.`,
      }
    default:
      return {
        text: `Count in ${style}: ${first}, ${second}, ${third}...`,
        say: `Count in ${style}. Start at ${first}, then ${second}.`,
      }
  }
}

const GUIDES: Partial<Record<Style, string>> = { fives: 'dots-fives', back: 'dots-back', after20: 'dots-after20' }

/** The same for a sheet of paper, where a picture of five dots is over at once: then one of eight to ten. */
export function makePaperDots(level: number, rng: Rng): DotPuzzle {
  const pictures = picturesFor(level)
  const enough = pictures.filter((p) => p.points.length >= 8)
  const some = DOT_PICTURE_LIST.filter((p) => p.points.length >= 8 && p.points.length <= 10)
  return makeDotRound(level, rng, enough.length > 0 ? enough : some)[0]
}

export function makeDotRound(level: number, rng: Rng, pictures = picturesFor(level)): DotPuzzle[] {
  const style = STYLES[Math.min(Math.max(level, 1), STYLES.length) - 1]
  return shuffle(rng, pictures)
    .slice(0, DOT_PICTURES)
    .map((picture) => {
      const labels = picture.points.map((_, i) => LABELS[style](i))
      return { picture, guide: GUIDES[style] ?? 'dots', labels, says: labels, ...askFor(style, labels) }
    })
}

/** A slip or two is allowed in a long picture; more, and it was not joined in order. */
export function slipsAllowed(dots: number): number {
  return dots < 16 ? 1 : 2
}
