import { describe, expect, it } from 'vitest'
import { GAME_IDS, MAX_LEVEL, START_LEVEL } from '../data/games'
import { STICKERS } from '../data/stickers'
import {
  PLAYER_NAME,
  defaultSave,
  finishRound,
  getState,
  itemWeight,
  normalise,
  placeJustOpened,
  placeOpen,
  playerName,
  recordItem,
  resetProgress,
  setLevel,
  setState,
  setScene,
  type Save,
} from './store'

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

  it('keeps what is known about each letter and number, from any version, and drops what makes no sense', () => {
    const items = {
      'L:B': { seen: 4, missed: 3 },
      'n:7': { seen: 9, missed: 2, shaky: 0.4 },
      'n:8': { seen: 2, missed: 5, shaky: 7 },
      'n:9': { seen: 'many', missed: 1 },
      'c:red': null,
    }
    expect(normalise({ ...defaultSave(), items }).items).toEqual({
      'L:B': { seen: 4, missed: 3 },
      'n:7': { seen: 9, missed: 2, shaky: 0.4 },
      'n:8': { seen: 2, missed: 2, shaky: 1 },
    })
    expect(normalise({ v: 2, items: 'nonsense' }).items).toEqual({})
  })

  it('survives a damaged save', () => {
    expect(normalise(null).v).toBe(2)
    expect(normalise('nonsense').games.letters.level).toBe(START_LEVEL.letters)
  })
})

