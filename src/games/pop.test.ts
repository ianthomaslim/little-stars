import { describe, expect, it } from 'vitest'
import { MAX_LEVEL } from '../data/games'
import { seededRng } from '../lib/random'
import {
  POP_TARGETS,
  faceKey,
  faceName,
  isRight,
  makePopRound,
  makeSumRound,
  nextFace,
  rightFaces,
  wrongSay,
  type Face,
} from './pop'

describe('bubble pop', () => {
  it('asks for five different things, and never floats the answer among the others', () => {
    for (let level = 1; level <= MAX_LEVEL.pop; level++) {
      for (let seed = 1; seed <= 60; seed++) {
        const round = makePopRound(level, seededRng(seed))
        expect(round).toHaveLength(POP_TARGETS)
        expect(new Set(round.map((t) => faceKey(t.face))).size).toBe(POP_TARGETS)
        for (const target of round) {
          const others = target.others.map(faceKey)
          expect(others.length).toBeGreaterThanOrEqual(3)
          expect(new Set(others).size).toBe(others.length)
          expect(others).not.toContain(faceKey(target.face))
          expect(target.say.length).toBeGreaterThan(8)
          expect(faceName(target.face).length).toBeGreaterThan(2)
        }
      }
    }
  })

  it('does not show what is meant to be heard, unless nothing can be heard', () => {
    for (const level of [1, 2, 3, 5, 6, 8]) {
      const [heard] = makePopRound(level, seededRng(3), true)
      const [read] = makePopRound(level, seededRng(3), false)
      const answer = heard.face.kind === 'colour' ? heard.face.color : heard.face.kind === 'text' ? heard.face.text : ''
      expect(heard.text.split(' ')).not.toContain(answer)
      expect(read.text).toContain(answer)
    }
  })

  it('counts on by one at level 7', () => {
    for (const target of makePopRound(7, seededRng(5))) {
      const after = Number(/after (\d+)/.exec(target.say)?.[1])
      expect(target.face).toEqual({ kind: 'text', text: String(after + 1) })
    }
  })

  const many = (level: number) => Array.from({ length: 60 }, (_, i) => makePopRound(level, seededRng(i + 1))).flat()
  const numbers = (faces: Face[]) =>
    faces.map((f) => (f.kind === 'text' ? Number(f.text) : f.kind === 'blocks' ? f.count : 0))

  it('floats the number with its digits turned round, at levels 8 and 9', () => {
    for (const target of many(8)) {
      const [n] = numbers([target.face])
      const others = numbers(target.others)
      expect(Math.min(...others)).toBeGreaterThanOrEqual(10)
      expect(Math.max(...others)).toBeLessThanOrEqual(99)
      if (n > 20 && n % 10 !== 0) expect(others).toContain((n % 10) * 10 + Math.floor(n / 10))
    }
    expect(numbers(many(8).find((t) => t.key === 'num:13')!.others)).toContain(30)
    for (const target of many(9)) {
      for (const n of numbers([target.face, ...target.others])) {
        expect(Math.floor(n / 10)).toBeLessThanOrEqual(4)
        expect(n % 10).toBeLessThanOrEqual(5)
        expect(n % 10).toBeGreaterThanOrEqual(1)
      }
      expect(target.say).toContain(String(numbers([target.face])[0]))
    }
  })

  it('asks for a number word by its sound, or by the number when nothing can be heard', () => {
    for (const target of many(10)) {
      expect(target.face.kind === 'text' && target.say.includes(target.face.text)).toBe(true)
      expect(target.others.every((f) => f.kind === 'text' && /^[a-z]+$/.test(f.text))).toBe(true)
    }
    const [read] = makePopRound(10, seededRng(2), false)
    expect(read.text).toBe(`Pop the word for ${read.key.split(':')[1]}`)
  })

  it('has one number between two others, and one that is 10 more or less', () => {
    for (const target of many(11)) {
      const [low, high] = target.say.match(/\d+/g)!.map(Number)
      expect(high - low).toBe(2)
      expect(numbers([target.face])).toEqual([low + 1])
      expect(numbers(target.others).some((n) => n > low && n < high)).toBe(false)
      expect(target.strip).toContain('?')
      expect(target.strip).not.toContain(String(low + 1))
      expect(target.strip!.indexOf('?')).toBe(target.strip!.indexOf(String(low)) + 1)
      if (target.key === 'between:ten') expect((low + 1) % 10).toBe(0)
    }
    for (const target of many(12)) {
      const n = Number(/than (\d+)/.exec(target.say)![1])
      const by = target.say.includes('more') ? 10 : -10
      expect(numbers([target.face])).toEqual([n + by])
      expect(numbers(target.others)).toContain(n - by)
      expect(target.strip!.slice(-2)).toEqual([String(n), '?'])
    }
  })

  it('sends one to pop after two others in a row, and otherwise about two times in five', () => {
    const [target] = makePopRound(3, seededRng(1))
    const rng = seededRng(9)
    for (let i = 0; i < 50; i++) expect(nextFace(target, 2, rng)).toBe(target.face)
    const faces = Array.from({ length: 300 }, () => faceKey(nextFace(target, 0, rng)))
    const right = faces.filter((k) => k === faceKey(target.face)).length
    expect(right).toBeGreaterThan(90)
    expect(right).toBeLessThan(165)
  })
})

