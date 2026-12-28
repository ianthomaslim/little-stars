import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import {
  GARDENS,
  SIDE,
  WAYS,
  follow,
  gardenLevel,
  helpWith,
  lostSay,
  makeGardenRound,
  nearer,
  next,
  same,
  shortest,
  type Garden,
  type Move,
} from './ladybird'

const levels = GAMES.ladybird.levels.map((_, i) => i + 1)
const each = (level: number, seeds: number, check: (garden: Garden) => void) => {
  for (let seed = 1; seed <= seeds; seed++) makeGardenRound(level, seededRng(seed * 13 + level)).forEach(check)
}

describe('Ladybird Path', () => {
  it.each(levels)('level %i: there is a way, made of the cards that are there', (level) => {
    const { steps } = gardenLevel(level)
    expect(makeGardenRound(level, seededRng(1))).toHaveLength(GARDENS)
    each(level, 40, (garden) => {
      const things = [garden.start, garden.flower, ...garden.stones, ...garden.leaves]
      expect(new Set(things.map(({ x, y }) => `${x},${y}`)).size).toBe(things.length)
      for (const { x, y } of things) expect(Math.min(x, y) >= 0 && Math.max(x, y) < SIDE).toBe(true)
      expect(follow(garden, garden.way).end).toBe('there')
      expect(garden.places).toBe(garden.way.length)
      expect(garden.places).toBeLessThanOrEqual(8)
      const long = garden.way.reduce((sum, move) => sum + move.steps, 0)
      expect(long).toBeGreaterThanOrEqual(steps[0])
      expect(long).toBeLessThanOrEqual(steps[1])
      for (const move of garden.way)
        expect(garden.cards.some((card) => card.way === move.way && card.steps === move.steps)).toBe(true)
      expect(new Set(garden.cards.map((card) => `${card.way}${card.steps}`)).size).toBe(garden.cards.length)
    })
  })

  it('asks for left, right, up and down on the first level, straight ahead', () => {
    const asked = new Set<string>()
    each(1, 20, (garden) => {
      asked.add(garden.way[0].way)
      expect(garden.key).toBe(`way:${garden.way[0].way}`)
      expect(new Set(garden.way.map((move) => move.way)).size).toBe(1)
      expect(WAYS.filter((way) => nearer(garden, garden.start, way))).toEqual([garden.way[0].way])
    })
    expect(asked.size).toBe(4)
  })

  it('has one mistake in the plan to mend, and one card mends it', () => {
    each(7, 60, (garden) => {
      const given = garden.given!
      expect(given).toHaveLength(garden.way.length)
      expect(follow(garden, given).end).not.toBe('there')
      expect(given.filter((move, i) => move.way !== garden.way[i].way)).toHaveLength(1)
    })
  })

  it.each(levels.filter((level) => level > 1))('level %i: the help leads to the flower from any plan', (level) => {
    each(level, 15, (garden) => {
      const plan: (Move | null)[] = garden.given ? [...garden.given] : Array.from({ length: garden.places }, () => null)
      if (!garden.given) plan[0] = garden.cards[0]
      for (let taps = 0; taps < 30; taps++) {
        const { wrong, way } = helpWith(garden, plan)
        const place = plan.indexOf(null)
        if (wrong !== null) plan[wrong] = null
        else if (place >= 0) plan[place] = way[place] ?? null
        else break
        if (wrong === null && way.length <= place) break
      }
      expect(
        follow(
          garden,
          plan.filter((move) => move !== null),
        ).end,
      ).toBe('there')
    })
  })

  it('says what went wrong', () => {
    const garden = {
      start: { x: 0, y: 0 },
      flower: { x: 2, y: 0 },
      stones: [{ x: 0, y: 1 }],
      leaves: [{ x: 1, y: 1 }],
    } as Garden
    const go = (...ways: (typeof WAYS)[number][]) =>
      follow(
        garden,
        ways.map((way) => ({ way, steps: 1 })),
      )
    expect(go('up').end).toBe('edge')
    expect(go('down').end).toBe('stone')
    expect(go('right').end).toBe('short')
    expect(go('right', 'right').end).toBe('leaf')
    expect(go('right', 'down', 'right', 'up').end).toBe('there')
    for (const trip of [go('up'), go('down'), go('right'), go('right', 'right')])
      expect(lostSay(garden, trip)).toMatch(/[.!]$/)
    expect(shortest(garden.start, garden.flower, garden.stones, garden.leaves)).toHaveLength(4)
    expect(same(next({ x: 1, y: 1 }, 'left'), { x: 0, y: 1 })).toBe(true)
  })
})
