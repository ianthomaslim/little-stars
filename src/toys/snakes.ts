/** Snakes and Ladders: a small board to 30, and the large one to 100. The squares go to and fro, from the bottom up. */
export type Jump = readonly [from: number, to: number]
export type Board = { cols: number; rows: number; ladders: readonly Jump[]; snakes: readonly Jump[] }

export const SMALL: Board = {
  cols: 5,
  rows: 6,
  ladders: [
    [3, 14],
    [8, 19],
    [16, 25],
  ],
  snakes: [
    [13, 5],
    [21, 11],
    [28, 18],
  ],
}
export const LARGE: Board = {
  cols: 10,
  rows: 10,
  ladders: [
    [4, 25],
    [13, 46],
    [21, 42],
    [40, 59],
    [50, 69],
    [62, 81],
    [71, 92],
  ],
  snakes: [
    [27, 7],
    [35, 16],
    [48, 30],
    [66, 45],
    [76, 58],
    [89, 67],
    [97, 78],
  ],
}

export const lastOf = ({ cols, rows }: Board): number => cols * rows

/** Where a square is: its column from the left, and its row from the top. Nobody has begun on 0, which is beside 1. */
export function placeOf({ cols, rows }: Board, square: number): { col: number; row: number } {
  if (square < 1) return { col: -0.85, row: rows - 1 }
  const up = Math.floor((square - 1) / cols)
  const along = (square - 1) % cols
  return { col: up % 2 ? cols - 1 - along : along, row: rows - 1 - up }
}

/** One square after the other. Whoever has more than is needed is home, too. */
export function hopsFrom(board: Board, from: number, rolled: number): number[] {
  const last = lastOf(board)
  return Array.from({ length: Math.min(rolled, last - from) }, (_, i) => from + i + 1)
}

export type Ride = { kind: 'ladder' | 'snake'; to: number }
export function rideAt({ ladders, snakes }: Board, square: number): Ride | null {
  const up = ladders.find(([from]) => from === square)
  if (up) return { kind: 'ladder', to: up[1] }
  const down = snakes.find(([from]) => from === square)
  return down ? { kind: 'snake', to: down[1] } : null
}

export const rollOf = (rng: () => number): number => 1 + Math.floor(rng() * 6)
