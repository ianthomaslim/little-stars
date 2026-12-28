/**
 * Patterns that do not repeat but change by a rule: groups that grow, arrows
 * that turn, numbers that go up or down in steps, and boxes in rows and
 * columns where two rules hold at once.
 */
import { BASIC_COLORS, BASIC_SHAPES, COLOR_IDS, type ColorId, type ShapeId } from '../data/shapes'
import { pick, randInt, sample, shuffle } from '../lib/random'
import { choose } from './choose'
import { numeralChoices, range, wrongFrom } from './numerals'
import { yes } from './phrases'
import { glyph, shape, visualKey, type GenContext, type Notes, type Question, type Visual } from './types'

const NEXT = 'Look at the pattern. What comes next? Tap it.'

// ------------------------------------------------------------ growing groups

/** How a group changes, said in words. */
const GROWS: Record<number, string> = {
  1: 'One more each time.',
  '-1': 'One fewer each time.',
  2: 'Two more each time.',
}

type Growth = { by: number; from: number }

const GROWTHS: Growth[] = [
  ...[1, 2, 3, 4, 5].map((from) => ({ by: 1, from })),
  ...[4, 5, 6, 7, 8, 9].map((from) => ({ by: -1, from })),
  ...[1, 2, 3].map((from) => ({ by: 2, from })),
]

/** One, two, three stars, and then? */
export function growing(ctx: GenContext): Question {
  const topic = (g: Growth) => `grow:${g.by}:${g.from}`
  const growth = choose(ctx, GROWTHS, topic, (g) => `grow:${g.by}`)
  const { by, from } = growth
  const item = shape(pick(ctx.rng, BASIC_SHAPES), pick(ctx.rng, COLOR_IDS))
  const shown = [from, from + by, from + by * 2]
  const right = from + by * 3
  const group = (count: number): Visual => ({ kind: 'group', item, count, cols: 3, rows: 3 })
  // The last one again, and one step too many or too few.
  const wrong = wrongFrom(right, 2, 1, 9, [right - by, ...shuffle(ctx.rng, [right + 1, right - 1]), right + 2])
  const all = shuffle(ctx.rng, [right, ...wrong])
  const notes: Notes = { texts: shown.map(String) }
  const items = [...shown.map(group), null]
  return {
    kind: 'pattern-grow',
    text: 'What comes next?',
    say: NEXT,
    hint: `Count each one. ${shown.join(', ')}.`,
    coach: {
      intro: `Count each one. ${shown.join(', ')}. ${GROWS[by]}`,
      reveal: `${right} comes next. Tap the one with ${right}.`,
    },
    stimulus: { kind: 'sequence', items, notes },
    aid: { kind: 'sequence', items, notes: { ...notes, shown: true } },
    choices: all.map((n) => ({ key: `group-${n}`, visual: group(n), wrongSay: `That one has ${n}.` })),
    answer: all.indexOf(right),
    correctSay: `${yes(ctx.rng)} ${GROWS[by]}`,
    itemKey: `grow:${by}`,
    topic: topic(growth),
  }
}

// ------------------------------------------------------------ turning arrows

const WAYS = ['up', 'right', 'down', 'left'] as const

function arrow(way: number, color: ColorId): Visual {
  return {
    kind: 'drawing',
    name: `arrow ${WAYS[way]}`,
    width: 100,
    height: 100,
    parts: [{ shape: 'arrow', x: 18, y: 14, w: 64, h: 72, fill: color, turn: way * 90 }],
  }
}

type Turning = { step: 1 | 3; from: number }

const TURNINGS: Turning[] = ([1, 3] as const).flatMap((step) => [0, 1, 2, 3].map((from) => ({ step, from })))

