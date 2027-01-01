/** What a grown-up would like to see first: how far she is in each subject, and what goes well or needs more time. */
import { ALWAYS_THERE, GAME_IDS, MAX_LEVEL, SUBJECT, type GameId, type Subject } from '../data/games'
import type { GameProgress } from './store'

type Games = Record<GameId, GameProgress>

/** The subjects as a grown-up would call them. */
export const AREAS: readonly { name: string; subjects: readonly Subject[] }[] = [
  { name: 'English', subjects: ['english'] },
  { name: 'Maths', subjects: ['maths'] },
  { name: 'Thinking and puzzles', subjects: ['thinking'] },
  { name: 'The world around us', subjects: ['world'] },
  { name: 'Mandarin', subjects: ['chinese', 'writing'] },
  { name: 'Bahasa Indonesia', subjects: ['bahasa'] },
  { name: 'Music', subjects: ['music'] },
]

const ON_THE_WAY = GAME_IDS.filter((id) => !ALWAYS_THERE.includes(id))

export type Area = {
  name: string
  games: number
  met: number
  /** Of all the levels there are, from 0 to 1. */ done: number
}

export function areas(games: Games): Area[] {
  return AREAS.map(({ name, subjects }) => {
    const ids = ON_THE_WAY.filter((id) => subjects.includes(SUBJECT[id]))
    const met = ids.filter((id) => games[id].rounds > 0)
    const reached = met.reduce((sum, id) => sum + Math.min(games[id].level, MAX_LEVEL[id]), 0)
    return {
      name,
      games: ids.length,
      met: met.length,
      done: reached / ids.reduce((sum, id) => sum + MAX_LEVEL[id], 0),
    }
  })
}

const DAY = 24 * 60 * 60 * 1000
/** What she has played in the last seven days, the latest first. */
export const lately = (games: Games, now: number): GameId[] =>
  GAME_IDS.filter((id) => games[id].last > now - 7 * DAY).sort((a, b) => games[b].last - games[a].last)

const MOST = 3
/** What went well the last time, and what has not worked out yet: the latest first. */
export function going(games: Games): { well: GameId[]; slow: GameId[] } {
  const played = ON_THE_WAY.filter((id) => games[id].rounds > 0).sort((a, b) => games[b].last - games[a].last)
  return {
    well: played.filter((id) => games[id].stuck === 0 && games[id].rounds > 1 && games[id].went >= 0.8).slice(0, MOST),
    slow: played.filter((id) => games[id].stuck > 0).slice(0, MOST),
  }
}
