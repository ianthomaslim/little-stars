/**
 * Things around us that have the shape of a flat shape, seen from the front,
 * and pictures made of shapes. Drawn here out of plain shapes, so that there
 * is no doubt about the shape each of them has.
 */
import type { Part, PartShape } from '../games/types'
import type { AnyShape } from './shapes'

type Fill = Part['fill']

const piece =
  (shape: PartShape) =>
  (x: number, y: number, w: number, h: number, fill: Fill, turn?: number): Part => ({ shape, x, y, w, h, fill, turn })

const bar = piece('bar')
const triangle = piece('triangle')
const circle = piece('circle')
const half = piece('half circle')
const round = (cx: number, cy: number, r: number, fill: Fill): Part => circle(cx - r, cy - r, r * 2, r * 2, fill)

const INK = '#2b2350'
const WHITE = '#ffffff'
const GLASS = '#bfe3ff'
const WOOD = '#a8713a'
const CREAM = '#fff1d0'

export type ShapeThing = {
  /** What it is called, after "the". */
  name: string
  shape: AnyShape
  /** Drawn in a 100 × 100 box. */
  parts: Part[]
  /** The outline that is drawn round it when she needs help. */
  edge: Part
}

/** Every one of these is known by its shape: nothing here is a ball, a box or anything else that is not flat. */
export const SHAPE_THINGS: ShapeThing[] = [
  {
    name: 'door',
    shape: 'rectangle',
    parts: [
      bar(26, 5, 48, 90, WOOD),
      bar(33, 13, 34, 32, '#c48b4f'),
      bar(33, 53, 34, 34, '#c48b4f'),
      round(68, 50, 3.5, 'yellow'),
    ],
    edge: bar(26, 5, 48, 90, INK),
  },
  {
    name: 'envelope',
    shape: 'rectangle',
    parts: [bar(6, 27, 88, 48, CREAM), triangle(6, 27, 88, 27, '#ffe0a3', 180), round(50, 51, 6, 'red')],
    edge: bar(6, 27, 88, 48, INK),
  },
  {
    name: 'book',
    shape: 'rectangle',
    parts: [
      bar(22, 8, 56, 84, 'blue'),
      bar(22, 8, 9, 84, '#1257a0'),
      bar(40, 20, 29, 12, WHITE),
      { shape: 'star', x: 40, y: 48, w: 29, h: 29, fill: 'yellow' },
    ],
    edge: bar(22, 8, 56, 84, INK),
  },
  {
    name: 'window',
    shape: 'square',
    parts: [
      bar(10, 10, 80, 80, WOOD),
      bar(17, 17, 30, 30, GLASS),
      bar(53, 17, 30, 30, GLASS),
      bar(17, 53, 30, 30, GLASS),
      bar(53, 53, 30, 30, GLASS),
    ],
    edge: bar(10, 10, 80, 80, INK),
  },
  {
    name: 'chessboard',
    shape: 'square',
    parts: [
      bar(10, 10, 80, 80, WHITE),
      ...Array.from({ length: 16 }, (_, i) => ({ row: Math.floor(i / 4), col: i % 4 }))
        .filter(({ row, col }) => (row + col) % 2 === 1)
        .map(({ row, col }) => bar(10 + col * 20, 10 + row * 20, 20, 20, 'black')),
    ],
    edge: bar(10, 10, 80, 80, INK),
  },
  {
    name: 'clock',
    shape: 'circle',
    parts: [
      round(50, 50, 42, 'red'),
      round(50, 50, 34, WHITE),
      bar(48.5, 18, 3, 7, INK),
      bar(48.5, 75, 3, 7, INK),
      bar(18, 48.5, 7, 3, INK),
      bar(75, 48.5, 7, 3, INK),
      bar(48, 30, 4, 21, INK),
      bar(50, 48, 16, 4, INK),
      round(50, 50, 4, INK),
    ],
    edge: round(50, 50, 42, INK),
  },
  {
    name: 'wheel',
    shape: 'circle',
    parts: [
      round(50, 50, 42, 'black'),
      round(50, 50, 28, '#d5d9e0'),
      ...[0, 45, 90, 135].map((turn) => bar(48, 23, 4, 54, '#7a8190', turn)),
      round(50, 50, 8, '#7a8190'),
    ],
    edge: round(50, 50, 42, INK),
  },
  {
    name: 'button',
    shape: 'circle',
    parts: [
      round(50, 50, 40, 'purple'),
      round(50, 50, 29, '#a94fc4'),
      ...[
        [41, 41],
        [59, 41],
        [41, 59],
        [59, 59],
      ].map(([x, y]) => round(x, y, 5, INK)),
    ],
    edge: round(50, 50, 40, INK),
  },
  {
    name: 'tent',
    shape: 'triangle',
    parts: [triangle(6, 16, 88, 70, 'orange'), triangle(36, 44, 28, 42, '#7a3e00')],
    edge: triangle(6, 16, 88, 70, INK),
  },
  {
    name: 'road sign',
    shape: 'triangle',
    parts: [
      triangle(8, 12, 84, 74, 'red'),
      triangle(22, 30, 56, 48, WHITE),
      bar(47, 44, 6, 17, INK),
      round(50, 69, 3.6, INK),
    ],
    edge: triangle(8, 12, 84, 74, INK),
  },
  {
    name: 'slice of pizza',
    shape: 'triangle',
    parts: [
      triangle(14, 10, 72, 82, '#ffd257', 180),
      bar(14, 10, 72, 9, '#c9822f'),
      round(36, 31, 7, 'red'),
      round(62, 33, 7, 'red'),
      round(49, 55, 7, 'red'),
    ],
    edge: triangle(14, 10, 72, 82, INK, 180),
  },
  {
    name: 'slice of watermelon',
    shape: 'half circle',
    parts: [
      half(6, 28, 88, 44, 'green', 180),
      half(14, 28, 72, 36, '#ff5a5f', 180),
      ...[
        [32, 38],
        [50, 40],
        [68, 38],
        [41, 50],
        [59, 50],
      ].map(([x, y]) => circle(x - 2, y - 3, 4, 6, INK)),
    ],
    edge: half(6, 28, 88, 44, INK, 180),
  },
  {
    name: 'bowl',
    shape: 'half circle',
    parts: [half(8, 30, 84, 42, 'blue', 180), bar(12, 37, 76, 5, WHITE)],
    edge: half(8, 30, 84, 42, INK, 180),
  },
]

