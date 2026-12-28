/** Numbers to 100: as tens and ones, by ear, in order, one step on or back, and written as words. */
import { numberWord } from '../data/letters'
import { shuffle } from '../lib/random'
import { blockPlaces, blocksOf, tensAndOnes } from './blocks'
import { choose } from './choose'
import { numeralChoices, range, swapped, wrongFrom } from './numerals'
import { yes } from './phrases'
import { glyph, type GenContext, type Question } from './types'

/** Two-digit numbers go by their tens: 34 is one of "30 to 39". */
const tensKey = (n: number) => `sticks:${Math.floor(n / 10) * 10}`

/** The numbers from `min` to `max` that are not a number of tens. */
const withOnes = (min: number, max: number) => range(min, max).filter((n) => n % 10 !== 0)

/** Three sticks of ten and four cubes: how many is that? */
export function tensAndCubes(ctx: GenContext): Question {
  const topic = (n: number) => `blocks:${n}`
  const n = choose(ctx, withOnes(21, 49), topic, tensKey)
  const tens = Math.floor(n / 10)
  const ones = n % 10
  // Taking every stick for one, and saying the digits the wrong way round, are the mistakes to look out for.
  const tempting = shuffle(ctx.rng, [swapped(n), tens + ones])
  const near = shuffle(ctx.rng, [n - 1, n + 1, n - 10, n + 10])
  return {
    kind: 'tens-ones',
    text: 'How many cubes altogether?',
    say: 'Each stick is 10 cubes. How many cubes altogether? Tap the number.',
    hint: 'Count the sticks in tens. Then count on the cubes.',
    coach: {
      intro: "Each stick is 10. Let's count in tens, and then in ones.",
      count: blocksOf(n).map((_, i) => i),
      reveal: `${tensAndOnes(n)} make ${n}. Tap the number ${n}.`,
    },
    stimulus: { kind: 'blocks', n },
    ...numeralChoices(ctx.rng, n, wrongFrom(n, 3, 1, 99, [...tempting, ...near])),
    correctSay: `${yes(ctx.rng)} ${tensAndOnes(n)} make ${n}.`,
    itemKey: tensKey(n),
    topic: topic(n),
  }
}

/** Hear a number and find it, beside the same digits the other way round. */
export function findToHundred(ctx: GenContext): Question {
  const topic = (n: number) => `number:${n}`
  const n = choose(ctx, withOnes(21, 99), topic, tensKey)
  const tens = Math.floor(n / 10)
  const ones = n % 10
  const sameTens = shuffle(
    ctx.rng,
    range(1, 9).map((o) => tens * 10 + o),
  )
  const sameOnes = shuffle(
    ctx.rng,
    range(2, 9).map((t) => t * 10 + ones),
  )
  const wrong = wrongFrom(n, 3, 11, 99, [swapped(n), sameTens[0], sameOnes[0], ...sameTens, ...sameOnes])
  return {
    kind: 'find-number-100',
    text: ctx.voice ? 'Listen! Tap the number' : 'Tap the same number',
    say: `Tap the number ${n}.`,
    hint: `Listen again. ${n} is ${tensAndOnes(n)}.`,
    coach: { reveal: `${n} is ${tensAndOnes(n)}. The tens come first. Tap the number ${n}.` },
    stimulus: ctx.voice ? { kind: 'listen' } : { kind: 'visual', visual: glyph(String(n)) },
    aid: { kind: 'blocks', n },
    ...numeralChoices(ctx.rng, n, wrong),
    correctSay: `${yes(ctx.rng)} That is the number ${n}.`,
    itemKey: tensKey(n),
    topic: topic(n),
  }
}

type Row = { row: number[]; missing: number; way: string }

/** Every row of four numbers from 21 to 100 with one of them missing. Those that go past a ten are apart: they are harder. */
const ROWS: Row[] = range(21, 97).flatMap((low) =>
  [1, -1].flatMap((step) => {
    const up = range(low, low + 3)
    const row = step > 0 ? up : [...up].reverse()
    const ten = up.find((n) => n % 10 === 0)
    if (ten === undefined) return row.map((missing) => ({ row, missing, way: String(step) }))
    // Past a ten, what is asked for is the ten itself or the number that comes after it, with one before it to go by.
    return [ten, ten + step]
      .filter((n) => row.indexOf(n) > 0)
      .map((missing) => ({ row, missing, way: step > 0 ? 'past-ten' : 'back-past-ten' }))
  }),
)

