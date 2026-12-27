import { describe, expect, it } from 'vitest'
import { GAME_IDS, MAX_LEVEL, START_LEVEL } from '../data/games'
import { defaultSave, normalise } from './store'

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
