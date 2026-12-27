/** Builds a round of questions for any of the quiz games. */
import { ROUND_LENGTH, type QuizGameId } from '../data/games'
import type { Rng } from '../lib/random'
import { bonds } from './bonds'
import { compare } from './compare'
import { letters } from './letters'
import { numbers } from './numbers'
import { oddone } from './oddone'
import { patterns } from './patterns'
import { shapes } from './shapes'
import { sums } from './sums'
import type { Generator, Question } from './types'

export const GENERATORS: Record<QuizGameId, Generator> = {
  numbers,
  bonds,
  sums,
  compare,
  shapes,
  patterns,
  oddone,
  letters,
}

export type RoundOptions = {
  rng: Rng
  voice: boolean
  weight: (itemKey: string) => number
}

/**
 * A round at the given level. The first question steps back one level as a
 * warm-up, so each round opens with something she can already do.
 */
export function makeRound(game: QuizGameId, level: number, options: RoundOptions, length = ROUND_LENGTH): Question[] {
  const generate = GENERATORS[game]
  const used = new Set<string>()
  const round: Question[] = []
  let last: string | null = null
  for (let i = 0; i < length; i++) {
    const questionLevel = i === 0 && level > 1 ? level - 1 : level
    let question = generate(questionLevel, { ...options, used, last })
    // Generators already avoid repeats where they can; this catches the rest.
    for (let attempt = 0; attempt < 12 && (used.has(question.topic) || question.topic === last); attempt++) {
      question = generate(questionLevel, { ...options, used, last })
    }
    used.add(question.topic)
    last = question.topic
    round.push(question)
  }
  return round
}
