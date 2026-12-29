/**
 * Star Shop: each toy has a price, and she pays it exactly with coins worth
 * 1, 5, 10 and more. The purse never has enough small coins to pay in ones,
 * so a price of 13 has to be seen as a ten and three more.
 *
 * Later she buys two things at once, and then stands behind the counter
 * herself: counts what a customer pays, sees what the money is enough for,
 * and gives change from 10.
 *
 * This file sets the prices and fills the purse; the screen is the shop.
 */
import { emojiName, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { randInt, sample, shuffle, type Rng } from '../lib/random'

export type Coin = 1 | 5 | 10 | 20 | 50

export type Sale = {
  /**
   * 'pay': one thing. 'both': two things together. 'change': give back what is left of 10.
   * 'count': how much money is on the tray? 'enough': which toy can be bought with it?
   */
  kind: 'pay' | 'both' | 'change' | 'count' | 'enough'
  /** Tracks the price, so that it comes back while it is shaky. */
  key: string
  item: EmojiId
  /** What has to be on the tray: the price, both prices together, or the change. For 'count' and 'enough', what is there. */
  price: number
  /** The prices on the tags: one or two of them. */
  tags: { item: EmojiId; price: number }[]
  /** Who is buying, when she is the shopkeeper. */
  customer?: EmojiId
  /** 'change': what the customer pays with. */
  paid?: Coin
  /** 'count' and 'enough': the coins on the tray, in no order. */
  coins: Coin[]
  /** 'count': the numbers to choose from. */
  numbers: number[]
  /** The coins in her purse, biggest first: enough to pay, and some to spare. */
  purse: Coin[]
  /** 'enough': the one that costs too much is asked for, and not the one that can be bought. */
  dear?: boolean
  /** The fewest coins that pay the price, biggest first: what the walk-through uses. */
  best: Coin[]
  /** True when each coin put down is counted on aloud: "ten, eleven, twelve". */
  countAloud: boolean
  text: string
  say: string
  /** Said when they start to do it together. */
  together: string
}

/** Things bought in a round. */
export const SALES = 5

const ITEMS: EmojiId[] = [
  'teddy',
  'ball',
  'kite',
  'robot',
  'yoyo',
  'drum',
  'balloon',
  'book',
  'crayon',
  'hat',
  'cupcake',
  'cookie',
  'lollipop',
  'car',
  'rocket',
  'scooter',
  'bicycle',
  'crown',
  'guitar',
  'trumpet',
  'skateboard',
  'umbrella',
  'bucket',
  'shell',
  'train',
  'basketball',
]

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)

const CUSTOMERS: EmojiId[] = ['rabbit', 'bear', 'panda', 'koala', 'tiger', 'cat', 'dog', 'monkey', 'pig', 'penguin']

/** Levels up to this one are about paying one price. */
const ONE_PRICE = 6

/** The coins in use and the prices asked at each level that has one price to pay. */
export function shopLevel(level: number): { coins: Coin[]; prices: number[]; countAloud: boolean } {
  switch (level) {
    case 1:
      return { coins: [5, 1], prices: range(5, 9), countAloud: true }
    case 2:
      return { coins: [10, 1], prices: range(10, 19), countAloud: true }
    case 3:
      return { coins: [10, 5, 1], prices: range(10, 20), countAloud: true }
    case 4:
      return { coins: [10, 1], prices: range(20, 50).filter((p) => p % 10 <= 5), countAloud: true }
    case 5:
      return { coins: [20, 10, 5, 1], prices: range(15, 60), countAloud: false }
    default:
      return { coins: [50, 20, 10, 5, 1], prices: range(30, 100), countAloud: false }
  }
}

/** The fewest coins of these kinds that make an amount, biggest first. */
export function fewestCoins(amount: number, coins: readonly Coin[]): Coin[] {
  const out: Coin[] = []
  let left = amount
  for (const coin of [...coins].sort((a, b) => b - a)) {
    while (left >= coin) {
      out.push(coin)
      left -= coin
    }
  }
  return out
}

function fillPurse(best: Coin[], coins: readonly Coin[]): Coin[] {
  const hasFive = coins.includes(5)
  const purse: Coin[] = []
  for (const coin of [...coins].sort((a, b) => b - a)) {
    const needed = best.filter((c) => c === coin).length
    // One to spare of each, so the purse does not give the answer away. With a 5 coin about there are
    // never more than four ones; without one, never enough ones to pay a ten with.
    const count = coin === 1 ? (hasFive ? 4 : Math.min(9, needed + 2)) : needed + 1
    for (let i = 0; i < count; i++) purse.push(coin)
  }
  return purse
}

