import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import { LEVELS, hitsOf, judge, makeDrumRound, placesOf, rhythmsOf, songOf, type Beat, type Rhythm } from './drums'

const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const rounds = (level: number) => Array.from({ length: 60 }, (_, seed) => makeDrumRound(level, seededRng(seed + 1)))
const same = (a: Rhythm, b: Rhythm) => a.join() === b.join()
const from = (words: string) => words.split('').map((letter) => ({ b: 'big', s: 'small', h: 'hush' })[letter] as Beat)
const drummed = (rhythm: Rhythm, beat: number) => hitsOf(rhythm).map((hit) => 1000 + hit * beat)
const hard = (rhythm: Rhythm) => ({ rhythm, easy: false })

describe('jungle drums', () => {
  it.each(levels)('level %i has five rhythms, with somebody else for the band each time', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(5)
      expect(new Set(round.map(({ friend }) => friend)).size).toBe(5)
      for (const [i, { rhythm }] of round.entries()) {
        expect(rhythm[0]).not.toBe('hush')
        expect(rhythm.at(-1)).not.toBe('hush')
        expect(rhythm.length).toBe(level === 1 ? hitsOf(rhythm).length : level === LEVELS ? 8 : 4)
        // Never the same twice running: she would think that nothing has happened.
        if (i > 0) expect(same(rhythm, round[i - 1].rhythm)).toBe(false)
      }
    }
  })

  it('has rows of footprints that all sound different, with the right one in every place', () => {
    for (const level of [3, 6]) {
      const places = new Set<number>()
      for (const round of rounds(level))
        for (const { cards, answer, rhythm } of round) {
          expect(cards).toHaveLength(level === 3 ? 2 : 3)
          expect(new Set(cards.map((card) => card.join())).size).toBe(cards.length)
          expect(cards[answer]).toBe(rhythm)
          places.add(answer)
        }
      expect(places.size).toBe(level === 3 ? 2 : 3)
    }
  })

  it('leaves out one beat, in any place', () => {
    const places = new Set(rounds(7).flatMap((round) => round.map(({ missing }) => missing)))
    expect([...places].sort()).toEqual([0, 1, 2, 3])
  })

  it('knows when each beat is heard', () => {
    expect(hitsOf(from('bshb'))).toEqual([0, 1, 1.5, 3])
    expect(placesOf(from('sb'))).toEqual([
      { beat: 0, half: 0 },
      { beat: 0, half: 1 },
      { beat: 1, half: 0 },
    ])
  })
})

describe('listening to her drum', () => {
  const all = [...rhythmsOf(4, ['big', 'small', 'hush'])].filter((one) => one.some((beat) => beat !== 'big'))

  it('takes the rhythm as fast or as slowly as she likes', () => {
    for (const rhythm of all)
      for (const beat of [380, 620, 1100]) expect(judge(hard(rhythm), drummed(rhythm, beat))).toBe('right')
  })

  it('forgives small hands', () => {
    const rng = seededRng(5)
    let right = 0
    for (let i = 0; i < 2000; i++) {
      const rhythm = all[i % all.length]
      const times = drummed(rhythm, 700).map((time) => time + (rng() * 2 - 1) * 55)
      if (judge(hard(rhythm), times) === 'right') right++
    }
    expect(right / 2000).toBeGreaterThan(0.95)
  })

  it('does not take even drumming for a rhythm', () => {
    for (const rhythm of all) {
      const count = hitsOf(rhythm).length
      const gaps = new Set(
        hitsOf(rhythm)
          .map((hit, i, hits) => (i > 0 ? hit - hits[i - 1] : 0))
          .slice(1),
      )
      const even = Array.from({ length: count }, (_, i) => i * 400)
      // Four quick pairs, and the like, are even.
      if (gaps.size > 1) expect([rhythm.join(), judge(hard(rhythm), even)]).not.toEqual([rhythm.join(), 'right'])
    }
  })

  it('does not take even drumming for two lines either', () => {
    for (const round of rounds(LEVELS))
      for (const { rhythm } of round) {
        const even = hitsOf(rhythm).map((_, i) => i * 400)
        expect([rhythm.join(), judge(hard(rhythm), even)]).not.toEqual([rhythm.join(), 'right'])
      }
  })

  it('does not take one rhythm for another', () => {
    for (const wanted of all)
      for (const other of all) {
        const [a, b] = [hitsOf(wanted), hitsOf(other)]
        if (wanted === other || a.length !== b.length) continue
        // A pair of quick ones, twice, sounds like two slow ones at half the speed: fair enough.
        const scale = (b.at(-1)! - b[0]) / (a.at(-1)! - a[0])
        if (a.every((hit, i) => Math.abs(hit * scale - b[i]) < 0.01)) continue
        expect([wanted.join(), other.join(), judge(hard(wanted), drummed(other, 650))]).not.toEqual([
          wanted.join(),
          other.join(),
          'right',
        ])
      }
  })

  it('says what was different', () => {
    const rhythm = from('bbsb')
    expect(judge(hard(rhythm), [0, 600, 1200])).toBe('few')
    expect(judge(hard(rhythm), [0, 600, 1200, 1500, 1800, 2400])).toBe('many')
    expect(judge(hard(rhythm), [0, 400, 800, 1200, 1600])).toBe('steps')
    expect(judge(hard(from('bhbb')), [0, 500, 1000])).toBe('hush')
    // In the first level it only matters how many there are.
    expect(judge({ rhythm: from('bbb'), easy: true }, [0, 200, 1900])).toBe('right')
  })
})

describe('the song at the end', () => {
  it('is made of her rhythms, has a note for each hit, and comes home', () => {
    for (const level of levels)
      for (const round of rounds(level)) {
        const { rhythm, tune } = songOf(round, seededRng(3))
        expect(tune).toHaveLength(hitsOf(rhythm).length)
        expect(tune.at(-1)).toBe(1)
        expect(rhythm.length).toBeGreaterThan(10)
        expect(rhythm.length).toBeLessThanOrEqual(24)
      }
  })
})
