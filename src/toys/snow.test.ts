import { describe, expect, it } from 'vitest'
import {
  areaOf,
  BALLS,
  cutOf,
  FAR,
  FIRST,
  flakeOf,
  grown,
  HOLE,
  MOST_CUTS,
  newSnowman,
  nextOf,
  onPaper,
  PART_IDS,
  PARTS,
  PIECE,
  snowmanOf,
  touches,
} from './snow'
import { SNOW_LINES, SNOW_NAMES } from './snowwords'

describe('a snowman', () => {
  it('has three balls, each smaller than the one below', () => {
    expect(BALLS).toHaveLength(3)
    expect([...BALLS].sort((a, b) => b - a)).toEqual([...BALLS])
  })

  it('grows with every turn until the ball is whole, and never beyond', () => {
    expect(grown(0)).toBeCloseTo(FIRST)
    expect(grown(FAR)).toBeCloseTo(1)
    expect(grown(FAR * 9)).toBeCloseTo(1)
    for (let far = 0; far < FAR; far += 0.1) expect(grown(far + 0.1)).toBeGreaterThan(grown(far))
  })

  it('goes round all that he can wear, and everything has a name', () => {
    for (const part of PART_IDS) {
      let worn = newSnowman(() => 0)
      const seen = new Set<string>()
      for (let i = 0; i < PARTS[part].length; i++) {
        seen.add(worn[part])
        worn = { ...worn, [part]: nextOf(part, worn[part]) }
      }
      expect(seen.size).toBe(PARTS[part].length)
      expect(worn[part]).toBe(newSnowman(() => 0)[part])
      for (const one of seen) expect((SNOW_NAMES[part] as Record<string, string>)[one]).toBeTruthy()
    }
  })

  it('comes back from what was kept, and nothing else does', () => {
    const one = newSnowman(Math.random)
    expect(snowmanOf(JSON.parse(JSON.stringify(one)))).toEqual(one)
    for (const bad of [null, 3, {}, { ...one, hat: 'pot' }, { ...one, nose: undefined }])
      expect(snowmanOf(bad)).toBeNull()
  })
})

describe('folded paper', () => {
  const [, tipY] = [PIECE[2], PIECE[3]]

  it('is a twelfth of the round', () => {
    const angle = (x: number, y: number) => Math.atan2(x, y)
    expect(angle(PIECE[4], PIECE[5]) - angle(PIECE[2], PIECE[3])).toBeCloseTo(Math.PI / 6, 2)
    expect(onPaper(0, 400)).toBe(true)
    expect(onPaper(0, -20)).toBe(false)
    expect(onPaper(200, 300)).toBe(false)
    expect(onPaper(0, tipY + 40)).toBe(false)
  })

  it('a tap is a round hole, a straight way is a snip, and a way round takes out what is inside', () => {
    const hole = cutOf([10, 500])!
    expect(areaOf(hole)).toBeGreaterThan(HOLE * HOLE * 2.5)
    expect(touches(hole)).toBe(true)
    const snip = cutOf([-150, 500, 100, 500])!
    expect(areaOf(snip)).toBeGreaterThan(5000)
    const round = cutOf([-100, 500, 100, 500, 100, 600, -100, 600])!
    expect(areaOf(round)).toBe(20000)
    expect(cutOf([])).toBeNull()
  })

  it('a cut beside the paper is no cut', () => {
    expect(touches(cutOf([400, 100])!)).toBe(false)
    expect(touches(cutOf([-300, 100, -280, 300, -290, 320])!)).toBe(false)
  })

  it('comes back from what was kept, without what is not a cut', () => {
    const cut = [0, 500, 50, 500, 50, 560]
    expect(flakeOf({ paper: 'ice', cuts: [cut, [1, 2], 'x', [1, 2, 3, 4, 5, NaN]] })).toEqual({
      paper: 'ice',
      cuts: [cut],
    })
    expect(flakeOf({ paper: 'gold', cuts: [] })).toBeNull()
    expect(flakeOf({ paper: 'white' })).toBeNull()
    expect(flakeOf(null)).toBeNull()
    expect(flakeOf({ paper: 'white', cuts: Array.from({ length: 99 }, () => cut) })!.cuts).toHaveLength(MOST_CUTS)
  })
})

it('says every line once', () => {
  expect(new Set(SNOW_LINES).size).toBe(SNOW_LINES.length)
  for (const line of SNOW_LINES) expect(line).toMatch(/^[A-Z]/)
})
