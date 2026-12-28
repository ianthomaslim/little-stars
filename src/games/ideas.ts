/** Small pictures of an idea: what things are for, and where they belong. They come with the first bit of help. */
import type { EmojiId } from '../data/emoji'
import { drawing, type Drawing } from './drawings'
import type { Part, PartShape } from './types'

const W = 200
const H = 140

type Fill = Part['fill']

const piece = (shape: PartShape, x: number, y: number, w: number, h: number, fill: Fill, turn?: number): Part => ({
  shape,
  x,
  y,
  w,
  h,
  fill,
  turn,
})
const picture = (id: EmojiId, x: number, y: number, size: number): Part => ({
  shape: 'picture',
  x,
  y,
  w: size,
  h: size,
  fill: '#ffffff',
  picture: id,
})
const many = (count: number, make: (i: number) => Part | Part[]): Part[] =>
  Array.from({ length: count }, (_, i) => make(i)).flat()

const back = (fill: Fill) => piece('tile', 0, 0, W, H, fill)
const ground = (fill: Fill, high = 38) => piece('bar', 0, H - high, W, high, fill)
const waves = (y: number, fill: Fill) => many(5, (i) => piece('half circle', i * 40, y, 40, 14, fill))

const cloud = (x: number, y: number): Part[] => [
  piece('pill', x, y + 16, 62, 20, '#ffffff'),
  piece('circle', x + 10, y + 4, 26, 26, '#ffffff'),
  piece('circle', x + 28, y, 28, 28, '#ffffff'),
]

/** Two joined notes, one up and one down. */
const notes = (x: number, y: number, fill: Fill): Part[] => [
  piece('bar', x + 16, y, 6, 58, fill),
  piece('bar', x + 56, y, 6, 58, fill),
  piece('bar', x + 16, y, 46, 12, fill),
  piece('circle', x, y + 48, 24, 18, fill),
  piece('circle', x + 40, y + 48, 24, 18, fill),
]

const foot = (x: number, flip: boolean): Part[] => {
  const toes = [
    [0, 20, 17],
    [15, 10, 13],
    [28, 8, 12],
    [40, 12, 11],
    [51, 20, 10],
  ]
  const skin = '#e0a47a'
  return [
    piece('circle', x + 4, 32, 54, 52, skin),
    piece('circle', x + 12, 72, 38, 56, skin),
    ...toes.map(([dx, y, size]) => piece('circle', flip ? x + 62 - dx - size : x + dx, y, size, size, skin)),
  ]
}

