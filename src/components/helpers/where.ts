import type { CSSProperties } from 'react'

/** Where in the street: so many hundredths from the left when all stand in one row, and when they stand in two. */
export type Spot = { at: number; narrow?: number; row?: 0 | 1 }
export const AWAY: Spot = { at: 125 }

export const spotStyle = ({ at, narrow = at, row = 1 }: Spot) =>
  ({ '--at': at, '--narrow': narrow, '--row': row }) as CSSProperties

/** How much room a tree takes, where a house takes 1: with four houses in a row, and with two. */
const TREE = { wide: 0.6, narrow: 0.55 }

/** In front of a house. A tree may stand at the left or the right end of the street. */
export function spotOf(house: number, tree: 'left' | 'right' | null = null): Spot {
  const middle = (place: number, count: number, room: number) =>
    Math.round((((tree === 'left' ? room : 0) + place + 0.5) * 100) / (count + (tree ? room : 0)))
  return { at: middle(house, 4, TREE.wide), narrow: middle(house % 2, 2, TREE.narrow), row: house < 2 ? 0 : 1 }
}
/** The same street, but off it on the right. */
export const before = ({ row }: Spot): Spot => ({ ...AWAY, row })