/** Four numbers in a row, to 100, with one missing. The hundred square comes out to help. */
export function missingToHundred(ctx: GenContext): Question {
  const topic = ({ missing }: Row) => `missing:${missing}`
  const key = ({ way }: Row) => `hop:${way}`
  // All four ways come up as often as each other, although there are many more rows inside a ten.
  const oneOfEach = ['1', '-1', 'past-ten', 'back-past-ten'].map((way) => {
    const rows = ROWS.filter((r) => r.way === way && !ctx.used.has(topic(r)))
    return shuffle(ctx.rng, rows)[0]
  })
  const asked = choose(ctx, oneOfEach, topic, key)
  const { row, missing } = asked
  const back = row[1] < row[0]
  const tempting = shuffle(ctx.rng, [missing + 10, missing - 10])
  const beside = [Math.max(...row) + 1, Math.min(...row) - 1]
  const wrong = wrongFrom(
    missing,
    3,
    11,
    100,
    [tempting[0], ...beside, tempting[1]].filter((n) => !row.includes(n)),
  )
  return {
    kind: 'missing-number-100',
    text: 'Which number is missing?',
    say: back
      ? 'These numbers are counting back. Which number is missing? Tap it.'
      : 'Look along the row. Which number is missing? Tap it.',
    hint: back ? 'The numbers are getting smaller. Count back along the row.' : 'Count along the row, one by one.',
    coach: {
      intro: back ? "Let's count back along the row." : "Let's count along the row.",
      count: row.map((n) => ((n - 1) % 10) + (Math.floor((n - 1) / 10) - Math.floor((Math.min(...row) - 1) / 10)) * 10),
      reveal: `${missing} is missing. Tap the number ${missing}.`,
    },
    stimulus: { kind: 'hundred', row, missing, square: false },
    aid: { kind: 'hundred', row, missing, square: true },
    ...numeralChoices(ctx.rng, missing, wrong),
    correctSay: `${yes(ctx.rng)} ${row.join(', ')}.`,
    itemKey: key(asked),
    topic: topic(asked),
  }
}

type Step = { n: number; by: number }

/** 10 more, 10 less, 1 more and 1 less than a two-digit number. */
export function moreOrLess(ctx: GenContext): Question {
  const topic = ({ n, by }: Step) => `step:${n}:${by}`
  const key = ({ by }: Step) => `step:${by}`
  const steps = [10, -10, 1, -1].map((by): Step => {
    // The next number after 29 and the one before 30 come up more often than one time in ten.
    const past = Math.abs(by) === 1 && ctx.rng() < 0.3
    const pool = range(21, 89).filter((n) => (past ? (by > 0 ? n % 10 === 9 : n % 10 === 0) : n % 10 !== 0))
    return { n: shuffle(ctx.rng, pool)[0], by }
  })
  const { n, by } = choose(ctx, steps, topic, key)
  const size = Math.abs(by)
  const more = by > 0
  const result = n + by
  const other = size === 10 ? by / 10 : by * 10
  const wrong = shuffle(ctx.rng, [n + other, n - by, swapped(result)])
  const blocks = blocksOf(n, by)
  const rest = `The ${n % 10} stays the same.`
  const word = more ? 'more' : 'less'
  return {
    kind: more ? 'more-100' : 'less-100',
    text: `What is ${size} ${word} than ${n}?`,
    say: `What is ${size} ${word} than ${n}? Tap the number.`,
    hint: more
      ? size === 10
        ? `One more stick of 10. ${rest}`
        : `One more cube. What comes just after ${n}?`
      : size === 10
        ? `One stick of 10 goes away. ${rest}`
        : `One cube goes away. What comes just before ${n}?`,
    coach: {
      intro: more ? `Here is ${n}, and ${size} more.` : `Here is ${n}. ${size} ${size === 1 ? 'goes' : 'go'} away.`,
      given: more
        ? blockPlaces(blocks, (b) => !b.added)
        : blockPlaces(blocks, (b) => !b.gone && size === 1 && b.worth === 10),
      count: more
        ? blockPlaces(blocks, (b) => b.added)
        : blockPlaces(blocks, (b) => !b.gone && !(size === 1 && b.worth === 10)),
      reveal: `${size} ${word} than ${n} is ${result}. Tap the number ${result}.`,
    },
    stimulus: { kind: 'sentence', tokens: [String(n), more ? '+' : '−', String(size), '=', String(result)], gap: 4 },
    aid: {
      kind: 'sentence',
      tokens: [String(n), more ? '+' : '−', String(size), '=', String(result)],
      gap: 4,
      under: { kind: 'blocks', n, change: by },
    },
    ...numeralChoices(ctx.rng, result, wrongFrom(result, 3, 1, 100, [...wrong, result + 1, result - 1, result + 10])),
    correctSay: `${yes(ctx.rng)} ${size} ${word} than ${n} is ${result}.`,
    itemKey: `step:${by}`,
    topic: topic({ n, by }),
  }
}