const priceKey = (price: number) => `pay:${price}`

export function makeSale(item: EmojiId, price: number, level: number): Sale {
  const { coins, countAloud } = shopLevel(level)
  const best = fewestCoins(price, coins)
  const name = emojiName(item)
  return {
    kind: 'pay',
    key: priceKey(price),
    item,
    price,
    tags: [{ item, price }],
    coins: [],
    numbers: [],
    purse: fillPurse(best, coins),
    best,
    countAloud,
    text: `The ${name} costs ${price}`,
    say: `The ${name} costs ${price}. Can you pay ${price}?`,
    together: "Let's pay together. Biggest coins first: tap the coin the hand shows.",
  }
}

const SMALL: Coin[] = [10, 5, 1]

/** Two prices that can be added without passing a ten: 12 and 5. */
const PAIRS: [number, number][] = [...range(3, 7), ...range(10, 18), ...range(20, 28)].flatMap((a) =>
  range(2, 9)
    .filter((b) => (a % 10) + b <= 9 && a !== b)
    .map((b): [number, number] => [a, b]),
)

function makeBoth(items: EmojiId[], [a, b]: [number, number]): Sale {
  const price = a + b
  const best = fewestCoins(price, SMALL)
  const [first, second] = items.map(emojiName)
  return {
    kind: 'both',
    key: `both:${a}+${b}`,
    item: items[0],
    price,
    tags: [
      { item: items[0], price: a },
      { item: items[1], price: b },
    ],
    coins: [],
    numbers: [],
    purse: fillPurse(best, SMALL),
    best,
    countAloud: true,
    text: `The ${first} costs ${a} and the ${second} costs ${b}. Pay for both`,
    say: `The ${first} costs ${a} and the ${second} costs ${b}. Pay for both.`,
    together: `Let's pay together. ${a} and ${b} make ${price}: tap the coin the hand shows.`,
  }
}

function makeChange(item: EmojiId, customer: EmojiId, price: number): Sale {
  const change = 10 - price
  const best = fewestCoins(change, [5, 1])
  const name = emojiName(item)
  const who = emojiName(customer)
  return {
    kind: 'change',
    key: `change:${price}`,
    item,
    price: change,
    tags: [{ item, price }],
    customer,
    paid: 10,
    coins: [],
    numbers: [],
    purse: [5, 5, 1, 1, 1, 1],
    best,
    countAloud: true,
    text: `The ${name} costs ${price}, and the ${who} gives you 10. How much do you give back?`,
    say: `The ${name} costs ${price}, and the ${who} gives you 10. How much do you give back?`,
    together: `Let's do it together. ${price} and ${change} make 10, so give back ${change}.`,
  }
}

/** Amounts that take from 3 to 7 coins, so that they can be counted at a glance. */
const amounts = (from: number, to: number, most: number): number[] =>
  range(from, to).filter((n) => {
    const coins = fewestCoins(n, SMALL).length
    return coins >= 3 && coins <= most
  })

const turned = (n: number): number => (n % 10) * 10 + Math.floor(n / 10)

function makeCount(rng: Rng, item: EmojiId, customer: EmojiId, amount: number): Sale {
  const coins = shuffle(rng, fewestCoins(amount, SMALL))
  // The digits turned round, each coin counted as one, and a ten, a five or a one out.
  const slips = [turned(amount), coins.length, amount + 10, amount - 10, amount + 5, amount - 5, amount + 1, amount - 1]
  const wrong = [...new Set(slips)].filter((n) => n > 2 && n !== amount)
  const numbers = shuffle(rng, [amount, ...sample(rng, wrong, 3)])
  const who = emojiName(customer)
  return {
    kind: 'count',
    key: `coins:${amount}`,
    item,
    price: amount,
    tags: [],
    customer,
    coins,
    numbers,
    purse: [],
    best: fewestCoins(amount, SMALL),
    countAloud: true,
    text: `The ${who} pays with these coins. How much is that?`,
    say: `The ${who} pays with these coins. How much is that?`,
    together: "Let's count together, biggest coins first.",
  }
}

/**
 * Exactly one of the three toys costs no more than the money on the tray, or exactly one costs more. The two take
 * turns: otherwise the lowest price would always be right, and nobody would have to count the money.
 */
