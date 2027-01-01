/**
 * Warung: a little Indonesian roadside shop, kept by a duck. She finds the money that was named, pays with one note,
 * with two, out of a purse, and with coins; she sees what is cheaper, adds two prices, sees whether the money is
 * enough, gives change, and at last reads a shopping list. In half of the rounds she buys, for a friend who has come
 * along, and in the others she helps the shopkeeper.
 *
 * Everybody in the shop speaks Bahasa Indonesia, which she hears every day. Twinkle explains in English.
 */
import {
  aboutGood,
  buySay,
  capital,
  COUNTED,
  countSay,
  GOOD_IDS,
  GROWN,
  gladSay,
  GUEST_IDS,
  hasSay,
  inEnglish,
  missingSay,
  MONEY,
  nameSay,
  NOTES,
  overSay,
  paidSay,
  priceSay,
  SAYS,
  sumSay,
  thatSay,
  whereSay,
  written,
  type GoodId,
  type Guest,
  type Money,
  type Spoken,
} from '../data/warung'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const LEVELS = 10
const JOBS = 5

/** In the order of the levels. */
export const KINDS = ['find', 'one', 'compare', 'two', 'purse', 'coins', 'both', 'enough', 'change', 'list'] as const
export type Kind = (typeof KINDS)[number]

/** Something for sale, with its price on a tag. */
export type Ware = { good: GoodId; price: number }

export type WarungTask = {
  kind: Kind
  key: string
  /** The first of a kind is done together. */
  guide: string
  /** Who has come along, or who is buying. */
  guest: Guest
  /** What stands on the counter, or what there is to choose from: compare and list. */
  wares: Ware[]
  /** What is said in Bahasa, before Twinkle asks. */
  asks: Spoken[]
  text: string
  say: string
  /** find: the notes to choose from. both: the sums to choose from. */
  choices: number[]
  /** Which choice, or which ware, is the right one. enough: 0 for yes, and 1 for no. */
  answer: number
  /** What has to be paid, or given back. Nothing where nothing is paid. */
  due: number
  /** In her purse, or in the drawer of the shop, the biggest first. */
  purse: Money[]
  /** change: what the customer has paid with. enough: what she has. */
  paid: number
  /** list: what is written on it. It is paid for when all of it is in the basket. */
  list: GoodId[]
  /** Said when it is right. */
  right: string
}

/** Where she is the shopkeeper's helper. */
export const HELPS: readonly Kind[] = ['find', 'compare', 'both', 'change']
/** Where money is laid on the counter. The list is paid for at the end. */
export const PAYS: readonly Kind[] = ['one', 'two', 'purse', 'coins', 'change', 'list']

export const worth = (pieces: readonly Money[]): number => pieces.reduce((sum, piece) => sum + MONEY[piece], 0)

// ------------------------------------------------------------------ English

export const TELLS = {
  cheaper: 'Which one is cheaper?',
  dearer: 'Which one costs more?',
  cheapest: 'Which one is the cheapest?',
  dearest: 'Which one costs the most?',
  less: 'The other one costs less.',
  more: 'The other one costs more.',
  oneLess: 'There is one that costs less.',
  oneMore: 'There is one that costs more.',
  altogether: 'How much is it altogether?',
  enough: 'Is the money enough?',
  back: 'How much do you give back?',
  read: 'Read the list. Put it all in the basket.',
  notListed: 'That is not on the list.',
  again: 'We have that already.',
  together: 'Let us do it together.',
  payTogether: 'Let us pay together. Big money first.',
  giveTogether: 'Let us count on from the price.',
  note: 'Put this on the counter.',
  takeBack: 'Take this one back.',
  ring: 'Now ring the bell!',
  empty: 'Put some money on the counter first.',
  count: 'Count the beads. One bead is one thousand.',
  short: 'It is not enough yet.',
  over: 'That is too much. Take something back.',
  closing: 'The shop is closed. Tap your friends!',
} as const

