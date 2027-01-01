import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  DRIFT_MS,
  FIRST_ROCKET,
  jumpOn,
  NOSES,
  PAINTS,
  PILOTS,
  tripOf,
  WAY_MS,
  wayThere,
  WORLD_IDS,
  WORLDS,
} from './space'
import { SPACE_ENGLISH } from './words'

describe('the planets', () => {
  it('each have a few true things to say, in whole sentences', () => {
    for (const id of WORLD_IDS) expect(WORLDS[id].facts.length).toBeGreaterThanOrEqual(2)
    for (const text of SPACE_ENGLISH) expect(text).toMatch(/^([A-Z0-9].*[.!?]|[1-5])$/)
  })

  it('say how wide they are as it was measured', () => {
    for (const id of WORLD_IDS) {
      const many = /^(\d+) Earths fit/.exec(WORLDS[id].size)?.[1]
      if (many) expect(Math.round(WORLDS[id].wide)).toBe(Number(many))
    }
    expect(Math.round(1 / WORLDS.moon.wide)).toBe(4)
  })

  it('let her jump as high as the pull allows: six times as high on the Moon, and inside the picture', () => {
    expect(jumpOn('moon').high / jumpOn('earth').high).toBeCloseTo(6, 0)
    expect(jumpOn('moon').ms / jumpOn('earth').ms).toBeCloseTo(6, 0)
    for (const id of WORLD_IDS) if (WORLDS[id].ground) expect(jumpOn(id).high).toBeLessThan(62)
  })
})

describe('the way there', () => {
  it('has ten stars that can all be reached, and rocks that do not lie in front of them', () => {
    for (let seed = 1; seed < 60; seed++) {
      const way = wayThere(seededRng(seed))
      const stars = way.filter(({ kind }) => kind === 'star')
      const rocks = way.filter(({ kind }) => kind === 'rock')
      expect(stars).toHaveLength(10)
      expect(rocks).toHaveLength(4)
      for (const { x, at } of way) {
        expect(x).toBeGreaterThanOrEqual(8)
        expect(x).toBeLessThanOrEqual(92)
        expect(at + DRIFT_MS).toBeLessThan(WAY_MS)
      }
      for (let i = 1; i < stars.length; i++) expect(Math.abs(stars[i].x - stars[i - 1].x)).toBeLessThanOrEqual(34)
      for (const rock of rocks)
        for (const star of stars)
          if (Math.abs(rock.at - star.at) < 600) expect(Math.abs(rock.x - star.x)).toBeGreaterThan(16)
    }
  })
})

describe('what is kept of a trip', () => {
  it('is where she has been and her rocket, and nothing else', () => {
    const rocket = { pilot: 3, nose: 2, paint: 4 }
    expect(tripOf({ been: ['mars', 'pluto', 'moon', 'mars', 4], rocket })).toEqual({ been: ['moon', 'mars'], rocket })
    for (const odd of [null, 3, 'moon', {}, { been: 'moon', rocket: null }])
      expect(tripOf(odd)).toEqual({ been: [], rocket: FIRST_ROCKET })
    const wild = { pilot: PILOTS.length, nose: -1, paint: 0.5 }
    expect(tripOf({ been: [], rocket: wild }).rocket).toEqual(FIRST_ROCKET)
    expect(NOSES.length * PAINTS.length * PILOTS.length).toBeGreaterThan(100)
  })
})
