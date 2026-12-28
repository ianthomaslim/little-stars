/**
 * Feed Munch: a hungry creature asks for an exact number of things, and she
 * counts them out onto its plate and says when it is ready. Counting out and
 * knowing when to stop is a step on from counting what is already there.
 *
 * This file decides what Munch asks for and whether the plate is right; the
 * screen does the feeding.
 */
import { countPhrase, emojiPlural, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'

export type Want = { food: EmojiId; count: number }

/** One thing in the pile or on the plate: a piece of food, or a box with ten of them. */
export type Piece = { food: EmojiId; ten?: boolean }

export type Order = {
  /** The first order of this sort is filled together. */
  guide: string
  /** What it practises, so that it comes up more often while it is shaky. Two kinds at once has no single thing to follow. */
  key?: string
  /** What must be on the plate when it is handed over, counting anything already there. */
  want: Want[]
  /** How many of the first food are on the plate to begin with. */
  have: number
  /** The food on offer, more than is needed. */
  pile: EmojiId[]
  /** Boxes of ten on offer, beside the pieces. */
  boxes?: number
  /** Said before they fill the plate together: how to go about it. */
  how?: string
  /** A thing beside the first is not told: only how many there must be altogether. */
  whole?: number
  /** The plate fills in pairs, one above the other, so that a double can be seen. */
  pairs?: boolean
  /** Shown on screen and spoken. */
  text: string
  say: string
  /** Munch's speech bubble: a number beside each food, and "+1" or "−1" for one more or one less. */
  bubble: { food?: EmojiId; label: string; step?: string }[]
  /** Said as it is eaten. */
  yum: string
}

/** Orders in a round, and the most that fits on the plate. */
export const FEED_ORDERS = 5
export const PLATE_SIZE = 10

const FOODS: EmojiId[] = [
  'apple',
  'banana',
  'strawberry',
  'orange',
  'pear',
  'peach',
  'lemon',
  'kiwi',
  'mango',
  'carrot',
  'cookie',
  'cupcake',
  'doughnut',
  'lollipop',
]

const numberKey = (n: number) => `n:${n}`
/** "Munch has 3. Make it 8" is the number bond of 8. */
const totalKey = (n: number) => `bond:${n}`

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)

const many = (food: EmojiId, count: number): EmojiId[] => Array.from({ length: count }, () => food)

function give(food: EmojiId, count: number, spare: number): Order {
  return {
    key: numberKey(count),
    guide: 'feed',
    want: [{ food, count }],
    have: 0,
    pile: many(food, count + spare),
    text: `Give Munch ${countPhrase(count, food)}`,
    say: `I am hungry! Give me ${countPhrase(count, food)}, please.`,
    bubble: [{ food, label: String(count) }],
    yum: `Yum! ${countPhrase(count, food)}. Thank you!`,
  }
}

function twoKinds(a: Want, b: Want, rng: Rng): Order {
  return {
    guide: 'feed',
    want: [a, b],
    have: 0,
    pile: shuffle(rng, [...many(a.food, 5), ...many(b.food, 5)]),
    text: `Give Munch ${countPhrase(a.count, a.food)} and ${countPhrase(b.count, b.food)}`,
    say: `Give me ${countPhrase(a.count, a.food)} and ${countPhrase(b.count, b.food)}, please.`,
    bubble: [
      { food: a.food, label: String(a.count) },
      { food: b.food, label: String(b.count) },
    ],
    yum: `Yum! ${countPhrase(a.count, a.food)} and ${countPhrase(b.count, b.food)}. Thank you!`,
  }
}

function oneOff(food: EmojiId, from: number, more: boolean): Order {
  const count = more ? from + 1 : from - 1
  const words = more ? 'one more than' : 'one less than'
  return {
    key: numberKey(count),
    guide: 'feed',
    want: [{ food, count }],
    have: 0,
    pile: many(food, Math.min(12, Math.max(count, from) + 3)),
    text: `Give Munch ${words} ${from}`,
    say: `Give me ${words} ${from} ${emojiPlural(food)}, please.`,
    bubble: [{ food, label: String(from), step: more ? '+1' : '−1' }],
    yum: `Yum! ${countPhrase(count, food)}. That is ${words} ${from}.`,
  }
}