export const payText = (due: number): string => `Pay ${written(due)}`
const paySay = (due: number): string => `Pay ${inEnglish(due)}.`
const justRight = (due: number): string => `Just right! ${capital(inEnglish(due))}.`
const makeSay = (a: number, b: number): string =>
  `${capital(inEnglish(a))} and ${inEnglish(b)} make ${inEnglish(a + b)}.`
const enoughSay = (has: number, price: number): string =>
  has === price
    ? `${capital(inEnglish(has))} is just right. That is enough.`
    : has > price
      ? `${capital(inEnglish(has))} is more than ${inEnglish(price)}. That is enough.`
      : `${capital(inEnglish(has))} is less than ${inEnglish(price)}. That is not enough.`

// ------------------------------------------------------------------ paying

/** Every way to take some of the pieces, as a yes or no for each: there are never more than nine. */
const ways = (count: number): boolean[][] =>
  Array.from({ length: 2 ** count }, (_, n) => Array.from({ length: count }, (_, i) => ((n >> i) & 1) === 1))

/** The different handfuls of money that pay it, by what is in them: two notes of the same kind are no difference. */
export function payments(purse: readonly Money[], due: number): Money[][] {
  const found = new Map<string, Money[]>()
  for (const way of ways(purse.length)) {
    const taken = purse.filter((_, i) => way[i])
    if (worth(taken) === due) found.set([...taken].sort().join(), taken)
  }
  return [...found.values()]
}

/** What to do next to pay it: lay a piece down, take one back, or ring the bell. It changes as little as it can. */
export type Move = { put: number } | { take: number } | 'ring'
export function nextMove(purse: readonly Money[], placed: readonly number[], due: number): Move {
  let best: { taken: boolean[]; cost: number } | null = null
  for (const taken of ways(purse.length)) {
    if (worth(purse.filter((_, i) => taken[i])) !== due) continue
    const changes = purse.filter((_, i) => taken[i] !== placed.includes(i)).length
    const back = placed.filter((i) => !taken[i]).length
    // Of ways that are as short, one where nothing is taken back, and with the biggest money.
    const cost = changes * 100 + back * 10 + taken.filter(Boolean).length
    if (!best || cost < best.cost) best = { taken, cost }
  }
  if (!best) return 'ring'
  const wrong = placed.find((i) => !best.taken[i])
  if (wrong !== undefined) return { take: wrong }
  const missing = purse.findIndex((_, i) => best.taken[i] && !placed.includes(i))
  return missing < 0 ? 'ring' : { put: missing }
}

/** What the shopkeeper says to the money on the counter, and what Twinkle adds. */
export function payCheck(due: number, sum: number): { ok: boolean; says: Spoken; tells: string } {
  if (sum === due) return { ok: true, says: SAYS.pas, tells: '' }
  const gap = Math.abs(due - sum)
  // So much is said with a number. More than that, and it is enough to say which way.
  if (sum < due) return { ok: false, says: missingSay(gap), tells: gap <= 9000 ? moreSay(gap) : TELLS.short }
  return { ok: false, says: overSay(gap), tells: TELLS.over }
}
const moreSay = (gap: number): string => `${capital(inEnglish(gap))} more.`

// ------------------------------------------------------------ what is asked

const keyOf = (kind: Kind, what: string | number) => `warung:${kind}-${what}`

/** Things that can cost this, and what they would be with a guest who may have a coffee. */
const goodsAt = (price: number, guest: Guest): GoodId[] =>
  GOOD_IDS.filter((good) => aboutGood(good).prices.includes(price) && (!aboutGood(good).grown || GROWN.includes(guest)))

type Ask = { rng: Rng; guest: Guest; /** Things that have been sold already today. */ sold: Set<GoodId> }
type Made = Partial<WarungTask> & Pick<WarungTask, 'asks' | 'text' | 'say' | 'right'>

