import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hasClip } from '../lib/clips'
import { seededRng } from '../lib/random'
import {
  anyMoves,
  anyStatue,
  Beat,
  BOWS,
  cleanShow,
  COSTUMES,
  DANCERS,
  DANCES,
  FIRST_SHOW,
  FRAMES,
  LONG,
  momentAt,
  MOVES,
  nextSpeed,
  PICTURES,
  ROUNDS,
  sinks,
  SPEEDS,
  STATUES,
  swapDancer,
  SWAYS,
  TROUPE,
  type Body,
} from './dance'
import { CALLS, DANCE_CLIPS, DANCE_ENGLISH } from './dancewords'

const EVERY: Body[] = [...Object.values(DANCES).flat(), ...Object.values(PICTURES), ...STATUES, ...BOWS, ...SWAYS]

describe('the moves', () => {
  it('fill a bar each, and nobody leaves the stage or sinks into it', () => {
    for (const move of MOVES) expect(DANCES[move]).toHaveLength(FRAMES)
    for (const body of EVERY) {
      expect(Math.abs(body.x)).toBeLessThanOrEqual(24)
      expect(Math.abs(body.lean)).toBeLessThanOrEqual(10)
      expect(body.up).toBeGreaterThanOrEqual(0)
      expect(sinks(body)).toBeGreaterThanOrEqual(0)
      expect(sinks(body)).toBeLessThan(20)
    }
  })

  it('go to the side that is called', () => {
    expect(Math.min(...DANCES.left.map(({ x }) => x))).toBeLessThan(-15)
    expect(Math.max(...DANCES.left.map(({ x }) => x))).toBeLessThanOrEqual(0)
    expect(DANCES.right.map(({ x }) => x)).toEqual(DANCES.left.map(({ x }) => -x))
    expect(DANCES.jump.filter(({ up }) => up > 10)).toHaveLength(4)
    expect(DANCES.turn.at(-1)!.turn).toBe(1)
  })
})

describe('a show', () => {
  const moves = FIRST_SHOW.moves
  const all = Array.from({ length: 400 }, (_, step) => momentAt(moves, step))

  it('counts in, dances every move in turn, and ends by itself', () => {
    const last = all.findIndex((moment) => moment === null)
    expect(last).toBe(FRAMES * (1 + ROUNDS * LONG))
    expect(last * SPEEDS.middle).toBeLessThan(60)
    expect(all[0]!.counts).toBe(true)
    expect(all.slice(last).every((moment) => moment === null)).toBe(true)
    for (let bar = 0; bar < ROUNDS * LONG; bar++)
      expect(all[FRAMES * (bar + 1)]).toMatchObject({
        part: 'dance',
        slot: bar % LONG,
        body: DANCES[moves[bar % LONG]][0],
      })
  })

  it('calls each move once, a moment before it comes', () => {
    const calls = all.flatMap((moment, step) => (moment?.call === undefined ? [] : [{ step, call: moment.call }]))
    expect(calls).toHaveLength(ROUNDS * LONG)
    for (const { step, call } of calls) {
      const starts = Math.ceil(step / FRAMES) * FRAMES
      expect(starts - step).toBeGreaterThan(0)
      expect(all[starts]!.slot).toBe(call)
    }
  })
})

describe('the music', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] }))
  afterEach(() => vi.useRealTimers())

  it('keeps the time with the sounds switched off as well', () => {
    vi.stubGlobal('window', {})
    const steps: number[] = []
    const beat = new Beat((step) => steps.push(step))
    beat.start(0.25, 5)
    vi.advanceTimersByTime(2000)
    expect(steps.length).toBeGreaterThanOrEqual(8)
    expect(steps.length).toBeLessThanOrEqual(10)
    expect(steps.slice(0, 3)).toEqual([5, 6, 7])
    beat.stop()
    const there = steps.length
    vi.advanceTimersByTime(2000)
    expect(steps).toHaveLength(there)
    expect(beat.on).toBe(false)
    vi.unstubAllGlobals()
  })
})

describe('what she makes', () => {
  it('has three different dancers, and everybody gets a turn', () => {
    let dancers = [...FIRST_SHOW.dancers]
    const seen = new Set<string>()
    for (let i = 0; i < TROUPE.length * 2; i++) {
      dancers = swapDancer(dancers, 1)
      expect(new Set(dancers).size).toBe(DANCERS)
      seen.add(dancers[1])
    }
    expect(seen.size).toBe(TROUPE.length - 2)
    for (const who of TROUPE) expect(COSTUMES[who]).toBeTruthy()
  })

  it('can be any dance but the one it was', () => {
    const rng = seededRng(3)
    for (let i = 0; i < 50; i++) {
      const moves = anyMoves(rng, FIRST_SHOW.moves)
      expect(new Set(moves).size).toBe(LONG)
      expect(moves).not.toEqual(FIRST_SHOW.moves)
      expect(anyStatue(rng, 2)).not.toBe(2)
    }
    expect(nextSpeed(nextSpeed(nextSpeed('slow')))).toBe('slow')
  })

  it('comes back as it was, and damaged things are left out', () => {
    const mine = { dancers: ['cow', 'pig', 'cat'], moves: ['hop', 'hop', 'low', 'up'], speed: 'fast', tongue: 'zh' }
    expect(cleanShow(mine)).toEqual(mine)
    for (const odd of [null, 7, 'x', [], { dancers: ['cow', 'cow', 'cat'], moves: ['hop', 'fly', 'up'], speed: 9 }])
      expect(cleanShow(odd)).toEqual(FIRST_SHOW)
  })
})

describe('the calls', () => {
  it('have a recording of their own each, and are short', () => {
    const names = DANCE_CLIPS.map(({ clip }) => clip)
    expect(names.filter((name) => !hasClip(name))).toEqual([])
    expect(new Set(names).size).toBe(names.length)
    expect(names.every((name) => /^(d-[a-z]+|z-([a-z]+[1-5])+)$/.test(name))).toBe(true)
    for (const move of MOVES) expect(CALLS[move].en.length).toBeLessThan(18)
    expect(new Set(DANCE_ENGLISH).size).toBe(DANCE_ENGLISH.length)
  })
})
