/** A level that teaches letters, numbers or words is not left behind with most of them never met. */
import { describe, expect, it, vi } from 'vitest'
import { LOWER, UPPER } from '../data/letters'
import { GAME_IDS, MAX_LEVEL } from '../data/games'
import { seededRng } from '../lib/random'
import { finishRound, getState, itemWeight, outcomeFor, recordItem, resetProgress, setLevel } from '../lib/store'
import { makeRound } from './index'
import { lookAhead, readyToGoUp, thingsAt } from './ready'

const met = (...keys: string[]) => Object.fromEntries(keys.map((key) => [key, { seen: 1, missed: 0 }]))
const capitals = UPPER.map((l) => `L:${l}`)
const small = LOWER.map((l) => `l:${l}`)

describe('what a level asks about', () => {
  it('finds every letter, number and word', () => {
    expect([...thingsAt('letters', 3)].sort()).toEqual(capitals)
    expect([...thingsAt('letters', 5)].sort()).toEqual(small)
    expect([...thingsAt('pop', 5)].sort()).toEqual(capitals)
    expect(thingsAt('numbers', 3)).toHaveLength(10)
    expect(thingsAt('words', 1)).toHaveLength(20)
    expect(thingsAt('words', 7)).toHaveLength(43)
  })

  it('is empty for a level about an idea', () => {
    for (const game of ['sums', 'bonds', 'patterns', 'shop', 'clock', 'memory', 'paint'] as const) {
      expect(thingsAt(game, 2), game).toEqual([])
    }
  })
})

describe('working it out ahead of time', () => {
  it('finds the same, a little at a time, and stops when it is done or no longer wanted', () => {
    vi.useFakeTimers()
    const stop = lookAhead('letters', 1)
    vi.advanceTimersByTime(1000)
    stop()
    expect(vi.getTimerCount()).toBe(0)
    lookAhead('letters', 1)
    vi.advanceTimersByTime(20_000)
    expect(vi.getTimerCount()).toBe(0)
    vi.useRealTimers()
    const asked = new Set(thingsAt('letters', 1))
    expect(asked.size).toBeGreaterThan(3)
    expect([...asked].every((key) => capitals.includes(key))).toBe(true)
  })
})

describe('going up a level', () => {
  it('waits for most of the capitals before going on to small letters', () => {
    expect(readyToGoUp('letters', 3, met(...capitals.slice(0, 6)))).toBe(false)
    expect(readyToGoUp('letters', 3, met(...capitals.slice(0, 17)))).toBe(false)
    expect(readyToGoUp('letters', 3, met(...capitals.slice(0, 18)))).toBe(true)
  })

  it('does not wait while the next level still asks about the same letters', () => {
    expect(readyToGoUp('letters', 2, met(...capitals.slice(0, 6)))).toBe(true)
    expect(readyToGoUp('letters', 4, met(...small.slice(0, 6)))).toBe(true)
    expect(readyToGoUp('letters', 6, met(...small.slice(0, 6)))).toBe(false)
  })

  it('counts letters met in other games', () => {
    expect(readyToGoUp('pop', 5, {})).toBe(false)
    expect(readyToGoUp('pop', 5, met(...capitals))).toBe(true)
  })

  it('never holds a level about an idea, and is always done at the top', () => {
    for (const game of GAME_IDS) {
      expect(readyToGoUp(game, MAX_LEVEL[game], {}), game).toBe(true)
      for (let level = 1; level < MAX_LEVEL[game]; level++) {
        if (thingsAt(game, level).length === 0) expect(readyToGoUp(game, level, {}), `${game} ${level}`).toBe(true)
      }
    }
  })
})

describe('a child who gets everything right', () => {
  /** The last level about letters one by one. It keeps her a little; the ones after it put letters to work, and do not. */
  const LEARNT = 8
  const play = (seed: number, rounds: number) => {
    resetProgress()
    const rng = seededRng(seed)
    let learnt = 0
    let top = 0
    for (let n = 1; n <= rounds; n++) {
      const level = getState().games.letters.level
      const round = makeRound('letters', level, { rng, voice: true, weight: itemWeight })
      round.forEach((q) => recordItem(q.itemKey, false))
      const up = outcomeFor(6, 6) === 'up' && readyToGoUp('letters', level, getState().items)
      finishRound('letters', { asked: 6, firstTry: 6, stars: 6, outcome: up ? 'up' : 'same' }, rng)
      if (!learnt && getState().games.letters.level === LEARNT) learnt = n
      if (!top && getState().games.letters.level === MAX_LEVEL.letters) top = n
    }
    const seen = [...capitals, ...small].filter((key) => getState().items[key]).length
    resetProgress()
    return { learnt, top, seen }
  }

  it('reaches the last level of Letters without being kept too long, and meets every letter', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const { learnt, top, seen } = play(seed, 45)
      expect(learnt).toBeGreaterThanOrEqual(7)
      expect(learnt).toBeLessThanOrEqual(13)
      expect(top - learnt).toBeLessThanOrEqual(MAX_LEVEL.letters - LEARNT + 3)
      expect(seen).toBeGreaterThanOrEqual(50)
    }
  })

  it('goes back for a letter she never met, once nothing is shaky', () => {
    resetProgress()
    setLevel('letters', 8)
    const sounds = UPPER.map((l) => `sound:${l}`)
    for (const key of [...capitals, ...small, ...sounds]) if (key !== 'L:Q') recordItem(key, false)
    const rounds = Array.from({ length: 12 }, (_, i) =>
      makeRound('letters', 8, { rng: seededRng(i + 1), voice: true, weight: itemWeight }).map((q) => q.itemKey),
    )
    expect(rounds.filter((keys) => keys.includes('L:Q')).length).toBeGreaterThanOrEqual(3)
    expect(rounds.every((keys) => keys.length === 6)).toBe(true)
    resetProgress()
  })
})
