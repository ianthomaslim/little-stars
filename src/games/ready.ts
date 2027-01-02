/**
 * When a level may be left behind.
 *
 * One good round is enough to go up a level when the levels are about an
 * idea: a child who can pay 13 can pay 14. Letters, numbers and words are
 * different, because each has to be learned by itself. Six good answers out
 * of 26 letters say nothing about the other twenty, and once a game has gone
 * on to something else it does not ask about them again. So a level that is
 * the last to ask about such things keeps her until she has met most of
 * them. The rest come back a question at a time later on (see `lookBack`).
 */
import { MAX_LEVEL, QUIZ_GAME_IDS, type GameId, type QuizGameId } from '../data/games'
import { evenly, oneByOne } from '../lib/adapt'
import { seededRng } from '../lib/random'
import type { ItemStat } from '../lib/store'
import { makeAngklungRound } from './angklung'
import { makeBrushRound } from './brush'
import { makeBusRound } from './bus'
import { makeDragonRound } from './dragon'
import { makeDrumRound } from './drums'
import { makePizzaRound } from './pizza'
import { makeSleepyRound } from './sleepy'
import { makeSaysRound } from './says'
import { makeTopsyRound } from './topsy'
import { makeTwinsRound } from './twins'
import { makeVanRound } from './van'
import { makeFogRound } from './fog'
import { makeFishRound } from './fishing'
import { makeTreasureMap } from './harta'
import { makeRound } from './index'
import { makeLanternRound } from './lanterns'
import { makeMarketRound } from './market'
import { makeMolesRound } from './moles'
import { makePopRound } from './pop'
import { makeSateRound } from './sate'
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
import { makeWordRound } from './words'

/** How much of a level she has to have met: two things in three, and never more than `ENOUGH`. */
const MOST = 2 / 3
const ENOUGH = 18

/** Rounds looked at to find out what a level asks about: enough for 40 words, five at a time. */
const SAMPLES = 60

/** What has been found so far, and in how many rounds of the sample. */
type Search = { looked: number; things: Set<string> }
const searches = new Map<string, Search>()

/** Looks at one more round. False when there is nothing left to look at. */
function lookOn(game: GameId, level: number): boolean {
  const id = `${game}:${level}`
  const search = searches.get(id) ?? { looked: 0, things: new Set() }
  searches.set(id, search)
  if (search.looked >= SAMPLES) return false
  search.looked++
  for (const key of roundKeys(game, level, search.looked)) if (key && oneByOne(key)) search.things.add(key)
  return true
}

/** The letters, numbers, words and characters a level asks about. Empty for a level about an idea. */
export function thingsAt(game: GameId, level: number): readonly string[] {
  while (lookOn(game, level));
  return [...searches.get(`${game}:${level}`)!.things]
}

/** One small step, a few milliseconds long, and time to draw before the next. */
const STEP_MS = 80

/**
 * Works out a little at a time what this level and the next one ask about, while she plays: all at once would hold up
 * the end of the round for more than a second on a slow tablet. Returns how to stop.
 */
export function lookAhead(game: GameId, level: number): () => void {
  if (level >= MAX_LEVEL[game]) return () => {}
  const timer = setInterval(() => {
    if (!lookOn(game, level) && !lookOn(game, level + 1)) clearInterval(timer)
  }, STEP_MS)
  return () => clearInterval(timer)
}

