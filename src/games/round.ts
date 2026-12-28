/**
 * What makes a round something to work out rather than tap through:
 * a question she needed help with comes back once, with its choices moved
 * about, and the sticker at the end is for answers she found by herself.
 */
import { shuffle, type Rng } from '../lib/random'
import type { Question } from './types'

/** A wrong answer tapped this soon after the choices wake up was not looked at first. */
export const RUSH_MS = 1000
/** This many hurried wrong taps in one round, and the round counts as guessing. */
export const RUSH_LIMIT = 3

/**
 * The same question with its choices shuffled afresh, so that where the
 * answer was last time says nothing about where it is now.
 */
export function movedAbout(question: Question, rng: Rng): Question {
  const order = shuffle(
    rng,
    question.choices.map((_, i) => i),
  )
  return { ...question, choices: order.map((i) => question.choices[i]), answer: order.indexOf(question.answer) }
}

/**
 * What a finished round has earned. A star for each question she answered by
 * herself, the first time or when it came back; the sticker for two in every
 * three. A round of hurried guesses earns neither, however many came out right.
 */
export function roundScore(
  asked: number,
  alone: number,
  hurried: number,
): { stars: number; earned: boolean; wild?: boolean } {
  if (hurried >= RUSH_LIMIT) return { stars: 0, earned: false, wild: true }
  return { stars: alone, earned: asked > 0 && alone >= Math.ceil((asked * 2) / 3) }
}