/** An arrow that turns a quarter round each time, always the same way. */
export function turning(ctx: GenContext): Question {
  const topic = (t: Turning) => `turns:${t.step}:${t.from}`
  const key = (t: Turning) => `turns:${t.step === 1 ? 'right' : 'left'}`
  const chosen = choose(ctx, TURNINGS, topic, key)
  const { step, from } = chosen
  const colour = pick(ctx.rng, BASIC_COLORS)
  const at = (i: number) => (from + i * step) % 4
  // Four in a row are once round, so that the whole turn is seen before anything is asked.
  const length = randInt(ctx.rng, 4, 5)
  const right = at(length)
  const row = range(0, length - 1).map(at)
  const ways = shuffle(ctx.rng, [0, 1, 2, 3])
  const notes: Notes = { texts: row.map(() => (step === 1 ? 'turn right' : 'turn left')), between: true }
  const items = [...row.map((way) => arrow(way, colour)), null]
  const said = row.map((way) => WAYS[way]).join(', ')
  return {
    kind: 'pattern-turn',
    text: 'What comes next?',
    say: NEXT,
    hint: 'It turns the same way each time. Turn it once more.',
    coach: {
      intro: `Say where it points. ${said}.`,
      reveal: `Next it points ${WAYS[right]}. Tap the arrow that points ${WAYS[right]}.`,
    },
    stimulus: { kind: 'sequence', items, notes },
    aid: { kind: 'sequence', items, notes: { ...notes, shown: true } },
    choices: ways.map((way) => ({
      key: WAYS[way],
      visual: arrow(way, colour),
      wrongSay: `That arrow points ${WAYS[way]}.`,
    })),
    answer: ways.indexOf(right),
    correctSay: `${yes(ctx.rng)} It points ${WAYS[right]}.`,
    itemKey: key(chosen),
    topic: topic(chosen),
  }
}

// ----------------------------------------------------------- number patterns

type Steps = { step: number; from: number }

/** Where a pattern in these steps may begin, so that all of it stays between 0 and 100. */
const STEPS: Steps[] = [
  ...range(1, 7).map((n) => ({ step: 2, from: n * 2 })),
  ...range(1, 8).map((n) => ({ step: 5, from: n * 5 })),
  ...range(1, 6).map((n) => ({ step: 10, from: n * 10 })),
  ...range(6, 20).map((from) => ({ step: -1, from })),
  ...range(5, 10).map((n) => ({ step: -2, from: n * 2 })),
  ...range(5, 10).map((n) => ({ step: -10, from: n * 10 })),
]

/** 2, 4, 6 and then? The step between the numbers is what to find. */
export function numberPattern(ctx: GenContext): Question {
  const topic = (s: Steps) => `steps:${s.step}:${s.from}`
  // One of each kind, so that a kind with more places to begin does not come up more often.
  const kinds = [2, 5, 10, -1, -2, -10].map((step) => {
    const all = STEPS.filter((s) => s.step === step)
    const fresh = all.filter((s) => !ctx.used.has(topic(s)))
    return pick(ctx.rng, fresh.length > 0 ? fresh : all)
  })
  const chosen = choose(ctx, kinds, topic, (s) => `hop:${s.step}`)
  const { step, from } = chosen
  const row = range(0, 3).map((i) => from + i * step)
  const gap = ctx.rng() < 0.7 ? 3 : 2
  const right = row[gap]
  const by = Math.abs(step)
  const asked = gap === 3 ? 'What number comes next?' : 'What number is missing?'
  const rule = step > 0 ? `Count on ${by} each time.` : `Count back ${by} each time.`
  const notes: Notes = { texts: [0, 1, 2].map(() => `${step > 0 ? '+' : '−'}${by}`), between: true }
  const items = row.map((n) => (n === right ? null : glyph(String(n))))
  const wrong = wrongFrom(right, 3, 0, 100, [
    ...shuffle(ctx.rng, [right + 1, right - 1]),
    ...shuffle(ctx.rng, [right + step, right - step, right + 5, right - 2]).filter((n) => !row.includes(n)),
    right + 3,
    right - 3,
  ])
  return {
    kind: gap === 3 ? 'number-pattern' : 'number-pattern-gap',
    text: asked,
    say: `Look at the numbers. ${asked} Tap it.`,
    hint: rule,
    coach: {
      intro: `${rule} ${row.slice(0, gap).join(', ')}.`,
      reveal: `${right} ${gap === 3 ? 'comes next' : 'is missing'}. Tap the number ${right}.`,
    },
    stimulus: { kind: 'sequence', items, notes },
    aid: { kind: 'sequence', items, notes: { ...notes, shown: true } },
    ...numeralChoices(ctx.rng, right, wrong),
    correctSay: `${yes(ctx.rng)} ${row.join(', ')}.`,
    itemKey: `hop:${step}`,
    topic: topic(chosen),
  }
}

