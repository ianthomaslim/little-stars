/** Patterns: see what repeats, then say what comes next. */
import { COUNTABLES, emojiName } from '../data/emoji'
import { COLOR_IDS, SHAPE_IDS } from '../data/shapes'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { yes } from './phrases'
import { emoji, shape, visualKey, type GenContext, type Generator, type Question, type Visual } from './types'

type Token = { visual: Visual; name: string }

/** Three different things to build a pattern from, all of one kind so only one feature changes. */
function tokens(ctx: GenContext, count: number): Token[] {
  const theme = pick(ctx.rng, ['colours', 'shapes', 'pictures', 'pictures'] as const)
  if (theme === 'colours') {
    return sample(ctx.rng, COLOR_IDS, count).map((c) => ({ visual: shape('circle', c), name: c }))
  }
  if (theme === 'shapes') {
    const colour = pick(ctx.rng, COLOR_IDS)
    return sample(ctx.rng, SHAPE_IDS, count).map((s) => ({ visual: shape(s, colour), name: s }))
  }
  return sample(ctx.rng, COUNTABLES, count).map((id) => ({ visual: emoji(id), name: emojiName(id) }))
}

/** The repeating unit for each level, as positions into the token list. */
const UNITS: Record<number, number[][]> = {
  1: [[0, 1]],
  2: [
    [0, 0, 1],
    [0, 1, 1],
  ],
  3: [[0, 1, 2]],
  4: [
    [0, 0, 1, 1],
    [0, 1, 0, 2],
  ],
}

/** True when the row can be read as something repeating every 2, 3 or 4 places. */
export function repeats(row: readonly string[]): boolean {
  return [2, 3, 4].some((n) => n < row.length && row.every((k, i) => i < n || k === row[i - n]))
}

type Layout = { length: number; gap: number }

/** The most pictures in one row, counting the gap. */
const MAX_ROW = 7

/**
 * Chooses how much of the pattern to show and where the gap goes, so that
 * only one of the three pieces can fill it. A short row such as "A A B A A ?"
 * could fairly be finished two ways, so those are thrown back.
 */
function layout(ctx: GenContext, unit: number[], gapInMiddle: boolean): Layout {
  const fair = ({ length, gap }: Layout) => {
    const row = Array.from({ length }, (_, i) => String(unit[i % unit.length]))
    return ['0', '1', '2'].filter((piece) => repeats(row.map((k, i) => (i === gap ? piece : k)))).length === 1
  }
  for (let attempt = 0; attempt < 30; attempt++) {
    // Two full turns of the pattern and a little more, but never more than a
    // phone can show at a size small eyes can read.
    const length = Math.min(MAX_ROW, unit.length * 2 + 1 + randInt(ctx.rng, 0, unit.length - 1))
    const gap = gapInMiddle ? randInt(ctx.rng, unit.length, length - 2) : length - 1
    if (fair({ length, gap })) return { length, gap }
  }
  // Always fair: the longest row with the gap at the end.
  return { length: MAX_ROW, gap: MAX_ROW - 1 }
}

export const patterns: Generator = (level, ctx): Question => {
  const gapInMiddle = level >= 5
  const unit = pick(ctx.rng, UNITS[gapInMiddle ? randInt(ctx.rng, 1, 4) : Math.max(1, Math.min(4, level))])
  const all = tokens(ctx, 3)
  const { length, gap } = layout(ctx, unit, gapInMiddle)
  const row = Array.from({ length }, (_, i) => all[unit[i % unit.length]])
  const right = row[gap]
  // All three pieces are offered; in a two-part pattern the third is a newcomer.
  const choices = shuffle(ctx.rng, all)

  const chant = row
    .slice(0, gap)
    .map((t) => t.name)
    .join(', ')
  const question = gap === length - 1 ? 'What comes next?' : 'What is missing?'
  return {
    text: question,
    // Chanting a short pattern aloud is how it is taught; longer ones are left to look at.
    say: !gapInMiddle && level <= 2 ? `${chant}. ${question}` : question,
    stimulus: { kind: 'sequence', items: row.map((t, i) => (i === gap ? null : t.visual)) },
    choices: choices.map((t) => ({ key: visualKey(t.visual), visual: t.visual })),
    answer: choices.indexOf(right),
    correctSay:
      gap === length - 1 ? `${yes(ctx.rng)} ${right.name} comes next.` : `${yes(ctx.rng)} ${right.name} was missing.`,
    topic: `pattern:${unit.join('')}:${all.map((t) => t.name).join('-')}`,
  }
}