function topUp(food: EmojiId, have: number, total: number): Order {
  return {
    key: totalKey(total),
    guide: 'feed',
    want: [{ food, count: total }],
    have,
    pile: many(food, total - have + 3),
    text: `Munch has ${have}. Make it ${total}`,
    say: `I have ${countPhrase(have, food)}. I want ${total} altogether. Give me some more.`,
    bubble: [{ food, label: String(total) }],
    yum: `Yum! ${have} and ${total - have} more make ${total}.`,
  }
}

function threeKinds(wants: Want[], rng: Rng): Order {
  const [a, b, c] = wants.map((w) => countPhrase(w.count, w.food))
  return {
    key: 'kinds:3',
    guide: 'feed-three',
    want: wants,
    have: 0,
    pile: shuffle(
      rng,
      wants.flatMap((w) => many(w.food, 4)),
    ),
    text: `Give Munch ${a}, ${b} and ${c}`,
    say: `Give me ${a}, ${b} and ${c}, please.`,
    bubble: wants.map((w) => ({ food: w.food, label: String(w.count) })),
    yum: `Yum! ${a}, ${b} and ${c}. Thank you!`,
  }
}

function double(food: EmojiId, n: number): Order {
  return {
    key: `twice:${n}`,
    guide: 'feed-double',
    want: [{ food, count: 2 * n }],
    have: 0,
    pile: many(food, Math.min(12, 2 * n + 3)),
    pairs: true,
    how: `Double ${n} is ${n} and ${n} more.`,
    text: `Give Munch double ${n}`,
    say: `I want ${emojiPlural(food)}. Double ${n}, please!`,
    bubble: [{ food, label: String(n), step: `+${n}` }],
    yum: `Yum! Double ${n} is ${2 * n}.`,
  }
}

function theRest(a: Want, b: Want, rng: Rng): Order {
  const whole = a.count + b.count
  const first = countPhrase(a.count, a.food)
  const rest = emojiPlural(b.food)
  return {
    key: `rest:${whole}`,
    guide: 'feed-rest',
    want: [a, b],
    whole,
    have: 0,
    pile: shuffle(rng, [...many(a.food, Math.min(6, a.count + 2)), ...many(b.food, Math.min(6, b.count + 2))]),
    how: `First ${first}. Then ${rest}, until there are ${whole}.`,
    text: `Give Munch ${whole}: ${first}, and the rest ${rest}`,
    say: `I want ${whole} things altogether. ${first}, and the rest ${rest}, please.`,
    bubble: [{ food: a.food, label: String(a.count) }, { food: b.food, label: '?' }, { label: `= ${whole}` }],
    yum: `Yum! ${a.count} and ${b.count} make ${whole}.`,
  }
}

const TEN = 10
/** "a box of ten and 4 more", "2 boxes of ten and 4 more" */
const boxesAnd = (count: number): string => {
  const boxes = Math.floor(count / TEN)
  return `${boxes === 1 ? 'a box' : `${boxes} boxes`} of ten and ${count % TEN} more`
}

function tensAndOnes(food: EmojiId, count: number): Order {
  return {
    key: `tens:${count}`,
    guide: 'feed-tens',
    want: [{ food, count }],
    have: 0,
    // Never ten pieces on offer: without a box it cannot be done.
    pile: many(food, Math.min(9, (count % TEN) + 2)),
    boxes: 3,
    how: `${count} is ${boxesAnd(count)}.`,
    text: `Give Munch ${count} ${emojiPlural(food)}`,
    say: `I am very hungry! Give me ${count} ${emojiPlural(food)}, please.`,
    bubble: [{ food, label: String(count) }],
    yum: `Yum! ${countPhrase(count, food)}. Thank you!`,
  }
}

/** What has to go on the plate, group by group: boxes of ten before the pieces. */
export function courseOf(order: Order): (Piece & { count: number })[] {
  return order.want.flatMap(({ food, count }) =>
    order.boxes
      ? [
          { food, ten: true, count: Math.floor(count / TEN) },
          { food, count: count % TEN },
        ]
      : [{ food, count }],
  )
}

/** How many of a food are on the plate, with ten for every box. */
export const amountOf = (plate: readonly Piece[], food: EmojiId): number =>
  plate.reduce((sum, piece) => sum + (piece.food === food ? (piece.ten ? TEN : 1) : 0), 0)

/** Where the next thing goes on the plate, five places to a row; null when it is full. */
export function nextPlace(order: Order, taken: ReadonlySet<number>): number | null {
  const places = range(0, PLATE_SIZE - 1).map((i) => (order.pairs ? (i % 2) * 5 + Math.floor(i / 2) : i))
  return places.find((i) => !taken.has(i)) ?? null
}

