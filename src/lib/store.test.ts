import { describe, expect, it } from 'vitest'
import {
  ALWAYS_OPEN,
  GAMES,
  GAME_IDS,
  HOME_PAGES,
  HOME_PAGE_SIZE,
  MAX_LEVEL,
  PATH,
  STAGES,
  START_LEVEL,
} from '../data/games'
import { STICKERS } from '../data/stickers'
import {
  PLAYER_NAME,
  defaultSave,
  finishRound,
  getState,
  homePageOf,
  itemWeight,
  lockedBy,
  nextToWin,
  pagesReached,
  normalise,
  placeJustOpened,
  placeOpen,
  playerName,
  recordItem,
  resetProgress,
  setLevel,
  setScene,
  setSetting,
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

describe("the player's name", () => {
  it('is the one the app is made for until another is typed in', () => {
    expect(playerName(defaultSave())).toBe(PLAYER_NAME)
    expect(playerName(normalise({ v: 2, profile: { name: '   ' } }))).toBe(PLAYER_NAME)
    expect(playerName(normalise({ v: 2, profile: { name: 'Mia' } }))).toBe('Mia')
  })
})

describe('games open one after another', () => {
  const won = (save: Save, ...ids: (typeof GAME_IDS)[number][]): Save => {
    const games = { ...save.games }
    for (const id of ids) games[id] = { ...games[id], rounds: 1, wins: 1 }
    return { ...save, games }
  }

  it('shows five games of the path and painting on each page of the home screen', () => {
    expect(HOME_PAGES.flatMap((ids) => ids.filter((id) => !ALWAYS_OPEN.includes(id)))).toEqual(PATH)
    for (const ids of HOME_PAGES) {
      expect(ids.at(-1)).toBe('paint')
      expect(ids.length).toBeLessThanOrEqual(HOME_PAGE_SIZE + 1)
    }
    expect(PATH).toHaveLength(GAME_IDS.length - ALWAYS_OPEN.length)
    // The kindergarten games all come before the ones for the year after.
    expect(STAGES.flat()).toEqual([...GAME_IDS])
    expect(STAGES[1].every((id) => GAMES[id].stage === 2)).toBe(true)
    const firstLater = PATH.findIndex((id) => GAMES[id].stage === 2)
    expect(PATH.slice(firstLater).every((id) => GAMES[id].stage === 2)).toBe(true)
  })

  it('starts with only the first game and painting open', () => {
    const save = defaultSave()
    const open = GAME_IDS.filter((id) => lockedBy(save, id) === null)
    expect(open).toEqual([PATH[0], 'paint'])
    // Every locked game sends her to the one game there is to win.
    for (const id of PATH.slice(1)) expect(lockedBy(save, id)).toBe(PATH[0])
    expect(nextToWin(save)).toBe(PATH[0])
  })

  it('opens the next game with a win, all the way along', () => {
    let save = defaultSave()
    for (let i = 0; i < PATH.length - 1; i++) {
      expect(lockedBy(save, PATH[i + 1])).toBe(PATH[i])
      save = won(save, PATH[i])
      expect(lockedBy(save, PATH[i + 1])).toBeNull()
      expect(nextToWin(save)).toBe(PATH[i + 1])
    }
    expect(nextToWin(won(save, PATH.at(-1)!))).toBeNull()
  })

  it('does not open the next game for a round that was played but not won', () => {
    const save = defaultSave()
    const games = { ...save.games, [PATH[0]]: { ...save.games[PATH[0]], rounds: 3, wins: 0 } }
    expect(lockedBy({ ...save, games }, PATH[1])).toBe(PATH[0])
  })

  it('keeps open what was played before there were locks, and counts it as won', () => {
    const save = normalise({
      v: 2,
      games: { memory: { level: 3, rounds: 4, asked: 12, firstTry: 9, last: 1 }, sums: { level: 2, rounds: 1 } },
    })
    expect(save.games.memory.wins).toBe(1)
    expect(save.games.pop.wins).toBe(0)
    expect(lockedBy(save, 'memory')).toBeNull()
    expect(lockedBy(save, 'sums')).toBeNull()
    // The game after one she has played is open too; the rest still wait their turn.
    expect(lockedBy(save, PATH[PATH.indexOf('memory') + 1])).toBeNull()
    expect(lockedBy(save, 'feed')).toBe('pop')
    // A locked game points at the nearest open game before it, not back at the very first.
    expect(lockedBy(save, PATH[PATH.indexOf('memory') + 2])).toBe(PATH[PATH.indexOf('memory') + 1])
    expect(lockedBy(save, PATH[PATH.indexOf('memory') + 4])).toBe(PATH[PATH.indexOf('memory') + 1])
    expect(lockedBy(save, 'paint')).toBeNull()
  })

  it('shows a page of the home screen only once a game on it is open', () => {
    let save = defaultSave()
    expect(pagesReached(save)).toBe(1)
    save = won(save, ...PATH.slice(0, HOME_PAGE_SIZE - 1))
    expect(pagesReached(save)).toBe(1)
    // Winning the last game of a page opens the first of the next, and with it the page.
    save = won(save, PATH[HOME_PAGE_SIZE - 1])
    expect(pagesReached(save)).toBe(2)
    expect(homePageOf(PATH[HOME_PAGE_SIZE])).toBe(1)
    expect(homePageOf('paint')).toBe(0)
    // A game played before there were locks brings its page with it.
    expect(pagesReached(normalise({ v: 2, games: { bonds: { level: 2, rounds: 1 } } }))).toBe(homePageOf('bonds') + 1)
    expect(pagesReached({ ...defaultSave(), settings: { ...defaultSave().settings, allOpen: true } })).toBe(
      HOME_PAGES.length,
    )
  })

  it('opens everything when a grown-up says so', () => {
    const save = defaultSave()
    const all = { ...save, settings: { ...save.settings, allOpen: true } }
    expect(GAME_IDS.every((id) => lockedBy(all, id) === null)).toBe(true)
  })

  it('tells the end of a round which game it opened', () => {
    resetProgress()
    setSetting('allOpen', false)
    const round = { asked: 5, firstTry: 5, stars: 5, outcome: 'same' as const }
    const lost = finishRound(PATH[0], { ...round, earned: false }, () => 0)
    expect(lost.opened).toBeNull()
    expect(getState().games[PATH[0]].wins).toBe(0)
    const first = finishRound(PATH[0], round, () => 0)
    expect(first.opened).toBe(PATH[1])
    expect(getState().games[PATH[0]].wins).toBe(1)
    // A second win opens nothing new.
    expect(finishRound(PATH[0], round, () => 0).opened).toBeNull()
    expect(finishRound('paint', round, () => 0).opened).toBeNull()
    // Winning the last game of a page turns the home screen to the next page.
    expect(getState().settings.homePage).toBe(0)
    for (const id of PATH.slice(1, HOME_PAGE_SIZE)) finishRound(id, round, () => 0)
    expect(getState().settings.homePage).toBe(1)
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
    finishRound('paint', { asked: 1, firstTry: 1, stars: 1, outcome: 'same' }, () => 0)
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
