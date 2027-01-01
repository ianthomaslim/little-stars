/**
 * Snack Machine: dollars and cents.
 *
 * The machine says what it wants, she puts coins in, and it counts along
 * until the snack drops. First the coins one by one, then paying, counting
 * and what is missing to a whole dollar, then notes, prices with a dot, and
 * in the end what comes back and what the money is enough for.
 *
 * All money is counted in cents: 120 is $1.20.
 */
import { emojiName, withArticle, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const SNACKS = 5
export const SNACK_LEVELS = 10

export const COINS = [5, 10, 20, 50, 100] as const
export const NOTES = [200, 500, 1000] as const
export type Money = (typeof COINS)[number] | (typeof NOTES)[number]

export const GUESTS: readonly EmojiId[] = ['cat', 'dog', 'pig', 'frog', 'bear', 'rabbit', 'panda', 'fox', 'koala']
export const FOOD: readonly EmojiId[] = [
  ...(['apple', 'banana', 'cookie', 'doughnut', 'cupcake', 'sandwich'] as const),
  ...(['lollipop', 'icecream', 'pear', 'orange', 'burger', 'pie'] as const),
]
/** For dollars. */
export const PRIZES: readonly EmojiId[] = ['teddy', 'robot', 'ball', 'kite', 'yoyo', 'puzzle', 'car', 'drum']

type Words = {
  /** What it practises. */
  key: string
  /** The first one with this mark is done together. */
  guide: string
  /** Short, for the bubble. */
  text: string
  say: string
  hint: string
  done: string
  show: string
  guest: EmojiId
  /** What drops out when it is right. */
  snack: EmojiId
}

/** Coins on the table, and one of them is meant. */
export type Find = Words & { kind: 'find'; coins: Money[]; right: number; why: string[] }

/** She puts money in until it is enough. */
export type Pay = Words & {
  kind: 'pay'
  price: number
  /** So much is in there already. */
  start: number
  purse: Money[]
  /** "An apple, please!" */
  wish: string
}

/** Somebody else's coins: how much is it? */
export type Count = Words & { kind: 'count'; coins: Money[]; choices: number[]; right: number }

/** Two heaps of coins. Many small ones may be less than a single big one. */
export type Who = Words & {
  kind: 'who'
  heaps: [Money[], Money[]]
  who: [EmojiId, EmojiId]
  right: number
  why: string[]
}

export type Tag = { snack: EmojiId; price: number }
/** Price tags in the machine: the one that was named, or the one that the money is enough for. */
export type Tags = Words & { kind: 'tags'; tags: Tag[]; right: number; why: string[]; have: Money[] }

/** Two things at once. */
export type Both = Words & { kind: 'both'; tags: [Tag, Tag]; choices: number[]; right: number }

/** What comes back when she pays with too much. */
export type Change = Words & {
  kind: 'change'
  paid: Money
  price: number
  choices: number[]
  right: number
  /** The coins that roll out. */
  back: Money[]
}

export type SnackTask = Find | Pay | Count | Who | Tags | Both | Change

// ------------------------------------------------------------------ money in words and signs

const dollars = (n: number) => (n === 1 ? '1 dollar' : `${n} dollars`)
/** "70 cents", "1 dollar", "2 dollars and 10 cents". */
export function sayMoney(amount: number): string {
  const [whole, cents] = [Math.floor(amount / 100), amount % 100]
  if (whole === 0) return `${cents} cents`
  return cents === 0 ? dollars(whole) : `${dollars(whole)} and ${cents} cents`
}
/** "70¢", "$1", "$2.10". */
export function writeMoney(amount: number): string {
  if (amount < 100) return `${amount}¢`
  return amount % 100 === 0 ? `$${amount / 100}` : `$${(amount / 100).toFixed(2)}`
}
export const isNote = (money: number): boolean => money >= 200
const nameOf = (money: Money) =>
  money < 100 ? `${money}-cent coin` : `${money / 100}-dollar ${isNote(money) ? 'note' : 'coin'}`
export const sumOf = (money: readonly number[]): number => money.reduce((sum, one) => sum + one, 0)

/** The next one to put in, the biggest that fits, or null when this purse cannot pay it exactly any more. */
export function nextFor(missing: number, purse: readonly Money[]): Money | null {
  const sorted = [...purse].sort((a, b) => b - a)
  const pays = (left: number, from: number): boolean =>
    left === 0 || sorted.some((one, i) => i >= from && one <= left && pays(left - one, i + 1))
  for (const [i, one] of sorted.entries()) if (one <= missing && pays(missing - one, i + 1)) return one
  return null
}

// ------------------------------------------------------------------ what is said

export const PARTY = 'Snacks for everybody!'
export const TOO_MUCH = 'That is too much. Here is your money back.'
export const BACK = 'Here is your money back.'
const HUNDRED = '100 cents make 1 dollar.'
const BIGGEST = 'Begin with the biggest one that fits.'
const COUNT_ON = 'Begin with the biggest coin, and count on.'
const HOW_MUCH = 'How much money is it?'
const COMES_BACK = 'How much comes back?'
const TOGETHER = 'How much are they together?'
const WHO_HAS = 'Who has more money?'
const LOOK_NUMBERS = 'Look at the numbers on the coins, not at how many there are.'

/** What the machine can say while it counts. */
const COUNTED = [
  ...Array.from({ length: 20 }, (_, i) => (i + 1) * 5),
  ...Array.from({ length: 25 }, (_, i) => 110 + i * 10),
  ...Array.from({ length: 16 }, (_, i) => (i + 2) * 100),
]
export const GENERAL = [PARTY, TOO_MUCH, BACK, ...new Set(COUNTED.map((amount) => `${sayMoney(amount)}.`))]

/** Everything that one job can say. */
export function wordsOf(task: SnackTask): string[] {
  const own = [task.say, task.hint, task.done, task.show]
  if (task.kind === 'pay') return [...own, task.wish]
  // What is said about a wrong answer. Nobody hears it about the right one.
  return 'why' in task ? [...own, ...task.why.filter((_, i) => i !== task.right)] : own
}

type Maker = (rng: Rng, weigh: Weigh) => SnackTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), SNACKS, { again: true })
const some = (rng: Rng) => ({ guest: pick(rng, GUESTS), snack: pick(rng, FOOD) })
/** The right amount and two near it. */
function amountsAround(rng: Rng, right: number, step: number, trap: number[] = []): number[] {
  const near = shuffle(rng, [right - step, right + step, right + 2 * step, right - 2 * step]).sort(
    (a, b) => Math.abs(a - right) - Math.abs(b - right),
  )
  return shuffle(rng, [...new Set([right, ...trap, ...near])].filter((n) => n > 0).slice(0, 3))
}
const cap = (text: string) => text[0].toUpperCase() + text.slice(1)

