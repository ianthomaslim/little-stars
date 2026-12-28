import { describe, expect, it } from 'vitest'
import { GAMES, MAX_LEVEL } from '../data/games'
import { seededRng } from '../lib/random'
import { DOT_PICTURES, DOT_PICTURE_LIST, makeDotRound, picturesFor, slipsAllowed } from './dots'

describe('dot to dot', () => {
  it('draws every picture with dots that have room for a finger and stay on the page', () => {
    expect(new Set(DOT_PICTURE_LIST.map((p) => p.id)).size).toBe(DOT_PICTURE_LIST.length)
    for (const picture of DOT_PICTURE_LIST) {
      expect(picture.name).toMatch(/^(a|an|the) \S/)
      expect(picture.points.length).toBeGreaterThanOrEqual(4)
      expect(picture.points.length).toBeLessThanOrEqual(20)
      picture.points.forEach(([x, y], i) => {
        expect(x).toBeGreaterThanOrEqual(2)
        expect(x).toBeLessThanOrEqual(98)
        expect(y).toBeGreaterThanOrEqual(2)
        expect(y).toBeLessThanOrEqual(98)
        for (const [ox, oy] of picture.points.slice(i + 1)) {
          expect(Math.hypot(x - ox, y - oy), picture.id).toBeGreaterThanOrEqual(11.5)
        }
      })
    }
  })

  it('has a level for every line on the grown-ups page, each with pictures to spare', () => {
    expect(MAX_LEVEL.dots).toBe(GAMES.dots.levels.length)
    for (let level = 1; level <= MAX_LEVEL.dots; level++) {
      expect(picturesFor(level).length).toBeGreaterThanOrEqual(DOT_PICTURES + 3)
    }
  })

  it('gives three different pictures, numbered in order', () => {
    for (let level = 1; level <= 4; level++) {
      for (let seed = 1; seed <= 40; seed++) {
        const round = makeDotRound(level, seededRng(seed))
        expect(round).toHaveLength(DOT_PICTURES)
        expect(new Set(round.map((p) => p.picture.id)).size).toBe(DOT_PICTURES)
        for (const puzzle of round) {
          expect(puzzle.labels).toEqual(puzzle.picture.points.map((_, i) => String(i + 1)))
          expect(puzzle.says).toHaveLength(puzzle.labels.length)
          expect(puzzle.text).toContain(`to ${puzzle.labels.length}`)
        }
      }
    }
    expect(Math.max(...picturesFor(1).map((p) => p.points.length))).toBeLessThanOrEqual(6)
    expect(Math.max(...picturesFor(2).map((p) => p.points.length))).toBeLessThanOrEqual(10)
    expect(Math.max(...picturesFor(3).map((p) => p.points.length))).toBeLessThanOrEqual(15)
    expect(Math.min(...picturesFor(4).map((p) => p.points.length))).toBeGreaterThanOrEqual(16)
  })

  it('moves on to letters, then to counting in twos and in tens', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const puzzle of makeDotRound(5, seededRng(seed))) {
        expect(puzzle.labels.slice(0, 3)).toEqual(['A', 'B', 'C'])
        expect(puzzle.labels.length).toBeLessThanOrEqual(15)
        expect(puzzle.say).toContain('Start at A')
      }
      for (const puzzle of makeDotRound(6, seededRng(seed))) {
        expect(puzzle.labels.slice(0, 3)).toEqual(['2', '4', '6'])
        expect(Number(puzzle.labels[puzzle.labels.length - 1])).toBeLessThanOrEqual(20)
      }
      for (const puzzle of makeDotRound(7, seededRng(seed))) {
        expect(puzzle.labels.slice(0, 3)).toEqual(['10', '20', '30'])
        expect(Number(puzzle.labels[puzzle.labels.length - 1])).toBeLessThanOrEqual(100)
        expect(puzzle.text).toContain('10, 20, 30')
      }
    }
  })

  it('goes on to fives, twos to 30, back from 20 and on from 21', () => {
    const wanted: [number, string[], number, number][] = [
      [8, ['5', '10', '15'], 5, 50],
      [9, ['2', '4', '6'], 2, 30],
      [10, ['20', '19', '18'], 1, 20],
      [11, ['21', '22', '23'], 21, 40],
    ]
    for (const [level, first, low, high] of wanted)
      for (let seed = 1; seed <= 30; seed++)
        for (const puzzle of makeDotRound(level, seededRng(seed))) {
          const numbers = puzzle.labels.map(Number)
          expect(puzzle.labels.slice(0, 3)).toEqual(first)
          const step = numbers[1] - numbers[0]
          numbers.forEach((n, i) => expect(n).toBe(numbers[0] + i * step))
          expect(Math.min(...numbers)).toBeGreaterThanOrEqual(low)
          expect(Math.max(...numbers)).toBeLessThanOrEqual(high)
          expect(puzzle.say).toContain(`Start at ${first[0]}`)
        }
  })

  it('forgives a slip, and one more in a long picture', () => {
    expect(slipsAllowed(5)).toBe(1)
    expect(slipsAllowed(15)).toBe(1)
    expect(slipsAllowed(16)).toBe(2)
  })
})
