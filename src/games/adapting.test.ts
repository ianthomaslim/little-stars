/** Every game follows what she finds hard: checked the same way for all of them. */
import { describe, expect, it } from 'vitest'
import { GAMES, QUIZ_GAME_IDS, type GameId } from '../data/games'
import { evenly, type Weigh } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng, type Rng } from '../lib/random'
import { makeClockRound } from './clock'
import { makeOrders } from './feed'
import { makeAngklungRound } from './angklung'
import { makeBagRound } from './bag'
import { makeGardenRound } from './ladybird'
import { makeBridgeRound } from './bridge'
import { makeBrushRound } from './brush'
import { makeBusRound } from './bus'
import { makeTreasureMap } from './harta'
import { makeHideRound } from './hide'
import { makeSateRound } from './sate'
import { makeDetectiveRound } from './detective'
import { makeDragonRound } from './dragon'
import { makeFishRound } from './fishing'
import { makeFriendsRound } from './friends'
import { makeHopRound } from './hop'
import { makeRound } from './index'
import { makeSpyRound } from './ispy'
import { buildDeck } from './memory'
import { makeLabRound } from './lab'
import { makeMarketRound } from './market'
import { makeDrumRound } from './drums'
import { makePizzaRound } from './pizza'
import { makeSleepyRound } from './sleepy'
import { makeSaysRound } from './says'
import { makeTopsyRound } from './topsy'
import { makeTwinsRound } from './twins'
import { makePulauRound } from './pulau'
import { makePostRound } from './post'
import { makeJuiceRound } from './juice'
import { makeFilmRound } from './film'
import { makeCastleRound } from './castle'
import { makeRoadRound } from './road'
import { makeTourRound } from './tour'
import { makeWheelRound } from './wheel'
import { makeEggsRound } from './eggs'
import { makeFireflyRound } from './fireflies'
import { makeLunchRound } from './lunch'
import { makeBinsRound } from './bins'
import { makePhotoRound } from './photos'
import { makeSheetRound } from './sheet'
import { makeHelpersRound } from './helpers'
import { makeMixerRound } from './mixer'
import { makeSnackRound } from './snacks'
import { makeCampRound } from './camp'
import { makeParadeRound } from './parade'
import { makeRaceRound } from './race'
import { makeToneRound } from './tones'
import { makeTvRound } from './tv'
import { makeWarungRound } from './warung'
import { makeVanRound } from './van'
import { makeFogRound } from './fog'
import { makeMazeRound } from './maze'
import { makeMolesRound } from './moles'
import { makeLanternRound } from './lanterns'
import { makeParty } from './party'
import { makeStories } from './peekaboo'
import { makePopRound, makeSumRound } from './pop'
import { makePuppetRound } from './puppets'
import { makeStoryRound } from './story'
import { makeRobotRound } from './robot'
import { makeSeesawRound } from './seesaw'
import { makePicnics } from './share'
import { makeSales } from './shop'
import { makeSquaresRound } from './squares'
import { makeWizardRound } from './wizard'
import { makeWordRound } from './words'

type Keys = (string | undefined)[]

