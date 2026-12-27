/** Odd one out: from spotting a different picture to sorting by kind, colour or shape. */
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  LOOKALIKES,
  NEAR_CATEGORY_PAIRS,
  emojiName,
  type Category,
  type EmojiId,
} from '../data/emoji'
import { COLOR_IDS, SHAPE_IDS } from '../data/shapes'
import { pick, sample, shuffle } from '../lib/random'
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
    text: 'Which one is different?',
    say: 'Which one is different?',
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
    text: 'Which one does not belong?',
    say: 'Which one does not belong?',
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
      text: 'Which one is different?',
      say: 'Which one is different?',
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
    text: 'Which one is different?',
    say: 'Which one is different?',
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
    default:
      return byColourOrShape(ctx)
  }
}
