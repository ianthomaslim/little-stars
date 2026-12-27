/** Odd one out: from spotting a different picture to sorting by kind, colour, shape or number. */
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  COUNTABLES,
  LOOKALIKES,
  NEAR_CATEGORY_PAIRS,
  emojiName,
  emojiPlural,
  withArticle,
  type Category,
  type EmojiId,
} from '../data/emoji'
import { COLOR_IDS, SHAPE_IDS } from '../data/shapes'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { yes } from './phrases'
import { emoji, shape, type Choice, type GenContext, type Generator, type Question, type Visual } from './types'

/** Three "same" visuals and one odd one, shuffled. Keys carry the position so repeats stay unique. */
function build(ctx: GenContext, same: Visual[], odd: Visual): { choices: Choice[]; answer: number } {
  const slots = shuffle(ctx.rng, [...same.map((visual) => ({ visual, odd: false })), { visual: odd, odd: true }])
  return {
    choices: slots.map((slot, i) => ({ key: `slot-${i}`, visual: slot.visual })),
    answer: slots.findIndex((slot) => slot.odd),
  }
}

function threeTheSame(ctx: GenContext, lookalike: boolean): Question {
  let same: EmojiId
  let odd: EmojiId
  if (lookalike) {
    ;[same, odd] = sample(ctx.rng, pick(ctx.rng, LOOKALIKES), 2)
  } else {
    const [a, b] = sample(ctx.rng, CATEGORIES, 2)
    same = pick(ctx.rng, a.items)
    odd = pick(ctx.rng, b.items)
  }
  return {
    kind: 'odd-same',
    text: 'Which one is different?',
    say: 'Three are the same. One is different. Tap the one that is different.',
    hint: 'Look closely at each picture. Three are just the same.',
    coach: {
      reveal: `These three are all ${emojiPlural(same)}. This one is ${withArticle(emojiName(odd))}. Tap the ${emojiName(odd)}.`,
    },
    stimulus: { kind: 'none' },
    ...build(ctx, [emoji(same), emoji(same), emoji(same)], emoji(odd)),
    correctSay: `${yes(ctx.rng)} The ${emojiName(odd)} is different.`,
    topic: `same:${same}:${odd}`,
  }
}

function byKind(ctx: GenContext, near: boolean): Question {
  let main: Category
  let other: Category
  if (near) {
    const [a, b] = shuffle(ctx.rng, pick(ctx.rng, NEAR_CATEGORY_PAIRS))
    main = CATEGORY_BY_ID[a]
    other = CATEGORY_BY_ID[b]
  } else {
    main = pick(ctx.rng, CATEGORIES)
    other = pick(
      ctx.rng,
      CATEGORIES.filter((c) => c.family !== main.family),
    )
  }
  const same = sample(ctx.rng, main.items, 3)
  const odd = pick(ctx.rng, other.items)
  return {
    kind: 'odd-kind',
    text: 'Which one does not belong?',
    say: 'Three belong together. One does not belong. Tap the one that does not belong.',
    hint: `Three of them are ${main.noun}. Which one is not?`,
    coach: {
      reveal: `Three of them are ${main.noun}. The ${emojiName(odd)} is not. Tap the ${emojiName(odd)}.`,
    },
    stimulus: { kind: 'none' },
    ...build(ctx, same.map(emoji), emoji(odd)),
    correctSay: `${yes(ctx.rng)} The others are all ${main.noun}.`,
    topic: `kind:${main.id}:${other.id}:${odd}`,
  }
}

/** Shapes where either the colour or the shape gives the odd one away, never both. */
function byColourOrShape(ctx: GenContext): Question {
  if (ctx.rng() < 0.5) {
    const [colour, oddColour] = sample(ctx.rng, COLOR_IDS, 2)
    const shapes = sample(ctx.rng, SHAPE_IDS, 4)
    return {
      kind: 'odd-feature',
      text: 'Which one is different?',
      say: 'Three go together. One is different. Tap the one that is different.',
      hint: 'Look at the colours.',
      coach: { reveal: `Three of them are ${colour}. This one is ${oddColour}. Tap it.` },
      stimulus: { kind: 'none' },
      ...build(
        ctx,
        shapes.slice(0, 3).map((s) => shape(s, colour)),
        shape(shapes[3], oddColour),
      ),
      correctSay: `${yes(ctx.rng)} The others are all ${colour}.`,
      topic: `colour:${colour}:${oddColour}`,
    }
  }
  const [same, oddShape] = sample(ctx.rng, SHAPE_IDS, 2)
  const colours = sample(ctx.rng, COLOR_IDS, 4)
  return {
    kind: 'odd-feature',
    text: 'Which one is different?',
    say: 'Three go together. One is different. Tap the one that is different.',
    hint: 'Look at the shapes.',
    coach: { reveal: `Three of them are ${same}s. This one is ${withArticle(oddShape)}. Tap it.` },
    stimulus: { kind: 'none' },
    ...build(
      ctx,
      colours.slice(0, 3).map((c) => shape(same, c)),
      shape(oddShape, colours[3]),
    ),
    correctSay: `${yes(ctx.rng)} The others are all ${same}s.`,
    topic: `shape:${same}:${oddShape}`,
  }
}

/** Four groups of the same thing: three have the same number, one does not. */
function byNumber(ctx: GenContext): Question {
  const item = pick(ctx.rng, COUNTABLES)
  const same = randInt(ctx.rng, 2, 5)
  const odd = pick(
    ctx.rng,
    [same - 1, same + 1].filter((n) => n >= 1 && n <= 6),
  )
  const group = (count: number): Visual => ({ kind: 'group', item: emoji(item), count, cols: 3, rows: 2 })
  return {
    kind: 'odd-number',
    text: 'Which group has a different number?',
    say: 'Count each group. Three groups have the same number. Tap the group that is different.',
    hint: 'Count each group. Three have the same number.',
    coach: { reveal: `Three groups have ${same}. This group has ${odd}. Tap it.` },
    stimulus: { kind: 'none' },
    ...build(ctx, [group(same), group(same), group(same)], group(odd)),
    correctSay: `${yes(ctx.rng)} That group has ${odd}. The others have ${same}.`,
    topic: `number:${same}:${odd}`,
  }
}

export const oddone: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return threeTheSame(ctx, false)
    case 2:
      return threeTheSame(ctx, true)
    case 3:
      return byKind(ctx, false)
    case 4:
      return byKind(ctx, true)
    case 5:
      return byColourOrShape(ctx)
    default:
      return byNumber(ctx)
  }
}
