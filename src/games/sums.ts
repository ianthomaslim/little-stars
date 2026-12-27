/**
 * Add and take away: pictures to count first, then number sentences with
 * counters in a ten frame, then number sentences on their own.
 */
import { COUNTABLES, countPhrase } from '../data/emoji'
import { pick, sample } from '../lib/random'
import { numberChoices, range } from './numerals'
import { freshPool, yes } from './phrases'
import type { GenContext, Generator, Question } from './types'

type Pair = [number, number]

function addPictures(ctx: GenContext, maxTotal: number): Question {
  const minTotal = maxTotal > 5 ? 5 : 2
  const topic = ([a, b]: Pair) => `sum:${a}+${b}`
  const pairs: Pair[] = []
  for (const a of range(1, maxTotal - 1)) {
    for (const b of range(1, maxTotal - a)) {
      if (a + b >= minTotal) pairs.push([a, b])
    }
  }
  const [a, b] = pick(ctx.rng, freshPool(pairs, topic, ctx.used, ctx.last))
  const total = a + b
  const item = pick(ctx.rng, COUNTABLES)
  const { choices, answer } = numberChoices(ctx.rng, total, 3, 1, maxTotal + 1)
  return {
    kind: 'add-pictures',
    text: 'How many altogether?',
    say: `${countPhrase(a, item)}, and ${b} more. How many altogether? Tap the number.`,
    hint: 'Count them all.',
    coach: {
      intro: "Let's count them all.",
      count: range(0, total - 1),
      reveal: `${a} and ${b} make ${total}. Tap the number ${total}.`,
    },
    stimulus: { kind: 'sum', item, a, b },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${a} and ${b} make ${total}.`,
    topic: topic([a, b]),
  }
}

function takePictures(ctx: GenContext, maxTotal: number): Question {
  const minTotal = maxTotal > 5 ? 5 : 2
  const topic = ([total, gone]: Pair) => `take:${total}-${gone}`
  const pairs: Pair[] = []
  for (const total of range(minTotal, maxTotal)) {
    for (const gone of range(1, total - 1)) pairs.push([total, gone])
  }
  const [total, gone] = pick(ctx.rng, freshPool(pairs, topic, ctx.used, ctx.last))
  const left = total - gone
  const item = pick(ctx.rng, COUNTABLES)
  const tempting = [total, gone].filter((n) => n !== left)
  const { choices, answer } = numberChoices(ctx.rng, left, 3, 1, maxTotal, sample(ctx.rng, tempting, 1))
  return {
    kind: 'take-pictures',
    text: 'How many are left?',
    say: `${countPhrase(total, item)}. ${gone} ${gone === 1 ? 'goes' : 'go'} away. How many are left? Tap the number.`,
    hint: 'Count the ones that are not crossed out.',
    coach: {
      intro: "Let's count the ones that are left.",
      count: range(0, left - 1),
      reveal: `${total} take away ${gone} leaves ${left}. Tap the number ${left}.`,
    },
    stimulus: { kind: 'takeaway', item, total, gone },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${total} take away ${gone} leaves ${left}.`,
    topic: topic([total, gone]),
  }
}

/** A written number sentence within 10: 4 + 3 = ? or 7 − 3 = ? */
function sentence(ctx: GenContext, op: '+' | '-', counters: boolean): Question {
  const topic = ([a, b]: Pair) => `sentence:${a}${op}${b}`
  const pairs: Pair[] = []
  if (op === '+') {
    for (const a of range(1, 9)) {
      for (const b of range(1, 10 - a)) {
        if (a + b >= 4) pairs.push([a, b])
      }
    }
  } else {
    for (const a of range(3, 10)) {
      for (const b of range(1, a - 1)) pairs.push([a, b])
    }
  }
  const [a, b] = pick(ctx.rng, freshPool(pairs, topic, ctx.used, ctx.last))
  const result = op === '+' ? a + b : a - b
  const tempting = [a, b].filter((n) => n !== result)
  const { choices, answer } = numberChoices(ctx.rng, result, counters ? 3 : 4, 1, 10, sample(ctx.rng, tempting, 1))
  const spoken = op === '+' ? `${a} plus ${b}` : `${a} take away ${b}`
  const hint =
    op === '+'
      ? counters
        ? 'Count all the counters.'
        : `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)} more.`
      : counters
        ? 'Count the counters that are not crossed out.'
        : `Start at ${a} and count back ${b}.`
  const intro =
    op === '+'
      ? `${a} red and ${b} blue. Let's count them all.`
      : `${a} counters. ${b} are crossed out. Let's count the rest.`
  return {
    kind: op === '+' ? 'add-sentence' : 'take-sentence',
    text: `${a} ${op === '+' ? '+' : '−'} ${b} = ?`,
    say: op === '+' ? `${spoken}. How many is that? Tap the number.` : `${spoken}. How many are left? Tap the number.`,
    hint,
    coach: {
      ...(counters ? { intro, count: range(0, result - 1) } : {}),
      reveal: `${spoken} equals ${result}. Tap the number ${result}.`,
    },
    stimulus: { kind: 'equation', a, b, op, counters },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${spoken} equals ${result}.`,
    topic: topic([a, b]),
  }
}

/** Adding past ten: the counters fill one ten frame and spill into the next. */
function addPastTen(ctx: GenContext): Question {
  const topic = ([a, b]: Pair) => `sentence:${a}+${b}`
  const pairs: Pair[] = []
  for (const a of range(6, 9)) {
    for (const b of range(2, 9)) {
      if (a + b >= 11 && a + b <= 18) pairs.push([a, b])
    }
  }
  const [a, b] = pick(ctx.rng, freshPool(pairs, topic, ctx.used, ctx.last))
  const total = a + b
  const { choices, answer } = numberChoices(ctx.rng, total, 4, 10, 20)
  return {
    kind: 'add-past-ten',
    text: `${a} + ${b} = ?`,
    say: `${a} plus ${b}. One frame is full: that is ten. How many altogether? Tap the number.`,
    hint: 'One full frame is ten. Count on from ten.',
    coach: {
      intro: "One frame is full. That is ten. Let's count on from ten.",
      given: range(0, 9),
      count: range(10, total - 1),
      reveal: `Ten and ${total - 10} make ${total}. So ${a} plus ${b} equals ${total}. Tap the number ${total}.`,
    },
    stimulus: { kind: 'equation', a, b, op: '+', counters: true },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${a} plus ${b} equals ${total}.`,
    topic: topic([a, b]),
  }
}

export const sums: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return addPictures(ctx, 5)
    case 2:
      return addPictures(ctx, 10)
    case 3:
      return takePictures(ctx, 5)
    case 4:
      return takePictures(ctx, 10)
    case 5:
      return sentence(ctx, '+', true)
    case 6:
      return sentence(ctx, '-', true)
    case 7:
      return sentence(ctx, ctx.rng() < 0.5 ? '+' : '-', false)
    default:
      return addPastTen(ctx)
  }
}
