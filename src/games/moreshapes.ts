/**
 * Shapes, looked at more closely: pieces of a circle, the same shape turned
 * round, the shapes of things around us, the shapes a picture is made of, and
 * what two shapes make together.
 */
import { BASIC_COLORS, COLOR_IDS, SHAPE_IDS, type AnyShape } from '../data/shapes'
import {
  JOINED,
  PICTURE,
  SHAPE_PICTURES,
  SHAPE_THINGS,
  countedAs,
  type Counted,
  type Joined,
  type ShapePicture,
  type ShapeThing,
} from '../data/shapeThings'
import { withArticle } from '../data/emoji'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { choose } from './choose'
import { numberChoices, range } from './numerals'
import { yes } from './phrases'
import type { Choice, GenContext, Part, Question, Visual } from './types'

/** One thing worth knowing about each shape, said as a hint. */
export const SHAPE_FACTS: Record<AnyShape, string> = {
  circle: 'A circle is round, with no corners.',
  square: 'A square has four sides, all the same length.',
  triangle: 'A triangle has three sides and three corners.',
  star: 'A star has five points.',
  heart: 'A heart has two round bumps at the top and a point at the bottom.',
  rectangle: 'A rectangle has four sides: two long and two short.',
  oval: 'An oval is like a stretched circle.',
  diamond: 'A diamond has four sides and stands on a point.',
  hexagon: 'A hexagon has six sides.',
  'half circle': 'A half circle has one straight side and one round side.',
  'quarter circle': 'A quarter circle has two straight sides and one round side.',
}

const drawing = (name: string, parts: Part[]): Visual => ({ kind: 'drawing', name, width: 100, height: 100, parts })
const turned = (shape: AnyShape, color: (typeof COLOR_IDS)[number], turn: number, scale = 1): Visual => ({
  kind: 'shape',
  shape,
  color,
  turn,
  scale,
})

// ------------------------------------------------------- pieces of a circle

const PALE = '#f1ede2'

/** A circle cut into two or four, with one of the pieces coloured in. */
function cutCircle(pieces: 2 | 4): Visual {
  const parts: Part[] =
    pieces === 2
      ? [
          { shape: 'half circle', x: 8, y: 8, w: 84, h: 42, fill: 'orange' },
          { shape: 'half circle', x: 8, y: 50, w: 84, h: 42, fill: PALE, turn: 180 },
        ]
      : [
          { shape: 'quarter circle', x: 50, y: 8, w: 42, h: 42, fill: 'orange' },
          { shape: 'quarter circle', x: 50, y: 50, w: 42, h: 42, fill: PALE, turn: 90 },
          { shape: 'quarter circle', x: 8, y: 50, w: 42, h: 42, fill: PALE, turn: 180 },
          { shape: 'quarter circle', x: 8, y: 8, w: 42, h: 42, fill: PALE, turn: 270 },
        ]
  return drawing(`a circle in ${pieces} pieces`, parts)
}

type CircleTask = { piece: 'half circle' | 'quarter circle' | 'circle'; ask: 'name' | 'make' }

const CIRCLE_TASKS: CircleTask[] = [
  { piece: 'half circle', ask: 'name' },
  { piece: 'quarter circle', ask: 'name' },
  { piece: 'half circle', ask: 'make' },
  { piece: 'quarter circle', ask: 'make' },
  { piece: 'circle', ask: 'name' },
]

/** Half circles and quarter circles, by name and by what they make together. */
export function circlePieces(ctx: GenContext): Question {
  const topic = (t: CircleTask) => `${t.ask}:${t.piece}`
  const { piece, ask } = choose(ctx, CIRCLE_TASKS, topic, (t) => `s:${t.piece}`)
  const others: AnyShape[] = (['half circle', 'quarter circle', 'circle'] as const).filter((s) => s !== piece)
  const all: AnyShape[] = shuffle(ctx.rng, [piece, ...others, pick(ctx.rng, ['triangle', 'oval'] as const)])
  const colour = pick(ctx.rng, COLOR_IDS)
  const count = piece === 'half circle' ? 'Two' : 'Four'
  const cut =
    piece === 'circle'
      ? SHAPE_FACTS.circle
      : piece === 'half circle'
        ? 'Cut a circle in two. Each piece is a half circle.'
        : 'Cut a circle in four. Each piece is a quarter circle.'
  const text = ask === 'name' ? `Tap the ${piece}` : `${count} of these make a circle`
  return {
    kind: ask === 'name' ? 'circle-pieces' : 'circle-from-pieces',
    text,
    say: ask === 'name' ? `Tap the ${piece}.` : `${count} of these make a circle. Which one? Tap it.`,
    hint: cut,
    coach: {
      intro: cut,
      reveal: ask === 'name' ? `This is the ${piece}. Tap it.` : `${count} ${piece}s make a circle. Tap the ${piece}.`,
    },
    stimulus: { kind: 'listen' },
    aid: {
      kind: 'visual',
      visual:
        piece === 'circle'
          ? { kind: 'shape', shape: 'circle', color: 'orange' }
          : cutCircle(piece === 'half circle' ? 2 : 4),
    },
    choices: all.map((s) => ({
      key: s,
      // A piece may lie any way round. The others are easier to tell apart when they stand up.
      visual: turned(s, colour, s.endsWith(' circle') ? pick(ctx.rng, [0, 90, 180, 270]) : 0),
      wrongSay: `That is ${withArticle(s)}.`,
    })),
    answer: all.indexOf(piece),
    correctSay: `${yes(ctx.rng)} That is ${withArticle(piece)}.`,
    itemKey: `s:${piece}`,
    topic: topic({ piece, ask }),
  }
}

