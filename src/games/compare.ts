/** More or less: sizes first, then amounts, then the numbers themselves. */
import { COUNTABLES, countPhrase, emojiName, emojiPlural } from '../data/emoji'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { choose, chooseWay } from './choose'
import { range } from './numerals'
import { yes } from './phrases'
import { emoji, glyph, type GenContext, type Generator, type Question } from './types'

const SCALES = [1, 0.72, 0.46]

/**
 * Which way round to ask: "bigger" or "smaller". The word is what is hard
 * here, so it is the word that is tracked, apart for sizes, amounts and numbers.
 */
type About = 'size' | 'amount' | 'number' | 'number100'
const keyOf = (about: About, word: string) => `${about}:${word.replace('the ', '')}`

function wayRound<W extends string>(ctx: GenContext, about: About, words: readonly W[]): W {
  return chooseWay(ctx, words, (word) => keyOf(about, word))
}

/** Three of the same picture in three sizes. */
function sizes(ctx: GenContext): Question {
  const item = pick(ctx.rng, COUNTABLES)
  const name = emojiName(item)
  const word = wayRound(ctx, 'size', ['biggest', 'smallest'])
  const scales = shuffle(ctx.rng, SCALES)
  return {
    kind: 'size',
    text: `Which ${name} is the ${word}?`,
    say: `Which ${name} is the ${word}? Tap it.`,
    hint: 'Look at all three. One is big, one is small, and one is in the middle.',
    coach: { reveal: `This ${name} is the ${word}. Tap it.` },
    stimulus: { kind: 'none' },
    choices: scales.map((scale) => ({ key: `size-${scale}`, visual: { kind: 'sized', item: emoji(item), scale } })),
    answer: scales.indexOf(word === 'biggest' ? SCALES[0] : SCALES[2]),
    correctSay: `${yes(ctx.rng)} That one is the ${word}.`,
    itemKey: keyOf('size', word),
    topic: `size:${item}:${word}`,
  }
}

function groups(ctx: GenContext, counts: number[], word: 'more' | 'fewer' | 'the most' | 'the fewest'): Question {
  const item = pick(ctx.rng, COUNTABLES)
  const wantsLarge = word === 'more' || word === 'the most'
  const right = wantsLarge ? Math.max(...counts) : Math.min(...counts)
  const others = counts.filter((n) => n !== right)
  const ordered = shuffle(ctx.rng, counts)
  const two = counts.length === 2
  const than = two ? `${right} is ${wantsLarge ? 'more' : 'fewer'} than ${others[0]}.` : `${right} is ${word}.`
  return {
    kind: two ? 'groups' : 'groups-3',
    text: `Which group has ${word}?`,
    say: `Which group has ${word} ${emojiPlural(item)}? Tap it.`,
    hint: wantsLarge ? 'Count each group. The bigger number is more.' : 'Fewer means not as many. Count each group.',
    coach: {
      reveal: two
        ? `This group has ${right}. The other group has ${others[0]}. ${than} Tap the group with ${right}.`
        : `This group has ${right}. That is ${word}. Tap the group with ${right}.`,
    },
    stimulus: { kind: 'none' },
    choices: ordered.map((n) => ({
      key: `group-${n}`,
      // The same 5 × 2 grid for every group, so the bigger group really looks bigger.
      visual: { kind: 'group', item: emoji(item), count: n, cols: 5, rows: 2 },
      wrongSay: `That group has ${n}.`,
    })),
    answer: ordered.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${than}`,
    itemKey: keyOf('amount', word),
    topic: `groups:${[...counts].sort((a, b) => a - b).join('-')}:${word}`,
    wide: true,
  }
}

/** Count one group, then find another group with just as many. */
function sameNumber(ctx: GenContext): Question {
  const topic = (n: number) => `same:${n}`
  const key = (x: number) => `n:${x}`
  const n = choose(ctx, range(1, 5), topic, key)
  const [shown, offered] = sample(ctx.rng, COUNTABLES, 2)
  const wrong = sample(
    ctx.rng,
    range(1, 5).filter((c) => c !== n),
    2,
  )
  const counts = shuffle(ctx.rng, [n, ...wrong])
  return {
    kind: 'same-number',
    text: 'Which group has the same number?',
    say: `Count the ${emojiPlural(shown)}. Which group has the same number? Tap it.`,
    hint: `Count the ${emojiPlural(shown)} first. Then count each group.`,
    coach: {
      intro: `Let's count the ${emojiPlural(shown)}.`,
      count: range(0, n - 1),
      reveal: `${countPhrase(n, shown)}. This group has ${n} too. Tap it.`,
    },
    stimulus: { kind: 'count', item: shown, count: n },
    choices: counts.map((c) => ({
      key: `group-${c}`,
      visual: { kind: 'group', item: emoji(offered), count: c, cols: 5, rows: 1 },
      wrongSay: `That group has ${c}.`,
    })),
    answer: counts.indexOf(n),
    correctSay: `${yes(ctx.rng)} ${n} and ${n}. The same.`,
    itemKey: key(n),
    topic: topic(n),
    wide: true,
  }
}

