import { describe, expect, it } from 'vitest'
import { MAX_LEVEL } from '../data/games'
import { seededRng } from '../lib/random'
import { POP_TARGETS, faceKey, faceName, makePopRound, nextFace } from './pop'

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
      expect(heard.text).not.toContain(` ${answer}`)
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
