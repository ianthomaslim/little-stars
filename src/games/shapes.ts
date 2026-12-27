/** Shapes and colours: one idea at a time, then both together, then counting sides. */
import { BASIC_COLORS, BASIC_SHAPES, COLOR_IDS, SHAPE_IDS, type ColorId, type ShapeId } from '../data/shapes'
import { withArticle } from '../data/emoji'
import { pick, sample, shuffle } from '../lib/random'
import { choose, chooseWay } from './choose'
import { yes } from './phrases'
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

/** One thing worth knowing about each shape, said as a hint. */
const SHAPE_FACTS: Record<ShapeId, string> = {
  circle: 'A circle is round, with no corners.',
  square: 'A square has four sides, all the same length.',
  triangle: 'A triangle has three sides and three corners.',
  star: 'A star has five points.',
  heart: 'A heart has two round bumps at the top and a point at the bottom.',
  rectangle: 'A rectangle has four sides: two long and two short.',
  oval: 'An oval is like a stretched circle.',
  diamond: 'A diamond has four sides and stands on a point.',
  hexagon: 'A hexagon has six sides.',
}

function findColour(ctx: GenContext, colours: readonly ColorId[], count: number): Question {
  const topic = (c: ColorId) => `colour:${c}`
  const right = choose(ctx, colours, topic, (c) => `c:${c}`)
  const wrong = sample(
    ctx.rng,
    colours.filter((c) => c !== right),
    count - 1,
  )
  const all = shuffle(ctx.rng, [right, ...wrong])
  const drawn = pick(ctx.rng, BASIC_SHAPES)
  return {
    kind: 'colour',
    text: `Tap the ${right} one`,
    say: `Tap the ${right} one.`,
    hint: `Listen again. ${right}. Look at the colours.`,
    coach: { reveal: `This one is ${right}. Tap it.` },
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
  const right = choose(ctx, shapes, topic, (s) => `s:${s}`)
  const alike = tricky ? (SIMILAR[right] ?? []).filter((s) => shapes.includes(s)) : []
  const others = shapes.filter((s) => s !== right && !alike.includes(s))
  const wrong = [...sample(ctx.rng, alike, 1), ...sample(ctx.rng, others, count)].slice(0, count - 1)
  const all = shuffle(ctx.rng, [right, ...wrong])
  const colour = pick(ctx.rng, COLOR_IDS)
  return {
    kind: 'shape',
    text: `Tap the ${right}`,
    say: `Tap the ${right}.`,
    hint: SHAPE_FACTS[right],
    coach: { reveal: `This is the ${right}. ${SHAPE_FACTS[right]} Tap it.` },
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
  const rightShape = chooseWay(ctx, SHAPE_IDS, (s) => `s:${s}`)
  const otherShape = pick(
    ctx.rng,
    SHAPE_IDS.filter((s) => s !== rightShape),
  )
  const [rightColour, otherColour] = sample(ctx.rng, COLOR_IDS, 2)
  const topic = `both:${rightColour}-${rightShape}`
  const all = shuffle(ctx.rng, [
    { s: rightShape, c: rightColour },
    { s: otherShape, c: rightColour },
    { s: rightShape, c: otherColour },
    { s: otherShape, c: otherColour },
  ])
  return {
    kind: 'colour-shape',
    text: `Tap the ${rightColour} ${rightShape}`,
    say: `Tap the ${rightColour} ${rightShape}.`,
    hint: `It must be ${rightColour}, and it must be ${withArticle(rightShape)}.`,
    coach: { reveal: `This one is ${rightColour}, and it is ${withArticle(rightShape)}. Tap it.` },
    stimulus: { kind: 'none' },
    choices: all.map((x) => ({
      key: `${x.c}-${x.s}`,
      visual: shape(x.s, x.c),
      wrongSay: `That is ${withArticle(`${x.c} ${x.s}`)}.`,
    })),
    answer: all.findIndex((x) => x.s === rightShape && x.c === rightColour),
    correctSay: `${yes(ctx.rng)} That is ${withArticle(`${rightColour} ${rightShape}`)}.`,
    itemKey: `s:${rightShape}`,
    topic,
  }
}

/** Straight sides on each shape that has a number worth counting. */
const SIDES: { shape: ShapeId; sides: number }[] = [
  { shape: 'triangle', sides: 3 },
  { shape: 'square', sides: 4 },
  { shape: 'rectangle', sides: 4 },
  { shape: 'diamond', sides: 4 },
  { shape: 'hexagon', sides: 6 },
  { shape: 'circle', sides: 0 },
  { shape: 'oval', sides: 0 },
]
const SIDE_WORDS: Record<number, string> = { 3: 'three', 4: 'four', 6: 'six' }

/** "Tap the shape with three sides": describing shapes, not just naming them. */
function countSides(ctx: GenContext): Question {
  const topic = (n: number) => `sides:${n}`
  const key = (n: number) => `sides:${n}`
  const sides = choose(ctx, [3, 4, 6, 0], topic, key)
  const right = pick(
    ctx.rng,
    SIDES.filter((x) => x.sides === sides),
  ).shape
  // The other shapes each have a different number of sides from the answer.
  const others = sample(
    ctx.rng,
    SIDES.filter((x) => x.sides !== sides),
    2,
  ).map((x) => x.shape)
  const all = shuffle(ctx.rng, [right, ...others])
  const colour = pick(ctx.rng, COLOR_IDS)
  const describeSides = (shapeId: ShapeId) => {
    const n = SIDES.find((x) => x.shape === shapeId)?.sides ?? 0
    return n === 0
      ? `${withArticle(shapeId)} is round. It has no corners`
      : `${withArticle(shapeId)} has ${SIDE_WORDS[n]} sides`
  }
  const sentence = (text: string) => text[0].toUpperCase() + text.slice(1)
  const ask = sides === 0 ? 'Tap the shape with no corners' : `Tap the shape with ${SIDE_WORDS[sides]} sides`
  return {
    kind: 'sides',
    text: ask,
    say: `${ask}.`,
    hint: sides === 0 ? 'Look for the round shape.' : 'Count the sides of each shape.',
    coach: { reveal: `${sentence(describeSides(right))}. Tap the ${right}.` },
    stimulus: { kind: 'none' },
    choices: all.map((s) => ({ key: s, visual: shape(s, colour), wrongSay: `${sentence(describeSides(s))}.` })),
    answer: all.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${sentence(describeSides(right))}.`,
    itemKey: key(sides),
    topic: topic(sides),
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
    case 5:
      return findBoth(ctx)
    default:
      return countSides(ctx)
  }
}
