/** How boxes and eggs stand on the table, so that all of them fit and each is as big as it can be. */
import type { CSSProperties } from 'react'

export type Grid = { cols: number; rows: number }
/** Boxes on an upright table, one under the other as long as there is room. Without single eggs beside them they can stand two by two. */
export const upright = (boxes: number, ones = 1): Grid => {
  const cols = boxes > (ones > 0 ? 5 : 3) ? 2 : 1
  return { cols, rows: Math.max(1, Math.ceil(boxes / cols)) }
}
/** On a wide one they stand side by side. */
export const wide = (boxes: number): Grid => {
  const cols = boxes > 4 ? 3 : boxes > 1 ? 2 : 1
  return { cols, rows: Math.max(1, Math.ceil(boxes / cols)) }
}
/** Single eggs in threes, nine at most. */
export const loose = (ones: number): Grid => {
  const cols = Math.min(3, Math.max(1, ones))
  return { cols, rows: Math.max(1, Math.ceil(ones / cols)) }
}

/** On a shelf that is wide but not high: one under the other up to three, and then two by two. */
export const shelved = (boxes: number): Grid => {
  const cols = boxes > 3 ? 2 : 1
  return { cols, rows: Math.max(1, Math.ceil(boxes / cols)) }
}

export function columns(boxes: number, ones: number, shelf = false): CSSProperties {
  const [a, b, c] = [upright(boxes, ones), (shelf ? shelved : wide)(boxes), loose(ones)]
  return {
    ['--up-cols' as string]: a.cols,
    ['--up-rows' as string]: a.rows,
    ['--wide-cols' as string]: b.cols,
    ['--wide-rows' as string]: b.rows,
    ['--egg-cols' as string]: c.cols,
    // At least three rows, so that two eggs are not as big as a box.
    ['--egg-rows' as string]: Math.max(3, c.rows),
    // Under a box they lie in fives, as they do in it.
    ['--five-rows' as string]: Math.max(1, Math.ceil(ones / 5)),
  }
}
