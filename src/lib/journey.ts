/**
 * What comes next.
 *
 * She does not choose a game: the app does, one at a time, and the home
 * screen shows only that one (with painting and her stickers beside it).
 * Two things take turns. New games come in the order of the path, a few at
 * first and then further apart. In between come games she knows, so that
 * what was learned is met again just before it fades: soon after the first
 * time, then less and less often, and sooner for one that went badly or is
 * one of those that school builds on. That is also how the levels climb.
 *
 * A round that was not won is played again, a little easier. After a second
 * one she plays something she can do and then comes back to it; after a
 * fourth it is left for later, so that one hard game never blocks the way.
 * As long as there is nothing yet that she can do, she gets to know the next
 * ones of the path instead: two games over and over are no fun at all.
 */
import { CORE, MAX_LEVEL, PATH, SUBJECT, type GameId } from '../data/games'
import type { GameProgress } from './store'

export type Journey = {
  /** The games played, the latest first. Painting is not one of them: it is there whenever she likes. */
  recent: GameId[]
  /** Rounds played since a game last came up for the first time. */
  since: number
}

/** The part of the save this needs. */
export type Travelled = { games: Record<GameId, GameProgress>; journey: Journey }

/** How many of the latest rounds are remembered: more than it ever takes a game to come round again. */
export const REMEMBERED = 200

/** Rounds not won, one after another, before a game is left for later. */
export const LEAVE_AFTER = 4

/** So many games she meets at the beginning, also when she has needed help with all of them. */
const TASTES = 6

/** And how many rounds it is then left for. */
const LEFT_FOR = 12

/**
 * How many games she knows are played between two new ones, by how many she has met. Three of them only from the
 * fiftieth game on: from the thirtieth, she met the last game twenty rounds later and had learned no more by then.
 */
export function between(met: number): number {
  return met < 3 ? 0 : met < 10 ? 1 : met < 50 ? 2 : 3
}

/** After how many rounds a game should come back, by how often it has been won. */
const COMES_BACK = [3, 3, 6, 9, 14] as const
/**
 * With eighty games there are always some that are due. Reading, writing and numbers go before the others, twice as often:
 * measured over whole journeys, because at their top level they wait as long as any other.
 */
const CORE_WAITS = 0.25

export const isNew = (save: Travelled, game: GameId): boolean => save.games[game].rounds === 0

/** Rounds since the game was last played: 0 for the one just played. */
function roundsAgo({ journey }: Travelled, game: GameId): number {
  const at = journey.recent.indexOf(game)
  return at < 0 ? REMEMBERED : at
}

/** How much a game she knows is due: 1 is just in time. */
function due(save: Travelled, game: GameId): number {
  const { wins, went, level, stuck } = save.games[game]
  if (stuck >= LEAVE_AFTER) return roundsAgo(save, game) / LEFT_FOR
  let wait: number = COMES_BACK[Math.min(wins, COMES_BACK.length - 1)]
  if (went < 0.8) wait /= 2
  // At its top level it only has to be kept alive. Handwriting has no levels, and no top.
  if (level >= MAX_LEVEL[game] && MAX_LEVEL[game] > 1) wait *= 1.6
  else if (CORE.has(game) && wins > 1) wait *= CORE_WAITS
  const is = roundsAgo(save, game) / wait
  // The first time back matters most, so then it goes before all the others.
  if (is >= 1 && wins <= 1) return is + 2 * REMEMBERED
  // With so many games the ones that are hard could crowd out the rest: none waits much longer than twice round.
  const met = PATH.filter((id) => !isNew(save, id)).length
  return roundsAgo(save, game) >= 2 * met ? is + REMEMBERED : is
}

/** The game to play next. The same progress always gives the same answer, so what the home screen shows is what she gets. */
export function nextUp(save: Travelled): GameId {
  const { recent, since } = save.journey
  const last = recent.at(0)
  const stuck = (id: GameId) => save.games[id].stuck

  if (last && stuck(last) % 2 === 1 && stuck(last) < LEAVE_AFTER) return last
  const back = recent.slice(1, 5).find((id) => id !== last && stuck(id) > 0 && stuck(id) < LEAVE_AFTER)
  const met = PATH.filter((id) => !isNew(save, id))
  const fresh = PATH.find((id) => isNew(save, id))
  if (back) return fresh && met.length < TASTES && met.every((id) => stuck(id) > 0) ? fresh : back

  // Straight after hard rounds comes something she can do, not something new.
  const others = met.filter((id) => id !== last && (stuck(id) === 0 || stuck(id) >= LEAVE_AFTER))
  const breather = last !== undefined && stuck(last) > 0 && others.some((id) => stuck(id) === 0)
  if (fresh && since >= between(met.length) && !breather) return fresh

  // Another kind of thing than the last one if there is a choice: sums after sums is a long morning.
  const change = others.filter((id) => !last || SUBJECT[id] !== SUBJECT[last])
  let best = fresh ?? last ?? PATH[0]
  let most = -1
  for (const id of change.length > 0 ? change : others) {
    const is = due(save, id)
    if (is > most) [best, most] = [id, is]
  }
  return best
}

/** The journey after one more round. */
export function travelled(journey: Journey, game: GameId, first: boolean): Journey {
  return {
    recent: [game, ...journey.recent].slice(0, REMEMBERED),
    since: first ? 0 : journey.since + 1,
  }
}

/** For progress from before the app chose the games: the order they were last played in is all there is to go by. */
export function pastJourney(games: Record<GameId, GameProgress>): Journey {
  const played = PATH.filter((id) => games[id].rounds > 0).sort((a, b) => games[b].last - games[a].last)
  return { recent: played, since: between(PATH.length) }
}
