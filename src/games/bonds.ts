/**
 * Number bonds: a whole number and the two parts that make it ("5 is 2 and 3").
 * Counters come first, in two colours to count; the last level is numbers only.
 */
import { pickWeighted, sample } from '../lib/random'
import { numberChoices, range } from './numerals'
import { freshPool, yes } from './phrases'
import type { GenContext, Generator, Question } from './types'

type Options = {
  /** The smallest and largest whole. */
  min: number
  max: number
  missing: 'whole' | 'part' | 'either'
  /** Counters for both parts, for the first part only (with empty places to fill), or none. */
  counters: 'both' | 'first' | 'none'
}

function bond(ctx: GenContext, o: Options): Question {
  const pairs: [number, number][] = []
  for (const whole of range(o.min, o.max)) {
    for (const a of range(1, whole - 1)) pairs.push([a, whole - a])
  }
  const topic = ([a, b]: [number, number]) => `bond:${a}+${b}`
  const [a, b] = pickWeighted(ctx.rng, freshPool(pairs, topic, ctx.used, ctx.last), ([x, y]) =>
    ctx.weight(`bond:${x + y}`),
  )
  const whole = a + b
  const findWhole = o.missing === 'whole' || (o.missing === 'either' && ctx.rng() < 0.4)
  const withCounters = o.counters !== 'none'
  const common = { itemKey: `bond:${whole}`, topic: topic([a, b]) }

  if (findWhole) {
    // One wrong answer is a number already on screen; the other is a near miss.
    const { choices, answer } = numberChoices(ctx.rng, whole, 3, 1, o.max + 1, sample(ctx.rng, [a, b], 1))
    return {
      ...common,
      kind: 'bond-whole',
      text: `${a} and ${b} make ?`,
      say: withCounters
        ? `${a} red and ${b} blue. How many altogether? Tap the number.`
        : `${a} and ${b} make what number? Tap it.`,
      hint: withCounters
        ? 'Count all the counters.'
        : `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)} more.`,
      coach: {
        ...(withCounters ? { intro: "Let's count all the counters.", count: range(0, whole - 1) } : {}),
        reveal: `${a} and ${b} make ${whole}. Tap the number ${whole}.`,
      },
      stimulus: { kind: 'bond', a, b, missing: 'whole', counters: o.counters },
      choices,
      answer,
      correctSay: `${yes(ctx.rng)} ${a} and ${b} make ${whole}.`,
    }
  }

  // With only the first part shown as counters, the missing part is always the second.
  const missing = o.counters === 'first' || ctx.rng() < 0.6 ? 'b' : 'a'
  const value = missing === 'a' ? a : b
  const known = missing === 'a' ? b : a
  const tempting = [whole, known].filter((n) => n !== value)
  const { choices, answer } = numberChoices(ctx.rng, value, 3, 1, o.max, sample(ctx.rng, tempting, 1))
  const colour = missing === 'a' ? 'red' : 'blue'
  const knownColour = missing === 'a' ? 'blue' : 'red'

  if (o.counters === 'first') {
    return {
      ...common,
      kind: 'make-ten',
      text: `${a} and ? make ${whole}`,
      say: `${a} and how many more make ${whole}? Tap the number.`,
      hint: 'Count the empty places.',
      coach: {
        intro: `${a} places are full. Let's count the empty ones.`,
        count: range(a, whole - 1),
        reveal: `${a} and ${b} make ${whole}. Tap the number ${b}.`,
      },
      stimulus: { kind: 'bond', a, b, missing: 'b', counters: 'first' },
      choices,
      answer,
      correctSay: `${yes(ctx.rng)} ${a} and ${b} make ${whole}.`,
    }
  }

  return {
    ...common,
    kind: 'bond-part',
    text: missing === 'a' ? `${whole} is ? and ${b}` : `${whole} is ${a} and ?`,
    say: withCounters
      ? `${whole} counters. ${known} are ${knownColour}. How many are ${colour}? Tap the number.`
      : `${whole} is ${known} and how many more? Tap the number.`,
    hint: withCounters ? `Count the ${colour} counters.` : `Start at ${known} and count up to ${whole}.`,
    coach: {
      ...(withCounters
        ? {
            intro: `${known} are ${knownColour}. Let's count the ${colour} ones.`,
            count: missing === 'a' ? range(0, a - 1) : range(a, whole - 1),
          }
        : {}),
      reveal: `${whole} is ${a} and ${b}. Tap the number ${value}.`,
    },
    stimulus: { kind: 'bond', a, b, missing, counters: o.counters },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${whole} is ${a} and ${b}.`,
  }
}

export const bonds: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return bond(ctx, { min: 2, max: 5, missing: 'whole', counters: 'both' })
    case 2:
      return bond(ctx, { min: 3, max: 5, missing: 'part', counters: 'both' })
    case 3:
      return bond(ctx, { min: 6, max: 10, missing: 'whole', counters: 'both' })
    case 4:
      return bond(ctx, { min: 6, max: 10, missing: 'part', counters: 'both' })
    case 5:
      return bond(ctx, { min: 10, max: 10, missing: 'part', counters: 'first' })
    default:
      return bond(ctx, { min: 4, max: 10, missing: 'either', counters: 'none' })
  }
}