const IDEAS = {
  // what things are for
  draw: () => [
    back('#ffffff'),
    piece('circle', 146, 14, 34, 34, 'yellow'),
    piece('bar', 52, 66, 64, 54, 'orange'),
    piece('triangle', 42, 26, 84, 40, 'red'),
    piece('bar', 76, 88, 18, 32, 'brown'),
    piece('bar', 16, 120, 140, 8, 'green'),
    picture('pencil', 142, 66, 54),
  ],
  light: () => [
    back('#2b2350'),
    ...many(8, (i) => {
      const angle = (i * Math.PI) / 4
      return piece('pill', 96 + 48 * Math.sin(angle), 56 - 48 * Math.cos(angle), 8, 28, 'yellow', i * 45)
    }),
    piece('circle', 72, 42, 56, 56, 'yellow'),
  ],
  music: () => [back('#fff1f7'), ...notes(24, 18, 'purple'), ...notes(112, 48, 'blue')],
  feet: () => [back('#e3f4ff'), ...foot(28, true), ...foot(110, false)],
  play: () => [
    back('#fff6d6'),
    piece('tile', 34, 84, 44, 44, 'red'),
    piece('tile', 80, 84, 44, 44, 'blue'),
    piece('tile', 126, 84, 44, 44, 'green'),
    piece('tile', 57, 38, 44, 44, 'yellow'),
    piece('tile', 103, 38, 44, 44, 'purple'),
    piece('triangle', 78, 6, 48, 30, 'orange'),
  ],
  eat: () => [
    back('#e9f7e6'),
    piece('circle', 50, 20, 100, 100, '#ffffff'),
    piece('circle', 68, 38, 64, 64, '#eef1f7'),
    piece('pill', 25, 52, 8, 72, '#8d93a5'),
    ...many(3, (i) => piece('pill', 17 + i * 9, 18, 6, 32, '#8d93a5')),
    piece('pill', 15, 42, 28, 14, '#8d93a5'),
    piece('pill', 170, 62, 9, 62, '#8d93a5'),
    piece('pill', 166, 18, 16, 54, '#8d93a5'),
  ],
  warm: () => [
    back('#bfdcf5'),
    ground('#ffffff', 34),
    picture('snowflake', 14, 14, 48),
    picture('snowflake', 78, 34, 38),
    picture('snowflake', 134, 10, 54),
  ],
  // where they belong
  farm: () => [
    back('#cdeafd'),
    ground('green', 34),
    piece('bar', 62, 54, 84, 60, 'red'),
    piece('triangle', 50, 16, 108, 40, 'brown'),
    piece('bar', 88, 76, 32, 38, '#ffffff'),
    ...many(4, (i) => piece('bar', [8, 36, 160, 186][i], 88, 8, 34, '#ffffff')),
    piece('bar', 0, 96, 50, 7, '#ffffff'),
    piece('bar', 154, 96, 46, 7, '#ffffff'),
  ],
  wild: () => [
    back('#ffe9b0'),
    piece('circle', 144, 12, 38, 38, 'orange'),
    ground('#c9b04a', 34),
    picture('tree', 14, 26, 88),
    ...many(6, (i) => piece('triangle', 98 + i * 16, 88 + (i % 2) * 8, 14, 40 - (i % 2) * 8, 'green')),
  ],
  sea: () => [
    back('#1f86c9'),
    ...many(3, (i) => piece('circle', [40, 92, 150][i], [30, 14, 38][i], [16, 11, 20][i], [16, 11, 20][i], '#bfe6ff')),
    ground('#ecd9a4', 26),
    ...many(3, (i) => piece('pill', 22 + i * 15, 62 + (i % 2) * 14, 9, 62 - (i % 2) * 14, 'green')),
    ...many(3, (i) => piece('pill', 142 + i * 15, 76 - (i % 2) * 14, 9, 48 + (i % 2) * 14, 'green')),
  ],
  cold: () => [
    back('#bfe3fb'),
    piece('triangle', 16, 34, 84, 74, '#e8f6ff'),
    piece('triangle', 74, 52, 72, 56, '#d3ecfb'),
    ground('#ffffff', 36),
    picture('snowflake', 142, 12, 46),
  ],
  air: () => [back('#8fd0f7'), ...cloud(16, 62), ...cloud(112, 22), ...cloud(96, 92)],
  water: () => [
    back('#cdeafd'),
    piece('circle', 146, 12, 34, 34, 'yellow'),
    ground('#1f86c9', 76),
    ...waves(52, '#1f86c9'),
    ...waves(86, '#5db4ea'),
  ],
  road: () => [
    back('#cdeafd'),
    ground('green', 92),
    ground('#6b7080', 66),
    ...many(4, (i) => piece('bar', 10 + i * 49, 102, 32, 8, '#ffffff')),
    picture('tree', 18, 4, 56),
    picture('house', 122, 6, 56),
  ],
  sky: () => [
    back('#2f3f86'),
    ...many(7, (i) =>
      piece('circle', [18, 58, 96, 132, 176, 40, 160][i], [22, 48, 16, 56, 26, 84, 82][i], 7, 7, '#ffffff'),
    ),
    ground('#1d5b34', 26),
  ],
} satisfies Record<string, () => Part[]>

export type Idea = keyof typeof IDEAS

export const idea = (of: Idea): Drawing => drawing(of, W, H, IDEAS[of]())
