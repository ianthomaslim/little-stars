import { describe, expect, it } from 'vitest'
import { GAME_IDS, MAX_LEVEL, type GameId } from '../data/games'
import { areas, AREAS, going, lately } from './glance'
import type { GameProgress } from './store'

const NEVER: GameProgress = { level: 2, rounds: 0, wins: 0, stuck: 0, went: 1, asked: 0, firstTry: 0, last: 0 }
const games = (some: Partial<Record<GameId, Partial<GameProgress>>> = {}) =>
  Object.fromEntries(GAME_IDS.map((id) => [id, { ...NEVER, ...some[id] }])) as Record<GameId, GameProgress>
const NOW = 1_800_000_000_000
const DAY = 24 * 60 * 60 * 1000

describe('at a glance', () => {
  it('has every game but the painting in one of the subjects', () => {
    expect(areas(games()).reduce((sum, area) => sum + area.games, 0)).toBe(GAME_IDS.length - 1)
    expect(new Set(AREAS.flatMap(({ subjects }) => subjects)).size).toBe(
      AREAS.flatMap(({ subjects }) => subjects).length,
    )
  })

  it('is empty at the beginning, and full at the very end', () => {
    for (const { met, done } of areas(games())) expect([met, done]).toEqual([0, 0])
    const all = Object.fromEntries(GAME_IDS.map((id) => [id, { rounds: 9, level: MAX_LEVEL[id] }]))
    for (const { games: there, met, done } of areas(games(all))) expect([met, done]).toEqual([there, 1])
  })

  it('tells what was played in the last seven days, the latest first', () => {
    const some = games({ pop: { last: NOW - DAY }, feed: { last: NOW - 8 * DAY }, paint: { last: NOW - 5 } })
    expect(lately(some, NOW)).toEqual(['paint', 'pop'])
  })

  it('tells what goes well and what needs more time', () => {
    const some = games({
      pop: { rounds: 3, went: 1, last: 5 },
      feed: { rounds: 3, went: 0.9, last: 9 },
      letters: { rounds: 1, went: 1, last: 7 },
      clock: { rounds: 4, went: 0.3, stuck: 2, last: 8 },
      paint: { rounds: 9, went: 1, last: 10 },
    })
    expect(going(some)).toEqual({ well: ['feed', 'pop'], slow: ['clock'] })
  })
})
