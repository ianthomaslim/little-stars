/** Patterns: see what repeats, then say what comes next. Later, two features change at once. The rest is in morepatterns.ts. */
import { COUNTABLES, emojiName } from '../data/emoji'
import { COLOR_IDS, SHAPE_IDS } from '../data/shapes'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { chooseWay } from './choose'
import { gridPattern, growing, numberPattern, turning } from './morepatterns'
import { yes } from './phrases'
import { emoji, shape, visualKey, type GenContext, type Generator, type Question, type Visual } from './types'

/** `one` is how it is called in a sentence: "The red one comes next." */
type Token = { visual: Visual; name: string; one?: string }

/** Three different things to build a pattern from, all of one kind so only one feature changes. */
function tokens(ctx: GenContext, count: number): Token[] {
  const theme = pick(ctx.rng, ['colours', 'shapes', 'pictures', 'pictures'] as const)
  if (theme === 'colours') {
    return sample(ctx.rng, COLOR_IDS, count).map((c) => ({ visual: shape('circle', c), name: c, one: `${c} one` }))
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

/** "pattern:AAB" */
const keyOf = (unit: number[]) => `pattern:${unit.map((i) => 'ABC'[i]).join('')}`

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

/** Two things that differ in colour and in shape, plus a look-alike that shares one of the two. */
function twoFeatureTokens(ctx: GenContext): Token[] {
  const [c1, c2] = sample(ctx.rng, COLOR_IDS, 2)
  const [s1, s2] = sample(ctx.rng, SHAPE_IDS, 2)
  const token = (c: (typeof COLOR_IDS)[number], s: (typeof SHAPE_IDS)[number]): Token => ({
    visual: shape(s, c),
    name: `${c} ${s}`,
  })
  return [token(c1, s1), token(c2, s2), ctx.rng() < 0.5 ? token(c1, s2) : token(c2, s1)]
}

export const patterns: Generator = (level, ctx): Question => {
  switch (level) {
    case 7:
      return growing(ctx)
    case 8:
      return turning(ctx)
    case 9:
      return numberPattern(ctx)
    case 10:
      return gridPattern(ctx, 2)
    case 11:
      return gridPattern(ctx, 3)
    default:
      return repeating(level, ctx)
  }
}

/** Levels 1 to 6: something that comes again and again. */
function repeating(level: number, ctx: GenContext): Question {
  const gapInMiddle = level === 5
  const twoFeatures = level >= 6
  const unitLevels = gapInMiddle ? [1, 2, 3, 4] : twoFeatures ? [1, 2] : [Math.min(4, Math.max(1, level))]
  const unit = chooseWay(
    ctx,
    unitLevels.flatMap((l) => UNITS[l]),
    keyOf,
  )
  const all = twoFeatures ? twoFeatureTokens(ctx) : tokens(ctx, 3)
  const { length, gap } = layout(ctx, unit, gapInMiddle)
  const row = Array.from({ length }, (_, i) => all[unit[i % unit.length]])
  const right = row[gap]
  const it = right.one ?? right.name
  // All three pieces are offered; in a two-part pattern the third is a newcomer.
  const choices = shuffle(ctx.rng, all)

  const atEnd = gap === length - 1
  const before = row
    .slice(0, gap)
    .map((t) => t.name)
    .join(', ')
  const whole = row.map((t) => t.name).join(', ')
  const part = unit.map((i) => all[i].name).join(', ')
  const question = atEnd ? 'What comes next?' : 'What is missing?'
  return {
    kind: atEnd ? 'pattern-next' : 'pattern-missing',
    text: question,
    // Chanting a short pattern aloud is how it is taught; longer ones are left to look at.
    say: atEnd && level <= 2 ? `${before}. What comes next? Tap it.` : `Look at the pattern. ${question} Tap it.`,
    hint: atEnd
      ? `This part comes again and again: ${part}. What comes next?`
      : 'Say the pattern out loud. Which part repeats?',
    coach: {
      intro: atEnd ? `Listen to the pattern. ${before}.` : `Listen to the pattern. ${whole}.`,
      reveal: atEnd ? `The ${it} comes next. Tap the ${it}.` : `The ${it} is missing. Tap the ${it}.`,
    },
    stimulus: { kind: 'sequence', items: row.map((t, i) => (i === gap ? null : t.visual)) },
    choices: choices.map((t) => ({ key: visualKey(t.visual), visual: t.visual })),
    answer: choices.indexOf(right),
    correctSay: atEnd ? `${yes(ctx.rng)} The ${it} comes next.` : `${yes(ctx.rng)} The ${it} was missing.`,
    itemKey: keyOf(unit),
    topic: `pattern:${unit.join('')}:${all.map((t) => t.name).join('-')}`,
  }
}