function roundKeys(game: GameId, level: number, seed: number): (string | undefined)[] {
  const rng = seededRng(seed)
  if (game === 'pop') return makePopRound(level, rng).map((target) => target.key)
  if (game === 'fishing') return makeFishRound(level, rng).map((target) => target.key)
  if (game === 'bus') return makeBusRound(level, rng).map((task) => task.key)
  if (game === 'lanterns') return makeLanternRound(level, rng).map((target) => target.key)
  if (game === 'dragon') return makeDragonRound(level, rng).map((task) => task.key)
  if (game === 'brush') return makeBrushRound(level, rng).map((task) => task.key)
  if (game === 'angklung') return makeAngklungRound(level, rng).map((task) => task.key)
  if (game === 'satay') return makeSateRound(level, rng).map((task) => task.key)
  if (game === 'treasure') return makeTreasureMap(level, rng).clues.map((clue) => clue.key)
  if (game === 'words') return makeWordRound(level, rng).map((spelling) => spelling.key)
  if (game === 'tones') return makeToneRound(level, rng).map((task) => task.key)
  if (game === 'race') return makeRaceRound(level, rng).map((task) => task.key)
  if (game === 'juice') return makeJuiceRound(level, rng).map((task) => task.key)
  if (game === 'film') return makeFilmRound(level, rng).map((task) => task.key)
  if (game === 'sheet') return makeSheetRound(level, rng).map((task) => task.key)
  if (game === 'bins') return makeBinsRound(level, rng).map((task) => task.key)
  if (game === 'photos') return makePhotoRound(level, rng, evenly).map((task) => task.key)
  if (game === 'eggs') return makeEggsRound(level, rng).map((task) => task.key)
  if (game === 'lunch') return makeLunchRound(level, rng).map((task) => task.key)
  if (game === 'fireflies') return makeFireflyRound(level, rng).map((task) => task.key)
  if (game === 'wheel') return makeWheelRound(level, rng).map((task) => task.key)
  if (game === 'tour') return makeTourRound(level, rng).map((task) => task.key)
  if (game === 'crossing') return makeRoadRound(level, rng).map((task) => task.key)
  if (game === 'castle') return makeCastleRound(level, rng).map((task) => task.key)
  if (game === 'helpers') return makeHelpersRound(level, rng).map((task) => task.key)
  if (game === 'mixer') return makeMixerRound(level, rng).map((task) => task.key)
  if (game === 'snacks') return makeSnackRound(level, rng).map((task) => task.key)
  if (game === 'camp') return makeCampRound(level, rng).map((task) => task.key)
  if (game === 'parade') return makeParadeRound(level, rng).map((task) => task.key)
  if (game === 'tv') return makeTvRound(level, rng).map((task) => task.key)
  if (game === 'market') return makeMarketRound(level, rng).map((task) => task.key)
  if (game === 'topsy') return makeTopsyRound(level, rng).map((task) => task.key)
  if (game === 'twins') return makeTwinsRound(level, rng).map((task) => task.key)
  if (game === 'says') return makeSaysRound(level, rng).map((task) => task.key)
  if (game === 'van') return makeVanRound(level, rng).map((task) => task.key)
  if (game === 'sleepy') return makeSleepyRound(level, rng).map((task) => task.key)
  if (game === 'pizza') return makePizzaRound(level, rng).map((task) => task.key)
  if (game === 'drums') return makeDrumRound(level, rng).map((task) => task.key)
  if (game === 'fog') return makeFogRound(level, rng).map((task) => task.key)
  if (game === 'moles') return makeMolesRound(level, rng).map((task) => task.key)
  if (!(QUIZ_GAME_IDS as readonly string[]).includes(game)) return []
  // The first question is a warm-up from the level below.
  return makeRound(game as QuizGameId, level, { rng, voice: true, weight: evenly })
    .slice(1)
    .map((question) => question.itemKey)
}

/** True when she has met enough of what only this level, and none above it, will ask about. */
export function readyToGoUp(game: GameId, level: number, items: Record<string, ItemStat>): boolean {
  if (level >= MAX_LEVEL[game]) return true
  const next = new Set(thingsAt(game, level + 1))
  const leaving = thingsAt(game, level).filter((key) => !next.has(key))
  const met = leaving.filter((key) => (items[key]?.seen ?? 0) > 0).length
  return met >= Math.min(ENOUGH, leaving.length * MOST)
}