/** What Munch asks for in one round at this level. */
export function makeOrders(level: number, rng: Rng, weigh: Weigh = evenly, count = FEED_ORDERS): Order[] {
  const foods = sample(rng, FOODS, count)
  const ask = <T>(items: readonly T[], keyOf: (item: T) => string) =>
    chooseRound(rng, items, (item) => weigh(keyOf(item)), count, { again: true })
  switch (level) {
    case 1:
      return ask(range(1, 3), numberKey).map((n, i) => give(foods[i], n, randInt(rng, 2, 3)))
    case 2:
      return ask(range(2, 5), numberKey).map((n, i) => give(foods[i], n, randInt(rng, 2, 3)))
    case 3:
      return ask(range(4, 10), numberKey).map((n, i) => give(foods[i], n, n >= 9 ? 2 : 3))
    case 4:
      return foods.map((food, i) => {
        const other = foods[(i + 1) % foods.length]
        const a = randInt(rng, 1, 4)
        const b = pick(
          rng,
          [1, 2, 3, 4].filter((n) => n !== a),
        )
        return twoKinds({ food, count: a }, { food: other, count: b }, rng)
      })
    case 5:
      // One more and one less take turns; what counts is the number she has to end up with.
      return ask(range(1, 9), numberKey).map((n, i) => {
        const more = n >= 8 || (n > 2 && i % 2 === 0)
        return oneOff(foods[i], more ? n - 1 : n + 1, more)
      })
    case 6:
      return ask(
        range(1, 5).flatMap((have) => range(have + 1, have + 5).map((total) => ({ have, total }))),
        ({ total }) => totalKey(total),
      ).map(({ have, total }, i) => topUp(foods[i], have, total))
    case 7:
      return foods.map((_, i) => {
        // Never the same number of all three.
        const counts = pick(rng, [
          [1, 2, 3],
          [1, 1, 3],
          [2, 2, 1],
          [2, 2, 3],
          [3, 3, 1],
          [3, 3, 2],
        ])
        const kinds = [0, 1, 2].map((k) => foods[(i + k) % foods.length])
        return threeKinds(
          shuffle(rng, counts).map((n, k) => ({ food: kinds[k], count: n })),
          rng,
        )
      })
    case 8:
      return ask(range(2, 5), (n) => `twice:${n}`).map((n, i) => double(foods[i], n))
    case 9:
      return ask(range(4, 9), (n) => `rest:${n}`).map((whole, i) => {
        const a = randInt(rng, Math.max(1, whole - 5), Math.min(5, whole - 1))
        return theRest({ food: foods[i], count: a }, { food: foods[(i + 1) % foods.length], count: whole - a }, rng)
      })
    default:
      return ask([...range(11, 17), ...range(21, 27)], (n) => `tens:${n}`).map((n, i) => tensAndOnes(foods[i], n))
  }
}

/** Looks at the plate as it is handed over. When it is not right, says what is on it and what was asked for. */
export function checkPlate(order: Order, plate: readonly Piece[]): { ok: boolean; say: string } {
  const on = (food: EmojiId) => amountOf(plate, food)
  const wrong = order.want.find((w) => on(w.food) !== w.count)
  if (!wrong) return { ok: true, say: order.yum }
  const got = on(wrong.food)
  const have = got === 0 ? `No ${emojiPlural(wrong.food)} yet.` : `That is ${countPhrase(got, wrong.food)}.`
  if (order.whole && wrong !== order.want[0] && got > 0) {
    const first = order.want[0].count
    return { ok: false, say: `${first} and ${got} make ${first + got}. I want ${order.whole} altogether.` }
  }
  if (order.whole && wrong !== order.want[0])
    return { ok: false, say: `${have} I want ${order.whole} things altogether.` }
  if (order.want.length > 1) return { ok: false, say: `${have} I want ${countPhrase(wrong.count, wrong.food)}.` }
  if (order.have > 0) return { ok: false, say: `${have} I want ${wrong.count} altogether.` }
  if (order.pairs) return { ok: false, say: `${have} ${order.how}` }
  if (order.boxes && got < wrong.count)
    return { ok: false, say: `${have} I want ${wrong.count}: ${boxesAnd(wrong.count)}.` }
  return {
    ok: false,
    say:
      got > wrong.count ? `${have} Too many! I want ${wrong.count}. Take some back.` : `${have} I want ${wrong.count}.`,
  }
}
