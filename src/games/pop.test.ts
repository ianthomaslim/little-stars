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
    for (const level of [1, 2, 3, 5, 6]) {
      const [heard] = makePopRound(level, seededRng(3), true)
      const [read] = makePopRound(level, seededRng(3), false)
      const answer = heard.face.kind === 'colour' ? heard.face.color : heard.face.kind === 'text' ? heard.face.text : ''
      expect(heard.text.split(' ')).not.toContain(answer)
      expect(read.text).toContain(answer)
    }
  })

  it('counts on by one at the last level', () => {
    for (const target of makePopRound(MAX_LEVEL.pop, seededRng(5))) {
      const after = Number(/after (\d+)/.exec(target.say)?.[1])
      expect(target.face).toEqual({ kind: 'text', text: String(after + 1) })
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
    const [a, sign, b] = text.split(' ')
    return sign === '+' ? Number(a) + Number(b) : Number(a) - Number(b)
  }
  const written = (face: Face): string => (face.kind === 'text' ? face.text : '')

  it('floats sums that make the number among sums that do not', () => {
    for (let level = 1; level <= MAX_LEVEL.sumpop; level++) {
      for (let seed = 1; seed <= 60; seed++) {
        const round = makeSumRound(level, seededRng(seed * 7 + level))
        expect(round).toHaveLength(POP_TARGETS)
        round.forEach((target, i) => {
          const n = Number(target.text.match(/\d+$/)![0])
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
            expect(wrongSay(face)).toContain(`makes ${worth(written(face))}`)
          }
          // Most of the others are near misses.
          const span = level >= 7 ? 20 : level >= 5 ? 2 : 1
          expect(target.others.filter((f) => Math.abs(worth(written(f)) - n) <= span).length).toBeGreaterThanOrEqual(2)
          // The writing fits a bubble, and no number is asked for twice running.
          for (const face of [...rights, ...target.others]) expect(written(face).length).toBeLessThanOrEqual(7)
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
})
