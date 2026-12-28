/**
 * Add and take away: pictures to count first, then number sentences with
 * counters in a ten frame, then number sentences on their own. The later
 * levels are in moresums.ts.
 */
import { COUNTABLES, countPhrase } from '../data/emoji'
import { pick, sample } from '../lib/random'
import { areOf, numberChoices, range } from './numerals'
import { choose } from './choose'
import { doubles, missingPart, takePastTen, threeNumbers, withTens } from './moresums'
import { yes } from './phrases'
import type { GenContext, Generator, Question } from './types'

type Pair = [number, number]

/** 3 + 4 and 4 + 3 are one fact to know; pictures and number sentences practise the same ones. */
const addKey = ([a, b]: Pair) => `add:${Math.min(a, b)}+${Math.max(a, b)}`
const takeKey = ([a, b]: Pair) => `take:${a}-${b}`

function addPictures(ctx: GenContext, maxTotal: number): Question {
  const minTotal = maxTotal > 5 ? 5 : 2
  const topic = ([a, b]: Pair) => `sum:${a}+${b}`
  const pairs: Pair[] = []
  for (const a of range(1, maxTotal - 1)) {
    for (const b of range(1, maxTotal - a)) {
      if (a + b >= minTotal) pairs.push([a, b])
    }
  }
  const [a, b] = choose(ctx, pairs, topic, addKey)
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
    itemKey: addKey([a, b]),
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
  const [total, gone] = choose(ctx, pairs, topic, takeKey)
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
    itemKey: takeKey([total, gone]),
    topic: topic([total, gone]),
  }
}

type Fact = { a: number; b: number; op: '+' | '-' }

const factTopic = ({ a, b, op }: Fact) => `sentence:${a}${op}${b}`
const factKey = ({ a, b, op }: Fact) => (op === '+' ? addKey([a, b]) : takeKey([a, b]))

/** Every number sentence of this kind within 10. */
function facts(op: '+' | '-'): Fact[] {
  return op === '+'
    ? range(1, 9).flatMap((a) =>
        range(1, 10 - a)
          .filter((b) => a + b >= 4)
          .map((b) => ({ a, b, op })),
      )
    : range(3, 10).flatMap((a) => range(1, a - 1).map((b) => ({ a, b, op })))
}

/** A written number sentence within 10: 4 + 3 = ? or 7 − 3 = ? */
function sentence(ctx: GenContext, pool: Fact[], counters: boolean): Question {
  const fact = choose(ctx, pool, factTopic, factKey)
  const { a, b, op } = fact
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
      : `${a} counters. ${areOf(b)} crossed out. Let's count the rest.`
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
    itemKey: factKey(fact),
    topic: factTopic(fact),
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
  const [a, b] = choose(ctx, pairs, topic, addKey)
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
    itemKey: addKey([a, b]),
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
      return sentence(ctx, facts('+'), true)
    case 6:
      return sentence(ctx, facts('-'), true)
    case 7:
      return sentence(ctx, [...facts('+'), ...facts('-')], false)
    case 8:
      return addPastTen(ctx)
    case 9:
      return takePastTen(ctx)
    case 10:
      return missingPart(ctx)
    case 11:
      return threeNumbers(ctx)
    case 12:
      return withTens(ctx, 'ones')
    case 13:
      return withTens(ctx, 'tens')
    default:
      return doubles(ctx)
  }
}