// ----------------------------------------------------------- number words

/** The first letters that no other word from one to ten starts with. */
const STARTS = ['', 'o', 'tw', 'th', 'fo', 'fi', 'si', 'se', 'e', 'n', 'te']

/** Numbers whose words are easily taken for each other: thirteen, thirty and three. */
function wordsAlike(n: number): number[] {
  if (n === 11) return [12, 1, 7]
  if (n === 12) return [20, 2, 11]
  if (n === 20) return [12, 2, 10]
  if (n === 100) return [10, 1, 90]
  return n < 20 ? [(n - 10) * 10, n - 10, n === 19 ? 18 : n + 1] : [n / 10 + 10, n / 10, n === 90 ? 80 : n + 10]
}

/** What there is to look at in the word, and what to say about it. */
function wordHint(n: number, word: string): { hint: string; mark: [number, number] } {
  if (n <= 10) {
    const start = STARTS[n]
    const letters = start.toUpperCase().split('').join(' and ')
    return {
      hint: `Look at how it starts: ${start.length > 1 ? 'the letters' : 'the letter'} ${letters}.`,
      mark: [0, start.length],
    }
  }
  if (n === 11 || n === 12) return { hint: `This number comes just after ${n - 1}.`, mark: [0, word.length] }
  if (n === 100) return { hint: 'This is a very big number. It is 10 tens.', mark: [4, word.length] }
  if (n < 20) return { hint: 'It ends in teen. That is 10 and some more.', mark: [word.length - 4, word.length] }
  return { hint: 'It ends in T, Y. That is a number of tens.', mark: [word.length - 2, word.length] }
}

/** A number written as a word, to read: one to ten first, then the teens and the tens. */
export function numberWords(ctx: GenContext, big: boolean): Question {
  const topic = (n: number) => `numword:${n}`
  const n = choose(ctx, big ? [...range(11, 20), ...range(3, 10).map((t) => t * 10)] : range(1, 10), topic, topic)
  const word = numberWord(n)
  const { hint, mark } = wordHint(n, word)
  const wrong = big
    ? wordsAlike(n)
    : wrongFrom(n, 3, 1, 10, [
        // One that starts with the same letter, so that the first letter alone does not give it away.
        ...shuffle(
          ctx.rng,
          range(1, 10).filter((x) => x !== n && numberWord(x)[0] === word[0]),
        ).slice(0, 1),
        ...shuffle(ctx.rng, range(1, 10)),
      ])
  return {
    kind: big ? 'number-word-100' : 'number-word',
    text: 'Read the word. Which number is it?',
    say: 'Read the word. Which number is it? Tap the number.',
    hint,
    coach: { reveal: `This word says ${word}. Tap the number ${n}.` },
    stimulus: { kind: 'word', text: word },
    aid: { kind: 'word', text: word, mark },
    ...numeralChoices(ctx.rng, n, wrong),
    correctSay: `${yes(ctx.rng)} The word says ${word}.`,
    itemKey: topic(n),
    topic: topic(n),
  }
}
