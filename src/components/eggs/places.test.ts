import { describe, expect, it } from 'vitest'
import { loose, shelved, upright, wide } from './places'

describe('what lies on the table of the egg farm', () => {
  it('has a place for every box and every egg', () => {
    for (const grid of [upright, (boxes: number) => upright(boxes, 0), wide, shelved])
      for (let boxes = 1; boxes <= 6; boxes++) {
        const { cols, rows } = grid(boxes)
        expect(cols * rows).toBeGreaterThanOrEqual(boxes)
        expect(cols * (rows - 1)).toBeLessThan(boxes)
      }
    for (let ones = 1; ones <= 9; ones++) {
      const { cols, rows } = loose(ones)
      expect(cols).toBeLessThanOrEqual(3)
      expect(rows).toBeLessThanOrEqual(3)
      expect(cols * rows).toBeGreaterThanOrEqual(ones)
    }
  })

  it('has room for nothing at all', () => {
    for (const grid of [upright, wide, shelved, loose]) expect(grid(0)).toEqual({ cols: 1, rows: 1 })
  })
})