export type Counted = 'triangle' | 'square' | 'circle'

/** A picture made of shapes. It is drawn a little differently each time; `n` is a number to vary it with (0, 1 or 2). */
export type ShapePicture = {
  name: string
  /** What can be asked about: there are at least two of each, and nothing in the picture is nearly one. */
  asks: Counted[]
  draw: (n: number) => Part[]
}

/** The size of the pictures. */
export const PICTURE = { width: 200, height: 168 }

const row = (count: number, middle: number, step: number) =>
  Array.from({ length: count }, (_, i) => middle + (i - (count - 1) / 2) * step)

export const SHAPE_PICTURES: ShapePicture[] = [
  {
    name: 'house',
    asks: ['triangle', 'square'],
    draw: (n) => [
      round(180, 20, 14, 'yellow'),
      bar(98, 14, 12, 40, 'brown'),
      triangle(2, 12, 132, 56, 'red'),
      bar(8, 68, 120, 80, '#ffe0a3'),
      ...row(n === 0 ? 2 : 3, 68, 36).map((x) => bar(x - 12, 78, 24, 24, 'blue')),
      ...(n === 2 ? [bar(20, 114, 24, 24, 'blue')] : []),
      bar(57, 108, 22, 40, 'green'),
      bar(161, 122, 10, 26, 'brown'),
      triangle(136, 90, 60, 32, 'green'),
      triangle(142, 62, 48, 28, 'green'),
      ...(n === 1 ? [triangle(148, 38, 36, 24, 'green')] : []),
    ],
  },
  {
    name: 'boat',
    asks: ['triangle', 'circle'],
    draw: (n) => [
      round(26, 24, 15, 'yellow'),
      bar(96, 16, 6, 84, 'brown'),
      triangle(106, 26, 62, 66, 'red'),
      triangle(46, 40, 46, 52, 'orange'),
      ...(n > 0 ? [triangle(100, 5, 20, 26, 'green', 90)] : []),
      half(20, 100, 160, 58, 'blue', 180),
      ...row(n === 2 ? 4 : 3, 100, 30).map((x) => round(x, 116, 10, WHITE)),
    ],
  },
  {
    name: 'train',
    asks: ['square', 'circle'],
    draw: (n) => [
      round(170, 36, 18, 'yellow'),
      bar(6, 141, 188, 4, 'brown'),
      ...(n === 0 ? [0, 1] : [0, 1, 2]).flatMap((i) => [
        bar(10 + i * 62, 84, 56, 36, (['red', 'blue', 'green'] as const)[i]),
        ...(n === 2 ? [38] : [24, 50])
          .slice(0, n === 1 && i === 2 ? 1 : 2)
          .map((x) => bar(x - 11 + i * 62, 90, 22, 22, WHITE)),
        round(24 + i * 62, 129, 12, 'black'),
        round(52 + i * 62, 129, 12, 'black'),
      ]),
    ],
  },
  {
    name: 'rocket',
    asks: ['triangle', 'circle'],
    draw: (n) => [
      triangle(76, 4, 48, 40, 'red'),
      triangle(50, 86, 26, 44, 'orange'),
      triangle(124, 86, 26, 44, 'orange'),
      bar(76, 44, 48, 86, 'blue'),
      ...(n === 0 ? [100] : [88, 112]).map((x) => triangle(x - 11, 130, 22, 34, 'yellow', 180)),
      ...(n === 1 ? [60, 85, 110] : [66, 100]).map((y) => round(100, y, 10, WHITE)),
      ...(n === 2 ? [round(24, 28, 14, 'yellow')] : []),
    ],
  },
  {
    name: 'robot',
    asks: ['square', 'circle'],
    draw: (n) => [
      bar(97, 2, 6, 12, 'black'),
      bar(74, 14, 52, 52, 'green'),
      round(88, 34, 9, WHITE),
      round(112, 34, 9, WHITE),
      bar(84, 53, 32, 5, INK),
      bar(80, 70, 40, 72, 'purple'),
      ...(n === 0 ? [86, 112] : [84, 106, 128]).map((y) => round(100, y, 9, 'yellow')),
      bar(48, 76, 32, 8, 'black'),
      bar(120, 76, 32, 8, 'black'),
      bar(28, 69, 22, 22, 'orange'),
      bar(150, 69, 22, 22, 'orange'),
      ...(n === 2 ? [] : [bar(74, 142, 22, 22, 'orange'), bar(104, 142, 22, 22, 'orange')]),
    ],
  },
  {
    name: 'castle',
    asks: ['triangle', 'square'],
    draw: (n) => [
      bar(56, 104, 88, 58, '#d9c4a3'),
      bar(20, 62, 40, 100, '#c9ad83'),
      bar(140, 62, 40, 100, '#c9ad83'),
      triangle(14, 18, 52, 44, 'red'),
      triangle(134, 18, 52, 44, 'red'),
      ...(n > 0 ? [bar(84, 60, 32, 48, '#c9ad83'), triangle(76, 26, 48, 34, 'red')] : []),
      bar(29, 74, 22, 22, 'blue'),
      bar(149, 74, 22, 22, 'blue'),
      ...(n === 2 ? [bar(29, 110, 22, 22, 'blue'), bar(149, 110, 22, 22, 'blue')] : []),
      bar(86, 112, 28, 50, 'brown'),
    ],
  },
]

