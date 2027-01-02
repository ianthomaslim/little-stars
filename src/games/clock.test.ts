import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import {
  CLOCKS,
  DAY,
  FACE,
  LONGS,
  LONG_WORDS,
  dayWords,
  digitalTime,
  draggedTo,
  halfOfDay,
  makeClockRound,
  onFace,
  timeWords,
  wayTo,
  wrongTimeSay,
} from './clock'

describe('Tick Tock', () => {
  it('says the time as it is said', () => {
    expect(timeWords(7 * 60)).toBe("7 o'clock")
    expect(timeWords(0)).toBe("12 o'clock")
    expect(timeWords(7 * 60 + 30)).toBe('half past 7')
    expect(timeWords(7 * 60 + 15)).toBe('quarter past 7')
    expect(timeWords(7 * 60 + 45)).toBe('quarter to 8')
    expect(timeWords(12 * 60 + 45)).toBe('quarter to 1')
    expect(timeWords(11 * 60 + 50)).toBe('10 to 12')
    expect(timeWords(3 * 60 + 20)).toBe('20 past 3')
    expect(digitalTime(7 * 60 + 5)).toBe('7:05')
    expect(digitalTime(30)).toBe('12:30')
  })

  const levels = GAMES.clock.levels.map((_, i) => i + 1)

  it.each(levels)('level %i: the hands start off the time asked for and can reach it by winding', (level) => {
    for (let seed = 1; seed <= 80; seed++) {
      const round = makeClockRound(level, seededRng(seed * 23 + level))
      expect(round).toHaveLength(CLOCKS)
      expect(new Set(round.map((t) => t.scene)).size).toBe(CLOCKS)
      for (const task of round) {
        expect(task.target).toBeGreaterThanOrEqual(0)
        expect(task.target).toBeLessThan(task.kind === 'day' ? DAY : FACE)
        expect(task.start).not.toBe(task.target)
        expect(onFace(task.target - task.start) % task.step).toBe(0)
        expect(task.say).toContain(
          level === 4
            ? 'later'
            : level === 5
              ? timeWords(task.start)
              : task.inNumbers
                ? digitalTime(task.target)
                : timeWords(task.target),
        )
        // Winding the way the hand shows ends at the right time.
        let time = task.start
        let winds = 0
        for (let by = wayTo(task, time); by !== null && winds < 200; by = wayTo(task, time), winds++)
          time += by * task.step
        expect(wayTo(task, time)).toBeNull()
      }
    }
  })

  it('asks for the kind of time each level is about', () => {
    const minutes = (level: number) => {
      const all = new Set<number>()
      for (let seed = 1; seed <= 40; seed++) {
        for (const task of makeClockRound(level, seededRng(seed))) all.add(task.target % 60)
      }
      return [...all].sort((a, b) => a - b)
    }
    expect(minutes(1)).toEqual([0])
    expect(minutes(2)).toEqual([30])
    expect(minutes(3)).toEqual([15, 45])
    expect(minutes(4)).toEqual([0, 30])
    expect(minutes(6).every((m) => m % 5 === 0 && m % 15 !== 0)).toBe(true)
  })

  it('moves the hour hand to the hour under the finger', () => {
    expect(onFace(draggedTo(3 * 60, 150, 60))).toBe(5 * 60)
    expect(onFace(draggedTo(3 * 60, 2, 60))).toBe(0)
    // The short way round: from 11 to 1 is two hours on, not ten back.
    expect(draggedTo(11 * 60, 30, 60)).toBe(13 * 60)
  })

  it('moves the minute hand with the finger and takes the hour hand along past the 12', () => {
    expect(draggedTo(3 * 60, 180, 30)).toBe(3 * 60 + 30)
    expect(draggedTo(3 * 60 + 45, 0, 15)).toBe(4 * 60)
    expect(draggedTo(4 * 60, 270, 15)).toBe(3 * 60 + 45)
    expect(draggedTo(3 * 60 + 55, 30, 5)).toBe(4 * 60 + 5)
  })

  const many = (level: number) => Array.from({ length: 60 }, (_, i) => makeClockRound(level, seededRng(i + 1))).flat()

  it('winds back for "before" and on for "later"', () => {
    const tasks = many(5)
    expect(new Set(tasks.map((t) => t.key))).toEqual(new Set(['later:30', 'later:60', 'before:30', 'before:60']))
    for (const task of tasks) {
      const gap = Number(task.key.split(':')[1])
      const before = task.key.startsWith('before')
      expect(onFace(before ? task.from! - task.target : task.target - task.from!)).toBe(gap)
      expect(task.say).toContain(before ? 'before.' : 'later.')
    }
  })

  it('reads every five minutes in numbers, and never gives the time in words there', () => {
    const tasks = many(7)
    expect(new Set(tasks.map((t) => t.target % 60)).size).toBe(11)
    for (const task of tasks) {
      expect(task.digital).toBe(digitalTime(task.target))
      expect(`${task.say} ${wrongTimeSay(task, task.start)}`).not.toMatch(/past|quarter|\d to \d/)
    }
  })

  it('tells the morning from the evening', () => {
    expect(dayWords(7 * 60)).toBe("7 o'clock in the morning")
    expect(dayWords(19 * 60)).toBe("7 o'clock in the evening")
    expect(dayWords(DAY + 13 * 60)).toBe("1 o'clock in the afternoon")
    expect(dayWords(-60)).toBe("11 o'clock at night")
    expect(dayWords(12 * 60)).toBe('12 noon')
    expect(dayWords(0)).toBe('12 midnight')
    for (const task of many(8)) {
      expect(task.key).toBe(halfOfDay(task.target) === 'a.m.' ? 'day:am' : 'day:pm')
      expect(task.digital).toBe(`${digitalTime(task.target)} ${halfOfDay(task.target)}`)
      // The same hands in the other half of the day are not right.
      expect(wayTo(task, task.target + FACE)).not.toBeNull()
      expect(wayTo(task, task.target + DAY)).toBeNull()
    }
  })

  it('has one right answer to how long it is', () => {
    const tasks = many(9)
    expect(new Set(tasks.map((t) => t.key)).size).toBe(LONGS.length)
    for (const task of tasks) {
      const gap = onFace(task.target - task.start)
      expect(LONGS).toContain(gap)
      expect(task.done).toContain(LONG_WORDS[gap])
      expect(task.say).not.toContain(LONG_WORDS[gap])
    }
  })
})

describe('what happens when', () => {
  it('has breakfast in the morning and bedtime in the evening, and every hour comes up', () => {
    const hours = new Set<number>()
    for (const level of [1, 2, 3, 6, 7, 9]) {
      for (let seed = 1; seed <= 60; seed++) {
        const round = makeClockRound(level, seededRng(seed))
        const asked = round.map((task) => Math.floor((task.kind === 'long' ? task.start : task.target) / 60) || 12)
        // No hour twice in a round, whatever is chosen.
        expect(new Set(asked).size).toBe(round.length)
        round.forEach((task, i) => {
          hours.add(asked[i])
          if (/^Breakfast/.test(task.say)) expect([6, 7, 8]).toContain(asked[i])
          if (/^Bedtime/.test(task.say)) expect([7, 8, 9]).toContain(asked[i])
          if (/^Nap time/.test(task.say)) expect([12, 1, 2]).toContain(asked[i])
          if (/^Lunch/.test(task.say)) expect([11, 12, 1]).toContain(asked[i])
          if (/^Dinner/.test(task.say)) expect([5, 6, 7]).toContain(asked[i])
        })
      }
    }
    expect(hours.size).toBe(12)
  })
})
