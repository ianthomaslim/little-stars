/** More or less: sizes first, then amounts, then the numbers themselves. */
import { COUNTABLES, countPhrase, emojiName, emojiPlural } from '../data/emoji'
import { BASIC_COLORS, type ColorId } from '../data/shapes'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { choose, chooseWay } from './choose'
import { LONG, blockRow, lying, numberInBlocks, standing, type LongThing, type TallThing } from './drawings'
import { range, swapped, wrongFrom } from './numerals'
import { yes } from './phrases'
import { emoji, glyph, type GenContext, type Generator, type Question } from './types'

const SCALES = [1, 0.72, 0.46]

/**
 * Which way round to ask: "bigger" or "smaller". The word is what is hard
 * here, so it is the word that is tracked, apart for sizes, amounts and numbers.
 */
type About = 'size' | 'amount' | 'number' | 'number100' | 'length' | 'height' | 'than' | 'measure'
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
  const mirrored = ctx.rng() < 0.5
  const a = t1 * 10 + (mirrored ? t2 : randInt(ctx.rng, 0, 9))
  const b = t2 * 10 + (mirrored ? t1 : randInt(ctx.rng, 0, 9))
  const word = wayRound(ctx, 'number100', ['bigger', 'smaller'])
  const right = word === 'bigger' ? Math.max(a, b) : Math.min(a, b)
  const other = right === a ? b : a
  return {
    kind: 'numerals-100',
    text: `Which number is ${word}?`,
    say: `Which number is ${word}? ${a}, or ${b}? Tap it.`,
    hint: 'Look at the first digit. It tells you how many tens.',
    coach: {
      reveal: `${right} has ${tensIn(right)}. ${other} has ${tensIn(other)}. So ${right} is ${word}. Tap the number ${right}.`,
    },
    stimulus: { kind: 'none' },
    choices: [a, b].map((n) => ({ key: String(n), visual: glyph(String(n)) })),
    answer: [a, b].indexOf(right),
    correctSay: `${yes(ctx.rng)} ${right} is ${word} than ${other}.`,
    itemKey: keyOf('number100', word),
    topic: `numerals:${Math.min(a, b)}-${Math.max(a, b)}:${word}`,
  }
}

const tensIn = (n: number) => `${Math.floor(n / 10)} ${n < 20 ? 'ten' : 'tens'}`