/** What a round of each game asks about, in order. */
const ROUNDS: Partial<Record<GameId, (level: number, rng: Rng, weigh: Weigh) => Keys>> = {
  pop: (level, rng, weigh) => makePopRound(level, rng, true, weigh).map((t) => t.key),
  sumpop: (level, rng, weigh) => makeSumRound(level, rng, weigh).map((t) => t.key),
  feed: (level, rng, weigh) => makeOrders(level, rng, weigh).map((t) => t.key),
  ispy: (level, rng, weigh) => makeSpyRound(level, rng, true, weigh).map((t) => t.key),
  fishing: (level, rng, weigh) => makeFishRound(level, rng, true, weigh).map((t) => t.key),
  robot: (level, rng, weigh) => makeRobotRound(level, rng, true, weigh).map((t) => t.key),
  wizard: (level, rng, weigh) => makeWizardRound(level, rng, true, weigh).map((t) => t.key),
  sleepy: (level, rng, weigh) => makeSleepyRound(level, rng, weigh).map((t) => t.key),
  van: (level, rng, weigh) => makeVanRound(level, rng, weigh).map((t) => t.key),
  topsy: (level, rng, weigh) => makeTopsyRound(level, rng, weigh).map((t) => t.key),
  says: (level, rng, weigh) => makeSaysRound(level, rng, weigh).map((t) => t.key),
  pizza: (level, rng, weigh) => makePizzaRound(level, rng, weigh).map((t) => t.key),
  drums: (level, rng, weigh) => makeDrumRound(level, rng, weigh).map((t) => t.key),
  fog: (level, rng, weigh) => makeFogRound(level, rng, true, weigh).map((t) => t.key),
  maze: (level, rng, weigh) => makeMazeRound(level, rng, weigh).map((t) => t.key),
  moles: (level, rng, weigh) => makeMolesRound(level, rng, true, weigh).map((t) => t.key),
  bus: (level, rng, weigh) => makeBusRound(level, rng, weigh).map((t) => t.key),
  hide: (level, rng, weigh) => makeHideRound(level, rng, weigh).map((t) => t.key),
  friends: (level, rng, weigh) => makeFriendsRound(level, rng, weigh).map((t) => t.key),
  lab: (level, rng, weigh) => makeLabRound(level, rng, weigh).map((t) => t.key),
  lanterns: (level, rng, weigh) => makeLanternRound(level, rng, weigh).map((t) => t.key),
  twins: (level, rng, weigh) => makeTwinsRound(level, rng, weigh).map((t) => t.key),
  detective: (level, rng, weigh) => makeDetectiveRound(level, rng, weigh).map((t) => t.key),
  market: (level, rng, weigh) => makeMarketRound(level, rng, weigh).map((t) => t.key),
  dragon: (level, rng, weigh) => makeDragonRound(level, rng, weigh).map((t) => t.key),
  brush: (level, rng, weigh) => makeBrushRound(level, rng, weigh).map((t) => t.key),
  angklung: (level, rng, weigh) => makeAngklungRound(level, rng, weigh).map((t) => t.key),
  satay: (level, rng, weigh) => makeSateRound(level, rng, weigh).map((t) => t.key),
  pulau: (level, rng, weigh) => makePulauRound(level, rng, weigh).map((t) => t.key),
  post: (level, rng, weigh) => makePostRound(level, rng, weigh).map((t) => t.key),
  tones: (level, rng, weigh) => makeToneRound(level, rng, weigh).map((t) => t.key),
  race: (level, rng, weigh) => makeRaceRound(level, rng, weigh).map((t) => t.key),
  juice: (level, rng, weigh) => makeJuiceRound(level, rng, weigh).map((t) => t.key),
  film: (level, rng, weigh) => makeFilmRound(level, rng, weigh).map((t) => t.key),
  sheet: (level, rng, weigh) => makeSheetRound(level, rng, weigh).map((t) => t.key),
  bins: (level, rng, weigh) => makeBinsRound(level, rng, weigh).map((t) => t.key),
  photos: (level, rng, weigh) => makePhotoRound(level, rng, weigh).map((t) => t.key),
  eggs: (level, rng, weigh) => makeEggsRound(level, rng, weigh).map((t) => t.key),
  lunch: (level, rng, weigh) => makeLunchRound(level, rng, weigh).map((t) => t.key),
  fireflies: (level, rng, weigh) => makeFireflyRound(level, rng, weigh).map((t) => t.key),
  wheel: (level, rng, weigh) => makeWheelRound(level, rng, weigh).map((t) => t.key),
  tour: (level, rng, weigh) => makeTourRound(level, rng, weigh).map((t) => t.key),
  crossing: (level, rng, weigh) => makeRoadRound(level, rng, weigh).map((t) => t.key),
  castle: (level, rng, weigh) => makeCastleRound(level, rng, weigh).map((t) => t.key),
  helpers: (level, rng, weigh) => makeHelpersRound(level, rng, weigh).map((t) => t.key),
  mixer: (level, rng, weigh) => makeMixerRound(level, rng, weigh).map((t) => t.key),
  snacks: (level, rng, weigh) => makeSnackRound(level, rng, weigh).map((t) => t.key),
  camp: (level, rng, weigh) => makeCampRound(level, rng, weigh).map((t) => t.key),
  parade: (level, rng, weigh) => makeParadeRound(level, rng, weigh).map((t) => t.key),
  tv: (level, rng, weigh) => makeTvRound(level, rng, weigh).map((t) => t.key),
  warung: (level, rng, weigh) => makeWarungRound(level, rng, weigh).map((t) => t.key),
  treasure: (level, rng, weigh) => makeTreasureMap(level, rng, weigh).clues.map((c) => c.key),
  party: (level, rng, weigh) => makeParty(level, rng, weigh).questions.map((q) => q.key),
  peekaboo: (level, rng, weigh) => makeStories(level, rng, weigh).map((story) => story.key),
  story: (level, rng, weigh) =>
    makeStoryRound(level, rng, weigh).flatMap(({ guess, jobs }) => (guess ? [guess, ...jobs] : jobs).map((j) => j.key)),
  ladybird: (level, rng, weigh) => makeGardenRound(level, rng, weigh).map((g) => g.key),
  bag: (level, rng, weigh) => makeBagRound(level, rng, weigh).map((b) => b.key),
  bridge: (level, rng, weigh) => makeBridgeRound(level, rng, weigh).map((b) => b.key),
  seesaw: (level, rng, weigh) => makeSeesawRound(level, rng, weigh).map((t) => t.key),
  squares: (level, rng, weigh) => makeSquaresRound(level, rng, weigh).map((h) => h.key),
  hop: (level, rng, weigh) => makeHopRound(level, rng, weigh).map((t) => t.key),
  puppets: (level, rng, weigh) => makePuppetRound(level, rng, true, weigh).flatMap((t) => (t.key ? [t.key] : [])),
  words: (level, rng, weigh) => makeWordRound(level, rng, true, weigh).map((t) => t.key),
  shop: (level, rng, weigh) => makeSales(level, rng, weigh).map((t) => t.key),
  share: (level, rng, weigh) => makePicnics(level, rng, weigh).map((t) => t.key),
  clock: (level, rng, weigh) => makeClockRound(level, rng, weigh).map((t) => t.key),
}
for (const game of QUIZ_GAME_IDS) {
  ROUNDS[game] = (level, rng, weight) => makeRound(game, level, { rng, voice: true, weight }).map((q) => q.itemKey)
}