// ---------------------------------------------------- boxes with two rules

/** What changes from one column to the next. In every grid each row has a shape of its own. */
type Across = 'colour' | 'size' | 'count'

type Look = { shape: ShapeId; color: ColorId; scale?: number; count?: number }

const SIZES = [
  { scale: 1, name: 'big' },
  { scale: 0.5, name: 'small' },
]

function drawn({ shape: s, color, scale, count }: Look): Visual {
  if (count) return { kind: 'group', item: shape(s, color), count, cols: 2, rows: 2 }
  return scale ? { kind: 'shape', shape: s, color, scale } : shape(s, color)
}

/** What a box is called: "a red star", "a small star", "3 stars". */
function called(look: Look, across: Across): string {
  if (across === 'count') return `${look.count} ${look.shape}${look.count === 1 ? '' : 's'}`
  if (across === 'size') return `a ${SIZES.find((s) => s.scale === look.scale)!.name} ${look.shape}`
  return `a ${look.color} ${look.shape}`.replace('a orange', 'an orange')
}

/**
 * Two by two or three by three: every row is one shape, every column is one
 * colour, one size or one number. Which one goes in the empty box?
 */
export function gridPattern(ctx: GenContext, side: 2 | 3): Question {
  const ways: Across[] = side === 2 ? ['colour', 'size'] : ['colour', 'count']
  const key = (across: Across) => `grid${side}:${across}`
  // What the rows and columns are made of, for each way: only one of them is used.
  const options = ways.map((across) => {
    const shapes = sample(ctx.rng, BASIC_SHAPES, side)
    const colours = sample(ctx.rng, BASIC_COLORS, side)
    return { across, shapes, colours, gap: randInt(ctx.rng, 0, side * side - 1) }
  })
  const topic = (o: (typeof options)[number]) =>
    `${key(o.across)}:${o.shapes.join('-')}:${o.colours.join('-')}:${o.gap}`
  const chosen = choose(ctx, options, topic, (o) => key(o.across))
  const { across, shapes, colours, gap } = chosen
  const order = side === 2 ? shuffle(ctx.rng, SIZES) : SIZES
  const look = (row: number, col: number): Look => ({
    shape: shapes[row],
    color: across === 'colour' ? colours[col] : colours[0],
    ...(across === 'size' ? { scale: order[col].scale } : {}),
    ...(across === 'count' ? { count: col + 1 } : {}),
  })
  const cells = range(0, side * side - 1).map((i) => look(Math.floor(i / side), i % side))
  const right = cells[gap]
  const [row, col] = [Math.floor(gap / side), gap % side]
  const [otherRow, otherCol] = [(row + 1) % side, (col + 1) % side]
  // Each wrong one is right in one way only, or in neither.
  const looks = shuffle(ctx.rng, [right, look(row, otherCol), look(otherRow, col), look(otherRow, otherCol)])
  const items = cells.map((cell, i) => (i === gap ? null : drawn(cell)))
  const column =
    across === 'colour'
      ? `all ${right.color}`
      : across === 'size'
        ? `all ${order[col].name}`
        : `${right.count} each time`
  return {
    kind: side === 2 ? 'pattern-grid' : 'pattern-grid-3',
    text: 'Which one goes in the empty box?',
    say: 'Which one goes in the empty box? Tap it.',
    hint: 'Look along the row. Then look at the column, up and down.',
    coach: {
      intro: `This row is all ${right.shape}s. This column is ${column}.`,
      reveal: `So we need ${called(right, across)}. Tap it.`,
    },
    stimulus: { kind: 'grid', cols: side, items },
    aid: { kind: 'grid', cols: side, items, lit: true },
    choices: looks.map((l) => {
      const visual = drawn(l)
      return { key: visualKey(visual), visual, wrongSay: `That is ${called(l, across)}.` }
    }),
    answer: looks.indexOf(right),
    correctSay: `${yes(ctx.rng)} It is ${called(right, across)}.`,
    itemKey: key(across),
    topic: topic(chosen),
  }
}