describe('sum pop', () => {
  /** Works out a sum as written on a bubble: "3 + 4", "9 − 2". */
  const worth = (text: string): number => {
    if (text.includes('?')) {
      const [other, whole] = text.match(/\d+/g)!.map(Number)
      return whole - other
    }
    const [a, sign, b, , c = 0] = text.split(' ')
    return sign === '+' ? Number(a) + Number(b) + Number(c) : Number(a) - Number(b)
  }
  const written = (face: Face): string => (face.kind === 'text' ? face.text : '')

  it('floats sums that make the number among sums that do not', () => {
    for (let level = 1; level <= MAX_LEVEL.sumpop; level++) {
      for (let seed = 1; seed <= 60; seed++) {
        const round = makeSumRound(level, seededRng(seed * 7 + level))
        expect(round).toHaveLength(POP_TARGETS)
        round.forEach((target, i) => {
          const n = Number(target.text.match(/\d+/)![0])
          const rights = rightFaces(target)
          expect(rights.length).toBeGreaterThanOrEqual(1)
          for (const face of rights) {
            expect(worth(written(face))).toBe(n)
            expect(isRight(target, face)).toBe(true)
          }
          expect(target.others.length).toBeGreaterThanOrEqual(3)
          for (const face of target.others) {
            expect(worth(written(face))).not.toBe(n)
            expect(isRight(target, face)).toBe(false)
            // A wrong pop is told what that sum does make.
            expect(wrongSay(face)).toContain(
              level === 10 ? `so ${worth(written(face))} is missing there` : `makes ${worth(written(face))}`,
            )
            expect(face.kind === 'text' && face.told).toContain(String(worth(written(face))))
          }
          // Most of the others are near misses.
          const span = level >= 11 ? 10 : level === 7 ? 20 : level === 5 || level === 6 || level === 8 ? 2 : 1
          expect(target.others.filter((f) => Math.abs(worth(written(f)) - n) <= span).length).toBeGreaterThanOrEqual(2)
          // The writing fits a bubble, and no number is asked for twice running.
          for (const face of [...rights, ...target.others])
            expect(written(face).length).toBeLessThanOrEqual(level === 9 ? 9 : level === 10 ? 10 : 7)
          if (i > 0) expect(target.text).not.toBe(round[i - 1].text)
        })
      }
    }
  })

  it('keeps to the sums each level is about', () => {
    const signs = (level: number) => {
      const all = new Set<string>()
      for (const target of makeSumRound(level, seededRng(level))) {
        for (const face of [...rightFaces(target), ...target.others]) all.add(written(face).split(' ')[1])
      }
      return [...all].sort()
    }
    expect(signs(1)).toEqual(['+'])
    expect(signs(3)).toEqual(['−'])
    expect(signs(4)).toEqual(['+', '−'])
    expect(signs(8)).toEqual(['+'])
    expect(signs(11)).toEqual(['+', '−'])
    const biggest = Math.max(
      ...makeSumRound(2, seededRng(2)).flatMap((t) => rightFaces(t).map((f) => worth(written(f)))),
    )
    expect(biggest).toBeLessThanOrEqual(10)
  })

  it('floats a sum to pop about as often as a number in Bubble Pop', () => {
    const [target] = makeSumRound(2, seededRng(1))
    const rng = seededRng(5)
    let right = 0
    for (let i = 0; i < 400; i++) if (isRight(target, nextFace(target, 0, rng))) right++
    expect(right).toBeGreaterThan(120)
    expect(right).toBeLessThan(220)
  })

  it('keeps the bigger sums inside the same ten, or changes only the tens', () => {
    for (let seed = 1; seed <= 60; seed++) {
      for (const [level, step] of [
        [11, 1],
        [12, 10],
      ]) {
        for (const target of makeSumRound(level, seededRng(seed))) {
          for (const face of [...rightFaces(target), ...target.others]) {
            const [a, , b] = written(face).split(' ').map(Number)
            const made = worth(written(face))
            expect(b % step).toBe(0)
            expect(made).toBeGreaterThan(0)
            expect(Math.max(a, made)).toBeLessThan(100)
            if (step === 1) expect(Math.floor(a / 10)).toBe(Math.floor(made / 10))
            else expect(a % 10).toBe(made % 10)
          }
        }
      }
    }
  })
})