// ------------------------------------------------------------------ which coin is it

const whichCoin: Maker = (rng, weigh) =>
  five(rng, COINS, weigh, (coin) => `snacks:coin-${coin}`).map((coin) => {
    const others = sample(
      rng,
      COINS.filter((other) => other !== coin),
      3,
    )
    const coins = shuffle(rng, [coin, ...others])
    const ask = `Put in the ${nameOf(coin)}.`
    const look = `Look for the number ${coin === 100 ? 1 : coin}.`
    return {
      kind: 'find',
      key: `snacks:coin-${coin}`,
      guide: 'snacks:coin',
      text: ask,
      say: ask,
      hint: `${look} ${ask}`,
      done: `That is ${sayMoney(coin)}.`,
      show: `${look} ${ask}`,
      coins,
      right: coins.indexOf(coin),
      why: coins.map((one) => `That is ${sayMoney(one)}. ${ask}`),
      ...some(rng),
    }
  })

// ------------------------------------------------------------------ which is worth more

const WORTHS = ['more', 'less', 'most', 'least'] as const
const worth: Maker = (rng, weigh) =>
  five(rng, WORTHS, weigh, (what) => `snacks:worth-${what}`).map((what) => {
    const many = what === 'most' || what === 'least'
    const up = what === 'more' || what === 'most'
    const coins: Money[] = sample(rng, COINS, many ? 3 : 2)
    const right = coins.indexOf((up ? Math.max : Math.min)(...coins) as Money)
    const ask = `Which coin is worth ${many ? `the ${what}` : what}?`
    const look = coins.includes(100) ? `1 dollar is 100 cents.` : 'Look at the numbers on the coins.'
    const done = many
      ? `${cap(sayMoney(coins[right]))} is the ${what}.`
      : `${cap(sayMoney(coins[right]))} is ${what} than ${sayMoney(coins[1 - right])}.`
    return {
      kind: 'find',
      key: `snacks:worth-${what}`,
      guide: `snacks:worth-${up ? 'more' : 'less'}`,
      text: ask,
      say: ask,
      hint: `${look} ${ask}`,
      done,
      show: `${look} ${done}`,
      coins,
      right,
      why: coins.map((one) => `That is ${sayMoney(one)}. ${ask}`),
      ...some(rng),
    }
  })