/** Something at this price, and nothing that there was before, if that can be helped. */
function wareAt({ rng, guest, sold }: Ask, price: number, not: readonly GoodId[] = []): Ware {
  const all = goodsAt(price, guest).filter((good) => !not.includes(good))
  const fresh = all.filter((good) => !sold.has(good))
  const good = pick(rng, fresh.length > 0 ? fresh : all)
  sold.add(good)
  return { good, price }
}

const notesBigFirst = (pieces: readonly Money[]): Money[] =>
  [...pieces].sort((a, b) => MONEY[b] - MONEY[a] || b.localeCompare(a))
const note = (amount: number): Money => `n${amount}` as Money

// Every purse that there can be is looked at once, when the first round of its level is made.
const kept = new Map<string, Money[][]>()
function pursesFor(id: string, kinds: readonly [Money, number][], fits: (purse: Money[]) => boolean): Money[][] {
  const known = kept.get(id)
  if (known) return known
  const all = kinds.reduce<Money[][]>(
    (purses, [piece, most]) =>
      purses.flatMap((purse) => Array.from({ length: most + 1 }, (_, n) => [...purse, ...Array(n).fill(piece)])),
    [[]],
  )
  const found = all.filter(fits).map(notesBigFirst)
  kept.set(id, found)
  return found
}
const kindsIn = (purse: readonly Money[]): number => new Set(purse).size
const fewest = (all: readonly Money[][]): number => Math.min(...all.map((one) => one.length))

/** Two notes and no other way: what else is in the purse is of no use. */
const twoPurses = (due: number): Money[][] =>
  pursesFor(
    `two-${due}`,
    [
      ['n10000', 1],
      ['n5000', 1],
      ['n2000', 2],
      ['n1000', 1],
    ],
    (purse) => {
      const all = payments(purse, due)
      return purse.length === 4 && all.length === 1 && all[0].length === 2
    },
  )

/** More than one way, and not with a single note. */
const freePurses = (due: number): Money[][] =>
  pursesFor(
    `free-${due}`,
    [
      ['n10000', 1],
      ['n5000', 1],
      ['n2000', 3],
      ['n1000', 3],
    ],
    (purse) => {
      if (purse.length < 4 || purse.length > 7 || worth(purse) < due + 1000) return false
      const all = payments(purse, due)
      return all.length > 1 && fewest(all) > 1 && fewest(all) <= 4
    },
  )

/** With coins: a price that ends in 500, or 1.000 out of two of them. */
const coinPurses = (due: number): Money[][] =>
  pursesFor(
    `coins-${due}`,
    [
      ['n5000', 1],
      ['n2000', 2],
      ['n1000', 1],
      ['c1000', 2],
      ['c500', 4],
    ],
    (purse) => {
      const coins = purse.filter((piece) => piece === 'c500').length
      if (purse.length < 4 || purse.length > 7 || kindsIn(purse) > 4 || coins < 2 || worth(purse) <= due) return false
      const all = payments(purse, due)
      if (all.length === 0 || fewest(all) < 2 || fewest(all) > 4) return false
      // Two halves for a whole: now and then that is the only way.
      return due > 1000 || !purse.some((piece) => MONEY[piece] === 1000)
    },
  )

/** What lies in the drawer when she gives change. */
const DRAWER: Money[] = ['n5000', 'n2000', 'n2000', 'n1000', 'n1000', 'n1000', 'n1000']