/** Three two-digit numbers. Two of them often have the same tens, so that she has to look at the ones as well. */
function threeBigNumerals(ctx: GenContext): Question {
  const word = wayRound(ctx, 'number100', ['biggest', 'smallest'])
  const wantsLarge = word === 'biggest'
  const sameTens = ctx.rng() < 0.6
  const [low, middle, high] = sample(ctx.rng, range(1, 9), 3).sort((x, y) => x - y)
  const [p, q] = sample(ctx.rng, range(0, 9), 2)
  // The tempting ones have big ones and small tens, or the other way round: 39 is less than 71.
  const values = !sameTens
    ? [high * 10 + randInt(ctx.rng, 0, 3), middle * 10 + p, low * 10 + randInt(ctx.rng, 7, 9)]
    : wantsLarge
      ? [high * 10 + p, high * 10 + q, low * 10 + 9]
      : [low * 10 + p, low * 10 + q, high * 10]
  const ordered = shuffle(ctx.rng, values)
  const right = wantsLarge ? Math.max(...values) : Math.min(...values)
  const alike = values.find((n) => n !== right && Math.floor(n / 10) === Math.floor(right / 10))
  const why =
    alike === undefined
      ? `${right} has ${tensIn(right)}. That is ${wantsLarge ? 'the most' : 'the fewest'}.`
      : `${right} and ${alike} have ${tensIn(right)}. ${right} has ${wantsLarge ? 'more' : 'fewer'} ones.`
  return {
    kind: 'numerals-3-100',
    text: `Which number is the ${word}?`,
    say: `Which number is the ${word}? ${ordered[0]}, ${ordered[1]}, or ${ordered[2]}? Tap it.`,
    hint: 'Look at the tens first. If they are the same, look at the ones.',
    coach: { intro: 'Look at the tens first, and then at the ones.', reveal: `${why} Tap the number ${right}.` },
    stimulus: { kind: 'none' },
    choices: ordered.map((n) => ({ key: String(n), visual: glyph(String(n)), aid: numberInBlocks(n) })),
    answer: ordered.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${right} is the ${word}.`,
    itemKey: keyOf('number100', word),
    topic: `numerals:${[...values].sort((x, y) => x - y).join('-')}:${word}`,
  }
}

type Side = 'more' | 'less' | 'between'

/**
 * Which number is more than 45, less than 45, or between 40 and 50. The number line shows where to look. "Between"
 * comes most: there the biggest or the smallest is not always right.
 */
function onTheLine(ctx: GenContext): Question {
  const side = wayRound<Side>(ctx, 'than', ['more', 'less', 'between', 'between'])
  const near = (n: number) => shuffle(ctx.rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).map((d) => n + d)
  const under = (n: number) => shuffle(ctx.rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).map((d) => n - d)
  const low = side === 'between' ? randInt(ctx.rng, 16, 72) : randInt(ctx.rng, 21, 79)
  const high = side === 'between' ? low + randInt(ctx.rng, 6, 12) : low
  const inside = side === 'between' ? range(low + 2, high - 2) : side === 'more' ? near(high) : under(low)
  // The same digits the other way round come first when they fit: 54 is more than 45.
  const right = inside.includes(swapped(low)) && swapped(low) !== low ? swapped(low) : pick(ctx.rng, inside)
  const wrong =
    side === 'between'
      ? ctx.rng() < 0.5
        ? [under(low)[0], near(high)[0]]
        : ctx.rng() < 0.5
          ? under(low).slice(0, 2)
          : near(high).slice(0, 2)
      : wrongFrom(
          right,
          2,
          1,
          100,
          side === 'more'
            ? [swapped(low), ...under(low)].filter((n) => n < low)
            : [swapped(low), ...near(high)].filter((n) => n > high && n < high + 25),
        )
  const all = shuffle(ctx.rng, [right, ...wrong])
  const than = side === 'between' ? `between ${low} and ${high}` : `${side} than ${low}`
  const from = Math.max(0, Math.floor((Math.min(low, ...all) - 2) / 10) * 10)
  const to = Math.min(100, Math.ceil((Math.max(high, ...all) + 2) / 10) * 10)
  const line = {
    kind: 'line' as const,
    from,
    to,
    marks: side === 'between' ? [low, high] : [low],
    answer: right,
  }
  const where = {
    more: `More than ${low} comes after ${low} on the line.`,
    less: `Less than ${low} comes before ${low} on the line.`,
    between: `Between means after ${low} and before ${high}.`,
  }[side]
  return {
    kind: `than-${side}`,
    text: `Which number is ${than}?`,
    say: `Which number is ${than}? Tap it.`,
    hint: where,
    coach: { intro: where, reveal: `${right} is ${than}. Tap the number ${right}.` },
    stimulus: line,
    aid: { ...line, side },
    choices: all.map((n) => ({ key: String(n), visual: glyph(String(n)), wrongSay: `That is the number ${n}.` })),
    answer: all.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${right} is ${than}.`,
    itemKey: keyOf('than', side),
    topic: `than:${side}:${low}`,
  }
}

type Measured = { word: 'longest' | 'shortest' | 'tallest'; about: 'length' | 'height'; thing: LongThing | TallThing }

/** The two shorts are different things to learn: the shortest pencil lies down, the shortest candle stands up. */
const MEASURED: Measured[] = [
  { word: 'longest', about: 'length', thing: 'pencil' },
  { word: 'longest', about: 'length', thing: 'ribbon' },
  { word: 'shortest', about: 'length', thing: 'pencil' },
  { word: 'shortest', about: 'length', thing: 'ribbon' },
  { word: 'tallest', about: 'height', thing: 'flower' },
  { word: 'tallest', about: 'height', thing: 'candle' },
  { word: 'shortest', about: 'height', thing: 'flower' },
  { word: 'shortest', about: 'height', thing: 'candle' },
]

const FLOWERS: ColorId[] = ['red', 'blue', 'purple', 'orange', 'pink']

/** Three measures far enough apart to see, and where each begins, so that looking at one end only gives the wrong one. */
function trickyEnds(ctx: GenContext, sizes: number[], room: number, wantsLarge: boolean) {
  for (;;) {
    const order = shuffle(ctx.rng, sizes)
    const at = order.map((size) => randInt(ctx.rng, 0, Math.floor((room - size) / 6)) * 6)
    const right = order.indexOf(wantsLarge ? Math.max(...sizes) : Math.min(...sizes))
    const ends = order.map((size, i) => at[i] + size)
    const others = ends.filter((_, i) => i !== right)
    const fooled = wantsLarge
      ? others.some((end) => end >= ends[right] + 16)
      : others.some((end) => end <= ends[right] - 16)
    if (fooled) return { order, at, right }
  }
}