// ------------------------------------------------------------------ paying

function payTask(rng: Rng, price: number, purse: Money[], key: string, guide: string, prizes = false): Pay {
  const snack = pick(rng, prizes ? PRIZES : FOOD)
  const wants = `${cap(sayMoney(price))}, please.`
  return {
    kind: 'pay',
    key,
    guide,
    text: wants,
    say: wants,
    hint: `${BIGGEST} ${wants}`,
    done: `That is ${sayMoney(price)}.`,
    show: BIGGEST,
    price,
    start: 0,
    purse,
    wish: `${cap(withArticle(emojiName(snack)))}, please!`,
    guest: pick(rng, GUESTS),
    snack,
  }
}

const payCents: Maker = (rng, weigh) =>
  five(rng, [20, 30, 40, 50, 60, 70, 80, 90], weigh, (price) => `snacks:pay-${price}`).map((price) =>
    payTask(rng, price, [50, 20, 20, 10, 10, 10], `snacks:pay-${price}`, 'snacks:pay'),
  )

// ------------------------------------------------------------------ counting coins

const HANDS = ['count-2', 'count-3', 'count-4', 'who-many', 'who-few'] as const
/** One big coin, and more small ones that are less. */
const LESS: readonly [one: Money, many: Money[]][] = [
  [50, [10, 10, 10]],
  [50, [5, 5, 5, 5]],
  [20, [5, 5, 5]],
  [100, [20, 20, 20]],
  [100, [10, 10, 10, 10]],
]
/** Here the many really are more. */
const MORE: readonly [one: Money, many: Money[]][] = [
  [20, [10, 10, 10]],
  [50, [20, 20, 20]],
  [10, [5, 5, 5]],
  [20, [10, 10, 5]],
]

function countTask(rng: Rng, count: number): Count {
  let coins: Money[]
  do coins = Array.from({ length: count }, () => pick(rng, [5, 10, 10, 20, 20, 50] as const))
  while (sumOf(coins) > 100 || new Set(coins).size < 2 || coins.filter((coin) => coin === 5).length > 2)
  const sorted = [...coins].sort((a, b) => b - a)
  const right = sumOf(coins)
  const steps = sorted.map((_, i) => `${sayMoney(sumOf(sorted.slice(0, i + 1)))}.`).join(' ')
  return {
    kind: 'count',
    key: `snacks:count-${count}`,
    guide: 'snacks:count',
    text: HOW_MUCH,
    say: HOW_MUCH,
    hint: `${COUNT_ON} ${HOW_MUCH}`,
    done: `That is ${sayMoney(right)}.`,
    show: `${COUNT_ON} ${steps}`,
    coins: shuffle(rng, coins),
    right,
    choices: amountsAround(rng, right, right % 10 === 0 ? 10 : 5),
    ...some(rng),
  }
}