function makeEnough(rng: Rng, items: EmojiId[], customer: EmojiId, amount: number, dear: boolean): Sale {
  const cheap = amount - randInt(rng, 0, Math.min(4, amount - 5))
  const near = amount + randInt(rng, 1, 4)
  const back = turned(amount)
  const far = back > amount && back !== near ? back : amount + randInt(rng, 6, 12)
  const low = back < cheap && back > 2 ? back : cheap - randInt(rng, 2, Math.min(9, cheap - 3))
  const prices = shuffle(rng, dear ? [cheap, near, low] : [cheap, near, far])
  const right = dear ? near : cheap
  const who = emojiName(customer)
  const asked = `The ${who} has this much money. Which one ${dear ? 'costs too much' : `can the ${who} buy`}?`
  return {
    kind: 'enough',
    key: `enough:${amount}`,
    item: items[prices.indexOf(right)],
    dear,
    price: amount,
    tags: prices.map((price, i) => ({ item: items[i], price })),
    customer,
    coins: shuffle(rng, fewestCoins(amount, SMALL)),
    numbers: [],
    purse: [],
    best: fewestCoins(amount, SMALL),
    countAloud: true,
    text: asked,
    say: asked,
    together: "Let's count the money first, biggest coins first.",
  }
}

/**
 * What is for sale in one round at this level: different things at different
 * prices. A price from an earlier level that is still shaky can come back.
 */
export function makeSales(level: number, rng: Rng, weigh: Weigh = evenly, count = SALES): Sale[] {
  if (level > ONE_PRICE) return makeLaterSales(level, rng, weigh, count)
  const { prices } = shopLevel(level)
  const weight = (price: number) => weigh(priceKey(price))
  const earlier = new Set(range(1, level - 1).flatMap((l) => shopLevel(l).prices))
  const back = [...earlier].filter((price) => !prices.includes(price) && isShaky(weight(price)))
  const chosen = chooseRound(rng, [...prices, ...back], weight, count)
  const items = sample(rng, ITEMS, count)
  return chosen.map((price, i) => makeSale(items[i], price, level))
}

function makeLaterSales(level: number, rng: Rng, weigh: Weigh, count: number): Sale[] {
  const items = sample(rng, ITEMS, count * 3)
  const customers = sample(rng, CUSTOMERS, count)
  switch (level) {
    case 7:
      return chooseRound(rng, PAIRS, ([a, b]) => weigh(`both:${a}+${b}`), count).map((pair, i) =>
        makeBoth([items[i], items[count + i]], pair),
      )
    case 8:
      return chooseRound(rng, amounts(12, 60, 7), (n) => weigh(`coins:${n}`), count).map((n, i) =>
        makeCount(rng, items[i], customers[i], n),
      )
    case 9:
      return chooseRound(rng, amounts(12, 45, 6), (n) => weigh(`enough:${n}`), count).map((n, i) =>
        makeEnough(rng, [items[i], items[count + i], items[2 * count + i]], customers[i], n, i % 2 === 1),
      )
    default:
      return chooseRound(rng, range(1, 9), (price) => weigh(`change:${price}`), count).map((price, i) =>
        makeChange(items[i], customers[i], price),
      )
  }
}

export const total = (coins: readonly number[]): number => coins.reduce((sum, coin) => sum + coin, 0)

/** The coins counted on from the biggest: [10, 1, 1] is said "10, 11, 12". */
export function countedOn(coins: readonly number[]): number[] {
  let sum = 0
  return [...coins].sort((a, b) => b - a).map((coin) => (sum += coin))
}

/** Looks at what is on the tray. When it is not the price, says what is there and what is wanted. */
export function checkPay(sale: Sale, tray: readonly Coin[]): { ok: boolean; say: string } {
  const paid = total(tray)
  const name = emojiName(sale.item)
  const ok = paid === sale.price
  const more = paid < sale.price ? 'Put in some more.' : 'Take some back.'
  if (sale.kind === 'both') {
    const [a, b] = sale.tags.map((tag) => tag.price)
    if (ok) return { ok, say: `${a} and ${b} make ${paid}. Thank you!` }
    return { ok, say: `That is ${paid}, ${paid < sale.price ? 'not enough' : 'too much'} for ${a} and ${b}. ${more}` }
  }
  if (sale.kind === 'change') {
    const cost = sale.tags[0].price
    if (ok) return { ok, say: `${cost} and ${paid} make 10. Thank you!` }
    return { ok, say: `${cost} and ${paid} make ${cost + paid}, not 10. ${more}` }
  }
  if (ok) {
    const counted = countedOn(tray)
    const how = counted.length > 1 && counted.length <= 8 ? `${counted.join(', ')}. ` : ''
    return { ok, say: `${how}${sale.price} for the ${name}. Thank you!` }
  }
  if (paid > sale.price) {
    return { ok, say: `That is ${paid}. Too much! It costs ${sale.price}. ${more}` }
  }
  return { ok, say: `That is ${paid}. It costs ${sale.price}. ${more}` }
}
