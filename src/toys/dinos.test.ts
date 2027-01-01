import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import { boxAt, piecesOf } from './dinobones'
import { DINO_IDS, DINOS, dinosOf, nextDino, type DinoId } from './dinos'
import { bury, isOut, uncover } from './dinosand'
import { VIEW } from './dinoshape'
import { BONE_NAMES, DINO_ENGLISH } from './words'

/** The stages of a small phone, of a wide one, and of a tablet. */
const STAGES = [
  [290, 380],
  [380, 620],
  [820, 250],
  [1140, 700],
] as const

describe('the dinosaurs', () => {
  it('each have their bones, all of them inside the picture', () => {
    for (const id of DINO_IDS) {
      const pieces = piecesOf(id)
      expect(pieces.length).toBeGreaterThanOrEqual(4)
      expect(pieces.length).toBeLessThanOrEqual(7)
      for (const piece of pieces) {
        const { x, y, w, h } = boxAt(id, piece)
        expect(Number.isFinite(x + y + w + h)).toBe(true)
        expect(w).toBeGreaterThan(38)
        expect(h).toBeGreaterThan(14)
        // A little over the edge does no harm: the picture may reach beyond it.
        expect(x).toBeGreaterThan(-8)
        expect(y).toBeGreaterThan(-8)
        expect(x + w).toBeLessThan(VIEW.w + 8)
        expect(y + h).toBeLessThan(VIEW.h + 8)
      }
    }
  })

  it('say a few things about themselves, and everything is a whole sentence', () => {
    for (const id of DINO_IDS) expect(DINOS[id].facts.length).toBeGreaterThanOrEqual(3)
    for (const text of DINO_ENGLISH) expect(text).toMatch(/^[A-Z].*[.!?]$/)
    expect(new Set(DINO_IDS.map((id) => DINOS[id].eats))).toEqual(new Set(['leaves', 'meat', 'fish']))
    for (const id of DINO_IDS) for (const piece of piecesOf(id)) expect(BONE_NAMES[piece]).toBeTruthy()
  })

  it('come one after the other, each of them once, and then anybody but the last one', () => {
    const rng = seededRng(3)
    const found: DinoId[] = []
    while (found.length < DINO_IDS.length) {
      const next = nextDino(found, found.at(-1) ?? null, rng)
      expect(found).not.toContain(next)
      found.push(next)
    }
    for (let i = 0; i < 40; i++) expect(nextDino(found, 'rex', rng)).not.toBe('rex')
  })

  it('are still there the next time, and nothing else is', () => {
    expect(dinosOf({ found: ['rex', 'dragon', 'rex', 7, 'long'] })).toEqual(['rex', 'long'])
    for (const odd of [null, 3, 'rex', {}, { found: 'rex' }]) expect(dinosOf(odd)).toEqual([])
  })
})

describe('the sand', () => {
  it('hides every bone in a place of its own, on the stage and big enough to find', () => {
    for (const [w, h] of STAGES)
      for (const id of DINO_IDS)
        for (let seed = 1; seed <= 12; seed++) {
          const lying = bury(piecesOf(id), (piece) => boxAt(id, piece), w, h, seededRng(seed))
          for (const one of lying) {
            const box = boxAt(id, one.piece)
            expect(Math.max(box.w, box.h) * one.size).toBeGreaterThan(Math.min(w, h) * 0.18)
            for (const { x, y } of one.points) {
              expect(x).toBeGreaterThan(0)
              expect(x).toBeLessThan(w)
              expect(y).toBeGreaterThan(0)
              expect(y).toBeLessThan(h)
            }
          }
          for (const [i, one] of lying.entries())
            for (const other of lying.slice(i + 1))
              expect(Math.hypot(one.x - other.x, one.y - other.y)).toBeGreaterThan(40)
        }
  })

  it('gives a bone free when she has brushed most of it, and not at one tap', () => {
    const [w, h] = [380, 620]
    const wide = 28
    for (const id of DINO_IDS) {
      const lying = bury(piecesOf(id), (piece) => boxAt(id, piece), w, h, seededRng(8))
      const one = lying.find(({ piece }) => piece === 'ribs')!
      expect(uncover(lying, [one.x, one.y], [one.x, one.y], wide)).toEqual([])
      const out = []
      for (let y = 0; y <= h; y += wide) out.push(...uncover(lying, [0, y], [w, y], wide))
      expect(new Set(out)).toEqual(new Set(piecesOf(id)))
      expect(out.length).toBe(piecesOf(id).length)
      expect(lying.every(isOut)).toBe(true)
    }
  })
})
