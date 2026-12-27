/**
 * Feed Munch: a hungry creature asks for an exact number of things, and she
 * counts them out onto its plate and says when it is ready. Counting out and
 * knowing when to stop is a step on from counting what is already there.
 *
 * This file decides what Munch asks for and whether the plate is right; the
 * screen does the feeding.
 */
import { countPhrase, emojiPlural, type EmojiId } from '../data/emoji'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'

export type Want = { food: EmojiId; count: number }

export type Order = {
  /** What must be on the plate when it is handed over, counting anything already there. */
  want: Want[]
  /** How many of the first food are on the plate to begin with. */
  have: number
  /** The food on offer, more than is needed. */
  pile: EmojiId[]
  /** Shown on screen and spoken. */
  text: string
  say: string
  /** Munch's speech bubble: a number beside each food, and "+1" or "−1" for one more or one less. */
  bubble: { food: EmojiId; label: string; step?: string }[]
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

const many = (food: EmojiId, count: number): EmojiId[] => Array.from({ length: count }, () => food)

function give(food: EmojiId, count: number, spare: number): Order {
  return {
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
    want: [{ food, count: total }],
    have,
    pile: many(food, total - have + 3),
    text: `Munch has ${have}. Make it ${total}`,
    say: `I have ${countPhrase(have, food)}. I want ${total} altogether. Give me some more.`,
    bubble: [{ food, label: String(total) }],
    yum: `Yum! ${have} and ${total - have} more make ${total}.`,
  }
}

/** Numbers to ask for, each different while there are enough to go round. */
function numbers(rng: Rng, from: number, to: number, count: number): number[] {
  const all = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const out = sample(rng, all, count)
  while (out.length < count) out.push(pick(rng, all))
  return out
}

/** What Munch asks for in one round at this level. */
export function makeOrders(level: number, rng: Rng, count = FEED_ORDERS): Order[] {
  const foods = sample(rng, FOODS, count)
  switch (level) {
    case 1:
      return numbers(rng, 1, 3, count).map((n, i) => give(foods[i], n, randInt(rng, 2, 3)))
    case 2:
      return numbers(rng, 2, 5, count).map((n, i) => give(foods[i], n, randInt(rng, 2, 3)))
    case 3:
      return numbers(rng, 4, 10, count).map((n, i) => give(foods[i], n, n >= 9 ? 2 : 3))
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
      return numbers(rng, 2, 8, count).map((from, i) => oneOff(foods[i], from, i % 2 === 0))
    default:
      return foods.map((food) => {
        const have = randInt(rng, 1, 5)
        return topUp(food, have, have + randInt(rng, 1, Math.min(5, PLATE_SIZE - have)))
      })
  }
}

/** Looks at the plate as it is handed over. When it is not right, says what is on it and what was asked for. */
export function checkPlate(order: Order, plate: readonly EmojiId[]): { ok: boolean; say: string } {
  const on = (food: EmojiId) => plate.filter((f) => f === food).length
  const wrong = order.want.find((w) => on(w.food) !== w.count)
  if (!wrong) return { ok: true, say: order.yum }
  const got = on(wrong.food)
  const have = got === 0 ? `No ${emojiPlural(wrong.food)} yet.` : `That is ${countPhrase(got, wrong.food)}.`
  if (order.want.length > 1) return { ok: false, say: `${have} I want ${countPhrase(wrong.count, wrong.food)}.` }
  if (order.have > 0) return { ok: false, say: `${have} I want ${wrong.count} altogether.` }
  return {
    ok: false,
    say:
      got > wrong.count ? `${have} Too many! I want ${wrong.count}. Take some back.` : `${have} I want ${wrong.count}.`,
  }
}
