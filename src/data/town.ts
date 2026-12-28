/**
 * The pictures of Shape Town, each made of a few flat shapes that lie on a
 * grid of squares without covering each other: a boat is two triangles for
 * the sails, and a rectangle with a triangle at each end.
 */
import type { ColorId } from './shapes'

export const BLOCK_KINDS = ['square', 'rectangle', 'triangle', 'roof', 'circle', 'half', 'quarter'] as const
/** A `roof` is a triangle standing on its long side; a `triangle` is half a square. */
export type BlockKind = (typeof BLOCK_KINDS)[number]

export type Block = {
  kind: BlockKind
  /** 2 is twice as wide and twice as high. */
  size: 1 | 2
  /** Where its box begins, in squares from the top left. */
  x: number
  y: number
  /** Quarter turns, clockwise. */
  turn: number
  color: ColorId
}

export type TownPicture = {
  id: string
  /** As in "You made a house!" */
  name: string
  w: number
  h: number
  blocks: Block[]
  /** Eyes, windows and buttons that come when it is finished: middle and size. */
  dots?: [number, number, number][]
  /** The left half of `blocks` comes first, and the right half is its mirror image, in the same order. */
  half?: number
}

/** The box of a shape that has not been turned. */
const BOX: Record<BlockKind, [number, number]> = {
  square: [1, 1],
  rectangle: [2, 1],
  triangle: [1, 1],
  roof: [2, 1],
  circle: [1, 1],
  half: [2, 1],
  quarter: [1, 1],
}

/** Drawn in its box before turning. The square corner of a triangle and of a quarter circle is at the bottom left. */
export const BLOCK_PATHS: Record<BlockKind, string> = {
  square: 'M0 0H1V1H0Z',
  rectangle: 'M0 0H2V1H0Z',
  triangle: 'M0 0L1 1H0Z',
  roof: 'M1 0L2 1H0Z',
  circle: 'M0.5 0A0.5 0.5 0 1 1 0.499 0Z',
  half: 'M0 1A1 1 0 0 1 2 1Z',
  quarter: 'M0 0A1 1 0 0 1 1 1H0Z',
}

/** After how many quarter turns it looks the same again. */
export const TURNS: Record<BlockKind, number> = {
  square: 1,
  rectangle: 2,
  triangle: 4,
  roof: 4,
  circle: 1,
  half: 4,
  quarter: 4,
}

export const BLOCK_NAMES: Record<BlockKind, string> = {
  square: 'square',
  rectangle: 'rectangle',
  triangle: 'triangle',
  roof: 'triangle',
  circle: 'circle',
  half: 'half circle',
  quarter: 'quarter circle',
}

/** How wide and high it is as it lies. */
export function boxOf({ kind, size, turn }: Pick<Block, 'kind' | 'size' | 'turn'>): { w: number; h: number } {
  const [w, h] = BOX[kind]
  return turn % 2 === 0 ? { w: w * size, h: h * size } : { w: h * size, h: w * size }
}

/** Puts the untouched drawing where the block lies. */
export function transformOf({ kind, size, turn }: Pick<Block, 'kind' | 'size' | 'turn'>, x: number, y: number): string {
  const [w, h] = BOX[kind]
  const box = boxOf({ kind, size, turn })
  return `translate(${x + box.w / 2} ${y + box.h / 2}) rotate(${turn * 90}) scale(${size}) translate(${-w / 2} ${-h / 2})`
}

type Lines = [BlockKind, number, number, number, ColorId, (1 | 2)?][]
const lay = (lines: Lines): Block[] =>
  lines.map(([kind, x, y, turn, color, size = 1]) => ({ kind, size, x, y, turn, color }))

/** The same on the other side: what leaned left leans right. */
export function mirror(block: Block, width: number): Block {
  const cornered = block.kind === 'triangle' || block.kind === 'quarter'
  const turn = cornered ? 3 - block.turn : block.turn % 2 === 1 && TURNS[block.kind] === 4 ? 4 - block.turn : block.turn
  return { ...block, turn, x: width - block.x - boxOf(block).w }
}

const picture = (id: string, name: string, w: number, h: number, lines: Lines, dots?: TownPicture['dots']) => ({
  id,
  name,
  w,
  h,
  blocks: lay(lines),
  dots,
})

