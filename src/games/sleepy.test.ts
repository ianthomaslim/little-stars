import { describe, expect, it } from 'vitest'
import { DATE_WORDS, WEEK, YEAR } from '../data/calendar'
import { seededRng } from '../lib/random'
import { dayOf, LEVELS, makeSleepyRound, SLEEPY_SAYS, wrongSay } from './sleepy'

const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const rounds = (level: number) => Array.from({ length: 60 }, (_, seed) => makeSleepyRound(level, seededRng(seed + 1)))
const tasks = (level: number) => rounds(level).flat()

describe('sleepy bear', () => {
  it.each(levels)('level %i asks five questions that can be answered', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(5)
      for (const task of round) {
        for (const words of [task.say, task.right, task.text]) expect(words).not.toMatch(/undefined|NaN|null/)
        if (task.cards.length > 0) {
          expect(task.cards).toHaveLength(3)
          expect(new Set(task.cards.map((card) => JSON.stringify(card))).size).toBe(3)
          expect(task.answer).toBeGreaterThanOrEqual(0)
          for (const at of [0, 1, 2]) if (at !== task.answer) expect(wrongSay(task, at)).not.toMatch(/undefined/)
        } else {
          expect(task.goal).toBeGreaterThanOrEqual(0)
          expect(task.goal).toBeLessThan(task.page && task.kind !== 'column' ? task.page.days + 1 : WEEK.length)
        }
      }
    }
  })

  it('counts the days as the week has them', () => {
    for (const { today, goal } of tasks(1)) expect(goal).toBe(today + 1)
    for (const { today, goal, say, right } of tasks(3)) {
      expect(goal - today).toBe(say.includes('yesterday') ? -1 : 1)
      expect(right).toContain(WEEK[goal])
    }
    for (const { today, goal, cards, answer } of tasks(5)) expect(cards[answer]).toEqual({ number: goal - today })
    for (const { today, goal, say } of tasks(6)) expect(say).toContain(`in ${goal - today} sleeps`)
  })

  it('asks for yesterday and for tomorrow in every round', () => {
    for (const round of rounds(3)) expect(new Set(round.map(({ goal, today }) => goal - today)).size).toBe(2)
  })

  it('has one day for each thing in the plan', () => {
    for (const { plans, goal, say, cards, answer } of tasks(4)) {
      expect(new Set(plans).size).toBe(7)
      if (cards.length > 0) {
        expect(say).toContain(WEEK[goal])
        expect(cards[answer]).toEqual({ picture: plans[goal] })
      } else expect(say).not.toContain(WEEK[goal])
    }
  })

  it('asks for the month in between', () => {
    for (const { month, say, cards, answer } of [...tasks(7), ...tasks(8)]) {
      const beside = YEAR.find((one) => say.includes(one))!
      expect(YEAR.indexOf(month) - YEAR.indexOf(beside)).toBe(say.includes('before') ? -1 : 1)
      expect(cards[answer]).toEqual({ month })
    }
  })

  it('has a page with five rows at most, on which the number can be found', () => {
    for (const task of [...tasks(9), ...tasks(10)]) {
      const { starts, days } = task.page!
      expect(Math.ceil((starts + days) / 7)).toBeLessThanOrEqual(5)
      expect(DATE_WORDS[task.date - 1]).toBeTruthy()
      if (task.kind === 'later') {
        expect(task.goal).toBe(task.date + 7)
        expect(dayOf(task.page!, task.goal)).toBe(dayOf(task.page!, task.date))
      }
      if (task.kind === 'column') expect(task.goal).toBe((starts + task.date - 1) % 7)
    }
  })

  it('says each sentence once', () => {
    expect(new Set(SLEEPY_SAYS).size).toBe(SLEEPY_SAYS.length)
  })
})