/** For two things together: what each costs, in thousands. */
const PAIRS = [
  '1+2',
  '1+4',
  '1+5',
  '2+3',
  '2+4',
  '2+5',
  '2+6',
  '2+7',
  '3+4',
  '3+5',
  '3+6',
  '3+7',
  '4+5',
  '4+6',
] as const
/** What she has and what it costs, in thousands. */
const MONEY_AND_PRICE: Record<string, readonly (readonly [has: number, price: number])[]> = {
  over: [
    [3, 2],
    [4, 2],
    [5, 3],
    [5, 4],
    [6, 5],
    [7, 6],
    [8, 5],
    [10, 8],
  ],
  same: [3, 4, 5, 6, 7, 8].map((n) => [n, n] as const),
  short: [
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 8],
    [8, 9],
  ],
  far: [
    [2, 5],
    [2, 6],
    [3, 7],
    [4, 8],
    [5, 8],
    [5, 9],
  ],
}
/** Change: what was paid and what it costs, in thousands. */
const CHANGES = ['5-1', '5-2', '5-3', '5-4', '10-3', '10-4', '10-5', '10-6', '10-7', '10-8', '10-9'] as const
/** Words for a shopping list, all of them spelled as they are said. */
export const LISTED: readonly GoodId[] = [
  'telur',
  'roti',
  'susu',
  'pisang',
  'jeruk',
  'permen',
  'kerupuk',
  'sabun',
  'kopi',
  'air',
  'mi',
  'mangga',
]
/** What is in the purse for a whole list. */
const LIST_PURSE: Money[] = ['n10000', 'n5000', 'n2000', 'n2000', 'n1000', 'n1000']
const DEAREST_LIST = 12000
const ON_STALL = 6

const COMPARES = {
  cheaper: { many: 2, ask: SAYS.murah, say: TELLS.cheaper, dear: false },
  dearer: { many: 2, ask: SAYS.mahal, say: TELLS.dearer, dear: true },
  cheapest: { many: 3, ask: SAYS.termurah, say: TELLS.cheapest, dear: false },
  dearest: { many: 3, ask: SAYS.termahal, say: TELLS.dearest, dear: true },
} as const
type Compare = keyof typeof COMPARES

const payTask = (ask: Ask, due: number, purse: Money[]): Made => {
  const ware = wareAt(ask, due)
  return {
    wares: [ware],
    asks: [buySay(ware.good), priceSay(due)],
    text: payText(due),
    say: paySay(due),
    due,
    purse,
    right: justRight(due),
  }
}

