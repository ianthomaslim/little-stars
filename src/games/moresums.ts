/**
 * Sums that need more than counting: past ten, with a number missing in the
 * middle, with three numbers, with tens and ones, and doubles. The number
 * sentence stands alone; the counters or the sticks of ten come out with the
 * first hint.
 */
import { shuffle } from '../lib/random'
import { blockPlaces, blocksOf } from './blocks'
import { choose } from './choose'
import { areOf, numberChoices, numeralChoices, placesFull, range, swapped, wrongFrom } from './numerals'
import { yes } from './phrases'
import type { Counters, GenContext, Question, Stimulus, Under } from './types'

type Pair = [number, number]

const addKey = ([a, b]: Pair) => `add:${Math.min(a, b)}+${Math.max(a, b)}`

/** "4 plus 5", "9 take away 4". */
const spoken = (a: number | string, op: '+' | '−', b: number | string) =>
  `${a} ${op === '+' ? 'plus' : 'take away'} ${b}`

/** The sentence by itself, and with something under it to work it out. */
function sentences(tokens: (number | string)[], gap: number, under: Under): { stimulus: Stimulus; aid: Stimulus } {
  const stimulus = { kind: 'sentence' as const, tokens: tokens.map(String), gap }
  return { stimulus, aid: { ...stimulus, under } }
}