const GAMES_CHECKED = Object.keys(ROUNDS) as GameId[]
/** A story is asked about in the order it is told, and some of its questions come every time. */
const IN_STORY_ORDER: GameId[] = ['story']
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1)
const quiz = (game: GameId) => (QUIZ_GAME_IDS as readonly string[]).includes(game)
const levelsOf = (game: GameId) => GAMES[game].levels.map((_, i) => i + 1)
const shakyIn =
  (keys: readonly string[]): Weigh =>
  (key) =>
    keys.includes(key) ? 4 : 1

/** Everything a level asks about when nothing is favoured; in the question games without the warm-up. */
function keysOf(game: GameId, level: number): string[] {
  const all = SEEDS.flatMap((seed) => ROUNDS[game]!(level, seededRng(seed), evenly).slice(quiz(game) ? 1 : 0))
  return [...new Set(all.filter((k): k is string => k !== undefined))]
}

describe.each(GAMES_CHECKED)('%s', (game) => {
  it('has words a grown-up can read for everything it follows', () => {
    for (const level of levelsOf(game)) {
      for (const key of keysOf(game, level)) {
        const label = itemLabel(key)
        expect(label).not.toBe(key)
        expect(label).not.toMatch(/undefined|NaN|:$/)
      }
    }
  })

  it.each(levelsOf(game))('level %i brings one shaky thing into every round, and not first', (level) => {
    const keys = keysOf(game, level)
    // Feed Munch asks for two kinds at once on one level, with nothing single to follow.
    if (keys.length < 2) return
    for (const shaky of [keys[0], keys[Math.floor(keys.length / 2)], keys[keys.length - 1]]) {
      let missing = 0
      let first = 0
      for (const seed of SEEDS) {
        const round = ROUNDS[game]!(level, seededRng(seed), shakyIn([shaky]))
        if (!round.includes(shaky)) missing++
        if (round[0] === shaky) first++
      }
      // Two kinds of question share the last level of Numbers, so a round there may now and then miss it.
      expect(missing, shaky).toBeLessThanOrEqual(2)
      if (!IN_STORY_ORDER.includes(game)) expect(first, shaky).toBe(0)
    }
  })

  it('gives what is shaky half of a round at most, however much of it there is', () => {
    for (const level of levelsOf(game)) {
      const keys = keysOf(game, level)
      if (keys.length < 7 || IN_STORY_ORDER.includes(game)) continue
      const shaky = keys.slice(0, keys.length - 4)
      let hard = 0
      let asked = 0
      for (const seed of SEEDS) {
        const round = ROUNDS[game]!(level, seededRng(seed), shakyIn(shaky))
        hard += round.filter((k) => k && shaky.includes(k)).length
        asked += round.length
      }
      expect(hard / asked).toBeGreaterThan(0.3)
      expect(hard / asked).toBeLessThan(0.55)
    }
  })

  it('still makes full rounds when everything is shaky', () => {
    for (const level of levelsOf(game)) {
      const usual = ROUNDS[game]!(level, seededRng(1), evenly).length
      for (const seed of SEEDS) expect(ROUNDS[game]!(level, seededRng(seed), () => 6)).toHaveLength(usual)
    }
  })
})