function whoTask(rng: Rng, many: boolean): Who {
  const [one, lots] = pick(rng, many ? MORE : LESS)
  const first = rng() < 0.5
  const heaps: [Money[], Money[]] = first ? [lots, [one]] : [[one], lots]
  const who = sample(rng, GUESTS, 2) as [EmojiId, EmojiId]
  const right = sumOf(heaps[0]) > sumOf(heaps[1]) ? 0 : 1
  const has = (i: number) => `The ${emojiName(who[i])} has ${sayMoney(sumOf(heaps[i]))}.`
  return {
    kind: 'who',
    key: `snacks:who-${many ? 'many' : 'few'}`,
    guide: 'snacks:who',
    text: WHO_HAS,
    say: WHO_HAS,
    hint: `${LOOK_NUMBERS} ${WHO_HAS}`,
    done: `The ${emojiName(who[right])} has more money.`,
    show: `${LOOK_NUMBERS} ${has(right)}`,
    heaps,
    who,
    right,
    why: who.map((_, i) => `${has(i)} ${WHO_HAS}`),
    guest: who[right],
    snack: pick(rng, FOOD),
  }
}

const hands: Maker = (rng, weigh) =>
  five(rng, HANDS, weigh, (id) => `snacks:${id}`).map((id) =>
    id.startsWith('count') ? countTask(rng, Number(id.at(-1))) : whoTask(rng, id === 'who-many'),
  )

// ------------------------------------------------------------------ one dollar

const toDollar: Maker = (rng, weigh) =>
  five(rng, [30, 40, 50, 60, 70, 80, 90], weigh, (start) => `snacks:dollar-${start}`).map((start) => {
    const ask = `It costs 1 dollar. There are ${start} cents in the machine.`
    return {
      ...payTask(rng, 100, [50, 20, 20, 10, 10, 10], `snacks:dollar-${start}`, 'snacks:dollar'),
      text: 'How much is missing to 1 dollar?',
      say: `${ask} How much is missing?`,
      hint: `${HUNDRED} ${ask}`,
      done: `${start} cents and ${100 - start} cents make 1 dollar.`,
      show: `${HUNDRED} ${BIGGEST}`,
      start,
    }
  })

// ------------------------------------------------------------------ notes

const payNotes: Maker = (rng, weigh) =>
  five(rng, [3, 4, 6, 7, 8, 9, 11, 12, 13, 15, 17], weigh, (price) => `snacks:notes-${price}`).map((price) =>
    payTask(
      rng,
      price * 100,
      price > 9 ? [1000, 500, 200, 200, 100, 100] : [500, 200, 200, 100, 100],
      `snacks:notes-${price}`,
      'snacks:notes',
      true,
    ),
  )

// ------------------------------------------------------------------ prices with a dot

const PRICES = [110, 120, 130, 150, 210, 220, 230, 250, 310, 320, 330, 350]
/** What is easily taken for it: the same numbers the other way round, other cents, other dollars. */
function mixedUp(rng: Rng, price: number): number[] {
  const [whole, tens] = [Math.floor(price / 100), (price % 100) / 10]
  const turned = tens * 100 + whole * 10
  const near = shuffle(
    rng,
    PRICES.filter((other) => other !== price && (Math.floor(other / 100) === whole || (other % 100) / 10 === tens)),
  )
  return [...new Set([...(PRICES.includes(turned) && turned !== price ? [turned] : []), ...near])].slice(0, 3)
}
const DOT = 'The dollars come first. After the dot come the cents.'
const readTags: Maker = (rng, weigh) =>
  five(rng, PRICES, weigh, (price) => `snacks:tag-${price}`).map((price) => {
    const prices = shuffle(rng, [price, ...mixedUp(rng, price)])
    const food = sample(rng, FOOD, prices.length)
    const right = prices.indexOf(price)
    const ask = `What costs ${sayMoney(price)}?`
    return {
      kind: 'tags',
      key: `snacks:tag-${price}`,
      guide: 'snacks:tag',
      text: ask,
      say: ask,
      hint: `${DOT} ${ask}`,
      done: `It costs ${sayMoney(price)}.`,
      show: `${DOT} ${ask}`,
      tags: prices.map((one, i) => ({ snack: food[i], price: one })),
      have: [],
      right,
      why: prices.map((one) => `That costs ${sayMoney(one)}. ${ask}`),
      guest: pick(rng, GUESTS),
      snack: food[right],
    }
  })