/** Taking away past ten: what goes away empties the second frame and then part of the first. */
export function takePastTen(ctx: GenContext): Question {
  const topic = ([a, b]: Pair) => `sentence:${a}-${b}`
  const pairs = range(11, 18).flatMap((a) =>
    range(2, 9)
      .filter((b) => a - b < 10)
      .map((b): Pair => [a, b]),
  )
  const [a, b] = choose(ctx, pairs, topic, ([x, y]) => `take:${x}-${y}`)
  const result = a - b
  const ones = a - 10
  // Taking the smaller digit from the larger one, whichever way round they are, is the mistake to look out for.
  const { choices, answer } = numberChoices(ctx.rng, result, 4, 1, 12, b === ones ? [] : [10 + b - ones])
  return {
    kind: 'take-past-ten',
    text: `${a} − ${b} = ?`,
    say: `${spoken(a, '−', b)}. How many are left? Tap the number.`,
    hint: 'Count the counters that are not crossed out.',
    coach: {
      intro:
        b === ones
          ? `Take away ${ones}. Let's count the rest.`
          : `Take away ${ones}, and 10 are left. Then take away ${b - ones} more.`,
      count: range(0, result - 1),
      reveal: `${spoken(a, '−', b)} equals ${result}. Tap the number ${result}.`,
    },
    stimulus: { kind: 'equation', a, b, op: '-', counters: true },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${spoken(a, '−', b)} equals ${result}.`,
    itemKey: `take:${a}-${b}`,
    topic: topic([a, b]),
  }
}

/** Which number is missing: 4 + ? = 9, ? + 5 = 9, 9 − ? = 5 or ? − 4 = 5. */
type Missing = { way: 'second' | 'first' | 'taken' | 'start'; a: number; b: number }

/** One number of the sentence is missing, and it is not the answer at the end. */
export function missingPart(ctx: GenContext): Question {
  const topic = ({ way, a, b }: Missing) => `missing:${way}:${a}:${b}`
  const key = ({ way }: Missing) => `blank:${way}`
  // One of each kind to choose from, so that all four come up. The larger number is a + b.
  const pairs = range(1, 8).flatMap((a) => range(1, 9 - a + 1).map((b): Pair => [a, b]))
  const one = (way: Missing['way']): Missing => {
    const [a, b] = shuffle(
      ctx.rng,
      pairs.filter(([x, y]) => x + y >= 4 && !ctx.used.has(topic({ way, a: x, b: y }))),
    )[0]
    return { way, a, b }
  }
  const asked = choose(ctx, [one('second'), one('first'), one('taken'), one('start')], topic, key)
  const { way, a, b } = asked
  const whole = a + b
  const adding = way === 'second' || way === 'first'
  const op = adding ? '+' : '−'
  // The sentence with any number in the place of the missing one, to say what a wrong answer would make.
  const with_ = (x: number): [number, number] =>
    way === 'second' ? [a, x] : way === 'first' ? [x, b] : way === 'taken' ? [whole, x] : [x, b]
  const result = (x: number) => (adding ? with_(x)[0] + with_(x)[1] : with_(x)[0] - with_(x)[1])
  const right = way === 'second' ? b : way === 'first' ? a : way === 'taken' ? b : whole
  const gap = way === 'second' || way === 'taken' ? 2 : 0
  const [first, second] = with_(right)
  const known = gap === 0 ? second : first

  const red = (count: number, token?: number): Counters => ({ count, look: 'red', token })
  const blue = (count: number, token?: number): Counters => ({ count, look: 'blue', token })
  const empty = (count: number): Counters => ({ count, look: 'empty' })
  const groups =
    way === 'second'
      ? [red(a, 0), empty(b)]
      : way === 'first'
        ? [empty(a), blue(b, 2)]
        : way === 'taken'
          ? [red(a, 4), empty(b)]
          : [red(a, 4), blue(b, 2)]
  const ask = {
    second: `${a} plus what number equals ${whole}?`,
    first: `What number plus ${b} equals ${whole}?`,
    taken: `${whole} take away what number equals ${a}?`,
    start: `What number take away ${b} equals ${a}?`,
  }[way]
  const help = {
    second: {
      hint: 'Count the empty places.',
      intro: `${placesFull(a)}. Let's count the empty ones.`,
      count: range(a, whole - 1),
    },
    first: {
      hint: 'Count the empty places.',
      intro: `${placesFull(b)}. Let's count the empty ones.`,
      count: range(0, a - 1),
    },
    taken: {
      hint: `${areOf(a)} left. Count the empty places.`,
      intro: `${areOf(a)} left. Let's count the ones that went away.`,
      count: range(a, whole - 1),
    },
    start: {
      hint: `Put the ${b} back. Count them all.`,
      intro: `Let's put the ${b} back, and count them all.`,
      count: range(0, whole - 1),
    },
  }[way]
  // A number that is already there, or for ? − 4 = 5 the answer to 5 − 4.
  const tempting = shuffle(ctx.rng, way === 'start' ? [Math.abs(a - b), a, b] : [whole, known])
  const near = shuffle(ctx.rng, [right - 1, right + 1])
  const wrong = wrongFrom(right, 3, 1, 10, [
    ...tempting.slice(0, 2),
    ...near,
    right - 2,
    right + 2,
    right - 3,
    right + 3,
  ])
  const { choices, answer } = numeralChoices(ctx.rng, right, wrong)
  return {
    kind: `missing-${way}`,
    text: `${gap === 0 ? '?' : first} ${op} ${gap === 2 ? '?' : second} = ${result(right)}`,
    say: `${ask} Tap it.`,
    hint: help.hint,
    coach: {
      intro: help.intro,
      count: help.count,
      reveal: `${spoken(first, op, second)} equals ${result(right)}. Tap the number ${right}.`,
    },
    ...sentences([first, op, second, '=', result(right)], gap, { kind: 'counters', groups, frames: false }),
    // A wrong answer is tried out: "4 plus 3 equals 7."
    choices: choices.map((c) => {
      const x = Number(c.key)
      const makes = result(x)
      return { ...c, wrongSay: makes > 0 ? `${spoken(with_(x)[0], op, with_(x)[1])} equals ${makes}.` : c.wrongSay }
    }),
    answer,
    correctSay: `${yes(ctx.rng)} ${spoken(first, op, second)} equals ${result(right)}.`,
    itemKey: key(asked),
    topic: topic(asked),
  }
}

type Three = { row: [number, number, number]; ten: boolean }

