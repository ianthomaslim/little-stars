/** How the bins stand, and how crooked the things lie. */
import type { CSSProperties } from 'react'

/** In one row as long as there are three of them, and then in two, where the beach is upright. */
export function grid(bins: number): { cols: number; rows: number } {
  const cols = bins > 4 ? 3 : bins > 3 ? 2 : Math.max(1, bins)
  return { cols, rows: Math.max(1, Math.ceil(bins / cols)) }
}
export const rowsOf = (bins: number): CSSProperties => {
  const { cols, rows } = grid(bins)
  return { ['--cols' as string]: cols, ['--rows' as string]: rows, ['--many' as string]: bins } as CSSProperties
}

/** A little to the side and a little turned, always the same for the same place. */
export const stray = (i: number): CSSProperties =>
  ({
    left: `${(((i * 7) % 5) - 2) * 5}%`,
    top: `${(((i * 5) % 4) - 1.5) * 4}%`,
    rotate: `${(((i * 11) % 7) - 3) * 5}deg`,
  }) as CSSProperties
