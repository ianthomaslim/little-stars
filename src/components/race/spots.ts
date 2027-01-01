/** Where the karts are on the road. */

/** In hundredths of the stage: the middle of the kart, and how high its wheels stand. */
export type Spot = { x: number; y: number; flip?: boolean }

/** Where the one in this place drives, with so many on a straight road. The first one is at the flag. */
export function straightSpot(place: number, count: number): Spot {
  const apart = Math.min(27, 66 / (count - 1))
  return { x: 83 - place * apart, y: place % 2 === 0 ? 5 : 22 }
}

/** Ten on a road with bends: they drive up the page, and the first one is at the top on the right. */
export function bendSpot(place: number, wide: boolean): Spot {
  const rows = wide ? [5, 5] : [4, 3, 3]
  let row = 0
  let at = place
  while (at >= rows[row]) at -= rows[row++]
  // In every second row they drive to the left.
  const back = row % 2 === 1
  const apart = wide ? 17 : 22.5
  const from = 14
  return { x: back ? from + at * apart : 100 - from - at * apart, y: ROWS[wide ? 1 : 0][row], flip: back }
}
/** How high the karts of each row stand: three rows, or two. */
export const ROWS = [
  [69, 38.5, 8],
  [56, 10],
]
