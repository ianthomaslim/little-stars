/**
 * Three in a Row on nine squares, where a piece may be put anywhere, and Four in a Row, where it falls to the bottom
 * of its column. Cells count from the top left, row by row.
 */
export type Grid = { cols: number; rows: number; need: number; falls: boolean }
export const THREE: Grid = { cols: 3, rows: 3, need: 3, falls: false }
export const FOUR: Grid = { cols: 7, rows: 6, need: 4, falls: true }

/** Whose piece is in each cell: 0 and 1 are the two who play. */
export type Cells = readonly (0 | 1 | null)[]
export const emptyGrid = ({ cols, rows }: Grid): Cells => Array.from({ length: cols * rows }, () => null)

/** Where a piece comes to lie that is put in at this cell: null when there is no room. */
export function landing({ cols, rows, falls }: Grid, cells: Cells, cell: number): number | null {
  if (!falls) return cells[cell] === null ? cell : null
  for (let row = rows - 1; row >= 0; row--) {
    const at = row * cols + (cell % cols)
    if (cells[at] === null) return at
  }
  return null
}

/** Everywhere a piece can go. */
export function places(grid: Grid, cells: Cells): number[] {
  const from = Array.from({ length: grid.falls ? grid.cols : grid.cols * grid.rows }, (_, i) => i)
  return from.map((i) => landing(grid, cells, i)).filter((at) => at !== null)
}

export const put = (cells: Cells, at: number, who: 0 | 1): Cells => cells.map((one, i) => (i === at ? who : one))

const WAYS = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
] as const

/** The cells of a row that is long enough, whoever has it. */
export function rowIn({ cols, rows, need }: Grid, cells: Cells): number[] | null {
  for (let at = 0; at < cells.length; at++) {
    const who = cells[at]
    if (who === null) continue
    const [col, row] = [at % cols, Math.floor(at / cols)]
    for (const [dx, dy] of WAYS) {
      const line = Array.from({ length: need }, (_, i) => [col + dx * i, row + dy * i] as const)
      if (line.some(([x, y]) => x < 0 || x >= cols || y < 0 || y >= rows)) continue
      const all = line.map(([x, y]) => y * cols + x)
      if (all.every((one) => cells[one] === who)) return all
    }
  }
  return null
}

/** How often Twinkle sees that the other one is about to have a row. */
export const NOTICES = 0.6

/**
 * Where Twinkle goes: it takes a row that is ready, often stops hers, and otherwise likes the middle. It is meant to
 * be beaten, by somebody who looks.
 */
export function twinkleAt(grid: Grid, cells: Cells, me: 0 | 1, rng: () => number): number {
  const all = places(grid, cells)
  const wins = (who: 0 | 1) => all.find((at) => rowIn(grid, put(cells, at, who)))
  const mine = wins(me)
  if (mine !== undefined) return mine
  const hers = wins(me ? 0 : 1)
  if (hers !== undefined && rng() < NOTICES) return hers
  const middle = (grid.cols - 1) / 2
  const weighed = all.map((at) => 1 / (1 + Math.abs((at % grid.cols) - middle)))
  let left = rng() * weighed.reduce((sum, one) => sum + one, 0)
  for (let i = 0; i < all.length; i++) {
    left -= weighed[i]
    if (left <= 0) return all[i]
  }
  return all[all.length - 1]
}
