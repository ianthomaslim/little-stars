/** More or less: sizes first, then amounts, then the numbers themselves. */
import { COUNTABLES, emojiName, emojiPlural } from '../data/emoji'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { yes } from './phrases'
import { emoji, glyph, type GenContext, type Generator, type Question } from './types'

function biggerOrSmaller(ctx: GenContext): Question {
  const item = pick(ctx.rng, COUNTABLES)
  const word = ctx.rng() < 0.6 ? 'bigger' : 'smaller'
  const scales = shuffle(ctx.rng, [1, 0.5])
  return {
    text: `Which ${emojiName(item)} is ${word}?`,
    say: `Which ${emojiName(item)} is ${word}?`,
    stimulus: { kind: 'none' },
    choices: scales.map((scale) => ({ key: `size-${scale}`, visual: { kind: 'sized', item: emoji(item), scale } })),
    answer: scales.indexOf(word === 'bigger' ? 1 : 0.5),
    correctSay: `${yes(ctx.rng)} That one is ${word}.`,
    topic: `size:${item}:${word}`,
  }
}

function groups(ctx: GenContext, counts: number[], word: 'more' | 'fewer' | 'the most' | 'the fewest'): Question {
  const item = pick(ctx.rng, COUNTABLES)
  const wantsLarge = word === 'more' || word === 'the most'
  const right = wantsLarge ? Math.max(...counts) : Math.min(...counts)
  const others = counts.filter((n) => n !== right)
  const ordered = shuffle(ctx.rng, counts)
  const than =
    counts.length === 2 ? `${right} is ${wantsLarge ? 'more' : 'fewer'} than ${others[0]}.` : `${right} is ${word}.`
  return {
    text: `Which group has ${word}?`,
    say: `Which group has ${word} ${emojiPlural(item)}?`,
    stimulus: { kind: 'none' },
    choices: ordered.map((n) => ({
      key: `group-${n}`,
      // The same 5 × 2 grid for every group, so the bigger group really looks bigger.
      visual: { kind: 'group', item: emoji(item), count: n, cols: 5, rows: 2 },
      wrongSay: `That group has ${n}.`,
    })),
    answer: ordered.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${than}`,
    topic: `groups:${[...counts].sort((a, b) => a - b).join('-')}:${word}`,
    wide: true,
  }
}

function numerals(ctx: GenContext, max: number): Question {
  const [a, b] = sample(
    ctx.rng,
    Array.from({ length: max }, (_, i) => i + 1),
    2,
  )
  const word = ctx.rng() < 0.6 ? 'bigger' : 'smaller'
  const right = word === 'bigger' ? Math.max(a, b) : Math.min(a, b)
  const other = right === a ? b : a
  return {
    text: `Which number is ${word}?`,
    say: `Which number is ${word}? ${a}, or ${b}?`,
    stimulus: { kind: 'none' },
    choices: [a, b].map((n) => ({ key: String(n), visual: glyph(String(n)) })),
    answer: [a, b].indexOf(right),
    correctSay: `${yes(ctx.rng)} ${right} is ${word} than ${other}.`,
    topic: `numerals:${Math.min(a, b)}-${Math.max(a, b)}:${word}`,
  }
}

export const compare: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return biggerOrSmaller(ctx)
    case 2: {
      // A gap of three or more: the bigger group is plain to see without counting.
      const small = randInt(ctx.rng, 1, 3)
      return groups(ctx, [small, small + randInt(ctx.rng, 3, 5)], 'more')
    }
    case 3: {
      const small = randInt(ctx.rng, 1, 7)
      const large = Math.min(10, small + randInt(ctx.rng, 2, 4))
      return groups(ctx, [small, large], ctx.rng() < 0.5 ? 'more' : 'fewer')
    }
    case 4: {
      const counts = sample(ctx.rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3)
      return groups(ctx, counts, ctx.rng() < 0.5 ? 'the most' : 'the fewest')
    }
    case 5:
      return numerals(ctx, 10)
    default:
      return numerals(ctx, 20)
  }
}