/** One that is the same on both sides, given by its left half. */
function twin(id: string, name: string, w: number, h: number, left: Lines, dots?: TownPicture['dots']): TownPicture {
  const blocks = lay(left)
  return { id, name, w, h, blocks: [...blocks, ...blocks.map((b) => mirror(b, w))], dots, half: blocks.length }
}

// The turns of a cornered shape: 0 has its corner at the bottom left, 1 top left, 2 top right, 3 bottom right.
// A roof or a half circle points up, right, down, left.
export const TOWN: TownPicture[] = [
  picture(
    'house',
    'a house',
    4,
    4,
    [
      ['roof', 0, 0, 0, 'red', 2],
      ['square', 0, 2, 0, 'yellow', 2],
      ['rectangle', 2, 2, 1, 'brown'],
      ['rectangle', 3, 2, 1, 'yellow'],
    ],
    [[1, 3, 0.4]],
  ),
  picture('boat', 'a boat', 4, 3, [
    ['triangle', 0, 0, 3, 'yellow', 2],
    ['triangle', 2, 0, 0, 'orange', 2],
    ['triangle', 0, 2, 2, 'blue'],
    ['rectangle', 1, 2, 0, 'blue'],
    ['triangle', 3, 2, 1, 'blue'],
  ]),
  picture(
    'rocket',
    'a rocket',
    4,
    6,
    [
      ['roof', 1, 0, 0, 'red'],
      ['square', 1, 1, 0, 'blue', 2],
      ['square', 1, 3, 0, 'blue', 2],
      ['triangle', 0, 4, 3, 'red'],
      ['triangle', 3, 4, 0, 'red'],
      ['roof', 1, 5, 2, 'orange'],
    ],
    [[2, 2, 0.5]],
  ),
  picture('icecream', 'an ice cream', 4, 5, [
    ['half', 1, 0, 0, 'red'],
    ['half', 0, 1, 0, 'pink', 2],
    ['triangle', 0, 3, 2, 'orange', 2],
    ['triangle', 2, 3, 1, 'yellow', 2],
  ]),
  picture(
    'mushroom',
    'a mushroom',
    4,
    5,
    [
      ['half', 0, 0, 0, 'red', 2],
      ['square', 1, 2, 0, 'orange', 2],
      ['rectangle', 0, 4, 0, 'green'],
      ['rectangle', 2, 4, 0, 'green'],
    ],
    [
      [1.1, 1.3, 0.22],
      [2, 0.7, 0.24],
      [2.9, 1.3, 0.22],
    ],
  ),
  picture('tree', 'a tree', 4, 6, [
    ['roof', 1, 0, 0, 'green'],
    ['roof', 0, 1, 0, 'green', 2],
    ['roof', 0, 3, 0, 'green', 2],
    ['rectangle', 1, 5, 0, 'brown'],
  ]),
  picture(
    'fish',
    'a fish',
    5,
    4,
    [
      ['roof', 0, 1, 1, 'red'],
      ['quarter', 1, 0, 3, 'orange', 2],
      ['quarter', 3, 0, 0, 'yellow', 2],
      ['quarter', 1, 2, 2, 'yellow', 2],
      ['quarter', 3, 2, 1, 'orange', 2],
    ],
    [[4, 1.3, 0.2]],
  ),
  picture(
    'train',
    'a train',
    5,
    3,
    [
      ['square', 0, 0, 0, 'red', 2],
      ['square', 3, 0, 0, 'black'],
      ['rectangle', 2, 1, 0, 'blue'],
      ['quarter', 4, 1, 0, 'blue'],
      ['circle', 0, 2, 0, 'black'],
      ['circle', 2, 2, 0, 'black'],
      ['circle', 4, 2, 0, 'black'],
    ],
    [[1, 0.8, 0.4]],
  ),
  picture(
    'truck',
    'a truck',
    6,
    3,
    [
      ['rectangle', 0, 0, 0, 'green', 2],
      ['quarter', 4, 0, 0, 'red', 2],
      ['circle', 0, 2, 0, 'black'],
      ['circle', 2, 2, 0, 'black'],
      ['circle', 4, 2, 0, 'black'],
    ],
    [[4.7, 1.1, 0.32]],
  ),
  picture('flower', 'a flower', 4, 5, [
    ['square', 1, 1, 0, 'yellow', 2],
    ['half', 1, 0, 0, 'pink'],
    ['half', 3, 1, 1, 'pink'],
    ['half', 1, 3, 2, 'pink'],
    ['half', 0, 1, 3, 'pink'],
    ['quarter', 1, 4, 2, 'green'],
    ['quarter', 2, 4, 1, 'green'],
  ]),
  picture(
    'cake',
    'a cake',
    4,
    5,
    [
      ['half', 1, 0, 0, 'red'],
      ['rectangle', 1, 1, 0, 'yellow'],
      ['rectangle', 0, 2, 0, 'pink', 2],
      ['rectangle', 0, 4, 0, 'blue'],
      ['rectangle', 2, 4, 0, 'blue'],
    ],
    [
      [0.7, 3, 0.18],
      [1.6, 3, 0.18],
      [2.4, 3, 0.18],
      [3.3, 3, 0.18],
    ],
  ),
  picture('car', 'a car', 6, 3, [
    ['triangle', 1, 0, 3, 'blue'],
    ['rectangle', 2, 0, 0, 'blue'],
    ['triangle', 4, 0, 0, 'blue'],
    ['rectangle', 0, 1, 0, 'red'],
    ['rectangle', 2, 1, 0, 'red'],
    ['rectangle', 4, 1, 0, 'red'],
    ['circle', 1, 2, 0, 'black'],
    ['circle', 4, 2, 0, 'black'],
  ]),
  picture(
    'duck',
    'a duck',
    5,
    5,
    [
      ['triangle', 0, 1, 0, 'yellow'],
      ['circle', 3, 1, 0, 'yellow'],
      ['triangle', 4, 1, 1, 'orange'],
      ['half', 0, 2, 2, 'yellow', 2],
      ['rectangle', 0, 4, 0, 'blue'],
      ['rectangle', 2, 4, 0, 'blue'],
    ],
    [[3.6, 1.35, 0.1]],
  ),
  picture('umbrella', 'an umbrella', 4, 5, [
    ['quarter', 0, 0, 3, 'purple', 2],
    ['quarter', 2, 0, 0, 'pink', 2],
    ['rectangle', 2, 2, 1, 'brown'],
    ['quarter', 2, 4, 2, 'brown'],
  ]),
  picture('heart', 'a heart', 4, 5, [
    ['half', 0, 0, 0, 'red'],
    ['half', 2, 0, 0, 'red'],
    ['rectangle', 0, 1, 0, 'red', 2],
    ['triangle', 0, 3, 2, 'pink', 2],
    ['triangle', 2, 3, 1, 'pink', 2],
  ]),
  picture(
    'castle',
    'a castle',
    6,
    5,
    [
      ['roof', 0, 0, 0, 'red'],
      ['square', 0, 1, 0, 'purple', 2],
      ['square', 0, 3, 0, 'purple', 2],
      ['rectangle', 2, 2, 0, 'pink'],
      ['half', 2, 3, 0, 'brown'],
      ['rectangle', 2, 4, 0, 'brown'],
      ['roof', 4, 0, 0, 'red'],
      ['square', 4, 1, 0, 'purple', 2],
      ['square', 4, 3, 0, 'purple', 2],
    ],
    [
      [1, 2, 0.32],
      [5, 2, 0.32],
    ],
  ),
  twin(
    'cat',
    'a cat',
    4,
    4,
    [
      ['triangle', 0, 0, 0, 'orange'],
      ['square', 0, 1, 0, 'orange', 2],
      ['quarter', 0, 3, 2, 'yellow'],
      ['square', 1, 3, 0, 'yellow'],
    ],
    [
      [1.1, 1.9, 0.2],
      [2.9, 1.9, 0.2],
      [2, 2.7, 0.16],
    ],
  ),
  twin(
    'butterfly',
    'a butterfly',
    6,
    4,
    [
      ['quarter', 0, 0, 3, 'purple', 2],
      ['triangle', 0, 2, 2, 'pink', 2],
      ['rectangle', 2, 1, 1, 'brown'],
      ['triangle', 2, 0, 3, 'orange'],
    ],
    [
      [1.2, 1.2, 0.25],
      [4.8, 1.2, 0.25],
    ],
  ),
  twin(
    'robot',
    'a robot',
    6,
    5,
    [
      ['square', 2, 0, 0, 'yellow'],
      ['square', 1, 1, 0, 'blue', 2],
      ['rectangle', 0, 1, 1, 'red'],
      ['rectangle', 1, 3, 1, 'green'],
    ],
    [
      [2.55, 0.5, 0.17],
      [3.45, 0.5, 0.17],
    ],
  ),
  twin(
    'crown',
    'a crown',
    4,
    3,
    [
      ['triangle', 0, 0, 0, 'yellow'],
      ['triangle', 1, 0, 3, 'yellow'],
      ['rectangle', 0, 1, 0, 'orange'],
      ['rectangle', 0, 2, 0, 'yellow'],
    ],
    [
      [0.8, 1.5, 0.2],
      [2, 1.5, 0.24],
      [3.2, 1.5, 0.2],
    ],
  ),
  twin('kite', 'a kite', 4, 5, [
    ['triangle', 0, 0, 3, 'red', 2],
    ['triangle', 0, 2, 2, 'blue', 2],
    ['triangle', 1, 4, 3, 'green'],
  ]),
  twin(
    'frog',
    'a frog',
    6,
    4,
    [
      ['half', 1, 0, 0, 'green'],
      ['quarter', 1, 1, 3, 'green', 2],
      ['triangle', 0, 2, 3, 'yellow'],
      ['rectangle', 1, 3, 0, 'green'],
    ],
    [
      [2, 0.6, 0.24],
      [4, 0.6, 0.24],
    ],
  ),
  twin('temple', 'a temple', 6, 5, [
    ['triangle', 1, 0, 3, 'red', 2],
    ['rectangle', 1, 2, 0, 'orange'],
    ['rectangle', 1, 3, 1, 'yellow'],
    ['rectangle', 2, 3, 1, 'brown'],
    ['triangle', 0, 2, 3, 'red'],
  ]),
]