const NUMERAL_HINT = {
  bigger: 'Count up from one. The number you say later is bigger.',
  smaller: 'Count up from one. The number you say first is smaller.',
}

function numerals(ctx: GenContext, max: number): Question {
  const [a, b] = sample(ctx.rng, range(1, max), 2)
  const word = wayRound(ctx, 'number', ['bigger', 'smaller'])
  const right = word === 'bigger' ? Math.max(a, b) : Math.min(a, b)
  const other = right === a ? b : a
  return {
    kind: 'numerals',
    text: `Which number is ${word}?`,
    say: `Which number is ${word}? ${a}, or ${b}? Tap it.`,
    hint: NUMERAL_HINT[word],
    coach: { reveal: `${right} is ${word} than ${other}. Tap the number ${right}.` },
    stimulus: { kind: 'none' },
    choices: [a, b].map((n) => ({ key: String(n), visual: glyph(String(n)) })),
    answer: [a, b].indexOf(right),
    correctSay: `${yes(ctx.rng)} ${right} is ${word} than ${other}.`,
    itemKey: keyOf('number', word),
    topic: `numerals:${Math.min(a, b)}-${Math.max(a, b)}:${word}`,
  }
}

function threeNumerals(ctx: GenContext, max: number): Question {
  const values = sample(ctx.rng, range(1, max), 3)
  const word = wayRound(ctx, 'number', ['biggest', 'smallest'])
  const right = word === 'biggest' ? Math.max(...values) : Math.min(...values)
  return {
    kind: 'numerals-3',
    text: `Which number is the ${word}?`,
    say: `Which number is the ${word}? ${values[0]}, ${values[1]}, or ${values[2]}? Tap it.`,
    hint: NUMERAL_HINT[word === 'biggest' ? 'bigger' : 'smaller'],
    coach: { reveal: `${right} is the ${word}. Tap the number ${right}.` },
    stimulus: { kind: 'none' },
    choices: values.map((n) => ({ key: String(n), visual: glyph(String(n)) })),
    answer: values.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${right} is the ${word}.`,
    itemKey: keyOf('number', word),
    topic: `numerals:${[...values].sort((x, y) => x - y).join('-')}:${word}`,
  }
}

/** Two-digit numbers with different tens, often the same digits swapped (34 and 43). */
function bigNumerals(ctx: GenContext): Question {
  const [t1, t2] = sample(ctx.rng, range(1, 9), 2)
  const swapped = ctx.rng() < 0.5
  const a = t1 * 10 + (swapped ? t2 : randInt(ctx.rng, 0, 9))
  const b = t2 * 10 + (swapped ? t1 : randInt(ctx.rng, 0, 9))
  const word = wayRound(ctx, 'number100', ['bigger', 'smaller'])
  const right = word === 'bigger' ? Math.max(a, b) : Math.min(a, b)
  const other = right === a ? b : a
  const tens = (n: number) => `${Math.floor(n / 10)} ${n < 20 ? 'ten' : 'tens'}`
  return {
    kind: 'numerals-100',
    text: `Which number is ${word}?`,
    say: `Which number is ${word}? ${a}, or ${b}? Tap it.`,
    hint: 'Look at the first digit. It tells you how many tens.',
    coach: {
      reveal: `${right} has ${tens(right)}. ${other} has ${tens(other)}. So ${right} is ${word}. Tap the number ${right}.`,
    },
    stimulus: { kind: 'none' },
    choices: [a, b].map((n) => ({ key: String(n), visual: glyph(String(n)) })),
    answer: [a, b].indexOf(right),
    correctSay: `${yes(ctx.rng)} ${right} is ${word} than ${other}.`,
    itemKey: keyOf('number100', word),
    topic: `numerals:${Math.min(a, b)}-${Math.max(a, b)}:${word}`,
  }
}

export const compare: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return sizes(ctx)
    case 2: {
      // Close enough that counting helps, far enough apart to see.
      const small = randInt(ctx.rng, 1, 7)
      const large = Math.min(10, small + randInt(ctx.rng, 1, 3))
      return groups(ctx, [small, large], wayRound(ctx, 'amount', ['more', 'fewer']))
    }
    case 3: {
      const counts = sample(ctx.rng, range(1, 10), 3)
      return groups(ctx, counts, wayRound(ctx, 'amount', ['the most', 'the fewest']))
    }
    case 4:
      return sameNumber(ctx)
    case 5:
      return numerals(ctx, 10)
    case 6:
      return threeNumerals(ctx, 20)
    default:
      return bigNumerals(ctx)
  }
}
