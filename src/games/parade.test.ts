import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { evenly } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import { GENERAL, makeParadeRound, MARCHES, PARADE_LEVELS, wordsOf, type Hidden, type March, type Turn } from './parade'

const every = Array.from({ length: PARADE_LEVELS }, (_, i) => i + 1)
const rounds = (level: number, count = 80) =>
  Array.from({ length: count }, (_, seed) => makeParadeRound(level, seededRng(seed + 1), evenly))
const tasks = (level: number) => rounds(level).flat()

describe('a round of Monster Parade', () => {
  it.each(every)('has five tasks on level %i, with a label for a parent and sentences that can be said', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(MARCHES)
      for (const task of round) {
        expect(itemLabel(task.key)).not.toBe(task.key)
        for (const words of [task.text, ...wordsOf(task)]) {
          expect(words).not.toMatch(/undefined|NaN| {2}/)
          for (const sentence of words.split(/(?<=[.!?]) /))
            expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(14)
        }
        for (const words of wordsOf(task)) expect(words).not.toContain('×')
        expect(new Set(task.choices).size).toBe(3)
        expect(task.choices).toContain(task.right)
        for (const choice of task.choices) expect(choice).toBeGreaterThan(0)
      }
    }
  })

  it('has as many monsters as the sum says, never more than there is room for, no two alike side by side', () => {
    for (const task of every.flatMap(tasks)) {
      if (task.kind === 'turn') continue
      const total = task.looks.length * task.each
      expect(task.kind === 'hidden' ? task.total : task.right).toBe(total)
      expect(total).toBeLessThanOrEqual(60)
      expect(task.looks.length).toBeLessThanOrEqual(10)
      for (let i = 1; i < task.looks.length; i++) {
        expect(task.looks[i].colour).not.toBe(task.looks[i - 1].colour)
        expect(task.looks[i].body).not.toBe(task.looks[i - 1].body)
      }
    }
  })

  it('counts them as they come, and every sum on the way can be said', () => {
    for (const task of [1, 3, 5, 7, 8].flatMap(tasks).filter(({ kind }) => kind === 'march') as March[]) {
      expect(task.looks.length).toBeLessThanOrEqual(5)
      for (let n = 1; n <= task.looks.length; n++) expect(GENERAL).toContain(String(n * task.each))
    }
  })

  it('has as many cookies on the tray after it is turned', () => {
    for (const { rows, each, right, told, say } of tasks(6) as Turn[]) {
      expect(rows * each).toBe(right)
      expect(told).toContain(`${rows} rows of ${each}`)
      expect(say).toContain(`${each} rows of ${rows}`)
    }
  })

  it('asks for the monsters when the eyes are known', () => {
    for (const { total, each, right, looks } of tasks(9) as Hidden[]) {
      expect(right * each).toBe(total)
      expect(looks).toHaveLength(right)
    }
  })

  it('has as many levels as it says', () => {
    expect(GAMES.parade.levels).toHaveLength(PARADE_LEVELS)
  })
})
