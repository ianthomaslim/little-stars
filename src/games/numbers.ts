/**
 * Numbers: counting, reading numerals, number order, one more and one less,
 * places in a line, then the teens and counting in tens. The levels with
 * numbers to 100 are in hundred.ts.
 */
import { COUNTABLES, countPhrase, emojiName, emojiPlural, type EmojiId } from '../data/emoji'
import { ORDINAL_WORDS } from '../data/letters'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { choose } from './choose'
import { findToHundred, missingToHundred, moreOrLess, numberWords, tensAndCubes } from './hundred'
import { numberChoices, range } from './numerals'
import { yes } from './phrases'
import { emoji, glyph, type GenContext, type Generator, type Question } from './types'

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

const keyOf = (n: number) => `n:${n}`

function pickNumber(ctx: GenContext, numbers: number[], topic: (n: number) => string): number {
  return choose(ctx, numbers, topic, keyOf)
}

function countThings(ctx: GenContext, min: number, max: number): Question {
  const topic = (n: number) => `count:${n}`
  const n = pickNumber(ctx, range(min, max), topic)
  const item = pick(ctx.rng, COUNTABLES)
  const things = emojiPlural(item)
  const teens = max > 10
  // Past ten, the tempting mistake is to count only the ones outside the box.
  const { choices, answer } = teens
    ? numberChoices(ctx.rng, n, 4, 1, 20, [n - 10])
    : numberChoices(ctx.rng, n, max > 5 ? 4 : 3, 1, Math.max(max, 3))
  return {
    kind: teens ? 'count-teens' : 'count',
    text: `How many ${things}?`,
    say: teens
      ? `Count the ${things}. There are ten in the box, and some more. Then tap the number.`
      : `Count the ${things}. Then tap the number.`,
    hint: teens ? 'There are ten in the box. Count on from ten.' : `Touch each ${emojiName(item)} to count it.`,
    coach: teens
      ? {
          intro: "There are ten in the box. Let's count on from ten.",
          given: range(0, 9),
          count: range(10, n - 1),
          reveal: `${countPhrase(n, item)}. Tap the number ${n}.`,
        }
      : {
          intro: `Let's count the ${things} together.`,
          count: range(0, n - 1),
          reveal: `${countPhrase(n, item)}. Tap the number ${n}.`,
        },
    stimulus: { kind: 'count', item, count: n },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} ${countPhrase(n, item)}.`,
    itemKey: keyOf(n),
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
    kind: 'find-number',
    text: ctx.voice ? 'Listen! Tap the number' : 'Tap the same number',
    say: `Tap the number ${n}.`,
    hint:
      n === 20
        ? 'Listen again. Twenty is written with a 2 and a 0.'
        : n > 10
          ? `Listen again. ${n} is written with a 1 and ${n === 18 ? 'an' : 'a'} ${n - 10}.`
          : `Listen carefully. ${n}.`,
    coach: { reveal: `This is the number ${n}. Tap it.` },
    stimulus: ctx.voice ? { kind: 'none' } : { kind: 'visual', visual: glyph(String(n)) },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} That is the number ${n}.`,
    itemKey: keyOf(n),
    topic: topic(n),
  }
}

function nextNumber(ctx: GenContext): Question {
  const topic = (n: number) => `next:${n}`
  const next = pickNumber(ctx, range(4, 10), topic)
  const shown = [next - 3, next - 2, next - 1]
  // Wrong answers sit just after the row or before it starts: never a number already showing, and none above ten.
  const wrong = sample(
    ctx.rng,
    [next + 1, next + 2, next + 3, next - 4, next - 5].filter((n) => n >= 1 && n <= 10),
    2,
  )
  const numbers = shuffle(ctx.rng, [next, ...wrong])
  return {
    kind: 'next-number',
    text: 'What number comes next?',
    say: `${shown.join(', ')}. What number comes next? Tap it.`,
    hint: `Count out loud: ${shown.join(', ')}. Keep going.`,
    coach: { reveal: `${shown.join(', ')}, ${next}. ${next} comes next. Tap the number ${next}.` },
    stimulus: { kind: 'sequence', items: [...shown.map((n) => glyph(String(n))), null] },
    choices: numbers.map((n) => ({ key: String(n), visual: glyph(String(n)), wrongSay: `That is the number ${n}.` })),
    answer: numbers.indexOf(next),
    correctSay: `${yes(ctx.rng)} ${shown.join(', ')}, ${next}.`,
    itemKey: keyOf(next),
    topic: topic(next),
  }
}

