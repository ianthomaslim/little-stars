/**
 * What the games say. Rounds of every game are made at every level, and each
 * text that is spoken is counted, so that the recorded voice can be checked
 * (src/lib/recorded.test.ts) and new recordings planned.
 */
import { ALL_GAMES_SPOKEN, NOT_SPOKEN } from './spoken'
import { seededRng } from '../lib/random'
import { screens } from './screens'

export type Said = Map<string, number>

/** Everything said in `seeds` rounds of every level, with how often. */
export function said(seeds: number, from = 1): Said {
  const all: Said = new Map()
  const add = (text: string, times = 1) => all.set(text, (all.get(text) ?? 0) + times)
  const walk = (value: unknown, key: string) => {
    if (typeof value === 'string') {
      if (!NOT_SPOKEN.has(key) && /[a-z]/i.test(value) && !/[\u4e00-\u9fff]/.test(value)) add(value)
    } else if (Array.isArray(value)) for (const one of value) walk(one, key)
    else if (value && typeof value === 'object') for (const [name, one] of Object.entries(value)) walk(one, name)
  }
  for (const { levels, make } of ALL_GAMES_SPOKEN)
    for (let level = 1; level <= levels; level++)
      for (let seed = from; seed < from + seeds; seed++) walk(make(level, seededRng(seed * 7919 + level)), 'top')
  for (const text of screens(seeds, from)) add(text)
  return all
}
