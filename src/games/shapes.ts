/** Shapes and colours: one idea at a time, then both together. */
import { BASIC_COLORS, BASIC_SHAPES, COLOR_IDS, SHAPE_IDS, type ColorId, type ShapeId } from '../data/shapes'
import { withArticle } from '../data/emoji'
import { pick, pickWeighted, sample, shuffle } from '../lib/random'
import { freshPool, yes } from './phrases'
import { shape, type GenContext, type Generator, type Question } from './types'

/** Shapes that are easy to mix up, offered as wrong answers on the harder level. */
const SIMILAR: Partial<Record<ShapeId, ShapeId[]>> = {
  circle: ['oval', 'hexagon'],
  oval: ['circle'],
  square: ['rectangle', 'diamond'],
  rectangle: ['square'],
  diamond: ['square', 'triangle'],
  hexagon: ['circle'],
  triangle: ['diamond'],
}

function findColour(ctx: GenContext, colours: readonly ColorId[], count: number): Question {
  const topic = (c: ColorId) => `colour:${c}`
  const right = pickWeighted(ctx.rng, freshPool(colours, topic, ctx.used, ctx.last), (c) => ctx.weight(`c:${c}`))
  const wrong = sample(
    ctx.rng,
    colours.filter((c) => c !== right),
    count - 1,
  )
  const all = shuffle(ctx.rng, [right, ...wrong])
  const drawn = pick(ctx.rng, BASIC_SHAPES)
  return {
    text: `Find the ${right} one`,
    say: `Find the ${right} one.`,
    stimulus: { kind: 'none' },
    choices: all.map((c) => ({ key: c, visual: shape(drawn, c), wrongSay: `That one is ${c}.` })),
    answer: all.indexOf(right),
    correctSay: `${yes(ctx.rng)} That one is ${right}.`,
    itemKey: `c:${right}`,
    topic: topic(right),
  }
}

function findShape(ctx: GenContext, shapes: readonly ShapeId[], count: number, tricky: boolean): Question {
  const topic = (s: ShapeId) => `shape:${s}`
  const right = pickWeighted(ctx.rng, freshPool(shapes, topic, ctx.used, ctx.last), (s) => ctx.weight(`s:${s}`))
  const alike = tricky ? (SIMILAR[right] ?? []).filter((s) => shapes.includes(s)) : []
  const others = shapes.filter((s) => s !== right && !alike.includes(s))
  const wrong = [...sample(ctx.rng, alike, 1), ...sample(ctx.rng, others, count)].slice(0, count - 1)
  const all = shuffle(ctx.rng, [right, ...wrong])
  const colour = pick(ctx.rng, COLOR_IDS)
  return {
    text: `Find the ${right}`,
    say: `Find the ${right}.`,
    stimulus: { kind: 'none' },
    choices: all.map((s) => ({ key: s, visual: shape(s, colour), wrongSay: `That is ${withArticle(s)}.` })),
    answer: all.indexOf(right),
    correctSay: `${yes(ctx.rng)} That is ${withArticle(right)}.`,
    itemKey: `s:${right}`,
    topic: topic(right),
  }
}

/** "Find the blue triangle": the wrong answers each share the colour, the shape, or neither. */
function findBoth(ctx: GenContext): Question {
  const [rightShape, otherShape] = sample(ctx.rng, SHAPE_IDS, 2)
  const [rightColour, otherColour] = sample(ctx.rng, COLOR_IDS, 2)
  const topic = `both:${rightColour}-${rightShape}`
  const all = shuffle(ctx.rng, [
    { s: rightShape, c: rightColour },
    { s: otherShape, c: rightColour },
    { s: rightShape, c: otherColour },
    { s: otherShape, c: otherColour },
  ])
  return {
    text: `Find the ${rightColour} ${rightShape}`,
    say: `Find the ${rightColour} ${rightShape}.`,
    stimulus: { kind: 'none' },
    choices: all.map((x) => ({ key: `${x.c}-${x.s}`, visual: shape(x.s, x.c), wrongSay: `That is a ${x.c} ${x.s}.` })),
    answer: all.findIndex((x) => x.s === rightShape && x.c === rightColour),
    correctSay: `${yes(ctx.rng)} A ${rightColour} ${rightShape}.`,
    itemKey: `s:${rightShape}`,
    topic,
  }
}

export const shapes: Generator = (level, ctx) => {
  switch (level) {
    case 1:
      return findColour(ctx, BASIC_COLORS, 3)
    case 2:
      return findColour(ctx, COLOR_IDS, 4)
    case 3:
      return findShape(ctx, BASIC_SHAPES, 3, false)
    case 4:
      return findShape(ctx, SHAPE_IDS, 4, true)
    default:
      return findBoth(ctx)
  }
}