/** Three numbers in the order they are written. In half of them two make ten, not always the first two. */
const THREES: Three[] = [
  ...range(1, 9).flatMap((x) =>
    range(1, 7).flatMap((z): Three[] =>
      [0, 1, 2].map((at) => {
        const row: number[] = [x, 10 - x]
        row.splice(at, 0, z)
        return { row: row as Three['row'], ten: true }
      }),
    ),
  ),
  ...range(1, 5).flatMap((a) =>
    range(1, 5).flatMap((b) =>
      range(1, 5)
        .filter((c) => a + b + c >= 5 && a + b + c <= 9)
        .map((c): Three => ({ row: [a, b, c], ten: false })),
    ),
  ),
]

const LOOKS = ['red', 'blue', 'green'] as const

export function threeNumbers(ctx: GenContext): Question {
  const topic = ({ row }: Three) => `three:${row.join('+')}`
  const key = ({ ten }: Three) => `three:${ten ? 'ten' : 'small'}`
  const one = (ten: boolean) =>
    shuffle(
      ctx.rng,
      THREES.filter((t) => t.ten === ten && !ctx.used.has(topic(t))),
    )[0]
  const asked = choose(ctx, [one(true), one(false)], topic, key)
  const { row, ten } = asked
  const total = row[0] + row[1] + row[2]
  // The two to start with: the ones that make ten, or the first two.
  const [i, j] = ten
    ? (
        [
          [0, 1],
          [1, 2],
          [0, 2],
        ] as Pair[]
      ).find(([x, y]) => row[x] + row[y] === 10)!
    : [0, 1]
  const last = 3 - i - j
  const pair = row[i] + row[j]
  const both = `${row[i]} and ${row[j]} make ${pair}.`
  const wrong = wrongFrom(total, 3, 2, 20, [
    ...shuffle(ctx.rng, [row[0] + row[1], row[1] + row[2]]).slice(0, 1),
    ...shuffle(ctx.rng, [total - 1, total + 1, total + 2, total - 2]),
  ])
  const sum = `${row[0]} plus ${row[1]} plus ${row[2]}`
  return {
    kind: ten ? 'three-ten' : 'three-small',
    text: `${row.join(' + ')} = ?`,
    say: `${sum}. How many is that? Tap the number.`,
    hint: ten ? `${both} Then add ${row[last]}.` : `Start with ${row[0]} and ${row[1]}. Then add ${row[2]}.`,
    coach: {
      intro: `${both} Let's count on ${row[last]} more.`,
      given: range(0, pair - 1),
      count: range(pair, total - 1),
      reveal: `${sum} equals ${total}. Tap the number ${total}.`,
    },
    ...sentences([row[0], '+', row[1], '+', row[2], '=', total], 6, {
      kind: 'counters',
      frames: true,
      groups: [i, j, last].map((n) => ({ count: row[n], look: LOOKS[n], token: n * 2 })),
    }),
    ...numeralChoices(ctx.rng, total, wrong),
    correctSay: `${yes(ctx.rng)} ${sum} equals ${total}.`,
    itemKey: key(asked),
    topic: topic(asked),
  }
}

type Big = { n: number; change: number }

/** Ones or tens put with a two-digit number, or taken away from it, without going past a ten. */
function bigSums(what: 'ones' | 'tens', more: boolean): Big[] {
  return range(21, 88)
    .filter((n) => n % 10 !== 0)
    .flatMap((n) => {
      const ones = n % 10
      const tens = Math.floor(n / 10)
      const most = what === 'ones' ? (more ? 9 - ones : ones - 1) : more ? 9 - tens : tens - 1
      return range(2, most).map((k) => ({ n, change: (more ? k : -k) * (what === 'tens' ? 10 : 1) }))
    })
}
const BIG = {
  ones: [bigSums('ones', true), bigSums('ones', false)],
  tens: [bigSums('tens', true), bigSums('tens', false)],
}