// ------------------------------------------------------ the same shape again

type Turned = { shape: AnyShape; turns: number[]; alike: AnyShape[] }

/**
 * Shapes that look different when they are turned. A square is not here: on
 * its point it is called a diamond in this game. Nothing round is either.
 */
const TURNED: Turned[] = [
  { shape: 'triangle', turns: [90, 180, 270, 160], alike: ['quarter circle', 'diamond', 'star'] },
  { shape: 'rectangle', turns: [90, 45, 135], alike: ['oval', 'half circle', 'hexagon'] },
  { shape: 'oval', turns: [90, 45, 135], alike: ['circle', 'half circle', 'rectangle'] },
  { shape: 'heart', turns: [180, 90, 270, 140], alike: ['star', 'triangle', 'quarter circle'] },
  { shape: 'half circle', turns: [90, 180, 270, 135], alike: ['quarter circle', 'circle', 'oval'] },
  { shape: 'quarter circle', turns: [90, 180, 270, 45], alike: ['half circle', 'triangle', 'circle'] },
]

/** The same shape turned round, in another size and colour. One of the wrong ones has the colour of the first. */
export function sameShape(ctx: GenContext): Question {
  const topic = (t: Turned) => `turned:${t.shape}`
  const right = choose(ctx, TURNED, topic, topic)
  const turn = pick(ctx.rng, right.turns)
  const [first, second, third] = sample(ctx.rng, BASIC_COLORS, 3)
  const wrong = sample(ctx.rng, right.alike, 2)
  const small = ctx.rng() < 0.5
  const choices: Choice[] = shuffle(ctx.rng, [
    { key: right.shape, visual: turned(right.shape, second, turn, small ? 0.62 : 1) },
    ...wrong.map((s, i) => ({
      key: s,
      visual: turned(s, i === 0 ? first : third, pick(ctx.rng, [0, 90]), i === 0 ? 1 : small ? 1 : 0.62),
      wrongSay: `That is ${withArticle(s)}.`,
    })),
  ])
  const name = withArticle(right.shape)
  return {
    kind: 'same-shape',
    text: 'Which one is the same shape?',
    say: 'Which one is the same shape? It can be turned round. Tap it.',
    hint: 'Look at the shape, not the colour. It can be turned round.',
    coach: { intro: "Let's turn it round.", reveal: `This one is ${name} too. Tap it.` },
    stimulus: { kind: 'visual', visual: turned(right.shape, first, 0) },
    aid: { kind: 'visual', visual: turned(right.shape, first, turn) },
    choices,
    answer: choices.findIndex((c) => c.key === right.shape),
    correctSay: `${yes(ctx.rng)} Both are ${right.shape === 'half circle' || right.shape === 'quarter circle' ? 'the same piece of a circle' : `${right.shape}s`}.`,
    itemKey: topic(right),
    topic: topic(right),
  }
}

// ------------------------------------------------------- things around us