/** Four numbers in a row, counting on or counting back, with one of them missing anywhere. */
function missingNumber(ctx: GenContext): Question {
  const backwards = ctx.rng() < 0.35
  const topic = (n: number) => `missing:${n}`
  const missing = pickNumber(ctx, range(2, 19), topic)
  // Where the gap may sit so that the whole row stays between 1 and 20.
  const gaps = range(0, 3).filter((g) => {
    const first = backwards ? missing + g : missing - g
    const last = backwards ? first - 3 : first + 3
    return Math.min(first, last) >= 1 && Math.max(first, last) <= 20
  })
  const gap = pick(ctx.rng, gaps)
  const first = backwards ? missing + gap : missing - gap
  const row = range(0, 3).map((i) => (backwards ? first - i : first + i))
  const low = Math.min(...row)
  const high = Math.max(...row)
  const wrong = sample(
    ctx.rng,
    [low - 1, low - 2, high + 1, high + 2].filter((n) => n >= 1 && n <= 20),
    2,
  )
  const numbers = shuffle(ctx.rng, [missing, ...wrong])
  return {
    kind: 'missing-number',
    text: 'Which number is missing?',
    say: backwards
      ? 'These numbers are counting back. Which number is missing? Tap it.'
      : 'Look along the row. Which number is missing? Tap it.',
    hint: backwards
      ? 'The numbers are getting smaller. Count back along the row.'
      : 'Count along the row. Which number did we skip?',
    coach: { reveal: `${row.join(', ')}. ${missing} is missing. Tap the number ${missing}.` },
    stimulus: { kind: 'sequence', items: row.map((n) => (n === missing ? null : glyph(String(n)))) },
    choices: numbers.map((n) => ({ key: String(n), visual: glyph(String(n)), wrongSay: `That is the number ${n}.` })),
    answer: numbers.indexOf(missing),
    correctSay: `${yes(ctx.rng)} ${row.join(', ')}.`,
    itemKey: keyOf(missing),
    topic: topic(missing),
  }
}