export function withTens(ctx: GenContext, what: 'ones' | 'tens'): Question {
  const topic = ({ n, change }: Big) => `sentence:${n}:${change}`
  const key = ({ change }: Big) => `big:${change > 0 ? '+' : '-'}${what}`
  const both = BIG[what].map((pool) =>
    shuffle(
      ctx.rng,
      pool.filter((x) => !ctx.used.has(topic(x))),
    ).slice(0, 1),
  )
  const asked = choose(ctx, both.flat(), topic, key)
  const { n, change } = asked
  const more = change > 0
  const op = more ? '+' : '−'
  const by = Math.abs(change)
  const result = n + change
  const blocks = blocksOf(n, change)
  const ones = n % 10
  const tens = Math.floor(n / 10)
  // The digit put in the wrong place: 23 + 4 taken for 63, 34 + 20 taken for 36.
  const slip = n + (what === 'ones' ? change * 10 : change / 10)
  const wrong = wrongFrom(result, 3, 2, 99, [
    slip,
    ...shuffle(ctx.rng, [result - 1, result + 1, result - 10, result + 10]),
    swapped(result),
  ])
  const hint =
    what === 'ones'
      ? `The tens stay the same. What is ${spoken(ones, op, by)}?`
      : `The ones stay the same. What is ${tens} tens ${more ? 'and' : 'take away'} ${by / 10} tens?`
  return {
    kind: `${more ? 'add' : 'take'}-${what}`,
    text: `${n} ${op} ${by} = ?`,
    say: more
      ? `${spoken(n, op, by)}. How many is that? Tap the number.`
      : `${spoken(n, op, by)}. How many are left? Tap the number.`,
    hint,
    coach: {
      intro: more ? `Here is ${n}, and ${by} more.` : `Here is ${n}. ${by} go away.`,
      // What stays as it is counts straight away, so that only what matters is counted aloud.
      given: more
        ? blockPlaces(blocks, (b) => !b.added)
        : what === 'ones'
          ? blockPlaces(blocks, (b) => b.worth === 10)
          : [],
      count: more
        ? blockPlaces(blocks, (b) => b.added)
        : blockPlaces(blocks, (b) => !b.gone && (what === 'tens' || b.worth === 1)),
      reveal: `${spoken(n, op, by)} equals ${result}. Tap the number ${result}.`,
    },
    ...sentences([n, op, by, '=', result], 4, { kind: 'blocks', n, change }),
    ...numeralChoices(ctx.rng, result, wrong),
    correctSay: `${yes(ctx.rng)} ${spoken(n, op, by)} equals ${result}.`,
    itemKey: key(asked),
    topic: topic(asked),
  }
}

/** Doubles, and sums that are one more than a double. */
const DOUBLES: Pair[] = [
  ...range(3, 10).map((a): Pair => [a, a]),
  ...range(3, 9).flatMap((a): Pair[] => [
    [a, a + 1],
    [a + 1, a],
  ]),
]

export function doubles(ctx: GenContext): Question {
  const topic = (pair: Pair) => `sentence:${addKey(pair)}`
  const [a, b] = choose(ctx, DOUBLES, topic, addKey)
  const total = a + b
  const small = Math.min(a, b)
  const same = a === b
  const wrong = wrongFrom(total, 3, 4, 20, [
    ...shuffle(ctx.rng, [total - 1, total + 1]),
    ...shuffle(ctx.rng, [total + 2, total - 2]),
  ])
  return {
    kind: same ? 'double' : 'near-double',
    text: `${a} + ${b} = ?`,
    say: `${spoken(a, '+', b)}. How many is that? Tap the number.`,
    hint: same ? 'They stand in pairs. Count in twos.' : `What is ${small} plus ${small}? Then add one more.`,
    coach: {
      intro: same ? "They stand in pairs. Let's count in twos." : "Let's count in twos, and then one more.",
      count: range(0, Math.max(a, b) - 1),
      reveal: `${spoken(a, '+', b)} equals ${total}. Tap the number ${total}.`,
    },
    ...sentences([a, '+', b, '=', total], 4, { kind: 'pairs', a, b }),
    ...numeralChoices(ctx.rng, total, wrong),
    correctSay: `${yes(ctx.rng)} ${spoken(a, '+', b)} equals ${total}.`,
    itemKey: addKey([a, b]),
    topic: topic([a, b]),
  }
}
