/** Solid shapes: finding one by its name, and the one that a drum or a ball is shaped like. */
import { COLOR_IDS, type ColorId } from '../data/shapes'
import { SOLID_FACTS, SOLID_IDS, SOLID_THINGS, type SolidId } from '../data/solids'
import { emojiName, withArticle } from '../data/emoji'
import { sample, shuffle } from '../lib/random'
import { choose } from './choose'
import { yes } from './phrases'
import { emoji, type Choice, type GenContext, type Question } from './types'

/** On a black one the shades cannot be seen. */
const COLOURS = COLOR_IDS.filter((colour) => colour !== 'black')
const solid = (id: SolidId, color: ColorId): Choice => ({
  key: id,
  visual: { kind: 'solid', solid: id, color },
  wrongSay: `That is ${withArticle(id)}.`,
})

/** The right one among others, and a box is never the wrong one for a cube: which is which is hard enough by itself. */
function choicesFor(ctx: GenContext, right: SolidId, count: number, nearly: boolean, never?: SolidId) {
  const boxes: SolidId[] = ['cube', 'cuboid']
  const others = SOLID_IDS.filter(
    (id) => id !== right && id !== never && (nearly || !(boxes.includes(id) && boxes.includes(right))),
  )
  const all = shuffle(ctx.rng, [right, ...sample(ctx.rng, others, count - 1)])
  const colours = sample(ctx.rng, COLOURS, count)
  return { choices: all.map((id, i) => solid(id, colours[i])), answer: all.indexOf(right) }
}

/** Which one is a cone? */
export function findSolid(ctx: GenContext): Question {
  const topic = (id: SolidId) => `solid:${id}`
  const right = choose(ctx, SOLID_IDS, topic, topic)
  const name = withArticle(right)
  return {
    kind: 'solid',
    text: `Which one is ${name}?`,
    say: `Which one is ${name}? Tap it.`,
    hint: SOLID_FACTS[right],
    coach: { intro: SOLID_FACTS[right], reveal: `This one is ${name}. Tap it.` },
    stimulus: { kind: 'none' },
    ...choicesFor(ctx, right, 4, ctx.rng() < 0.5),
    correctSay: `${yes(ctx.rng)} That is ${name}.`,
    itemKey: topic(right),
    topic: topic(right),
  }
}

/** What is a drum shaped like? */
export function solidAround(ctx: GenContext): Question {
  const topic = ({ thing }: (typeof SOLID_THINGS)[number]) => `like:${thing}`
  const key = ({ solid: id }: (typeof SOLID_THINGS)[number]) => `like:${id}`
  const right = choose(ctx, SOLID_THINGS, topic, key)
  const thing = emojiName(right.thing)
  const is = `The ${thing} is shaped like ${withArticle(right.solid)}.`
  return {
    kind: 'solid-thing',
    text: `What is the ${thing} shaped like?`,
    say: `Look at the ${thing}. Which one is shaped like it? Tap it.`,
    hint: 'Does it have corners? Is it round? Does it have a point?',
    coach: { intro: SOLID_FACTS[right.solid], reveal: `${is} Tap it.` },
    stimulus: { kind: 'visual', visual: emoji(right.thing) },
    // In a flat picture a pointed tree could be either.
    ...choicesFor(ctx, right.solid, 3, false, right.solid === 'cone' ? 'pyramid' : undefined),
    correctSay: `${yes(ctx.rng)} ${is}`,
    itemKey: key(right),
    topic: topic(right),
  }
}
