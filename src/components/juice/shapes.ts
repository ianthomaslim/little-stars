/** The glasses, and the jug that can be seen through: how big they are, and where the juice is. */
import type { Juice } from '../../games/juice'

export type Shape = 'glass' | 'tall' | 'wide' | 'cup' | 'jug'

type Body = {
  /** The size of the picture. */
  w: number
  h: number
  /** Inside, from the left and from the top: how wide, how high, and how round at the bottom. */
  x: number
  y: number
  wide: number
  high: number
  round: number
}

export const SHAPES: Record<Shape, Body> = {
  glass: { w: 70, h: 100, x: 8, y: 6, wide: 54, high: 88, round: 12 },
  tall: { w: 48, h: 150, x: 7, y: 6, wide: 34, high: 138, round: 10 },
  wide: { w: 132, h: 68, x: 9, y: 8, wide: 114, high: 50, round: 24 },
  cup: { w: 66, h: 58, x: 6, y: 6, wide: 42, high: 46, round: 13 },
  jug: { w: 132, h: 150, x: 12, y: 16, wide: 88, high: 126, round: 20 },
}

/** Full leaves a little room under the rim. */
const ROOM = 0.95
/** How far under the rim the juice stands. */
export const surface = ({ y, high }: Body, fill: number): number => y + high * (1 - fill * ROOM)

/** As much juice stands lower in a wider one. */
export const pouredInto = (fill: number, from: Shape, to: Shape): number => {
  const [a, b] = [SHAPES[from], SHAPES[to]]
  return (fill * a.high * a.wide ** 2) / (b.high * b.wide ** 2)
}

export const inside = ({ x, y, wide, high, round }: Body): string =>
  `M${x} ${y}V${y + high - round}Q${x} ${y + high} ${x + round} ${y + high}H${x + wide - round}Q${x + wide} ${y + high} ${x + wide} ${y + high - round}V${y}Z`

/** The juice, and a lighter one for its surface. */
export const PAINT: Record<Juice, [string, string]> = {
  mango: ['#FFBE2E', '#FFD978'],
  strawberry: ['#EE4B5E', '#F98A96'],
  blueberry: ['#4B7BE5', '#8DB0F7'],
  kiwi: ['#6CBF45', '#A5DE84'],
  orange: ['#FB8B24', '#FFB56B'],
  grape: ['#8B5BD0', '#BB97EC'],
}