describe('what she finds hard', () => {
  it('weighs more after a miss, and settles again once it has been right a few times', () => {
    resetProgress()
    const fresh = itemWeight('n:7')
    recordItem('n:7', false)
    const steady = itemWeight('n:7')
    recordItem('n:7', true)
    expect(itemWeight('n:7')).toBeGreaterThan(fresh)
    recordItem('n:7', false)
    recordItem('n:7', false)
    expect(itemWeight('n:7')).toBe(steady)
    expect(getState().items['n:7']).toMatchObject({ seen: 4, missed: 1 })
  })

  it('follows nothing where a task has no single thing to follow', () => {
    resetProgress()
    recordItem(undefined, true)
    expect(getState().items).toEqual({})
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

  it('gives stars for a painting, and is glad about it, but no sticker', () => {
    const before = getState()
    const reward = finishRound('paint', { asked: 3, firstTry: 3, stars: 3, outcome: 'same' }, () => 0)
    expect(reward).toMatchObject({ earned: true, stars: 3, sticker: null, golden: false })
    expect(getState().stickers).toEqual(before.stickers)
    expect(getState().stars).toBe(before.stars + 3)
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

  it('eases the level back after a round with no sticker, so the next game is not out of reach', () => {
    resetProgress()
    setLevel('shop', 3)
    // Two right out of five: not bad enough to count as a hard round by itself, but no sticker.
    const reward = finishRound('shop', { asked: 5, firstTry: 2, stars: 2, outcome: 'same', earned: false }, () => 0)
    expect(reward.levelBefore).toBe(3)
    expect(reward.levelAfter).toBe(2)
    expect(getState().games.shop.wins).toBe(0)
    // With a sticker the level stays, or goes up.
    expect(finishRound('shop', { asked: 5, firstTry: 3, stars: 3, outcome: 'same' }, () => 0).levelAfter).toBe(2)
    expect(finishRound('shop', { asked: 5, firstTry: 5, stars: 5, outcome: 'up' }, () => 0).levelAfter).toBe(3)
    // It never goes below the first level.
    setLevel('shop', 1)
    expect(
      finishRound('shop', { asked: 5, firstTry: 2, stars: 2, outcome: 'same', earned: false }, () => 0).levelAfter,
    ).toBe(1)
  })
})

describe('the first round of a new game', () => {
  const hard = { asked: 5, firstTry: 0, stars: 0, outcome: 'down' as const, earned: false }

  it('wins its sticker even with a lot of help, and only the first', () => {
    resetProgress()
    const first = finishRound('shop', hard, () => 0)
    expect(first.earned).toBe(true)
    expect(first.sticker).not.toBeNull()
    // It was hard all the same: the next round starts with a tip.
    expect(getState().games.shop.stuck).toBe(1)
    const second = finishRound('shop', hard, () => 0)
    expect(second).toMatchObject({ earned: false, sticker: null, wild: false })
    expect(getState().games.shop.stuck).toBe(2)
  })

  it('wins nothing when it was only tapped through', () => {
    resetProgress()
    expect(finishRound('shop', { ...hard, wild: true }, () => 0)).toMatchObject({ earned: false, wild: true })
  })
})

describe('golden stickers', () => {
  const win = () => finishRound('numbers', { asked: 1, firstTry: 1, stars: 1, outcome: 'same' }, () => 0)

  it('come once the book is full, one for each round, until all of it is gold', () => {
    resetProgress()
    setState((s) => ({ ...s, stickers: STICKERS.slice(1) }))
    expect(win()).toMatchObject({ sticker: STICKERS[0], golden: false })
    expect(getState().golden).toEqual([])
    expect(win()).toMatchObject({ sticker: STICKERS[0], golden: true })
    expect(win()).toMatchObject({ sticker: STICKERS[1], golden: true })
    expect(getState().golden).toEqual(STICKERS.slice(0, 2))
    expect(getState().stickers).toHaveLength(STICKERS.length)
    setState((s) => ({ ...s, golden: STICKERS }))
    expect(win()).toMatchObject({ sticker: null, golden: false })
    resetProgress()
  })

  it('are only ever stickers that she has', () => {
    expect(normalise({ v: 2, stickers: ['dog'], golden: ['dog', 'dog', 'cat', 5] }).golden).toEqual(['dog'])
  })
})

describe("the player's name", () => {
  it('is the one the app is made for until another is typed in', () => {
    expect(playerName(defaultSave())).toBe(PLAYER_NAME)
    expect(playerName(normalise({ v: 2, profile: { name: '   ' } }))).toBe(PLAYER_NAME)
    expect(playerName(normalise({ v: 2, profile: { name: 'Mia' } }))).toBe('Mia')
  })
})

describe('scenes', () => {
  const won = (n: number): Save => ({ ...defaultSave(), stickers: STICKERS.slice(0, n) })

  it('open with the stickers she wins, and say so once', () => {
    expect(placeOpen(won(0), 'farm')).toBe(false)
    expect(placeOpen(won(1), 'farm')).toBe(true)
    expect(placeOpen(won(4), 'beach')).toBe(false)
    expect(placeOpen(won(5), 'beach')).toBe(true)
    expect([1, 2, 4, 5, 6, 12].map((n) => placeJustOpened(won(n)))).toEqual(['farm', null, null, 'beach', null, 'city'])
    const all = { ...won(5), settings: { ...won(5).settings, allOpen: true } }
    expect(placeOpen(all, 'space')).toBe(true)
    expect(placeJustOpened(all)).toBeNull()
  })

  it('are kept with the progress, and cleared with it', () => {
    resetProgress()
    finishRound('numbers', { asked: 1, firstTry: 1, stars: 1, outcome: 'same' }, () => 0)
    const [id] = getState().stickers
    setScene('farm', [{ id, x: 0.5, y: 0.7, size: 2, flip: false }])
    expect(normalise(JSON.parse(JSON.stringify(getState())))).toEqual(getState())
    // A sticker that is not hers is not in her scenes either.
    expect(normalise({ ...getState(), stickers: [] }).scenes).toEqual({})
    resetProgress()
    expect(getState().scenes).toEqual({})
  })

  it('are empty in a save from before there were any', () => {
    expect(normalise({ v: 2, stickers: ['dog'] }).scenes).toEqual({})
  })
})
