import { describe, expect, it } from 'vitest'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  at,
  blocksIn,
  CASTLE_LEVELS,
  CASTLE_TASKS,
  cubeLabel,
  highest,
  hiding,
  isPlain,
  makeCastleRound,
  seenFrom,
  wordsOf,
  type Build,
  type Count,
  type Look,
  type Tower,
} from './castle'

const every = Array.from({ length: CASTLE_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 80) =>
  Array.from({ length: count }, (_, seed) => makeCastleRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()

describe('a building', () => {
  it('is seen from above with its tops, the back row first', () => {
    const plan = [
      [1, 0, 2],
      [3, 1, 2],
    ]
    expect(seenFrom(plan, 'top')).toEqual([
      [2, 0, 1],
      [0, null, 1],
    ])
  })

  it('is seen from the front as high as the highest in each line', () => {
    const plan = [
      [1, 0, 0],
      [2, 0, 3],
    ]
    expect(seenFrom(plan, 'front')).toEqual([
      [null, null, 2],
      [1, null, 1],
      [0, null, 0],
    ])
    // From the right: what is in front is on the left.
    expect(seenFrom(plan, 'side')).toEqual([
      [null, 2],
      [null, 1],
      [0, 0],
    ])
  })

  it('knows which blocks nobody can see', () => {
    expect(hiding([[2, 2, 2]])).toEqual([])
    // The two at the bottom of the back row have one on top, one before them, and one beside them.
    expect(
      hiding([
        [1, 1, 1],
        [2, 2, 2],
      ]).map(({ x }) => x),
    ).toEqual([0, 1])
    expect(
      isPlain([
        [2, 0],
        [1, 0],
      ]),
    ).toBe(false)
  })
})

describe('a round of Block Castle', () => {
  it.each(every)('has five on level %i, with a label for a parent and short sentences', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(CASTLE_TASKS)
      for (const task of round) {
        expect(cubeLabel(task.key.slice(5)), task.key).toBeTruthy()
        for (const words of [task.text, ...wordsOf(task)]) {
          expect(words).not.toMatch(/undefined|NaN| {2}|\ba [aeiou]/)
          for (const sentence of words.split(/(?<=[.!?]) /))
            expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(13)
        }
      }
    }
  })

  it('builds towers that can stand, from what is on the tray', () => {
    for (const level of [1, 2])
      for (const { bricks, tray, byEar } of tasks(level) as Tower[]) {
        expect(tray).toHaveLength(4)
        for (const brick of bricks) expect(tray).toContainEqual(brick)
        expect(new Set(tray.map(({ solid, color }) => solid + color)).size).toBe(4)
        for (const { solid } of bricks.slice(0, -1)) expect(['cube', 'cuboid', 'cylinder']).toContain(solid)
        if (byEar) expect(new Set(tray.map(({ solid }) => solid)).size).toBe(4)
        else for (const [i, { color }] of bricks.entries()) expect(color).not.toBe(bricks[i + 1]?.color)
      }
  })

  it('has one block only that makes the print', () => {
    for (const task of tasks(3)) {
      if (task.kind !== 'stamp' && task.kind !== 'press') throw new Error(task.kind)
      expect(new Set(task.why).size).toBe(3)
      expect(task.kind === 'stamp' ? task.why[task.right] : task.done).toBe(task.done)
      if (task.kind === 'press') expect(task.done).toContain(` ${task.choices[task.right]}.`)
      else {
        expect(task.choices[task.right]).toEqual(task.brick)
        const bottoms = task.why.map((why) => why.split(' ').at(-1))
        expect(new Set(bottoms).size).toBe(3)
      }
    }
  })

  it.each([4, 6, 9])('shows on level %i what has to be built, and leaves something to do', (level) => {
    for (const { plan, given, how, key } of tasks(level) as Build[]) {
      expect(isPlain(plan)).toBe(true)
      const left = blocksIn(plan) - blocksIn(given)
      expect(left).toBe(Number(key.split('-')[1]))
      for (const [y, row] of given.entries())
        for (const [x, h] of row.entries()) expect(h).toBeLessThanOrEqual(at(plan, x, y))
      if (how !== 'mirror') expect(blocksIn(given)).toBe(0)
      else for (const row of plan) expect(row).toEqual(row.toReversed())
    }
  })

  it('hides blocks only on the level where that is asked, and never too many', () => {
    for (const { plan, choices, right } of tasks(5) as Count[]) {
      expect(hiding(plan)).toHaveLength(0)
      expect(choices).toHaveLength(3)
      expect(choices[right]).toBe(blocksIn(plan))
    }
    for (const { plan, choices, right } of tasks(8) as Count[]) {
      const hidden = hiding(plan).length
      expect(hidden).toBeGreaterThan(0)
      expect(hidden).toBeLessThan(4)
      expect(new Set(choices).size).toBe(3)
      expect(choices[right]).toBe(blocksIn(plan))
      expect(choices).toContain(blocksIn(plan) - hidden)
    }
  })

  it.each([7, 10])('has three different sights on level %i, and one of them is right', (level) => {
    const places = new Set<number>()
    const from = new Set<string>()
    for (const look of tasks(level) as Look[]) {
      expect(isPlain(look.plan)).toBe(true)
      expect(highest(look.plan)).toBeLessThanOrEqual(3)
      expect(look.choices).toHaveLength(3)
      expect(new Set(look.choices.map((sight) => JSON.stringify(sight))).size).toBe(3)
      expect(look.choices[look.right]).toEqual(seenFrom(look.plan, look.from))
      for (const sight of look.choices) expect(new Set(sight.map((row) => row.length)).size).toBe(1)
      places.add(look.right)
      from.add(look.from)
    }
    expect(places.size).toBe(3)
    expect([...from].toSorted()).toEqual(level === 7 ? ['top'] : ['front', 'side'])
  })
})
