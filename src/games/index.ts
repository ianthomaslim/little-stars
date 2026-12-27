/** Builds a round of questions for any of the quiz games. */
import { ROUND_LENGTH, type QuizGameId } from '../data/games'
import { isNew, isShaky, oneByOne, type Weigh } from '../lib/adapt'
import type { Rng } from '../lib/random'
import { bonds } from './bonds'
import { compare } from './compare'
import { letters } from './letters'
import { numbers } from './numbers'
import { oddone } from './oddone'
import { patterns } from './patterns'
import { shapes } from './shapes'
import { sums } from './sums'
import type { GenContext, Generator, Question } from './types'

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
  /** How much to favour each item: this is what makes a round follow what she finds hard. */
  weight: Weigh
}

/** Every other question goes to something shaky, if there is anything. */
const PRACTICE_TURNS = [1, 3, 5]
/** One of them goes back to an earlier level first, when something there is still shaky or was never met. */
const LOOK_BACK = 3
/** The last may come back to something shaky from earlier in the round, when there is no other. */
const AGAIN = 5

/**
 * A question from an earlier level: about something that is still shaky, from
 * the nearest level that has one, or else about a letter or a number that
 * never came up while she was there.
 */
function lookBack(generate: Generator, level: number, ctx: GenContext): Question | null {
  let missed: Question | null = null
  for (let from = level - 1; from >= 1; from--) {
    // A level that asks more than one kind of question may need a few goes to come to the shaky one.
    for (let attempt = 0; attempt < 4; attempt++) {
      const question = generate(from, ctx)
      if (ctx.used.has(question.topic)) continue
      const weight = ctx.weight(question.itemKey)
      if (isShaky(weight)) return question
      if (isNew(weight) && oneByOne(question.itemKey)) missed ??= question
    }
  }
  return missed
}

/** An opening question from the level below; from further down when all that level asks about is shaky. */
function warmUp(generate: Generator, level: number, ctx: GenContext): Question {
  for (let from = level - 1; from >= 1; from--) {
    const question = generate(from, ctx)
    if (!isShaky(ctx.weight(question.itemKey))) return question
  }
  return generate(Math.max(1, level - 1), ctx)
}

/**
 * A round at the given level. The first question steps back a level as a
 * warm-up, so each round opens with something she can already do. After that
 * what she finds hard takes turns with the rest, so it gets half a round at most.
 */
export function makeRound(game: QuizGameId, level: number, options: RoundOptions, length = ROUND_LENGTH): Question[] {
  const generate = GENERATORS[game]
  const used = new Set<string>()
  const round: Question[] = []
  let last: string | null = null
  for (let i = 0; i < length; i++) {
    const practice = PRACTICE_TURNS.includes(i)
    const ctx: GenContext = { ...options, practice, again: i === AGAIN, used, last }
    const repeats = (q: Question) =>
      q.topic === last || (used.has(q.topic) && !(ctx.again && isShaky(options.weight(q.itemKey))))
    let question =
      i === 0
        ? warmUp(generate, level, ctx)
        : ((i === LOOK_BACK ? lookBack(generate, level, ctx) : null) ?? generate(level, ctx))
    // Generators already avoid repeats where they can; this catches the rest.
    for (let attempt = 0; attempt < 12 && repeats(question); attempt++) {
      question = generate(level, ctx)
    }
    used.add(question.topic)
    last = question.topic
    round.push(question)
  }
  return round
}