function oneMoreOrLess(ctx: GenContext): Question {
  const more = ctx.rng() < 0.5
  const topic = (n: number) => `${more ? 'more' : 'less'}:${n}`
  // What she has to find is the number after or before, so that is the one to go by.
  const n = choose(ctx, more ? range(1, 9) : range(2, 10), topic, (x) => keyOf(more ? x + 1 : x - 1))
  const item = pick(ctx.rng, COUNTABLES)
  const result = more ? n + 1 : n - 1
  const { choices, answer } = numberChoices(ctx.rng, result, 3, 1, 10, [n])
  if (more) {
    return {
      kind: 'one-more',
      text: 'One more. How many now?',
      say: `${countPhrase(n, item)}, and one more. How many now? Tap the number.`,
      hint: 'Count them all.',
      coach: {
        intro: "Let's count them all.",
        count: range(0, n),
        reveal: `One more than ${n} is ${result}. Tap the number ${result}.`,
      },
      stimulus: { kind: 'sum', item, a: n, b: 1 },
      choices,
      answer,
      correctSay: `${yes(ctx.rng)} One more than ${n} is ${result}.`,
      itemKey: keyOf(result),
      topic: topic(n),
    }
  }
  return {
    kind: 'one-less',
    text: 'One less. How many are left?',
    say: `${countPhrase(n, item)}. One goes away. How many are left? Tap the number.`,
    hint: 'Count the ones that are not crossed out.',
    coach: {
      intro: "Let's count the ones that are left.",
      count: range(0, result - 1),
      reveal: `One less than ${n} is ${result}. Tap the number ${result}.`,
    },
    stimulus: { kind: 'takeaway', item, total: n, gone: 1 },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} One less than ${n} is ${result}.`,
    itemKey: keyOf(result),
    topic: topic(n),
  }
}

/** Friendly animals that are easy to tell apart when they stand in a line. */
const QUEUE: EmojiId[] = [
  'dog',
  'cat',
  'rabbit',
  'bear',
  'panda',
  'lion',
  'pig',
  'frog',
  'monkey',
  'penguin',
  'owl',
  'duck',
  'turtle',
  'elephant',
]

/** First, second, third... and last: places in a line. */
function placeInLine(ctx: GenContext): Question {
  // "last" goes by its own word, wherever the line ends.
  const words = [...ORDINAL_WORDS.slice(0, 5), 'last']
  const key = (w: string) => `place:${w}`
  const word = choose(ctx, words, key, key)
  const last = word === 'last'
  const size = word === ORDINAL_WORDS[4] ? 5 : randInt(ctx.rng, 4, 5)
  const line = sample(ctx.rng, QUEUE, size)
  const place = { index: last ? size - 1 : words.indexOf(word), word }
  const right = line[place.index]
  const name = emojiName(right)
  const pictures = shuffle(ctx.rng, [
    right,
    ...sample(
      ctx.rng,
      line.filter((id) => id !== right),
      2,
    ),
  ])
  return {
    kind: 'ordinal',
    text: `Who is ${place.word} in line?`,
    say: `The animals are lining up for the bus. Who is ${place.word} in line? Tap the animal.`,
    hint: last
      ? 'Last means at the very back, far away from the bus.'
      : 'The first one is next to the bus. Count from the bus.',
    coach: last
      ? { intro: 'Last means at the very back of the line.', reveal: `The ${name} is last. Tap the ${name}.` }
      : {
          intro: 'Start next to the bus.',
          count: range(0, place.index),
          ordinal: true,
          reveal: `The ${name} is ${place.word}. Tap the ${name}.`,
        },
    stimulus: { kind: 'queue', items: line },
    choices: pictures.map((id) => ({
      key: id,
      visual: emoji(id),
      wrongSay: `The ${emojiName(id)} is ${ORDINAL_WORDS[line.indexOf(id)]}.`,
    })),
    answer: pictures.indexOf(right),
    correctSay: `${yes(ctx.rng)} The ${name} is ${place.word}.`,
    itemKey: key(word),
    topic: key(word),
  }
}

/** The teens as ten and some more, shown in two ten frames. */
function tenAndSome(ctx: GenContext): Question {
  const topic = (n: number) => `teen:${n}`
  const total = pickNumber(ctx, range(11, 19), topic)
  const ones = total - 10
  const { choices, answer } = numberChoices(ctx.rng, total, 4, 1, 20, [ones])
  return {
    kind: 'ten-and',
    text: `10 and ${ones} make ?`,
    say: `Ten, and ${ones} more. What number is that? Tap it.`,
    hint: 'One full frame is ten. Count on from ten.',
    coach: {
      intro: "One full frame is ten. Let's count on from ten.",
      given: range(0, 9),
      count: range(10, total - 1),
      reveal: `Ten and ${ones} make ${total}. Tap the number ${total}.`,
    },
    stimulus: { kind: 'equation', a: 10, b: ones, op: '+', counters: true },
    choices,
    answer,
    correctSay: `${yes(ctx.rng)} Ten and ${ones} make ${total}.`,
    itemKey: keyOf(total),
    topic: topic(total),
  }
}

function countInTens(ctx: GenContext): Question {
  const topic = (n: number) => `tens:${n}`
  const next = pickNumber(ctx, [40, 50, 60, 70, 80, 90, 100], topic)
  const shown = [next - 30, next - 20, next - 10]
  const wrong = sample(
    ctx.rng,
    [next - 9, next - 5, next + 1, next + 10].filter((n) => n <= 100),
    2,
  )
  const numbers = shuffle(ctx.rng, [next, ...wrong])
  return {
    kind: 'count-tens',
    text: 'Counting in tens. What comes next?',
    say: `${shown.join(', ')}. We are counting in tens. What comes next? Tap it.`,
    hint: 'Count in tens: ten, twenty, thirty, forty. Keep going.',
    coach: { reveal: `${shown.join(', ')}, ${next}. ${next} comes next. Tap the number ${next}.` },
    stimulus: { kind: 'sequence', items: [...shown.map((n) => glyph(String(n))), null] },
    choices: numbers.map((n) => ({ key: String(n), visual: glyph(String(n)), wrongSay: `That is the number ${n}.` })),
    answer: numbers.indexOf(next),
    correctSay: `${yes(ctx.rng)} ${shown.join(', ')}, ${next}.`,
    itemKey: keyOf(next),
    topic: topic(next),
  }
}

function findTens(ctx: GenContext): Question {
  const tens = range(2, 10).map((t) => t * 10)
  const topic = (n: number) => `number:${n}`
  const n = pickNumber(ctx, tens, topic)
  // "Thirty" and "thirteen" sound alike, so the matching teen is always offered.
  const alike = n === 100 ? 10 : n / 10 + 10
  const others = sample(
    ctx.rng,
    tens.filter((t) => t !== n),
    2,
  )
  const numbers = shuffle(ctx.rng, [n, alike, ...others])
  return {
    kind: 'find-tens',
    text: ctx.voice ? 'Listen! Tap the number' : 'Tap the same number',
    say: `Tap the number ${n}.`,
    hint:
      n === 100
        ? 'Listen again. One hundred is written with a 1 and two zeros.'
        : `Listen again. ${n} is ${n / 10} tens. It ends with a zero.`,
    coach: { reveal: `This is the number ${n}. Tap it.` },
    stimulus: ctx.voice ? { kind: 'none' } : { kind: 'visual', visual: glyph(String(n)) },
    choices: numbers.map((x) => ({ key: String(x), visual: glyph(String(x)), wrongSay: `That is the number ${x}.` })),
    answer: numbers.indexOf(n),
    correctSay: `${yes(ctx.rng)} That is the number ${n}.`,
    itemKey: keyOf(n),
    topic: topic(n),
  }
}

export const numbers: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return countThings(ctx, 1, 5)
    case 2:
      return countThings(ctx, 3, 10)
    case 3:
      return findNumber(ctx, 1, 10)
    case 4:
      return nextNumber(ctx)
    case 5:
      return oneMoreOrLess(ctx)
    case 6:
      return placeInLine(ctx)
    case 7:
      return countThings(ctx, 11, 20)
    case 8:
      return findNumber(ctx, 11, 20)
    case 9:
      return missingNumber(ctx)
    case 10:
      return tenAndSome(ctx)
    case 11:
      return ctx.rng() < 0.5 ? countInTens(ctx) : findTens(ctx)
    case 12:
      return tensAndCubes(ctx)
    case 13:
      return findToHundred(ctx)
    case 14:
      return numberWords(ctx, false)
    case 15:
      return missingToHundred(ctx)
    case 16:
      return moreOrLess(ctx)
    default:
      return numberWords(ctx, true)
  }
}