/** What each kind of task can be about, and how one is made. */
const ASKS: Record<Kind, { about: readonly (string | number)[]; make: (what: string | number, ask: Ask) => Made }> = {
  find: {
    about: NOTES,
    make: (what, { rng }) => {
      const amount = Number(what)
      const others = NOTES.filter((n) => n !== amount)
      const choices = shuffle(rng, [amount, ...sample(rng, others, 2)])
      return {
        choices,
        answer: choices.indexOf(amount),
        asks: [whereSay(amount)],
        text: `Find ${written(amount)}`,
        say: `Find ${inEnglish(amount)}.`,
        right: `Yes! ${capital(inEnglish(amount))}.`,
      }
    },
  },
  one: {
    about: NOTES,
    make: (what, ask) => {
      const due = Number(what)
      const others = NOTES.filter((n) => n !== due)
      const notes = [due, ...sample(ask.rng, others, 2)].map(note)
      return payTask(ask, due, notesBigFirst(notes))
    },
  },
  compare: {
    about: Object.keys(COMPARES),
    make: (what, { rng, guest, sold }) => {
      const { many, ask, say, dear } = COMPARES[what as Compare]
      const prices = sample(rng, [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 10000], many)
      const wares: Ware[] = []
      for (const price of prices)
        wares.push(
          wareAt(
            { rng, guest, sold },
            price,
            wares.map(({ good }) => good),
          ),
        )
      const price = dear ? Math.max(...prices) : Math.min(...prices)
      return {
        wares,
        answer: prices.indexOf(price),
        asks: [ask],
        text: say,
        say,
        right: `Yes! ${capital(inEnglish(price))}.`,
      }
    },
  },
  two: {
    about: [3000, 4000, 6000, 7000, 12000, 15000],
    make: (what, ask) => payTask(ask, Number(what), pick(ask.rng, twoPurses(Number(what)))),
  },
  purse: {
    about: [4000, 5000, 6000, 7000, 8000, 9000, 10000],
    make: (what, ask) => payTask(ask, Number(what), pick(ask.rng, freePurses(Number(what)))),
  },
  coins: {
    about: [1000, 1500, 2500, 3500, 4500, 5500],
    make: (what, ask) => payTask(ask, Number(what), pick(ask.rng, coinPurses(Number(what)))),
  },
  both: {
    about: PAIRS,
    make: (what, ask) => {
      const [a, b] = shuffle(
        ask.rng,
        String(what)
          .split('+')
          .map((n) => Number(n) * 1000),
      )
      const first = wareAt(ask, a)
      const wares = [first, wareAt(ask, b, [first.good])]
      const sum = a + b
      // One more, one less, and only the dearer of the two.
      const near = [sum - 1000, sum + 1000, Math.max(a, b)].filter((n) => n !== sum)
      const choices = [sum, ...sample(ask.rng, [...new Set(near)], 2)].sort((x, y) => x - y)
      return {
        wares,
        choices,
        answer: choices.indexOf(sum),
        asks: [SAYS.semuanya],
        text: `${written(a)} and ${written(b)}. How much altogether?`,
        say: TELLS.altogether,
        right: makeSay(a, b),
      }
    },
  },
  enough: {
    about: Object.keys(MONEY_AND_PRICE),
    make: (what, ask) => {
      const [has, price] = pick(ask.rng, MONEY_AND_PRICE[what]).map((n) => n * 1000)
      const ware = wareAt(ask, price)
      return {
        wares: [ware],
        answer: has >= price ? 0 : 1,
        paid: has,
        purse: fewestNotes(has),
        asks: [buySay(ware.good), priceSay(price), hasSay(has)],
        text: `You have ${written(has)}. Is it enough?`,
        say: TELLS.enough,
        right: enoughSay(has, price),
      }
    },
  },
  change: {
    about: CHANGES,
    make: (what, ask) => {
      const [paid, price] = String(what)
        .split('-')
        .map((n) => Number(n) * 1000)
      const ware = wareAt(ask, price)
      return {
        wares: [ware],
        paid,
        due: paid - price,
        purse: DRAWER,
        asks: [buySay(ware.good), paidSay(paid), SAYS.kembalian],
        text: TELLS.back,
        say: `It costs ${inEnglish(price)}. ${TELLS.back}`,
        right: makeSay(price, paid - price),
      }
    },
  },
  list: {
    about: LISTED,
    make: (what, { rng }) => {
      const main = what as GoodId
      const others = shuffle(
        rng,
        LISTED.filter((good) => good !== main),
      )
      // Something that begins with the same letter stands there as well, so that the first letter will not do.
      const alike = others.find((good) => good[0] === main[0])
      const stall = [main, ...others.filter((good) => good !== alike).slice(0, ON_STALL - (alike ? 2 : 1))]
      if (alike) stall.push(alike)
      const wares = stall.map((good): Ware => ({ good, price: pick(rng, wholePrices(good)) }))
      // Two things, or three when they do not cost too much together.
      const many = rng() < 0.5 && wares[0].price + wares[1].price + wares[2].price <= DEAREST_LIST ? 3 : 2
      const list = wares.slice(0, many)
      const due = list.reduce((sum, { price }) => sum + price, 0)
      return {
        wares: shuffle(rng, wares),
        list: shuffle(
          rng,
          list.map(({ good }) => good),
        ),
        due,
        purse: LIST_PURSE,
        asks: [SAYS.daftar],
        text: 'Read the list',
        say: TELLS.read,
        right: justRight(due),
      }
    },
  },
}

/** On a list nothing costs more than 6.000, and nothing ends in 500: what is new there is the reading. */
const wholePrices = (good: GoodId): number[] =>
  aboutGood(good).prices.filter((price) => price % 1000 === 0 && price <= 6000)

/** An amount in as few notes as can be. */
export function fewestNotes(amount: number): Money[] {
  const out: Money[] = []
  let left = amount
  for (const value of [...NOTES].reverse()) for (; left >= value; left -= value) out.push(note(value))
  return out
}

