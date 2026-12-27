/**
 * Star Shop: each toy has a price, and she pays it exactly with coins worth
 * 1, 5, 10 and more. The purse never has enough small coins to pay in ones,
 * so a price of 13 has to be seen as a ten and three more.
 *
 * This file sets the prices and fills the purse; the screen is the shop.
 */
import { emojiName, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { sample, type Rng } from '../lib/random'

export type Coin = 1 | 5 | 10 | 20 | 50

export type Sale = {
  /** Tracks the price, so that it comes back while it is shaky. */
  key: string
  item: EmojiId
  price: number
  /** The coins in her purse, biggest first: enough to pay, and some to spare. */
  purse: Coin[]
  /** The fewest coins that pay the price, biggest first: what the walk-through uses. */
  best: Coin[]
  /** True when each coin put down is counted on aloud: "ten, eleven, twelve". */
  countAloud: boolean
  text: string
  say: string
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

/** The coins in use and the prices asked at each level. */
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
    key: priceKey(price),
    item,
    price,
    purse: fillPurse(best, coins),
    best,
    countAloud,
    text: `The ${name} costs ${price}`,
    say: `The ${name} costs ${price}. Can you pay ${price}?`,
  }
}

/**
 * What is for sale in one round at this level: different things at different
 * prices. A price from an earlier level that is still shaky can come back.
 */
export function makeSales(level: number, rng: Rng, weigh: Weigh = evenly, count = SALES): Sale[] {
  const { prices } = shopLevel(level)
  const weight = (price: number) => weigh(priceKey(price))
  const earlier = new Set(range(1, level - 1).flatMap((l) => shopLevel(l).prices))
  const back = [...earlier].filter((price) => !prices.includes(price) && isShaky(weight(price)))
  const chosen = chooseRound(rng, [...prices, ...back], weight, count)
  const items = sample(rng, ITEMS, count)
  return chosen.map((price, i) => makeSale(items[i], price, level))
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
  if (paid === sale.price) {
    const counted = countedOn(tray)
    const how = counted.length > 1 && counted.length <= 8 ? `${counted.join(', ')}. ` : ''
    return { ok: true, say: `${how}${sale.price} for the ${name}. Thank you!` }
  }
  if (paid > sale.price) {
    return { ok: false, say: `That is ${paid}. Too much! The ${name} costs ${sale.price}. Take some back.` }
  }
  return { ok: false, say: `That is ${paid}. The ${name} costs ${sale.price}. Put in some more.` }
}
