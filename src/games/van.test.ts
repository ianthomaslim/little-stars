import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import { counted, LEVELS, makeVanRound, MOST, rowSay, steps, VAN_SAYS, type VanTask } from './van'

const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const rounds = (level: number) => Array.from({ length: 80 }, (_, seed) => makeVanRound(level, seededRng(seed + 1)))
const tasks = (level: number) => rounds(level).flat()
const numbers = ({ rows }: VanTask) => rows.map(({ n }) => n)
const chosen = (task: VanTask) => task.cards[task.answer]

describe('ice cream van', () => {
  it.each(levels)('level %i asks five things that can be answered', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(5)
      expect(new Set(round.map(({ guest }) => guest)).size).toBe(5)
      for (const task of round) {
        for (const words of [task.say, task.right, task.wrong, task.text])
          expect(words).not.toMatch(/undefined|NaN|null/)
        expect(new Set(task.rows.map(({ flavour }) => flavour)).size).toBe(task.rows.length)
        expect(Math.max(...numbers(task))).toBeLessThanOrEqual(task.shape === 'pictures' ? MOST : 10)
        if (task.cards.length > 0) {
          expect(task.cards.length).toBeGreaterThanOrEqual(3)
          expect(new Set(task.cards).size).toBe(task.cards.length)
          expect([...task.cards].sort((a, b) => a - b)).toEqual(task.cards)
          expect(task.cards[0]).toBeGreaterThan(0)
          expect(chosen(task)).toBeGreaterThan(0)
          // What lights up, and the number said last, is the answer.
          expect(steps(task).at(-1)!.say).toBe(chosen(task))
          expect(steps(task).at(-1)!.lit).toBe(counted(task).length)
        } else if (task.kind !== 'mark') expect(task.answer).toBeLessThan(task.rows.length)
      }
    }
  })

  it('has a queue that fits the graph, and one that most of them want', () => {
    for (const task of tasks(1)) {
      for (const { flavour, n } of task.rows)
        expect(task.queue.filter(({ wants }) => wants === flavour)).toHaveLength(n)
      expect(new Set(task.queue.map(({ guest }) => guest)).size).toBe(task.queue.length)
      const most = Math.max(...numbers(task))
      expect(numbers(task).filter((n) => n === most)).toHaveLength(1)
      expect(task.rows[task.answer].n).toBe(most)
    }
  })

  it('has only one row that is right', () => {
    for (const task of [...tasks(2), ...tasks(10).filter(({ cards }) => cards.length === 0)]) {
      const end = task.say.includes('most') ? Math.max(...numbers(task)) : Math.min(...numbers(task))
      expect(numbers(task).filter((n) => n === end)).toHaveLength(1)
      expect(task.rows[task.answer].n).toBe(end)
    }
    for (const task of tasks(4)) expect(new Set(numbers(task)).size).toBe(4)
  })

  it('knows how many more, and how many altogether', () => {
    for (const task of tasks(5)) {
      const [a, b] = task.about.map((i) => task.rows[i].n)
      expect(a - b).toBe(chosen(task))
      expect(task.say).toContain(`${task.rows[task.about[0]].flavour} than ${task.rows[task.about[1]].flavour}`)
    }
    for (const task of tasks(6)) {
      expect(task.about.reduce((sum, i) => sum + task.rows[i].n, 0)).toBe(chosen(task))
      expect(chosen(task)).toBeLessThanOrEqual(10)
    }
  })

  it('counts a bundle as five and a picture as two', () => {
    const tally = (n: number) => tasks(7).find((task) => chosen(task) === n)!
    expect(steps(tally(7)).map(({ say }) => say)).toEqual([5, 6, 7])
    expect(steps(tally(10)).map(({ say }) => say)).toEqual([5, 10])
    expect(steps(tally(3)).map(({ say }) => say)).toEqual([1, 2, 3])
    for (const task of tasks(9)) {
      for (const n of numbers(task)) expect(n % 2).toBe(0)
      // The number of pictures is there as well: that is the one to be careful about.
      if (chosen(task) > 2) expect(task.cards).toContain(chosen(task) / 2)
    }
  })

  it('has as many animals as lines', () => {
    for (const task of tasks(8)) expect(task.queue).toHaveLength(task.answer)
  })

  it('has every sentence on its list', () => {
    const says = new Set(VAN_SAYS)
    for (const task of levels.flatMap(tasks)) {
      if (task.cards.length > 0 || task.kind === 'mark') continue
      for (const [i] of task.rows.entries()) expect(says).toContain(rowSay(task, i))
    }
  })
})
