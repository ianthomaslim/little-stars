import { describe, expect, it } from 'vitest'
import { memoryResult } from './memory'

describe('how a round of Memory went', () => {
  it('goes up a level when the pairs were remembered', () => {
    expect(memoryResult(6, 0, 0)).toEqual({ asked: 6, firstTry: 6, stars: 6, outcome: 'up', earned: true })
    expect(memoryResult(6, 6, 0)).toMatchObject({ outcome: 'up', earned: true })
    expect(memoryResult(6, 7, 0)).toMatchObject({ outcome: 'same', earned: true })
  })

  it('wins nothing by turning cards over without looking', () => {
    expect(memoryResult(6, 19, 0).earned).toBe(false)
  })

  it('wins nothing by following the hand, but a little help is no harm', () => {
    expect(memoryResult(6, 0, 6)).toMatchObject({ firstTry: 0, stars: 1, outcome: 'same', earned: false })
    expect(memoryResult(3, 0, 2).earned).toBe(false)
    expect(memoryResult(6, 1, 1)).toMatchObject({ outcome: 'up', earned: true })
    expect(memoryResult(6, 2, 3)).toMatchObject({ outcome: 'same', earned: true })
  })
})
