import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { CLOCKS, FACE, digitalTime, draggedTo, makeClockRound, onFace, timeWords } from './clock'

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
        expect(task.target).toBeLessThan(FACE)
        expect(task.start).not.toBe(task.target)
        expect(onFace(task.target - task.start) % task.step).toBe(0)
        expect(task.say).toContain(level >= 5 ? 'later' : timeWords(task.target))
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
    expect(minutes(4).every((m) => m % 5 === 0 && m % 15 !== 0)).toBe(true)
    expect(minutes(5)).toEqual([0, 30])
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
})
