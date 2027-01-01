import { describe, expect, it } from 'vitest'
import { coveredOf } from '../tracing/following'
import { resample } from '../tracing/geometry'
import { DRAW_SAY, LESSON_BY_ID, LESSONS } from './lessons'
import { PAGE_BY_ID } from './pages'

describe('draw with me', () => {
  it('has names of its own: a drawing and a picture to colour are kept side by side', () => {
    expect(new Set(LESSONS.map(({ id }) => id)).size).toBe(LESSONS.length)
    expect(Object.keys(LESSON_BY_ID).filter((id) => id in PAGE_BY_ID)).toEqual([])
    for (const { name, a } of LESSONS) expect(a).toBe(/^[aeiou]/.test(name) ? 'an' : 'a')
  })

  it.each(LESSONS.map((one) => [one.id, one] as const))('%s: a few steps, all of them on the paper', (_, lesson) => {
    expect(lesson.steps.length).toBeGreaterThanOrEqual(3)
    expect(lesson.steps.length).toBeLessThanOrEqual(6)
    expect(new Set(lesson.steps.map(({ say }) => say)).size).toBe(lesson.steps.length)
    for (const { say, lines } of lesson.steps) {
      expect(say).toMatch(/^[A-Z].*[.!?]$/)
      expect(say.length).toBeLessThanOrEqual(72)
      expect(lines.length).toBeGreaterThan(0)
      // So much to draw at once is enough for a small hand.
      expect(lines.length).toBeLessThanOrEqual(8)
      for (const { x, y } of lines.flat()) {
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(1.5)
        expect(Math.max(x, y)).toBeLessThanOrEqual(98.5)
      }
    }
  })

  it('no step is done by what was drawn before it', () => {
    for (const { id, steps } of LESSONS)
      steps.forEach(({ lines }, i) => {
        const before = steps.slice(0, i).flatMap((one) => one.lines)
        const there = before.length > 0 && lines.every((one) => coveredOf(resample(one, 3), before, 3) >= 0.6)
        expect([id, i, there]).toEqual([id, i, false])
      })
  })

  it('says what to do in few words', () => {
    for (const lesson of LESSONS) {
      expect(DRAW_SAY.go(lesson)).toMatch(/^Let's draw an? [a-z ]+!$/)
      expect(DRAW_SAY.done(lesson)).toMatch(/^Look! You drew an? [a-z ]+!$/)
    }
  })
})