/** Shapes made out of smaller ones. */
export const BIG_SHAPES: TownPicture[] = [
  picture('square', 'a square', 2, 2, [
    ['triangle', 0, 0, 0, 'red', 2],
    ['triangle', 0, 0, 2, 'yellow', 2],
  ]),
  picture('triangle', 'a big triangle', 4, 2, [
    ['triangle', 0, 0, 3, 'green', 2],
    ['triangle', 2, 0, 0, 'blue', 2],
  ]),
  picture('circle', 'a circle', 4, 4, [
    ['half', 0, 0, 3, 'orange', 2],
    ['half', 2, 0, 1, 'purple', 2],
  ]),
  picture('rectangle', 'a rectangle', 4, 2, [
    ['square', 0, 0, 0, 'blue', 2],
    ['square', 2, 0, 0, 'yellow', 2],
  ]),
  picture('halfcircle', 'a half circle', 4, 2, [
    ['quarter', 0, 0, 3, 'pink', 2],
    ['quarter', 2, 0, 0, 'purple', 2],
  ]),
  picture('fourquarters', 'a circle', 4, 4, [
    ['quarter', 0, 0, 3, 'red', 2],
    ['quarter', 2, 0, 0, 'yellow', 2],
    ['quarter', 0, 2, 2, 'blue', 2],
    ['quarter', 2, 2, 1, 'green', 2],
  ]),
  picture('foursquares', 'a big square', 4, 4, [
    ['square', 0, 0, 0, 'red', 2],
    ['square', 2, 0, 0, 'blue', 2],
    ['square', 0, 2, 0, 'yellow', 2],
    ['square', 2, 2, 0, 'green', 2],
  ]),
  picture('fourtriangles', 'a big square', 4, 4, [
    ['roof', 0, 0, 2, 'red', 2],
    ['roof', 0, 0, 1, 'yellow', 2],
    ['roof', 2, 0, 3, 'blue', 2],
    ['roof', 0, 2, 0, 'green', 2],
  ]),
  picture('diamond', 'a diamond', 4, 4, [
    ['triangle', 0, 0, 3, 'purple', 2],
    ['triangle', 2, 0, 0, 'pink', 2],
    ['triangle', 0, 2, 2, 'pink', 2],
    ['triangle', 2, 2, 1, 'purple', 2],
  ]),
  picture('longrectangle', 'a rectangle', 4, 2, [
    ['triangle', 0, 0, 0, 'red', 2],
    ['triangle', 0, 0, 2, 'yellow', 2],
    ['triangle', 2, 0, 0, 'red', 2],
    ['triangle', 2, 0, 2, 'yellow', 2],
  ]),
  picture('threetriangle', 'a big triangle', 4, 2, [
    ['roof', 1, 0, 0, 'orange'],
    ['triangle', 0, 1, 3, 'blue'],
    ['rectangle', 1, 1, 0, 'green'],
    ['triangle', 3, 1, 0, 'blue'],
  ]),
]
