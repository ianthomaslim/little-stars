import { describe, expect, it } from 'vitest'
import { ALWAYS_THERE, CORE, GAMES, GAME_IDS, MAX_LEVEL, PATH, STAGES, SUBJECT, type GameId } from '../data/games'
import { between, LEAVE_AFTER, nextUp } from './journey'
import { seededRng, type Rng } from './random'
import { defaultSave, finishRound, getState, normalise, resetProgress, setState } from './store'

type Learner = (game: GameId, level: number, rng: Rng) => { right: number; earned: boolean }

/** Plays what comes next, so many rounds, and notes what that was. */
function play(rounds: number, learner: Learner, seed = 1): GameId[] {
  const rng = seededRng(seed)
  const played: GameId[] = []
  for (let i = 0; i < rounds; i++) {
    const game = nextUp(getState())
    const { right, earned } = learner(game, getState().games[game].level, rng)
    played.push(game)
    const outcome = !earned ? 'down' : right >= 0.8 ? 'up' : right <= 0.34 ? 'down' : 'same'
    finishRound(game, { asked: 6, firstTry: Math.round(right * 6), stars: 3, outcome, earned }, rng)
  }
  return played
}

const good: Learner = () => ({ right: 1, earned: true })
/** Mostly right, now and then a round that does not go well. */
const usual: Learner = (_game, _level, rng) => {
  const right = 0.45 + rng() * 0.55
  return { right, earned: rng() > 0.12 }
}
const never =
  (...games: GameId[]): Learner =>
  (game) =>
    games.includes(game) ? { right: 0.2, earned: false } : { right: 0.9, earned: true }

