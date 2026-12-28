/** Colours and flat shapes. Shapes are drawn in a 100 × 100 box. */

export const COLOR_IDS = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'brown', 'black'] as const
export type ColorId = (typeof COLOR_IDS)[number]

/** Chosen to be far apart from each other, so no two can be mistaken on a dim screen. */
export const COLORS: Record<ColorId, string> = {
  red: '#E53935',
  blue: '#1E88E5',
  yellow: '#FDD835',
  green: '#43A047',
  orange: '#FB8C00',
  purple: '#8E24AA',
  pink: '#F48FB1',
  brown: '#795548',
  black: '#26262E',
}

export const BASIC_COLORS: ColorId[] = ['red', 'blue', 'yellow', 'green']

export const SHAPE_IDS = [
  'circle',
  'square',
  'triangle',
  'star',
  'heart',
  'rectangle',
  'oval',
  'diamond',
  'hexagon',
] as const
export type ShapeId = (typeof SHAPE_IDS)[number]

/** Pieces of a circle. They come later than the others, so they are not in the list above. */
export const CUT_SHAPES = ['half circle', 'quarter circle'] as const
export type AnyShape = ShapeId | (typeof CUT_SHAPES)[number]

export const BASIC_SHAPES: ShapeId[] = ['circle', 'square', 'triangle', 'star', 'heart']

function polygon(points: [number, number][]): string {
  return `M${points.map(([x, y]) => `${x} ${y}`).join('L')}Z`
}

function starPoints(cx: number, cy: number, outer: number, inner: number): [number, number][] {
  const points: [number, number][] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (Math.PI / 5) * i - Math.PI / 2
    points.push([+(cx + r * Math.cos(a)).toFixed(2), +(cy + r * Math.sin(a)).toFixed(2)])
  }
  return points
}

function hexPoints(cx: number, cy: number, r: number): [number, number][] {
  const points: [number, number][] = []
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i
    points.push([+(cx + r * Math.cos(a)).toFixed(2), +(cy + r * Math.sin(a)).toFixed(2)])
  }
  return points
}

/** SVG path data for each shape, centred in the box with a little breathing room. */
export const SHAPE_PATHS: Record<AnyShape, string> = {
  circle: 'M50 10A40 40 0 1 1 49.99 10Z',
  square: 'M14 14H86V86H14Z',
  triangle: polygon([
    [50, 12],
    [90, 84],
    [10, 84],
  ]),
  star: polygon(starPoints(50, 53, 44, 19)),
  heart:
    'M50 86C20 64 10 48 10 34C10 20 21 12 32 12C40 12 46 16 50 23C54 16 60 12 68 12C79 12 90 20 90 34C90 48 80 64 50 86Z',
  rectangle: 'M6 28H94V72H6Z',
  oval: 'M50 22A44 28 0 1 1 49.99 22Z',
  diamond: polygon([
    [50, 8],
    [84, 50],
    [50, 92],
    [16, 50],
  ]),
  hexagon: polygon(hexPoints(50, 50, 42)),
  'half circle': 'M8 71A42 42 0 0 1 92 71Z',
  'quarter circle': 'M20 20A60 60 0 0 1 80 80H20Z',
}
