/** Numbers: counting, reading numerals to 20, number order and adding with pictures. */
import { COUNTABLES, countPhrase, emojiPlural } from '../data/emoji'
import { pick, pickWeighted, sample, shuffle, type Rng } from '../lib/random'
import { freshPool, yes } from './phrases'
import { glyph, type Choice, type GenContext, type Generator, type Question } from './types'

function range(min: number, max: number): number[] {
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}

/** Numerals that are often muddled when read. */
const CONFUSED: Record<number, number[]> = {
  1: [7],
  2: [5],
  3: [8],
  5: [2],
  6: [9],
  7: [1],
  8: [3],
  9: [6],
  12: [20],
  20: [12],
}

/** The right number plus nearby wrong ones, shuffled. */
function numberChoices(
  rng: Rng,
  right: number,
  count: number,
  min: number,
  max: number,
  extra: number[] = [],
): { choices: Choice[]; answer: number } {
  const near = [right - 1, right + 1, right - 2, right + 2].filter((n) => n >= min && n <= max)
  const wide = range(min, max).filter((n) => n !== right && !near.includes(n))
  const wrong: number[] = []
  for (const n of [...shuffle(rng, extra), ...shuffle(rng, near), ...shuffle(rng, wide)]) {
    if (wrong.length === count - 1) break
    if (n !== right && n >= min && n <= max && !wrong.includes(n)) wrong.push(n)
  }
  const numbers = shuffle(rng, [right, ...wrong])
  return {
    choices: numbers.map((n) => ({ key: String(n), visual: glyph(String(n)), wrongSay: `That is the number ${n}.` })),
    answer: numbers.indexOf(right),
  }
}

function pickNumber(ctx: GenContext, numbers: number[], topic: (n: number) => string): number {
  return pickWeighted(ctx.rng, freshPool(numbers, topic, ctx.used, ctx.last), (n) => ctx.weight(`n:${n}`))
}

function countThings(ctx: GenContext, min: number, max: number): Question {
  const topic = (n: number) => `count:${n}`
  const n = pickNumber(ctx, range(min, max), topic)
  const item = pick(ctx.rng, COUNTABLES)
  const { choices, answer } = numberChoices(ctx.rng, n, 3, 1, Math.max(max, 3))
  return {
    text: `How many ${emojiPlural(item)}?`,
    say: `How many ${emojiPlural(item)} can you count?`,
    stimulus: { kind: 'count', item, count: n },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${countPhrase(n, item)}.`,
    itemKey: `n:${n}`,
    topic: topic(n),
  }
}

function findNumber(ctx: GenContext, min: number, max: number): Question {
  const topic = (n: number) => `number:${n}`
  const n = pickNumber(ctx, range(min, max), topic)
  // "Fifteen" and "five" sound alike, so offer the matching small number too.
  const extra = [...(CONFUSED[n] ?? []), ...(n > 10 ? [n - 10] : [])]
  const { choices, answer } = numberChoices(ctx.rng, n, 4, n > 10 ? 1 : min, max, extra)
  return {
    text: ctx.voice ? 'Listen! Find the number' : 'Find the same number',
    say: `Find the number ${n}.`,
    stimulus: ctx.voice ? { kind: 'none' } : { kind: 'visual', visual: glyph(String(n)) },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} That is the number ${n}.`,
    itemKey: `n:${n}`,
    topic: topic(n),
  }
}

function whatComesNext(ctx: GenContext): Question {
  const topic = (n: number) => `next:${n}`
  // Mostly within 10, sometimes reaching into the teens.
  const max = ctx.rng() < 0.3 ? 20 : 10
  const next = pickNumber(ctx, range(4, max), topic)
  const shown = [next - 3, next - 2, next - 1]
  // Wrong answers sit just after the row or before it starts: never a number already showing.
  const wrong = sample(ctx.rng, [next + 1, next + 2, next + 3, ...(next - 4 >= 1 ? [next - 4] : [])], 2)
  const numbers = shuffle(ctx.rng, [next, ...wrong])
  return {
    text: 'What number comes next?',
    say: `${shown.join(', ')}. What number comes next?`,
    stimulus: { kind: 'sequence', items: [...shown.map((n) => glyph(String(n))), null] },
    choices: numbers.map((n) => ({ key: String(n), visual: glyph(String(n)), wrongSay: `That is the number ${n}.` })),
    answer: numbers.indexOf(next),
    correctSay: `${yes(ctx.rng)} ${shown.join(', ')}, ${next}.`,
    itemKey: `n:${next}`,
    topic: topic(next),
  }
}

function addPictures(ctx: GenContext, maxTotal: number): Question {
  const minTotal = maxTotal > 5 ? 4 : 2
  const topic = (pair: [number, number]) => `sum:${pair[0]}+${pair[1]}`
  const pairs: [number, number][] = []
  for (let a = 1; a < maxTotal; a++) {
    for (let b = 1; a + b <= maxTotal; b++) {
      if (a + b >= minTotal) pairs.push([a, b])
    }
  }
  const [a, b] = pick(ctx.rng, freshPool(pairs, topic, ctx.used, ctx.last))
  const total = a + b
  const item = pick(ctx.rng, COUNTABLES)
  const { choices, answer } = numberChoices(ctx.rng, total, 3, 1, maxTotal + 1)
  return {
    text: 'How many altogether?',
    say: `${countPhrase(a, item)}, and ${b} more. How many altogether?`,
    stimulus: { kind: 'sum', item, a, b },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${a} and ${b} makes ${total}.`,
    itemKey: `n:${total}`,
    topic: topic([a, b]),
  }
}

export const numbers: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return countThings(ctx, 1, 3)
    case 2:
      return countThings(ctx, 1, 5)
    case 3:
      return countThings(ctx, 3, 10)
    case 4:
      return findNumber(ctx, 1, 10)
    case 5:
      return findNumber(ctx, 11, 20)
    case 6:
      return whatComesNext(ctx)
    case 7:
      return addPictures(ctx, 5)
    default:
      return addPictures(ctx, 10)
  }
}