/** Which of these is a rectangle: the door, the clock, the tent or the window? */
export function shapeAround(ctx: GenContext): Question {
  const topic = (t: ShapeThing) => `thing:${t.name}`
  const right = choose(ctx, SHAPE_THINGS, topic, (t) => `thing:${t.shape}`)
  // One thing of each other shape. A square has everything a rectangle has, so it is not offered as "not a rectangle".
  const shapes = [...new Set(SHAPE_THINGS.map((t) => t.shape))].filter(
    (s) => s !== right.shape && !(right.shape === 'rectangle' && s === 'square'),
  )
  const wrong = sample(ctx.rng, shapes, 3).map((s) =>
    pick(
      ctx.rng,
      SHAPE_THINGS.filter((t) => t.shape === s),
    ),
  )
  const all = shuffle(ctx.rng, [right, ...wrong])
  const name = withArticle(right.shape)
  const is = (t: ShapeThing) => `The ${t.name} is ${withArticle(t.shape)}.`
  return {
    kind: 'shape-around',
    text: `Which one is ${name}?`,
    say: `Look at the things. Which one is ${name}? Tap it.`,
    hint: SHAPE_FACTS[right.shape],
    coach: { intro: SHAPE_FACTS[right.shape], reveal: `${is(right)} Tap it.` },
    stimulus: { kind: 'none' },
    choices: all.map((t) => ({
      key: t.name,
      visual: drawing(t.name, t.parts),
      aid: drawing(t.name, [...t.parts, { ...t.edge, dashed: true }]),
      wrongSay: is(t),
    })),
    answer: all.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${is(right)}`,
    itemKey: `thing:${right.shape}`,
    topic: topic(right),
  }
}

// ---------------------------------------------------- the shapes in a picture

type Hunt = { picture: ShapePicture; what: Counted }

const HUNTS: Hunt[] = SHAPE_PICTURES.flatMap((picture) => picture.asks.map((what) => ({ picture, what })))

/** How many triangles are in the house? They can be tapped to count them. */
export function shapesInPicture(ctx: GenContext): Question {
  const topic = (h: Hunt) => `inpic:${h.picture.name}:${h.what}`
  const key = (h: Hunt) => `inpic:${h.what}`
  const hunt = choose(ctx, HUNTS, topic, key)
  const parts = hunt.picture.draw(randInt(ctx.rng, 0, 2))
  const found = range(0, parts.length - 1).filter((i) => countedAs(parts[i]) === hunt.what)
  const n = found.length
  const picture = { kind: 'picture' as const, ...PICTURE, parts, count: found }
  return {
    kind: 'shapes-in-picture',
    text: `How many ${hunt.what}s?`,
    say: `Look at the ${hunt.picture.name}. How many ${hunt.what}s? Tap the number.`,
    hint: `Touch each ${hunt.what} and count.`,
    coach: {
      intro: `Let's count the ${hunt.what}s.`,
      count: found,
      reveal: `${n} ${hunt.what}s. Tap the number ${n}.`,
    },
    stimulus: picture,
    aid: { ...picture, lit: true },
    ...numberChoices(ctx.rng, n, 4, 1, 9),
    correctSay: `${yes(ctx.rng)} ${n} ${hunt.what}s.`,
    itemKey: key(hunt),
    topic: topic(hunt),
  }
}

// ------------------------------------------------------ two shapes together

/** The pieces a little way apart, or pushed together. */
function pieces(joined: Joined, together: boolean): Visual {
  return drawing(
    together ? withArticle(joined.makes) : `two ${joined.pieces}s`,
    joined.parts.map(({ part, out }) => (together ? part : { ...part, x: part.x + out[0], y: part.y + out[1] })),
  )
}

/** What do two triangles make when they are pushed together? */
export function putTogether(ctx: GenContext): Question {
  const topic = (j: Joined) => `join:${j.pieces}:${j.makes}`
  const joined = choose(ctx, JOINED, topic, (j) => `join:${j.makes}`)
  const { makes } = joined
  const flat: AnyShape[] = [
    ...SHAPE_IDS.filter((s) => ['circle', 'square', 'triangle', 'rectangle'].includes(s)),
    'half circle',
  ]
  const wrong = sample(
    ctx.rng,
    flat.filter((s) => s !== makes),
    3,
  )
  const all = shuffle(ctx.rng, [makes, ...wrong])
  return {
    kind: 'put-together',
    text: 'What shape do they make?',
    say: `Two ${joined.pieces}s. Push them together. What shape do they make? Tap it.`,
    hint: 'Look at the shape all the way round.',
    coach: { intro: "Let's push them together.", reveal: `They make ${withArticle(makes)}. Tap it.` },
    stimulus: { kind: 'visual', visual: pieces(joined, false) },
    aid: { kind: 'visual', visual: pieces(joined, true) },
    choices: all.map((s) => ({ key: s, visual: turned(s, 'brown', 0), wrongSay: `That is ${withArticle(s)}.` })),
    answer: all.indexOf(makes),
    correctSay: `${yes(ctx.rng)} Two ${joined.pieces}s make ${withArticle(makes)}.`,
    itemKey: `join:${makes}`,
    topic: topic(joined),
  }
}