describe('the way through the games', () => {
  it('holds every game but painting, the kindergarten ones first, each with a subject', () => {
    expect(PATH).toHaveLength(GAME_IDS.length - ALWAYS_THERE.length)
    expect(STAGES.flat()).toEqual([...GAME_IDS])
    const firstLater = PATH.findIndex((id) => GAMES[id].stage === 2)
    expect(PATH.slice(firstLater).every((id) => GAMES[id].stage === 2)).toBe(true)
    expect(Object.keys(SUBJECT).sort()).toEqual([...GAME_IDS].sort())
  })

  it('starts with the first three games, and then takes turns between new and known', () => {
    resetProgress()
    expect(nextUp(getState())).toBe(PATH[0])
    const played = play(12, good)
    expect(played.slice(0, 3)).toEqual(PATH.slice(0, 3))
    expect(PATH.slice(0, 3)).toContain(played[3])
    expect(played[4]).toBe(PATH[3])
    expect(new Set(played).size).toBe(7)
  })

  it.each([
    ['good', good],
    ['usual', usual],
  ] as const)('brings every game to a %s player in order, and none is forgotten', (_name, learner) => {
    resetProgress()
    const played = play(500, learner)
    const firsts = PATH.map((id) => played.indexOf(id))
    expect(firsts.every((at) => at >= 0)).toBe(true)
    expect([...firsts].sort((a, b) => a - b)).toEqual(firsts)
    // All of them met within about three and a half rounds for each game there is: some weeks of play.
    expect(Math.max(...firsts)).toBeLessThan(PATH.length * 3.5)
    for (const id of PATH) {
      let last = played.indexOf(id)
      for (let i = last + 1; i < played.length; i++) {
        if (played[i] !== id) continue
        expect(i - last, id).toBeLessThanOrEqual(PATH.length * 2.4)
        last = i
      }
      expect(played.length - last, id).toBeLessThanOrEqual(PATH.length * 2.4)
    }
    // What is new comes back soon: seldom later than the eighth round after it.
    const soon = PATH.filter((id, i) => played.indexOf(id, firsts[i] + 1) - firsts[i] <= 8)
    expect(soon.length / PATH.length).toBeGreaterThan(0.8)
  })

  it('never gives the same game twice running to someone who does well, nor two of a kind if there is a choice', () => {
    resetProgress()
    const played = play(300, good)
    for (let i = 1; i < played.length; i++) expect(played[i]).not.toBe(played[i - 1])
    const alike = played.filter((id, i) => i > 0 && SUBJECT[id] === SUBJECT[played[i - 1]])
    expect(alike.length / played.length).toBeLessThan(0.12)
  })

  it('takes a good player to the top of every game', () => {
    resetProgress()
    play(PATH.length * 16, good)
    for (const id of PATH) expect(getState().games[id].level, id).toBe(MAX_LEVEL[id])
  })

  it('comes back to reading, writing and numbers about twice as often as to the others', () => {
    const core = PATH.filter((id) => CORE.has(id))
    const others = PATH.filter((id) => !CORE.has(id))
    const rounds = 250
    // One child has handwriting four times and the next one eight times, so it takes a few of them to tell.
    const children = Array.from({ length: 8 }, (_, seed) => {
      resetProgress()
      play(200, usual, seed + 1)
      const played = play(rounds, usual, seed + 101)
      return (ids: readonly GameId[]) => played.filter((id) => ids.includes(id)).length / ids.length
    })
    for (const often of children) {
      expect(often(core) / often(others)).toBeGreaterThan(1.6)
      expect(Math.min(...others.map((id) => often([id])))).toBeGreaterThan(0)
      expect(often(['tracing'])).toBeGreaterThanOrEqual(3)
    }
    const writing = children.reduce((sum, often) => sum + often(['tracing']), 0) / children.length
    expect(writing).toBeGreaterThan((rounds / PATH.length) * 1.2)
  })

  it('shows more than two games to a child who needs help with every one', () => {
    resetProgress()
    const played = play(16, () => ({ right: 0, earned: false }))
    expect(new Set(played.slice(0, 12)).size).toBe(6)
    // A game is tried twice, and never three times in a row.
    expect(played.some((id, i) => i > 1 && id === played[i - 1] && id === played[i - 2])).toBe(false)
  })

  it('plays a round that was not won again, then something else, then that game once more', () => {
    resetProgress()
    const before = new Set(play(8, good))
    const hard = nextUp(getState())
    const played = play(6, never(hard))
    expect(played.slice(0, 2)).toEqual([hard, hard])
    expect(played[2]).not.toBe(hard)
    // What comes in between is something she has done well before.
    expect(before.has(played[2])).toBe(true)
    expect(played.slice(3, 5)).toEqual([hard, hard])
    expect(getState().games[hard].stuck).toBe(LEAVE_AFTER)
    expect(played[5]).not.toBe(hard)
  })

  it('is never blocked by games that are too hard', () => {
    resetProgress()
    const hard = never('lanterns', 'dragon', 'bonds')
    const played = play(PATH.length * 7, hard)
    expect(new Set(played).size).toBe(PATH.length)
    // They are tried again, but not all the time.
    for (const id of ['lanterns', 'dragon', 'bonds'] as const) {
      const times = played.filter((other) => other === id).length
      expect(times).toBeGreaterThan(6)
      expect(times).toBeLessThan(60)
    }
  })

  it('goes on to something new when everything she has met is too hard', () => {
    resetProgress()
    const played = play(80, () => ({ right: 0.2, earned: false }))
    // Every game is given its four goes and then left, and no two of them go round and round.
    expect(new Set(played).size).toBeGreaterThan(8)
  })

  it('brings back sooner what went badly', () => {
    const gap = (right: number) => {
      resetProgress()
      play(60, good)
      const game = PATH[4]
      setState((s) => ({
        ...s,
        games: { ...s.games, [game]: { ...s.games[game], went: right } },
        journey: { ...s.journey, recent: [game, ...s.journey.recent.filter((id) => id !== game)] },
      }))
      const back = play(160, good).indexOf(game)
      expect(back).toBeGreaterThan(0)
      return back
    }
    expect(gap(0.5)).toBeLessThan(gap(1))
  })

  it('is not moved by painting', () => {
    resetProgress()
    play(5, good)
    const next = nextUp(getState())
    const { journey } = getState()
    finishRound('paint', { asked: 1, firstTry: 1, stars: 1, outcome: 'same' })
    expect(getState().journey).toEqual(journey)
    expect(nextUp(getState())).toBe(next)
  })

  it('goes on from progress made before the app chose the games', () => {
    const base = defaultSave()
    const old = JSON.parse(JSON.stringify(base)) as { journey?: unknown; games: Record<string, object> }
    delete old.journey
    PATH.slice(0, 6).forEach((id, i) => {
      old.games[id] = { level: 3, rounds: 4, wins: 3, asked: 24, firstTry: 20, last: 1000 + i }
    })
    const save = normalise(old)
    expect(save.journey.recent).toEqual(PATH.slice(0, 6).reverse())
    expect(save.games[PATH[0]]).toMatchObject({ level: 3, rounds: 4, wins: 3, stuck: 0, went: 1 })
    // The first thing it brings is one she has not met.
    expect(nextUp(save)).toBe(PATH[6])
  })

  it('makes sense of a damaged journey', () => {
    const played = { ...defaultSave().games, pop: { ...defaultSave().games.pop, rounds: 2 } }
    const read = (journey: unknown) => normalise({ v: 2, games: played, journey }).journey
    expect(read({ recent: ['pop', 'nonsense', 7, 'feed'], since: 2 })).toEqual({ recent: ['pop'], since: 2 })
    expect(read({ recent: 'pop', since: 2 })).toEqual({ recent: ['pop'], since: between(PATH.length) })
    expect(read(null).recent).toEqual(['pop'])
    expect(PATH).toContain(nextUp(normalise({ v: 2, journey: { recent: ['pop'], since: -4 } })))
  })
})
