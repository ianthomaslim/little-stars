import { describe, expect, it } from 'vitest'
import { inPairs, mats, mixedUp } from './places'

const all = Array.from({ length: 12 }, (_, i) => i + 1)

describe('the queue at the wheel', () => {
  it('has a place for everybody, and none is on top of another', () => {
    for (const many of all)
      for (const spots of [mixedUp(many), inPairs(many)]) {
        expect(spots).toHaveLength(many)
        for (const { x, y } of spots) {
          expect(x).toBeGreaterThan(0.06)
          expect(x).toBeLessThan(0.94)
          expect(y).toBeGreaterThan(0.1)
          expect(y).toBeLessThan(0.9)
        }
        spots.forEach((a, i) =>
          spots
            .slice(i + 1)
            .forEach((b) => expect(Math.abs(a.x - b.x) > 0.11 || Math.abs(a.y - b.y) > 0.4, `${many}`).toBe(true)),
        )
      }
  })

  it('puts one by itself only when they are odd', () => {
    for (const many of all) {
      expect(mats(many)).toHaveLength(Math.ceil(many / 2))
      expect(mats(many).filter(({ alone }) => alone)).toHaveLength(many % 2)
    }
  })

  it('leaves more room between two pairs than within one', () => {
    const spots = inPairs(6).map(({ x }) => x)
    expect(spots[2] - spots[1]).toBeGreaterThan((spots[1] - spots[0]) * 1.3)
  })

  it('does not show the pairs before she has thought about it', () => {
    const gaps = mixedUp(6)
      .map(({ x }, i, row) => (i ? x - row[i - 1].x : 0))
      .slice(1)
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(0.05)
  })
})
