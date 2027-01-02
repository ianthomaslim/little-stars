import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { seededRng } from '../lib/random'
import { kindOf, nextSeek, nextWay, SEEKS, TREASURES, WAYS } from './hunt'
import { findSay, HUNT_ASKS, HUNT_LINES, HUNT_SAYS } from './huntwords'

describe('Go and Find', () => {
  it('has a picture for everything to look for and every way to go', () => {
    for (const { shows } of SEEKS)
      if ('things' in shows) for (const id of shows.things) expect(emojiUrl(id), id).toBeTruthy()
    for (const { id } of WAYS) expect(emojiUrl(id), id).toBeTruthy()
    expect(new Set(SEEKS.map(({ id }) => id)).size).toBe(SEEKS.length)
  })

  it('never asks for the same thing twice in a hunt, nor for two colours in a row', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const rng = seededRng(seed)
      const had: string[] = []
      // With a few swaps: "something else, please".
      for (let n = 0; n < TREASURES + 6; n++) {
        const last = SEEKS.find(({ id }) => id === had.at(-1))
        const next = nextSeek(rng, had)
        expect(next, `seed ${seed}, number ${n}`).toBeTruthy()
        expect(had).not.toContain(next.id)
        if (last && kindOf(last) !== 'thing') expect(kindOf(next)).not.toBe(kindOf(last))
        had.push(next.id)
      }
    }
  })

  it('goes on giving cards when she swaps them all', () => {
    const rng = seededRng(7)
    const had: string[] = []
    for (let n = 0; n < SEEKS.length * 3; n++) had.push(nextSeek(rng, had).id)
    // The bag is full again before the last card is taken out.
    expect(new Set(had).size).toBeGreaterThan(SEEKS.length * 0.9)
  })

  it('takes a colour, a shape and a letter often enough, and every card some time', () => {
    const rng = seededRng(3)
    const seen = new Map<string, number>()
    const ids = new Set<string>()
    for (let hunt = 0; hunt < 400; hunt++) {
      const had: string[] = []
      for (let n = 0; n < TREASURES; n++) {
        const one = nextSeek(rng, had)
        had.push(one.id)
        ids.add(one.id)
        seen.set(kindOf(one), (seen.get(kindOf(one)) ?? 0) + 1)
      }
    }
    expect(ids.size).toBe(SEEKS.length)
    for (const kind of ['colour', 'shape', 'letter', 'thing']) expect(seen.get(kind)! / 2000, kind).toBeGreaterThan(0.1)
  })

  it('goes another way each time', () => {
    const rng = seededRng(9)
    let last = null
    for (let n = 0; n < 200; n++) {
      const way = nextWay(rng, last)
      expect(way.id).not.toBe(last)
      last = way.id
    }
  })

  it('has a recording for all it says', () => {
    for (const seek of SEEKS) expect(HUNT_LINES).toContain(findSay(seek))
    for (const line of [...HUNT_ASKS, ...Object.values(HUNT_SAYS)]) expect(HUNT_LINES).toContain(line)
    expect(new Set(HUNT_LINES).size).toBe(HUNT_LINES.length)
  })
})
