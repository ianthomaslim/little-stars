import { describe, expect, it } from 'vitest'
import { pouredInto, SHAPES } from '../components/juice/shapes'
import { GAMES } from '../data/games'
import { evenly } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import {
  DRINKS,
  JUICE_LEVELS,
  makeJuiceRound,
  NEAR,
  wordsOf,
  type Fill,
  type Jugs,
  type Many,
  type Marks,
  type Mix,
  type Order,
  type Pick,
  type Pour,
  type Same,
} from './juice'

const every = Array.from({ length: JUICE_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 80) =>
  Array.from({ length: count }, (_, seed) => makeJuiceRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()
/** Three different answers, and the right one is among them. */
const offers = (choices: number[], right: number) => {
  expect(new Set(choices).size).toBe(3)
  expect(choices).toContain(right)
  for (const choice of choices) expect(choice).toBeGreaterThan(0)
}

describe('a round of Juice Bar', () => {
  it.each(every)('has five drinks on level %i, with a label for a parent and short sentences', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(DRINKS)
      for (const task of round) {
        expect(itemLabel(task.key)).not.toBe(task.key)
        expect(new Set(task.guests).size).toBe(task.guests.length)
        for (const words of [task.text, ...wordsOf(task)]) {
          expect(words).not.toMatch(/undefined|NaN| {2}/)
          for (const sentence of words.split(/(?<=[.!?]) /))
            expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(14)
        }
      }
    }
  })

  it('has one glass with the most and one with the least, and anybody can see it', () => {
    for (const { glasses, right, key } of tasks(1) as Pick[]) {
      const up = key.endsWith('more') || key.endsWith('most')
      expect(glasses[right]).toBe(up ? Math.max(...glasses) : Math.min(...glasses))
      expect(glasses).toHaveLength(key.endsWith('most') || key.endsWith('least') ? 3 : 2)
      const sorted = [...glasses].sort((a, b) => a - b)
      for (let i = 1; i < sorted.length; i++) expect(sorted[i] - sorted[i - 1]).toBeGreaterThan(0.2)
      expect(sorted.at(-1)).toBeLessThanOrEqual(1)
    }
  })

  it('has four different glasses, and only one that is asked for', () => {
    for (const { glasses, right, key } of tasks(2) as Pick[]) {
      expect(new Set(glasses).size).toBe(4)
      const fill = { empty: 0, little: 0.14, half: 0.5, almost: 0.84, full: 1 }[key.split('-')[1]]
      expect(glasses[right]).toBe(fill)
    }
  })

  it('pours up to somewhere that can be reached, and that an empty glass is not', () => {
    for (const { target, by, key } of tasks(3) as Pour[]) {
      expect(target).toBeGreaterThan(NEAR * 2)
      expect(target).toBeLessThanOrEqual(1)
      expect(by).toBe({ line: 'line', same: 'glass', half: 'eye', full: 'eye' }[key.split('-')[1]])
    }
  })

  it('asks for all glasses, from one end to the other, and they do not stand in order yet', () => {
    for (const { glasses, asks, key } of tasks(4) as Order[]) {
      expect(glasses).toHaveLength(Number(key.at(-1)))
      const fills = asks.map((at) => glasses[at])
      const sorted = [...glasses].sort((a, b) => (key.includes('up') ? a - b : b - a))
      expect(fills).toEqual(sorted)
      expect(glasses).not.toEqual(sorted)
      for (let i = 1; i < sorted.length; i++) expect(Math.abs(sorted[i] - sorted[i - 1])).toBeGreaterThan(0.12)
    }
  })

  it('has the right jug, whatever it looks like', () => {
    const looks = new Set<string>()
    for (const { jugs, right, key } of tasks(5) as Jugs[]) {
      const cups = jugs.map((jug) => jug.cups)
      expect(cups[right]).toBe(key.endsWith('more') ? Math.max(...cups) : Math.min(...cups))
      expect(new Set(cups).size).toBe(2)
      expect(new Set(jugs.map(({ colour }) => colour)).size).toBe(2)
      looks.add(jugs[right].look)
    }
    expect(looks.size).toBe(3)
  })

  it('pours the same juice: higher in the tall glass, lower in the bowl, and never over the rim', () => {
    for (const { fills, into, right, who } of tasks(6) as Same[]) {
      expect(new Set(who).size).toBe(2)
      expect(right).toBe(fills[0] === fills[1] ? 2 : fills[0] > fills[1] ? 0 : 1)
      const now = pouredInto(fills[1], 'glass', into)
      expect(now).toBeGreaterThan(0.1)
      expect(now).toBeLessThan(0.95)
      // And it looks like the wrong answer, or there would be nothing to think about.
      const [first, second] = [fills[0] * SHAPES.glass.high, now * SHAPES[into].high]
      if (into === 'tall') expect(second).toBeGreaterThan(first * 1.2)
      else expect(second).toBeLessThan(first * 0.8)
    }
    expect(new Set((tasks(6) as Same[]).map(({ right }) => right)).size).toBe(3)
  })

  it('measures with cups', () => {
    for (const { cups, choices, done } of tasks(7) as Fill[]) {
      offers(choices, cups)
      expect(done).toContain(`${cups} cups`)
    }
    for (const { from, to, marks, right, choices, key } of tasks(8) as Marks[]) {
      const by = Number(key.at(-1))
      expect(to).toBe(key.includes('more') ? from + by : from - by)
      expect(right).toBe(key.includes('more') ? by : to)
      for (const at of [from, to]) {
        expect(at).toBeGreaterThan(0)
        expect(at).toBeLessThanOrEqual(marks)
      }
      offers(choices, right)
    }
  })

  it('mixes two juices that are not the one that comes out, and they fit into the jug', () => {
    for (const { recipe, into, choices } of tasks(9) as Mix[]) {
      const [a, b] = recipe
      expect(new Set([a.juice, b.juice, into]).size).toBe(3)
      expect(a.cups + b.cups).toBeLessThanOrEqual(8)
      offers(choices, a.cups + b.cups)
    }
  })

  it('can be worked out without pouring', () => {
    for (const task of tasks(10) as (Many | Jugs)[]) {
      if (task.kind === 'many') {
        expect(task.right).toBe(task.per * task.jugs)
        offers(task.choices, task.right)
        continue
      }
      // What the two sentences say is true, and together they leave no doubt.
      for (const { jugs, more } of task.clues) {
        const [a, b] = jugs.map((i) => task.jugs[i].cups)
        expect(a > b).toBe(more)
      }
      const middle = task.jugs.findIndex((_, i) => task.clues.every(({ jugs }) => jugs.includes(i)))
      expect(task.jugs[middle].cups).toBe(4)
      expect(task.jugs[task.right].cups).toBe(task.key.endsWith('most') ? 6 : 2)
    }
  })

  it('has as many levels as it says', () => {
    expect(GAMES.juice.levels).toHaveLength(JUICE_LEVELS)
  })
})