const payBoth: Maker = (rng, weigh) =>
  five(rng, PRICES, weigh, (price) => `snacks:full-${price}`).map((price) =>
    payTask(rng, price, [200, 100, 100, 50, 20, 20, 10], `snacks:full-${price}`, 'snacks:full'),
  )

// ------------------------------------------------------------------ what comes back

const CHANGES = ['10', '20', '30', '40', '50', '2of5', '1of5', '3of10', '5of10', '4of10'] as const
/** The fewest coins. */
function inCoins(amount: number): Money[] {
  const out: Money[] = []
  let left = amount
  for (const one of [500, 200, 100, 50, 20, 10] as const)
    while (left >= one) {
      out.push(one)
      left -= one
    }
  return out
}
const change: Maker = (rng, weigh) =>
  five(rng, CHANGES, weigh, (id) => `snacks:back-${id}`).map((id) => {
    const [much, of] = id.split('of').map(Number)
    const paid: Money = of === undefined ? 100 : of === 5 ? 500 : 1000
    const back = of === undefined ? much : much * 100
    const price = paid - back
    const ask = `You pay ${sayMoney(paid)}. It costs ${sayMoney(price)}.`
    return {
      kind: 'change',
      key: `snacks:back-${id}`,
      guide: 'snacks:back',
      text: `${ask} ${COMES_BACK}`,
      say: `${ask} ${COMES_BACK}`,
      hint: `Count on from ${sayMoney(price)} to ${sayMoney(paid)}. ${COMES_BACK}`,
      done: `${cap(sayMoney(price))} and ${sayMoney(back)} make ${sayMoney(paid)}.`,
      show: `Count on from ${sayMoney(price)} to ${sayMoney(paid)}.`,
      paid,
      price,
      right: back,
      choices: amountsAround(rng, back, of === undefined ? 10 : 100, price < paid && price !== back ? [price] : []),
      back: inCoins(back),
      guest: pick(rng, GUESTS),
      snack: pick(rng, of === undefined ? FOOD : PRIZES),
    }
  })

// ------------------------------------------------------------------ two things, and what the money is enough for

const LAST = ['both-cents', 'both-dollars', 'enough-buy', 'enough-dear'] as const
const HAVE: readonly { money: Money[]; under: number[]; over: number[] }[] = [
  { money: [50], under: [20, 30, 40], over: [60, 70, 80, 90] },
  { money: [50, 20, 10], under: [50, 60, 70], over: [90, 100, 120] },
  { money: [100], under: [70, 80, 90], over: [110, 120, 150] },
  { money: [200], under: [120, 150, 180], over: [210, 220, 250] },
]

function bothTask(rng: Rng, unit: 'cents' | 'dollars'): Both {
  const times = unit === 'cents' ? 10 : 100
  const [b, a] = sample(rng, [2, 3, 4, 5], 2).sort((x, y) => x - y)
  const [big, small] = [a * times, b * times]
  const food = sample(rng, unit === 'cents' ? FOOD : PRIZES, 2)
  const tags = [
    { snack: food[0], price: big },
    { snack: food[1], price: small },
  ]
  if (rng() < 0.5) tags.reverse()
  return {
    kind: 'both',
    key: `snacks:both-${unit}`,
    guide: 'snacks:both',
    text: TOGETHER,
    say: TOGETHER,
    hint: `Count on from ${sayMoney(big)}. ${TOGETHER}`,
    done: `${cap(sayMoney(big))} and ${sayMoney(small)} make ${sayMoney(big + small)}.`,
    show: `Count on from ${sayMoney(big)}. ${cap(sayMoney(big))} and ${sayMoney(small)} make ${sayMoney(big + small)}.`,
    tags: tags as [Tag, Tag],
    right: big + small,
    choices: amountsAround(rng, big + small, times),
    guest: pick(rng, GUESTS),
    snack: food[0],
  }
}