describe('going back for what is still shaky', () => {
  const inRounds = (game: GameId, level: number, key: string) =>
    SEEDS.filter((seed) => ROUNDS[game]!(level, seededRng(seed), shakyIn([key])).includes(key)).length

  it('asks about something from an earlier level that this one no longer asks', () => {
    // Capitals while on small letters, sums with pictures while on counters, colours while on shapes.
    expect(inRounds('letters', 5, 'L:Q')).toBe(SEEDS.length)
    expect(inRounds('shapes', 4, 'c:brown')).toBe(SEEDS.length)
    expect(inRounds('numbers', 9, 'place:last')).toBe(SEEDS.length)
    expect(inRounds('hop', 5, 'hop:-1')).toBe(SEEDS.length)
    expect(inRounds('words', 9, 'word:owl')).toBe(SEEDS.length)
    expect(inRounds('shop', 4, 'pay:13')).toBe(SEEDS.length)
    expect(inRounds('share', 4, 'share:6/2')).toBe(SEEDS.length)
    expect(inRounds('clock', 6, 'clock:30')).toBe(SEEDS.length)
  })

  it('asks about a lone shaky thing twice in a round of questions, with others in between', () => {
    for (const seed of SEEDS) {
      const round = ROUNDS.letters!(5, seededRng(seed), shakyIn(['l:g']))
      expect(round.map((k) => k === 'l:g')).toEqual([false, true, false, false, false, true])
    }
  })

  it('never goes ahead to something a later level brings', () => {
    expect(inRounds('letters', 2, 'l:q')).toBe(0)
    expect(inRounds('words', 2, 'word:tiger')).toBe(0)
    expect(inRounds('shop', 1, 'pay:45')).toBe(0)
    expect(inRounds('hop', 2, 'hop:10')).toBe(0)
  })
})

describe('memory', () => {
  it('deals the letters and numbers that are shaky in the other games', () => {
    for (const seed of SEEDS) {
      const pairs = (level: number, key: string) =>
        buildDeck(level, seededRng(seed), shakyIn([key])).map((card) => card.pair)
      expect(pairs(5, 'l:g')).toContain('G')
      expect(pairs(5, 'L:R')).toContain('R')
      expect(pairs(6, 'n:8')).toContain('8')
      expect(pairs(6, 'n:8')).toHaveLength(12)
    }
  })
})
