import { describe, expect, it } from 'vitest'
import { bendSpot, straightSpot } from '../components/race/spots'
import { PAINTS } from '../components/race/paints'
import { GAMES } from '../data/games'
import { evenly } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import {
  countTo,
  DRIVERS,
  fits,
  lapCast,
  makeLaps,
  makeRaceRound,
  PLACES,
  RACE_LEVELS,
  RACES,
  RIDDLE_IDS,
  signOf,
  wordsOf,
  type Grid,
  type Hidden,
  type Podium,
  type Sign,
  type Tap,
} from './race'

const every = Array.from({ length: RACE_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 80) =>
  Array.from({ length: count }, (_, seed) => makeRaceRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()

describe('places', () => {
  it('are written the way they are said', () => {
    expect(PLACES.map((_, i) => signOf(i + 1))).toEqual([
      ...['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'],
    ])
    expect(countTo(0)).toBe('First.')
    expect(countTo(2)).toBe('First, second, third.')
  })
})

describe('the race', () => {
  it('ends in the order that is asked about, and somebody else is in front at first', () => {
    for (const count of [3, 4, 5, 6])
      for (let seed = 1; seed < 60; seed++) {
        const laps = makeLaps(seededRng(seed), count)
        expect(laps.at(-1)).toEqual(Array.from({ length: count }, (_, i) => i))
        expect(laps[0][0]).not.toBe(0)
        for (const [i, lap] of laps.entries()) {
          expect([...lap].sort()).toEqual([...laps.at(-1)!].sort())
          // Nobody jumps over two at once: every overtaking can be seen.
          if (i > 0) lap.forEach((one, at) => expect(Math.abs(laps[i - 1].indexOf(one) - at)).toBeLessThanOrEqual(1))
        }
      }
  })

  it('leaves every kart room on the road', () => {
    for (const count of [3, 4, 5, 6]) {
      const spots = Array.from({ length: count }, (_, i) => straightSpot(i, count))
      spots.forEach(({ x }, i) => {
        expect(x).toBeGreaterThan(14)
        if (i > 0) expect(x).toBeLessThan(spots[i - 1].x)
        // In the same lane they are a kart apart.
        if (i > 1) expect(spots[i - 2].x - x).toBeGreaterThan(24)
      })
    }
    for (const wide of [false, true]) {
      const spots = Array.from({ length: 10 }, (_, i) => bendSpot(i, wide))
      expect(new Set(spots.map(({ x, y }) => `${x} ${y}`)).size).toBe(10)
      // The road goes on where it turns: the last of a row is above the first of the next.
      spots.forEach(({ x, y }, i) => {
        expect(x).toBeGreaterThan(10)
        expect(x).toBeLessThan(90)
        if (i > 0 && spots[i - 1].y !== y) expect(Math.abs(spots[i - 1].x - x)).toBeLessThan(30)
      })
    }
  })

  it('has a kart of its own colour for everybody', () => {
    const paints = DRIVERS.map((who) => PAINTS[who]?.[0])
    expect(paints).not.toContain(undefined)
    expect(new Set(paints).size).toBe(DRIVERS.length)
  })
})

describe('a round of Kart Race', () => {
  it.each(every)('has five jobs on level %i, and nobody is in one twice', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(RACES)
      for (const { drivers, laps } of round) {
        expect(new Set(drivers).size).toBe(drivers.length)
        for (const lap of laps) expect(lap).toHaveLength(drivers.length)
      }
    }
  })

  it.each(every)('has a label for a parent and short sentences on level %i', (level) => {
    for (const task of tasks(level)) {
      expect(itemLabel(task.key)).not.toBe(task.key)
      for (const words of wordsOf(task)) {
        expect(words).not.toMatch(/undefined|NaN| {2}/)
        // Counting to ten is long, but it is only counting.
        for (const sentence of words.split(/(?<=[.!?]) /))
          if (!/^First/.test(sentence)) expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(14)
      }
    }
  })

  it('asks who came first, second and last, and then up to fifth', () => {
    for (const task of tasks(1) as Tap[]) {
      const asked = task.key.split('-')[1]
      expect(task.right).toBe({ first: 0, second: 1, last: 2 }[asked])
      expect(task.say).toBe(`Who came ${asked}?`)
      expect(task.why).toHaveLength(3)
    }
    for (const round of rounds(3) as Tap[][]) expect(new Set(round.map(({ right }) => right)).size).toBe(5)
  })

  it('calls up all three winners, and not always from the first', () => {
    for (const { asks } of tasks(2) as Podium[]) expect([...asks].sort()).toEqual([0, 1, 2])
    expect(new Set((tasks(2) as Podium[]).map(({ asks }) => asks.join(''))).size).toBe(6)
  })

  it('offers three different signs, one of them right', () => {
    for (const level of [4, 7])
      for (const { choices, to, drivers } of tasks(level) as Sign[]) {
        expect(new Set(choices).size).toBe(3)
        expect(choices).toContain(to)
        for (const choice of choices) expect(choice).toBeLessThan(drivers.length)
      }
  })

  it('moves the kart as many places as the story says', () => {
    for (const task of tasks(7) as Sign[]) {
      const by = Number(/(\d)/.exec(task.key)![1])
      const up = task.key.includes('up')
      expect(task.to).toBe(up ? task.at - by : task.at + by)
      expect(task.say).toContain(up ? 'It overtakes' : by === 1 ? '1 kart overtakes it' : '2 karts overtake it')
      // The place it had is one of the signs: that is the trap.
      expect(task.choices).toContain(task.at)
    }
  })

  it('asks about the one behind, in front and between', () => {
    for (const { key, right, about, drivers, say } of tasks(5) as Tap[]) {
      expect(about).not.toContain(right)
      if (key.endsWith('behind')) expect(about).toEqual([right - 1])
      else if (key.endsWith('front')) expect(about).toEqual([right + 1])
      else expect(about).toEqual([right - 1, right + 1])
      for (const at of about) expect(drivers[at]).toBeDefined()
      expect(say).not.toContain('undefined')
    }
  })

  it('has ten on the road with bends', () => {
    for (const { drivers, road, right } of tasks(6) as Tap[]) {
      expect(drivers).toHaveLength(10)
      expect(road).toBe('bends')
      expect(right).toBeGreaterThan(1)
    }
  })

  it('hides as many as there are', () => {
    for (const { at, right, choices } of tasks(8) as Hidden[]) {
      expect(right).toBe(at)
      expect(new Set(choices).size).toBe(3)
      expect(choices).toContain(right)
      // Its own place is the trap: the sixth has five in front of it.
      expect(choices).toContain(at + 1)
    }
    for (const { at, right, choices, drivers, say } of tasks(10) as Hidden[]) {
      const [front, back] = [/is (\w+) from the front/, /is (\w+) from the back/].map(
        (find) => PLACES.indexOf(find.exec(say)![1] as (typeof PLACES)[number]) + 1,
      )
      expect(front).toBe(at + 1)
      expect(front + back - 1).toBe(right)
      expect(drivers).toHaveLength(right)
      expect(choices).toContain(front + back)
      expect(new Set(choices).size).toBe(3)
    }
  })

  const orders = (count: number): number[][] =>
    count === 0
      ? [[]]
      : orders(count - 1).flatMap((rest) =>
          Array.from({ length: count }, (_, i) => [...rest.slice(0, i), count - 1, ...rest.slice(i)]),
        )

  it('has clues that fit one order, and no other', () => {
    for (const task of rounds(9).flat() as Grid[]) expect(RIDDLE_IDS).toContain(task.key.split('-')[1])
    const counts = new Map((rounds(9).flat() as Grid[]).map((task) => [task.key.split('-')[1], task.drivers.length]))
    for (const id of RIDDLE_IDS) {
      const all = orders(counts.get(id)!)
      expect(all.filter((order) => fits(id, order))).toEqual([Array.from({ length: counts.get(id)! }, (_, i) => i)])
    }
  })

  it('never has the karts on the shelf in the right order already', () => {
    for (const { shelf } of tasks(9) as Grid[]) expect(shelf).not.toEqual([...shelf].sort())
  })

  it('ends with a lap with some she has seen', () => {
    for (const level of every)
      for (const round of rounds(level, 10)) {
        const cast = lapCast(round, seededRng(3))
        expect(new Set(cast).size).toBe(4)
        for (const who of cast) expect(round.some(({ drivers }) => drivers.includes(who))).toBe(true)
      }
  })

  it('has as many levels as it says', () => {
    expect(GAMES.race.levels).toHaveLength(RACE_LEVELS)
  })
})
