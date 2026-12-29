/** Odd one out: from spotting a different picture to sorting by kind, colour, shape or number. */
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  COULD_BE_ONE,
  COUNTABLES,
  LOOKALIKES,
  NEAR_CATEGORY_PAIRS,
  emojiName,
  emojiPlural,
  isOrAre,
  oneOf,
  withArticle,
  type Category,
  type EmojiId,
} from '../data/emoji'
import { COLOR_IDS, SHAPE_IDS } from '../data/shapes'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { choose, chooseWay } from './choose'
import { byAmount, byFirstSound, byPlace, byUse } from './moreodd'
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
      reveal: `These three are all ${emojiPlural(same)}. ${isOrAre(odd) === 'are' ? 'These are' : 'This one is'} ${oneOf(odd)}. Tap the ${emojiName(odd)}.`,
    },
    stimulus: { kind: 'none' },
    ...build(ctx, [emoji(same), emoji(same), emoji(same)], emoji(odd)),
    correctSay: `${yes(ctx.rng)} The ${emojiName(odd)} ${isOrAre(odd)} different.`,
    itemKey: lookalike ? 'sort:alike' : 'sort:picture',
    topic: `same:${same}:${odd}`,
  }
}

function byKind(ctx: GenContext, near: boolean): Question {
  // Which kinds may be put together: the three that belong come from the first.
  const oddOnes = (kind: Category, other: Category) => other.items.filter((id) => !COULD_BE_ONE[kind.id]?.includes(id))
  const pairs = (
    near
      ? NEAR_CATEGORY_PAIRS.flatMap(([a, b]): [Category, Category][] => [
          [CATEGORY_BY_ID[a], CATEGORY_BY_ID[b]],
          [CATEGORY_BY_ID[b], CATEGORY_BY_ID[a]],
        ])
      : CATEGORIES.flatMap((a) =>
          CATEGORIES.filter((b) => b.family !== a.family).map((b): [Category, Category] => [a, b]),
        )
  ).filter(([kind, other]) => oddOnes(kind, other).length > 0)
  const key = ([kind]: [Category, Category]) => `kind:${kind.id}`
  const [main, other] = choose(ctx, pairs, key, key)
  const same = sample(ctx.rng, main.items, 3)
  const odd = pick(ctx.rng, oddOnes(main, other))
  return {
    kind: 'odd-kind',
    text: 'Which one does not belong?',
    say: 'Three belong together. One does not belong. Tap the one that does not belong.',
    hint: `Three of them are ${main.noun}. Which one is not?`,
    coach: {
      reveal: `Three of them are ${main.noun}. The ${emojiName(odd)} ${isOrAre(odd)} not. Tap the ${emojiName(odd)}.`,
    },
    stimulus: { kind: 'none' },
    ...build(ctx, same.map(emoji), emoji(odd)),
    correctSay: `${yes(ctx.rng)} The others are all ${main.noun}.`,
    itemKey: key([main, other]),
    topic: key([main, other]),
  }
}

/** Shapes where either the colour or the shape gives the odd one away, never both. */
function byColourOrShape(ctx: GenContext): Question {
  const by = chooseWay(ctx, ['colour', 'shape'] as const, (way) => `sort:${way}`)
  if (by === 'colour') {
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
      itemKey: 'sort:colour',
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
    itemKey: 'sort:shape',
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
    itemKey: 'sort:number',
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
    case 6:
      return byNumber(ctx)
    case 7:
      return byUse(ctx)
    case 8:
      return byPlace(ctx)
    case 9:
      return byAmount(ctx)
    default:
      return byFirstSound(ctx)
  }
}
