import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import {
  BRIDGES,
  SCENE_WIDTH,
  TRAVELLERS,
  bridgeSay,
  makeBridgeRound,
  solve,
  total,
  tryPlank,
  unitOf,
  wrongPlankSay,
  type Bridge,
} from './bridge'

const levels = GAMES.bridge.levels.map((_, i) => i + 1)

/** Every way to fill the gap, as places in the list of planks. */
function ways(bridge: Bridge, chosen: number[] = []): number[][] {
  return bridge.planks.flatMap((_, at) => {
    if (chosen.includes(at)) return []
    const verdict = tryPlank(bridge, chosen, at)
    if (verdict === 'fits') return [[...chosen, at]]
    return verdict === 'goes' ? ways(bridge, [...chosen, at]) : []
  })
}

describe('Bridge Builder', () => {
  it.each(levels)('level %i: the gap can be filled, and in one way', (level) => {
    for (let seed = 1; seed <= 100; seed++) {
      const round = makeBridgeRound(level, seededRng(seed * 13 + level))
      expect(round).toHaveLength(BRIDGES)
      expect(new Set(round.map((bridge) => bridge.who)).size).toBe(BRIDGES)
      for (const bridge of round) {
        expect(new Set(bridge.planks).size).toBe(bridge.planks.length)
        expect(Math.min(...bridge.planks)).toBeGreaterThan(0)
        const found = new Set(ways(bridge).map((way) => [...way].sort().join()))
        if (bridge.kind === 'three') expect(found.size).toBeGreaterThan(0)
        else expect(found.size).toBe(1)
        for (const way of ways(bridge)) {
          expect(way).toHaveLength(bridge.need)
          expect(total(bridge.laid) + total(way.map((i) => bridge.planks[i]))).toBe(bridge.gap)
          expect(bridgeSay(bridge, way)).not.toContain('undefined')
        }
      }
    }
  })

  it.each(levels)('level %i: gap, planks and ruler stay inside the picture', (level) => {
    for (let seed = 1; seed <= 100; seed++) {
      for (const bridge of makeBridgeRound(level, seededRng(seed * 7 + level))) {
        const unit = unitOf(bridge)
        expect(bridge.gap * unit).toBeLessThanOrEqual(SCENE_WIDTH - 72)
        if (bridge.cards === 'planks' || bridge.cards === 'blocks')
          expect(Math.max(...bridge.planks) * unit).toBeLessThanOrEqual(SCENE_WIDTH)
        if (bridge.kind === 'from') {
          expect(bridge.ruler).toBeGreaterThan(0)
          expect(bridge.ruler! + bridge.gap).toBeLessThanOrEqual(12)
        }
      }
    }
  })

  it('says whether a plank is too short, too long, or leaves something that cannot be filled', () => {
    for (const level of levels) {
      for (let seed = 1; seed <= 20; seed++) {
        for (const bridge of makeBridgeRound(level, seededRng(seed))) {
          bridge.planks.forEach((plank, at) => {
            const verdict = tryPlank(bridge, [], at)
            if (verdict === 'fits' || verdict === 'goes') return
            const say = wrongPlankSay(bridge, [], at)
            if (verdict === 'long') expect(say).toMatch(/is too long\.$/)
            else if (verdict === 'short') expect(say).toMatch(/is too short\.$/)
            else expect(say).toContain(String(bridge.gap - total(bridge.laid) - plank))
          })
        }
      }
    }
  })

  it('asks for the longest and for the shortest, and that plank is the one that fits', () => {
    for (let seed = 1; seed <= 100; seed++) {
      for (const bridge of makeBridgeRound(2, seededRng(seed))) {
        const want = bridge.key === 'len:longest' ? Math.max(...bridge.planks) : Math.min(...bridge.planks)
        expect(bridge.gap).toBe(want)
        expect(bridge.text).toContain(bridge.key.slice(4))
      }
    }
  })

  it('finds planks that fill a gap, or says there are none', () => {
    expect(solve(9, [2, 4, 5, 8], 2)).toEqual([4, 5])
    expect(solve(9, [2, 4, 8], 2)).toBeNull()
    expect(solve(12, [3, 4, 5, 9], 3)).toEqual([3, 4, 5])
  })

  it('has a picture for everyone who crosses', () => {
    for (const who of TRAVELLERS) expect(emojiUrl(who)).not.toBe('')
  })
})
