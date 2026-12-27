import { describe, expect, it } from 'vitest'
import { GAME_IDS, MAX_LEVEL, START_LEVEL } from '../data/games'
import { PLAYER_NAME, defaultSave, finishRound, getState, normalise, playerName } from './store'

describe('saved progress', () => {
  it('starts every game on its starting level, within its levels', () => {
    const save = defaultSave()
    for (const id of GAME_IDS) {
      expect(save.games[id].level).toBe(START_LEVEL[id])
      expect(START_LEVEL[id]).toBeGreaterThanOrEqual(1)
      expect(START_LEVEL[id]).toBeLessThanOrEqual(MAX_LEVEL[id])
    }
  })

  it('keeps stars, stickers and history from the first layout but restarts the reworked levels', () => {
    const old = {
      v: 1,
      profile: { name: 'Mia' },
      games: { numbers: { level: 6, rounds: 9, asked: 54, firstTry: 40, last: 5 } },
      stickers: ['dog', 'not-a-sticker'],
      stars: 31,
    }
    const save = normalise(old)
    expect(save.v).toBe(2)
    expect(save.profile.name).toBe('Mia')
    expect(save.stars).toBe(31)
    expect(save.stickers).toEqual(['dog'])
    expect(save.games.numbers.level).toBe(START_LEVEL.numbers)
    expect(save.games.numbers.rounds).toBe(9)
    expect(save.games.bonds.level).toBe(START_LEVEL.bonds)
    expect(save.guides).toEqual({})
  })

  it('keeps levels and walk-throughs from the current layout, and clamps a level that is out of range', () => {
    const save = normalise({
      v: 2,
      games: { numbers: { level: 7 }, bonds: { level: 99 }, sums: { level: -4 } },
      guides: { count: 1 },
    })
    expect(save.games.numbers.level).toBe(7)
    expect(save.games.bonds.level).toBe(MAX_LEVEL.bonds)
    expect(save.games.sums.level).toBe(1)
    expect(save.guides).toEqual({ count: 1 })
  })

  it('gives a save made before a setting existed that setting as it starts out', () => {
    const save = normalise({ v: 2, settings: { voice: false, lang: 'en-AU' } })
    expect(save.settings.voice).toBe(false)
    expect(save.settings.lang).toBe('en-AU')
    // The app chooses the voice, and a picture to colour opens with the brush.
    expect(save.settings.voiceName).toBe('')
    expect(save.settings.colouring).toBe('brush')
  })

  it('survives a damaged save', () => {
    expect(normalise(null).v).toBe(2)
    expect(normalise('nonsense').games.letters.level).toBe(START_LEVEL.letters)
  })
})

describe('the end of a round', () => {
  const round = { asked: 6, firstTry: 5, stars: 5, outcome: 'same' as const }

  it('adds the stars and a new sticker', () => {
    const before = getState()
    const reward = finishRound('numbers', round, () => 0)
    expect(reward.earned).toBe(true)
    expect(reward.sticker).not.toBeNull()
    expect(getState().stickers).toHaveLength(before.stickers.length + 1)
    expect(getState().stars).toBe(before.stars + 5)
  })

  it('gives no sticker for a round that was tapped through, but still counts the round', () => {
    const before = getState()
    const reward = finishRound('numbers', { ...round, firstTry: 0, stars: 0, earned: false }, () => 0)
    expect(reward.earned).toBe(false)
    expect(reward.sticker).toBeNull()
    expect(getState().stickers).toEqual(before.stickers)
    expect(getState().stars).toBe(before.stars)
    expect(getState().games.numbers.rounds).toBe(before.games.numbers.rounds + 1)
  })
})

describe("the player's name", () => {
  it('is the one the app is made for until another is typed in', () => {
    expect(playerName(defaultSave())).toBe(PLAYER_NAME)
    expect(playerName(normalise({ v: 2, profile: { name: '   ' } }))).toBe(PLAYER_NAME)
    expect(playerName(normalise({ v: 2, profile: { name: 'Mia' } }))).toBe('Mia')
  })
})