/** The longest or the tallest of three that do not begin in the same place: she has to look at both ends. */
function bothEnds(ctx: GenContext): Question {
  const topic = (m: Measured) => `${m.about}:${m.thing}:${m.word}`
  const key = (m: Measured) => keyOf(m.about, m.word)
  const measured = choose(ctx, MEASURED, topic, key)
  const { word, about, thing } = measured
  const lying3 = about === 'length'
  const sizes = lying3 ? [100, 150, 200] : [80, 118, 156]
  const room = lying3 ? LONG - 20 : 156 + 66
  const { order, at, right } = trickyEnds(ctx, sizes, room, word !== 'shortest')
  // A flower has a green stem and a yellow middle already.
  const colours = sample(ctx.rng, thing === 'flower' ? FLOWERS : BASIC_COLORS, 3)
  const draw = (i: number, together: boolean) =>
    lying3
      ? lying(thing as LongThing, 10 + (together ? 0 : at[i]), order[i], colours[i], together)
      : standing(thing as TallThing, together ? 0 : at[i], order[i], colours[i])
  return {
    kind: lying3 ? 'both-ends-long' : 'both-ends-tall',
    text: `Which ${thing} is the ${word}?`,
    say: `Which ${thing} is the ${word}? Tap it.`,
    hint: lying3 ? 'Look at both ends of each one.' : 'Look at each one from the bottom to the top.',
    coach: {
      intro: lying3 ? "They do not start together. Let's line them up." : "Let's stand them all on the ground.",
      reveal: `This ${thing} is the ${word}. Tap it.`,
    },
    stimulus: { kind: 'none' },
    choices: order.map((size, i) => ({ key: `${about}-${size}`, visual: draw(i, false), aid: draw(i, true) })),
    answer: right,
    correctSay: `${yes(ctx.rng)} That one is the ${word}.`,
    itemKey: key(measured),
    topic: topic(measured),
    wide: true,
    lay: lying3 ? 'rows' : 'columns',
  }
}

const blocksOf = (n: number) => `${n} ${n === 1 ? 'block' : 'blocks'}`

/** Measured in blocks: this one is 4 blocks long, which one is 2 blocks longer? */
function measuredInBlocks(ctx: GenContext): Question {
  const word = wayRound(ctx, 'measure', ['longer', 'shorter'])
  const by = randInt(ctx.rng, 1, 3)
  const n = word === 'longer' ? randInt(ctx.rng, 2, 10 - by) : randInt(ctx.rng, by + 1, 9)
  const change = word === 'longer' ? by : -by
  const right = n + change
  const wrong = wrongFrom(right, 2, 1, 10, [
    ...shuffle(ctx.rng, [n - change, by === 1 ? n + 2 * change : n + Math.sign(change), n]),
    right + 1,
    right - 1,
    right + 2,
  ])
  const all = shuffle(ctx.rng, [right, ...wrong])
  return {
    kind: `blocks-${word}`,
    text: `Which one is ${blocksOf(by)} ${word}?`,
    say: `This one is ${blocksOf(n)} long. Which one is ${blocksOf(by)} ${word}? Tap it.`,
    hint: word === 'longer' ? `Start with ${n}. Count ${by} more.` : `Start with ${n}. Take ${by} away.`,
    coach: {
      intro: word === 'longer' ? `${blocksOf(n)}, and ${by} more.` : `${blocksOf(n)}. Take ${by} away.`,
      given: word === 'longer' ? range(0, n - 1) : [],
      count: word === 'longer' ? range(n, right - 1) : range(0, right - 1),
      reveal: `That makes ${blocksOf(right)}. Tap the one with ${blocksOf(right)}.`,
    },
    stimulus: { kind: 'bar', n, change: 0 },
    aid: { kind: 'bar', n, change },
    choices: all.map((c) => ({
      key: `blocks-${c}`,
      visual: blockRow(c),
      wrongSay: `That one is ${blocksOf(c)} long.`,
    })),
    answer: all.indexOf(right),
    correctSay: `${yes(ctx.rng)} It is ${blocksOf(right)} long.`,
    itemKey: keyOf('measure', word),
    topic: `blocks:${n}:${change}`,
    wide: true,
    lay: 'rows',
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
    case 7:
      return bigNumerals(ctx)
    case 8:
      return threeBigNumerals(ctx)
    case 9:
      return onTheLine(ctx)
    case 10:
      return bothEnds(ctx)
    default:
      return measuredInBlocks(ctx)
  }
}
