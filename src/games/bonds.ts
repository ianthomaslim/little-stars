/**
 * Number bonds: a whole number and the two parts that make it ("5 is 2 and 3").
 * Counters come first, in two colours to count, and then numbers only: once
 * to ten, and then again to twenty. The last levels are bonds of tens, and
 * the adding and taking away that come out of one bond.
 */
import { sample, shuffle } from '../lib/random'
import { choose } from './choose'
import { areOf, numberChoices, numeralChoices, placesFull, range, wrongFrom } from './numerals'
import { yes } from './phrases'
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
  const [a, b] = choose(ctx, pairs, topic, ([x, y]) => `bond:${x + y}`)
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
        intro: `${placesFull(a)}. Let's count the empty ones.`,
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
      ? `${whole} counters. ${areOf(known)} ${knownColour}. How many are ${colour}? Tap the number.`
      : `${whole} is ${known} and how many more? Tap the number.`,
    hint: withCounters ? `Count the ${colour} counters.` : `Start at ${known} and count up to ${whole}.`,
    coach: {
      ...(withCounters
        ? {
            intro: `${areOf(known)} ${knownColour}. Let's count the ${colour} ones.`,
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

type Pair = [number, number]

/** Bonds of 11 to 20, with both parts no more than ten: the counters fill one ten frame and part of the next. */
const TO_TWENTY: Pair[] = range(11, 20).flatMap((whole) => range(whole - 10, 10).map((a): Pair => [a, whole - a]))

/**
 * A bond of 11 to 20. With counters she can count them all; without them she
 * works it out, and they come when she needs help, with empty places for
 * the part that is missing.
 */
function bondToTwenty(ctx: GenContext, withCounters: boolean): Question {
  const topic = ([a, b]: Pair) => `bond:${a}+${b}`
  const [a, b] = choose(ctx, TO_TWENTY, topic, ([x, y]) => `bond:${x + y}`)
  const whole = a + b
  const common = { itemKey: `bond:${whole}`, topic: topic([a, b]) }
  const near = (n: number) => [...shuffle(ctx.rng, [n - 1, n + 1]), ...shuffle(ctx.rng, [n - 2, n + 2])]

  if (ctx.rng() < 0.4) {
    const both = { kind: 'bond' as const, a, b, missing: 'whole' as const, counters: 'both' as const }
    return {
      ...common,
      kind: withCounters ? 'bond-whole-20' : 'bond-whole-20-numbers',
      text: `${a} and ${b} make ?`,
      say: withCounters
        ? `${a} red and ${b} blue. How many altogether? Tap the number.`
        : `${a} and ${b} make what number? Tap it.`,
      hint: withCounters
        ? 'One full frame is ten. Count on from ten.'
        : `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)} more.`,
      coach: {
        intro: "One full frame is ten. Let's count on from ten.",
        given: range(0, 9),
        count: range(10, whole - 1),
        reveal: `${a} and ${b} make ${whole}. Tap the number ${whole}.`,
      },
      stimulus: withCounters ? both : { ...both, counters: 'none' },
      aid: withCounters ? undefined : both,
      ...numeralChoices(ctx.rng, whole, wrongFrom(whole, 3, 1, 20, near(whole))),
      correctSay: `${yes(ctx.rng)} ${a} and ${b} make ${whole}.`,
    }
  }

  const missing = ctx.rng() < 0.6 ? 'b' : 'a'
  const value = missing === 'a' ? a : b
  const known = missing === 'a' ? b : a
  const colour = missing === 'a' ? 'red' : 'blue'
  const knownColour = missing === 'a' ? 'blue' : 'red'
  const shown = { kind: 'bond' as const, a, b, missing: missing as 'a' | 'b' }
  return {
    ...common,
    kind: withCounters ? 'bond-part-20' : 'bond-part-20-numbers',
    text: missing === 'a' ? `${whole} is ? and ${b}` : `${whole} is ${a} and ?`,
    say: withCounters
      ? `${whole} counters. ${areOf(known)} ${knownColour}. How many are ${colour}? Tap the number.`
      : `${whole} is ${known} and how many more? Tap the number.`,
    hint: withCounters ? `Count the ${colour} counters.` : `Start at ${known} and count up to ${whole}.`,
    coach: withCounters
      ? {
          intro: `${areOf(known)} ${knownColour}. Let's count the ${colour} ones.`,
          count: missing === 'a' ? range(0, a - 1) : range(a, whole - 1),
          reveal: `${whole} is ${a} and ${b}. Tap the number ${value}.`,
        }
      : {
          intro: `${placesFull(known)}. Let's count the empty ones.`,
          count: range(known, whole - 1),
          reveal: `${whole} is ${a} and ${b}. Tap the number ${value}.`,
        },
    stimulus: { ...shown, counters: withCounters ? 'both' : 'none' },
    aid: withCounters ? undefined : { ...shown, counters: 'first' },
    ...numeralChoices(
      ctx.rng,
      value,
      wrongFrom(value, 3, 1, 20, [...shuffle(ctx.rng, [whole, known, whole - 10]).slice(0, 1), ...near(value)]),
    ),
    correctSay: `${yes(ctx.rng)} ${whole} is ${a} and ${b}.`,
  }
}

const tensOf = (n: number) => `${n / 10} ${n === 10 ? 'ten' : 'tens'}`

/** Bonds of tens. Those of 100 come up twice as often as the others. */
const TENS: Pair[] = [50, 60, 70, 80, 90, 100, 100].flatMap((whole) =>
  range(1, whole / 10 - 1).map((t): Pair => [t * 10, whole - t * 10]),
)

function bondOfTens(ctx: GenContext): Question {
  const topic = ([a, b]: Pair) => `bond:${a}+${b}`
  const [a, b] = choose(ctx, TENS, topic, ([x, y]) => `bond:${x + y}`)
  const whole = a + b
  const missing = ctx.rng() < 0.6 ? 'b' : 'a'
  const value = missing === 'a' ? a : b
  const known = missing === 'a' ? b : a
  const wrong = wrongFrom(value, 3, 10, 100, [
    ...shuffle(ctx.rng, [value - 10, value + 10]),
    known,
    whole,
    value + 20,
    value - 20,
  ])
  return {
    kind: 'bond-tens',
    text: missing === 'a' ? `${whole} is ? and ${b}` : `${whole} is ${a} and ?`,
    say: `${whole} is ${known} and how many more? Tap the number.`,
    hint: `${tensOf(known)}, and how many more make ${tensOf(whole)}?`,
    coach: {
      intro: `${known} is ${tensOf(known)}. Let's count the missing tens.`,
      count: range(known / 10, whole / 10 - 1),
      reveal: `${whole} is ${a} and ${b}. Tap the number ${value}.`,
    },
    stimulus: { kind: 'bond', a, b, missing, counters: 'none' },
    aid: { kind: 'bond', a, b, missing, counters: 'tens' },
    ...numeralChoices(ctx.rng, value, wrong),
    correctSay: `${yes(ctx.rng)} ${whole} is ${a} and ${b}.`,
    itemKey: `bond:${whole}`,
    topic: topic([a, b]),
  }
}

/** What the bond is used for: to take the second part away, or the first, or to add the parts the other way round. */
type Fact = { a: number; b: number; ask: 'take b' | 'take a' | 'add' }

/** One family of facts: 3 and 4 make 7, so 7 take away 4 is 3. The bond with its three numbers stays in sight. */
function factFamily(ctx: GenContext): Question {
  const topic = ({ a, b }: Fact) => `family:${Math.min(a, b)}+${Math.max(a, b)}`
  const key = ({ ask }: Fact) => (ask === 'add' ? 'family:add' : 'family:take')
  const pairs = range(6, 18).flatMap((whole) =>
    range(Math.max(2, whole - 10), Math.min(10, whole - 2)).map((a): Pair => [a, whole - a]),
  )
  const facts = (['take b', 'take a', 'add'] as const).map((ask): Fact => {
    const fresh = pairs.filter(([a, b]) => a !== b && !ctx.used.has(topic({ a, b, ask })))
    const [a, b] = shuffle(ctx.rng, fresh)[0]
    return { a, b, ask }
  })
  const fact = choose(ctx, facts, topic, key)
  const { a, b, ask } = fact
  const whole = a + b
  const red = { count: a, look: 'red' as const, gone: ask === 'take a' }
  const blue = { count: b, look: 'blue' as const, gone: ask === 'take b' }
  const [first, op, second, right] =
    ask === 'add' ? [b, '+', a, whole] : ask === 'take b' ? [whole, '−', b, a] : [whole, '−', a, b]
  const sentence = `${first} ${op === '+' ? 'plus' : 'take away'} ${second}`
  const shown = { kind: 'family' as const, a, b, tokens: [first, op, second, '=', right].map(String), gap: 4 }
  const count = ask === 'add' ? range(0, whole - 1) : ask === 'take b' ? range(0, a - 1) : range(a, whole - 1)
  return {
    kind: ask === 'add' ? 'family-add' : 'family-take',
    text: `${first} ${op} ${second} = ?`,
    say: `${a} and ${b} make ${whole}. So what is ${sentence}? Tap the number.`,
    hint:
      ask === 'add'
        ? 'They are the same two parts, the other way round.'
        : `Take the part with ${second} away. Which part is left?`,
    coach: {
      intro: ask === 'add' ? `${a} and ${b} make ${whole}.` : `${whole} is ${a} and ${b}. The ${second} go away.`,
      // Past ten the first ten count straight away.
      given: ask === 'add' && whole > 10 ? range(0, 9) : [],
      count: ask === 'add' && whole > 10 ? range(10, whole - 1) : count,
      reveal: `${sentence} equals ${right}. Tap the number ${right}.`,
    },
    stimulus: shown,
    aid: { ...shown, under: { kind: 'counters', groups: [red, blue], frames: true } },
    // All three numbers of the bond are there to choose from: she has to know which one is asked for.
    ...numeralChoices(ctx.rng, right, wrongFrom(right, 3, 1, 20, [a, b, whole, right + 1])),
    correctSay: `${yes(ctx.rng)} ${sentence} equals ${right}.`,
    itemKey: key(fact),
    topic: topic(fact),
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
    case 6:
      return bond(ctx, { min: 4, max: 10, missing: 'either', counters: 'none' })
    case 7:
      return bondToTwenty(ctx, true)
    case 8:
      return bondToTwenty(ctx, false)
    case 9:
      return bondOfTens(ctx)
    default:
      return factFamily(ctx)
  }
}