export function makeWarungRound(level: number, rng: Rng, weigh: Weigh = evenly): WarungTask[] {
  const kind = KINDS[Math.min(Math.max(1, level), LEVELS) - 1]
  const { about, make } = ASKS[kind]
  const chosen = chooseRound(rng, about, (what) => weigh(keyOf(kind, what)), JOBS, { again: true })
  // Two things to compare come first, and then three. What is still hard for her is not the very first.
  if (kind === 'compare') {
    const hard = (what: string | number) => weigh(keyOf(kind, what))
    const many = (what: string | number) => COMPARES[what as Compare].many
    chosen.sort((a, b) => many(a) - many(b) || hard(a) - hard(b))
  }
  const guests = sample(rng, GUEST_IDS, JOBS)
  const sold = new Set<GoodId>()
  return chosen.map((what, i) => ({
    wares: [],
    choices: [],
    answer: -1,
    due: 0,
    purse: [],
    paid: 0,
    list: [],
    ...make(what, { rng, guest: guests[i], sold }),
    kind,
    key: keyOf(kind, what),
    guide: `warung:${kind}`,
    guest: guests[i],
  }))
}

/** Something was chosen that is not it: what it is, in Bahasa, and what Twinkle says to that. */
export function whyNot(task: WarungTask, at: number): { says: Spoken; tells: string } {
  const { kind, choices, wares, answer } = task
  switch (kind) {
    case 'find':
      return { says: thatSay(choices[at]), tells: task.say }
    case 'compare': {
      const dear = wares[answer].price > wares[at].price
      const two = wares.length === 2
      return {
        says: countSay(wares[at].price),
        tells: dear ? (two ? TELLS.more : TELLS.oneMore) : two ? TELLS.less : TELLS.oneLess,
      }
    }
    case 'both':
      return { says: SAYS.hitung, tells: TELLS.count }
    case 'enough':
      return { says: answer === 0 ? SAYS.cukup : SAYS.tidakCukup, tells: task.right }
    default:
      return { says: nameSay(wares[at].good), tells: TELLS.notListed }
  }
}

/** When the list has been collected: how much it is, and that it is to be paid now. */
export const listPay = ({ due }: WarungTask): { says: Spoken; tells: string } => ({
  says: sumSay(due),
  tells: paySay(due),
})

/** What is counted aloud when the money lands, as long as there is a recording for it. */
export const countable = (amount: number): boolean => COUNTED.includes(amount)

/** All that Twinkle can say in a task. */
export function saidOf(task: WarungTask): string[] {
  const { kind, due, purse, say, right } = task
  const said = [say, right]
  if (kind === 'list') said.push(listPay(task).tells)
  if (PAYS.includes(kind)) {
    const sums = new Set(ways(purse.length).map((way) => worth(purse.filter((_, i) => way[i]))))
    for (const sum of sums) if (sum !== due) said.push(payCheck(due, sum).tells)
  } else {
    const many = kind === 'compare' ? task.wares.length : kind === 'enough' ? 2 : task.choices.length
    for (let at = 0; at < many; at++) if (at !== task.answer) said.push(whyNot(task, at).tells)
  }
  return said
}

/** Every sentence that does not belong to one task. */
export const WARUNG_SAYS: readonly string[] = Object.values(TELLS)

/** All that is said in Bahasa in a task. */
export function spokenIn(task: WarungTask): Spoken[] {
  const { kind, due, purse, asks, wares, guest, answer } = task
  const said = [...asks]
  if (kind === 'list') said.push(listPay(task).says)
  if (PAYS.includes(kind)) {
    for (const way of ways(purse.length)) said.push(payCheck(due, worth(purse.filter((_, i) => way[i]))).says)
  } else {
    const many = kind === 'compare' ? wares.length : kind === 'enough' ? 2 : task.choices.length
    for (let at = 0; at < many; at++) if (at !== answer) said.push(whyNot(task, at).says)
  }
  for (const { good } of wares) said.push(gladSay(guest, good))
  return said
}