function enoughTask(rng: Rng, dear: boolean): Tags {
  const { money, under, over } = pick(rng, HAVE)
  const have = sumOf(money)
  const [one] = sample(rng, dear ? over : under, 1)
  const prices = shuffle(rng, [one, ...sample(rng, dear ? under : over, 2)])
  const food = sample(rng, FOOD, 3)
  const right = prices.indexOf(one)
  const ask = `You have ${sayMoney(have)}. ${dear ? 'What costs too much?' : 'What can you buy?'}`
  const than = (price: number) => `${cap(sayMoney(price))} is ${price > have ? 'more' : 'less'} than ${sayMoney(have)}.`
  return {
    kind: 'tags',
    key: `snacks:enough-${dear ? 'dear' : 'buy'}`,
    guide: `snacks:enough-${dear ? 'dear' : 'buy'}`,
    text: ask,
    say: ask,
    hint: `Look for a price that is ${dear ? 'more' : 'less'} than ${sayMoney(have)}.`,
    done: than(one),
    show: `Look for a price that is ${dear ? 'more' : 'less'} than ${sayMoney(have)}. ${than(one)}`,
    tags: prices.map((price, i) => ({ snack: food[i], price })),
    have: money,
    right,
    why: prices.map((price) => `${than(price)} ${dear ? 'What costs too much?' : 'What can you buy?'}`),
    guest: pick(rng, GUESTS),
    // What costs too much stays in the machine, and something else drops.
    snack: food[dear ? (right + 1) % 3 : right],
  }
}

const lastOnes: Maker = (rng, weigh) =>
  five(rng, LAST, weigh, (id) => `snacks:${id}`).map((id) =>
    id.startsWith('both')
      ? bothTask(rng, id === 'both-cents' ? 'cents' : 'dollars')
      : enoughTask(rng, id === 'enough-dear'),
  )

// ------------------------------------------------------------------ a round

const LEVELS: readonly Maker[] = [
  ...[whichCoin, worth, payCents, hands, toDollar],
  ...[payNotes, readTags, payBoth, change, lastOnes],
]

export function makeSnackRound(level: number, rng: Rng, weigh: Weigh = evenly): SnackTask[] {
  return LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1](rng, weigh)
}

/** For the grown-up's list. */
export function snackLabel(value: string): string | null {
  const [kind, what] = value.split('-')
  const amount = Number(what)
  switch (kind) {
    case 'coin':
      return `The ${nameOf(amount as Money)}`
    case 'worth':
      return `Which coin is worth ${what.endsWith('st') ? `the ${what}` : what}`
    case 'pay':
    case 'full':
      return `Paying ${writeMoney(amount)}`
    case 'notes':
      return `Paying $${amount} with notes`
    case 'count':
      return `Counting ${what} coins`
    case 'who':
      return what === 'many' ? 'Many small coins that are more' : 'Many small coins that are less than a big one'
    case 'dollar':
      return `From ${what}¢ to $1`
    case 'tag':
      return `Reading the price ${writeMoney(amount)}`
    case 'back': {
      const [much, of] = what.split('of')
      return of ? `$${much} back from $${of}` : `${much}¢ back from $1`
    }
    case 'both':
      return `Two prices together, in ${what}`
    case 'enough':
      return what === 'buy' ? 'What the money is enough for' : 'What costs too much'
    default:
      return null
  }
}