/** What a piece of a picture is, when that can be counted. A bar is only a square when its sides are the same. */
export function countedAs(part: Part): Counted | null {
  if (part.shape === 'triangle' || part.shape === 'circle') return part.shape
  return part.shape === 'bar' && part.w === part.h ? 'square' : null
}

/** Two pieces that make a new shape. `apart` is how far each is moved to show them before they are put together. */
export type Joined = {
  pieces: 'triangle' | 'half circle' | 'square' | 'rectangle' | 'quarter circle'
  makes: AnyShape
  /** The pieces where they belong, in a 100 × 100 box, and which way each is moved out. */
  parts: { part: Part; out: [number, number] }[]
}

const corner = piece('corner')
const quarter = piece('quarter circle')

export const JOINED: Joined[] = [
  {
    pieces: 'triangle',
    makes: 'square',
    parts: [
      { part: corner(16, 16, 68, 68, 'red'), out: [-9, 9] },
      { part: corner(16, 16, 68, 68, 'blue', 180), out: [9, -9] },
    ],
  },
  {
    pieces: 'half circle',
    makes: 'circle',
    parts: [
      { part: half(14, 14, 72, 36, 'green'), out: [0, -11] },
      { part: half(14, 50, 72, 36, 'orange', 180), out: [0, 11] },
    ],
  },
  {
    pieces: 'square',
    makes: 'rectangle',
    parts: [
      { part: bar(12, 31, 38, 38, 'purple'), out: [-10, 0] },
      { part: bar(50, 31, 38, 38, 'yellow'), out: [10, 0] },
    ],
  },
  {
    pieces: 'rectangle',
    makes: 'square',
    parts: [
      { part: bar(16, 16, 68, 34, 'orange'), out: [0, -10] },
      { part: bar(16, 50, 68, 34, 'green'), out: [0, 10] },
    ],
  },
  {
    pieces: 'triangle',
    makes: 'triangle',
    parts: [
      { part: corner(50, 16, 38, 68, 'blue'), out: [11, 0] },
      { part: { ...corner(12, 16, 38, 68, 'red'), flip: true }, out: [-11, 0] },
    ],
  },
  {
    pieces: 'triangle',
    makes: 'rectangle',
    parts: [
      { part: corner(12, 31, 76, 38, 'purple'), out: [-7, 9] },
      { part: corner(12, 31, 76, 38, 'yellow', 180), out: [7, -9] },
    ],
  },
  {
    pieces: 'quarter circle',
    makes: 'half circle',
    parts: [
      { part: quarter(50, 30, 40, 40, 'red'), out: [10, 0] },
      { part: quarter(10, 30, 40, 40, 'blue', 270), out: [-10, 0] },
    ],
  },
]
