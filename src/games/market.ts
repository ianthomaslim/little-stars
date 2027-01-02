/**
 * Panda Market: the friends come to her stall, and they speak only Chinese.
 * "我要苹果": I would like an apple. Later on it is three apples, apples and
 * bananas, the red flower, the big melon, not the fish but the eggs. Then she
 * goes shopping herself and pays what the panda says, and at last she reads a
 * shopping list. This file decides who wants what; the screen has the stall.
 */
import {
  BY_HANZI,
  pinyinOf,
  WORD_SETS,
  WORDS,
  zhClip,
  zhPhrase,
  type Chinese,
  type Look,
  type Thing,
  type Tint,
} from '../data/chinese'
import type { EmojiId } from '../data/emoji'
import { chooseRound, evenly, isNew, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import { characterKey, wordKey } from './chinese'
import { roundWithNew } from './newthings'

/** Customers in a round. */
export const CUSTOMERS = 5
export const MARKET_LEVELS = 10

/** Something on the stall, or a coin in the purse. */
export type Ware = {
  id: string
  look: Look
  /** What it is called, and the same for a grown-up. */
  line: Line
  gloss: string
  /** A coin: what it is worth. */
  worth?: number
}

export type MarketKind = 'one' | 'count' | 'two' | 'colour' | 'size' | 'not' | 'pay' | 'list'

export type MarketTask = {
  key: string
  kind: MarketKind
  /** The first of a kind is done together. */
  guide: string
  customer: EmojiId
  /** What the customer says, in Chinese, as it is written, and what it means. */
  line: Line
  hanzi: string
  pinyin: string
  means: string
  stall: Ware[]
  /** What goes into the basket: one entry for each piece. Coins are free, as long as they make `price`. */
  wants: string[]
  price?: number
  /** What is on the counter to be paid for. */
  bought?: Look
  /** What is written on the shopping list. */
  list?: Chinese[]
  /** A word or a character she has not met yet: it is shown first. */
  meet?: Chinese
}

const GUESTS: readonly EmojiId[] = [
  'cat',
  'dog',
  'rabbit',
  'monkey',
  'bear',
  'fox',
  'penguin',
  'koala',
  'pig',
  'frog',
  'tiger',
  'lion',
  'hedgehog',
]

// ------------------------------------------------------------------ sentences

/** A piece of a sentence, and how it is said, word by word. A comma ends a piece for a breath. */
type Bit = [hanzi: string, id: string]
type Sentence = Pick<MarketTask, 'line' | 'hanzi' | 'pinyin' | 'means'>

/** Recorded in one go: words glued together would not sound like somebody talking. */
function sentence(bits: readonly Bit[], means: string): Sentence {
  const id = bits.map(([, said]) => said.replaceAll(' ', '')).join('')
  const pinyin = bits.map(([hanzi, said]) => pinyinOf(said) + (hanzi.endsWith('，') ? ',' : '')).join(' ')
  return {
    line: [zhClip(id)],
    hanzi: `${bits.map(([hanzi]) => hanzi).join('')}。`,
    pinyin: `${pinyin[0].toUpperCase()}${pinyin.slice(1)}.`,
    means,
  }
}

const wordOf = (hanzi: string): Chinese => WORDS.find((word) => word.hanzi === hanzi)!
const bit = (word: Chinese): Bit => [word.hanzi, word.id]
const WANT: Bit = ['我要', 'wo3 yao4']

const asWare = (word: Chinese): Ware => ({
  id: word.id,
  look: word.look,
  line: [zhClip(word.id)],
  gloss: `${word.hanzi} ${word.pinyin} · ${word.means}`,
})

/** A wish, whatever the kind: what is said, what goes into the basket, and what else can lie on the stall. */
type Wish = Sentence & { key: string; wants: Ware[]; word?: Chinese; beside?: Ware[] }

// ----------------------------------------------------------------- one thing

/** The word with "a", "an" or "some", as somebody would ask for it. */
const ASKED: Record<string, string> = {
  apple: 'an apple',
  egg: 'an egg',
  milk: 'milk',
  bread: 'bread',
  rice: 'rice',
  grapes: 'grapes',
  strawberry: 'strawberries',
  candy: 'sweets',
  fish: 'fish',
}
const asked = (word: Chinese) => ASKED[word.look.emoji!] ?? `a ${word.means}`

const FIRST_FOODS = ['苹果', '香蕉', '西瓜', '牛奶', '面包'].map(wordOf)
const MORE_FOODS = ['鸡蛋', '蛋糕', '米饭', '鱼', '草莓', '葡萄', '饼干', '糖果'].map(wordOf)
const FOODS = [...FIRST_FOODS, ...MORE_FOODS]

const oneWish = (word: Chinese): Wish => ({
  ...sentence([WANT, bit(word)], `I would like ${asked(word)}.`),
  key: wordKey(word),
  wants: [asWare(word)],
  word,
})
const ONE_FIRST = FIRST_FOODS.map(oneWish)
const ONE_MORE = MORE_FOODS.map(oneWish)

// ------------------------------------------------------------------ how many

/** "Two" before a thing is another word than the two of counting. */
const PIECES: readonly Bit[] = [
  ['一个', 'yi2 ge5'],
  ['两个', 'liang3 ge5'],
  ['三个', 'san1 ge5'],
  ['四个', 'si4 ge5'],
  ['五个', 'wu3 ge5'],
]
const NUMBERS = WORD_SETS[2].words
const NUMBER_NAMES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
/** "Three loaves" would be right for a grown-up, and there is only one picture of bread. Bananas need another word than the others, so they are not in it. */
const COUNTED: [hanzi: string, many: string][] = [
  ['苹果', 'apples'],
  ['西瓜', 'watermelons'],
  ['鸡蛋', 'eggs'],
  ['面包', 'loaves of bread'],
  ['蛋糕', 'cakes'],
  ['草莓', 'strawberries'],
]
const counted = (count: number, things: number): Wish[] =>
  COUNTED.slice(0, things).map(([hanzi, many]) => {
    const word = wordOf(hanzi)
    return {
      ...sentence(
        [WANT, PIECES[count - 1], bit(word)],
        `I would like ${NUMBER_NAMES[count - 1]} ${count === 1 ? (hanzi === '面包' ? 'loaf of bread' : word.means) : many}.`,
      ),
      key: wordKey(NUMBERS[count - 1]),
      wants: Array.from({ length: count }, () => asWare(word)),
    }
  })
const TO_THREE = [1, 2, 3].flatMap((count) => counted(count, 4))
const TO_FIVE = [2, 3, 4, 5].flatMap((count) => counted(count, 6))

// ---------------------------------------------------------------- two things

const TWO_THINGS = (
  [
    ['苹果', '香蕉'],
    ['香蕉', '牛奶'],
    ['牛奶', '面包'],
    ['面包', '鸡蛋'],
    ['鸡蛋', '米饭'],
    ['米饭', '鱼'],
    ['鱼', '苹果'],
    ['西瓜', '葡萄'],
    ['草莓', '蛋糕'],
    ['蛋糕', '牛奶'],
    ['饼干', '西瓜'],
    ['葡萄', '饼干'],
    ['糖果', '草莓'],
    ['苹果', '糖果'],
  ] as const
).map(([a, b]): Wish => {
  const [one, two] = [wordOf(a), wordOf(b)]
  return {
    ...sentence([WANT, bit(one), ['和', 'he2'], bit(two)], `I would like ${asked(one)} and ${asked(two)}.`),
    key: 'zhbuy:two',
    wants: [asWare(one), asWare(two)],
  }
})

// --------------------------------------------------- which colour, which size

const TINTS: [hanzi: string, tint: Tint][] = [
  ['红色', 'red'],
  ['黄色', 'yellow'],
  ['蓝色', 'blue'],
  ['绿色', 'green'],
]
const TINTED: [hanzi: string, thing: Thing, means: string][] = [
  ['花', 'flower', 'flower'],
  ['车', 'car', 'car'],
  ['雨伞', 'umbrella', 'umbrella'],
]
const COLOURED: Wish[] = TINTS.flatMap(([colour, tint]) =>
  TINTED.map(([hanzi, thing, means]) => {
    const [word, paint] = [wordOf(hanzi), wordOf(colour)]
    const ware: Ware = {
      id: `${paint.id}de5${word.id}`,
      look: { tint, thing },
      line: [zhClip(`${paint.id}de5`), -30, zhClip(word.id)],
      gloss: `${colour}的${hanzi} ${paint.pinyin} de ${word.pinyin} · ${tint} ${means}`,
    }
    return {
      ...sentence([WANT, [`${colour}的`, `${paint.id} de5`], bit(word)], `I would like the ${tint} ${means}.`),
      key: 'zhtwo:colour',
      wants: [ware],
    }
  }),
)

const SIZED = ['西瓜', '蛋糕', '鱼', '球', '面包', '草莓'].map(wordOf)
const SIZES: Wish[] = SIZED.flatMap((word) =>
  (['big', 'small'] as const).map((size): Wish => {
    const [hanzi, id] = size === 'big' ? ['大', 'da4'] : ['小', word.id.match(/\d/)![0] === '3' ? 'xiao2' : 'xiao3']
    const pinyin = size === 'big' ? 'dà' : 'xiǎo'
    const ware: Ware = {
      id: id + word.id,
      look: { ...word.look, size },
      line: [zhClip(id + word.id)],
      gloss: `${hanzi}${word.hanzi} ${pinyin} ${word.pinyin} · ${size} ${word.means}`,
    }
    const made = sentence([WANT, [hanzi, id], bit(word)], `I would like the ${size} ${word.means}.`)
    return { ...made, pinyin: `Wǒ yào ${pinyin} ${word.pinyin}.`, key: 'zhbuy:size', wants: [ware] }
  }),
)

/** Of four on the stall two have the one thing and two the other: the red car, the red book, the blue car, the blue book. */
function crossed(rng: Rng, wish: Wish, all: readonly Wish[], parts: (look: Look) => [unknown, unknown]): Ware[] {
  const [what, how] = parts(wish.wants[0].look)
  const wares = all.map(({ wants }) => wants[0])
  const same = pick(
    rng,
    wares.filter((ware) => parts(ware.look)[1] === how && parts(ware.look)[0] !== what),
  )
  const other = pick(
    rng,
    wares.filter((ware) => parts(ware.look)[0] === what && parts(ware.look)[1] !== how),
  )
  const both = wares.find((ware) => {
    const [a, b] = parts(ware.look)
    return a === parts(same.look)[0] && b === parts(other.look)[1]
  })!
  return [same, other, both]
}

// ------------------------------------------------------------ not this, but that

const NOT_THIS = (
  [
    ['鱼', '鸡蛋'],
    ['苹果', '香蕉'],
    ['牛奶', '西瓜'],
    ['面包', '蛋糕'],
    ['糖果', '草莓'],
    ['米饭', '面包'],
    ['香蕉', '葡萄'],
    ['蛋糕', '饼干'],
    ['鸡蛋', '鱼'],
    ['西瓜', '苹果'],
  ] as const
).map(([a, b]): Wish => {
  const [no, yes] = [wordOf(a), wordOf(b)]
  return {
    ...sentence(
      [['我不要', 'wo3 bu2 yao4'], [`${no.hanzi}，`, no.id], WANT, bit(yes)],
      `I do not want ${asked(no)}. I would like ${asked(yes)}.`,
    ),
    key: 'zhbuy:not',
    wants: [asWare(yes)],
    beside: [asWare(no)],
  }
})

// -------------------------------------------------------------------- paying

/** Before "kuài" one and two sound as they do before a thing. */
const KUAI = ['yi2', 'liang3', 'san1', 'si4', 'wu3', 'liu4', 'qi1', 'ba1', 'jiu3', 'shi2']
const PRICES: Wish[] = KUAI.map((number, i) => ({
  ...sentence([[`${i === 1 ? '两' : NUMBERS[i].hanzi}块钱`, `${number} kuai4 qian2`]], `${i + 1} yuan, please.`),
  key: wordKey(NUMBERS[i]),
  wants: [],
}))
const COINS: Ware[] = [1, 5].map((worth) => ({
  id: `coin${worth}`,
  look: { count: worth },
  line: [zhClip(NUMBERS[worth - 1].id)],
  gloss: `${NUMBERS[worth - 1].hanzi} ${NUMBERS[worth - 1].pinyin} · ${worth}`,
  worth,
}))

// -------------------------------------------------------------- a shopping list

/** Characters from Lantern Night that are things to be bought. */
export const LISTED = ['鱼', '花', '书', '水', '车', '笔', '伞', '灯'].map((hanzi) => BY_HANZI[hanzi])
export const LIST_ASK = sentence([['我要这些', 'wo3 yao4 zhe4xie1']], 'I would like these.')

// ------------------------------------------------------------------- levels

const kindOf = (level: number): MarketKind =>
  (['one', 'one', 'count', 'count', 'two', 'colour', 'size', 'not', 'pay', 'list'] as const)[level - 1] ?? 'list'

const WISHES: Record<Exclude<MarketKind, 'list'>, (level: number) => Wish[]> = {
  one: (level) => (level === 1 ? ONE_FIRST : ONE_MORE),
  count: (level) => (level === 3 ? TO_THREE : TO_FIVE),
  two: () => TWO_THINGS,
  colour: () => COLOURED,
  size: () => SIZES,
  not: () => NOT_THIS,
  pay: () => PRICES,
}

/** How many things lie on the stall. */
const LAID: Partial<Record<number, number>> = { 1: 3, 10: 6 }
const laid = (level: number) => LAID[level] ?? 4

const others = (rng: Rng, taken: readonly Ware[], pool: readonly Ware[], count: number): Ware[] =>
  sample(
    rng,
    pool.filter((ware) => !taken.some(({ id }) => id === ware.id)),
    count,
  )

/** Two of the same number running would be no new thing to hear. */
function varied(rng: Rng, pool: readonly Wish[], weigh: Weigh): Wish[] {
  const keys = [...new Set(pool.map(({ key }) => key))]
  if (keys.length === 1) return sample(rng, pool, CUSTOMERS)
  const used = new Set<Wish>()
  return chooseRound(rng, keys, weigh, CUSTOMERS, { again: true }).map((key) => {
    const left = pool.filter((wish) => wish.key === key && !used.has(wish))
    const wish = pick(rng, left.length > 0 ? left : pool.filter((one) => one.key === key))
    used.add(wish)
    return wish
  })
}

function stallFor(rng: Rng, level: number, wish: Wish): Ware[] {
  const mine = [...new Map([...wish.wants, ...(wish.beside ?? [])].map((ware) => [ware.id, ware])).values()]
  switch (kindOf(level)) {
    case 'pay':
      return COINS
    case 'colour':
      return shuffle(rng, [...mine, ...crossed(rng, wish, COLOURED, ({ thing, tint }) => [thing, tint])])
    case 'size':
      return shuffle(rng, [...mine, ...crossed(rng, wish, SIZES, ({ emoji, size }) => [emoji, size])])
    default: {
      const foods = level === 1 ? FIRST_FOODS : level === 2 ? MORE_FOODS : FOODS
      return shuffle(rng, [...mine, ...others(rng, mine, foods.map(asWare), laid(level) - mine.length)])
    }
  }
}

/** Her shopping list: two or three characters, with at most one on it that she has not met. */
function listRound(rng: Rng, weigh: Weigh): Pick<MarketTask, 'key' | 'list' | 'meet'>[] {
  const met = LISTED.filter((one) => !isNew(weigh(characterKey(one))))
  const fresh = shuffle(
    rng,
    LISTED.filter((one) => !met.includes(one)),
  )
  const known = [...met]
  // What each list is about, when it is not about a new one.
  const turns = met.length > 0 ? chooseRound(rng, met, (one) => weigh(characterKey(one)), CUSTOMERS) : []
  return Array.from({ length: CUSTOMERS }, (_, i) => {
    // New ones come by turns, or one after the other until there are enough for a list.
    const meet = known.length < 3 || i % 2 === 1 ? fresh.shift() : undefined
    const about = meet ?? turns[i] ?? pick(rng, known)
    const others = known.filter((one) => one !== about)
    const list = shuffle(rng, [about, ...sample(rng, others, Math.min(others.length, 2))])
    if (meet) known.push(meet)
    return { key: characterKey(about), list, meet }
  })
}

export function makeMarketRound(level: number, rng: Rng, weigh: Weigh = evenly): MarketTask[] {
  const guests = sample(rng, GUESTS, CUSTOMERS)
  const kind = kindOf(level)
  const guide = `market:${kind}`
  if (kind === 'list') {
    return listRound(rng, weigh).map((made, i) => {
      const wanted = made.list!.map(asWare)
      return {
        ...LIST_ASK,
        ...made,
        kind,
        guide,
        customer: guests[i],
        stall: shuffle(rng, [...wanted, ...others(rng, wanted, LISTED.map(asWare), laid(level) - wanted.length)]),
        wants: wanted.map(({ id }) => id),
      }
    })
  }
  const pool = WISHES[kind](level)
  const turns =
    kind === 'one'
      ? roundWithNew(rng, pool, ({ key }) => weigh(key), CUSTOMERS)
      : varied(rng, pool, weigh).map((item) => ({ item, meet: false }))
  return turns.map(({ item, meet }, i) => {
    const { key, line, hanzi, pinyin, means, wants, word } = item
    return {
      key,
      kind,
      guide,
      // In the shop the panda stands behind the counter.
      customer: kind === 'pay' ? 'panda' : guests[i],
      line,
      hanzi,
      pinyin,
      means,
      stall: stallFor(rng, level, item),
      wants: wants.map(({ id }) => id),
      ...(kind === 'pay' && { price: pool.indexOf(item) + 1, bought: pick(rng, FOODS).look }),
      ...(meet && { meet: word }),
    }
  })
}

// --------------------------------------------------------------- in the basket

/** One tap is enough where only one thing is asked for. Otherwise she says when the basket is ready. */
export const atOnce = ({ kind }: MarketTask): boolean =>
  kind === 'one' || kind === 'colour' || kind === 'size' || kind === 'not'

const wareOf = (task: MarketTask, id: string): Ware => task.stall.find((ware) => ware.id === id)!
export const worthOf = (task: MarketTask, basket: readonly string[]): number =>
  basket.reduce((sum, id) => sum + (wareOf(task, id).worth ?? 0), 0)

/** What is missing from the basket, and what does not belong in it. */
function compare(task: MarketTask, basket: readonly string[]) {
  const missing = [...task.wants]
  const extra: number[] = []
  basket.forEach((id, i) => {
    const at = missing.indexOf(id)
    if (at < 0) extra.push(i)
    else missing.splice(at, 1)
  })
  return { missing, extra }
}

export function isReady(task: MarketTask, basket: readonly string[]): boolean {
  if (task.price) return worthOf(task, basket) === task.price
  const { missing, extra } = compare(task, basket)
  return missing.length === 0 && extra.length === 0
}

/** What the hand points at when they do it together. */
export type Step = { take: number } | { add: string } | 'give'

export function nextStep(task: MarketTask, basket: readonly string[]): Step {
  if (isReady(task, basket)) return 'give'
  if (task.price) {
    const left = task.price - worthOf(task, basket)
    if (left < 0) return { take: basket.length - 1 }
    return { add: left >= 5 ? 'coin5' : 'coin1' }
  }
  const { missing, extra } = compare(task, basket)
  return extra.length > 0 ? { take: extra[extra.length - 1] } : { add: missing[0] }
}

/** What is heard when something goes into the basket: the count, the sum so far, or what it is. */
export function addSay(task: MarketTask, basket: readonly string[]): Line {
  const last = basket[basket.length - 1]
  if (task.price) return [zhClip(NUMBERS[Math.min(worthOf(task, basket), 10) - 1].id)]
  if (task.kind === 'count') {
    const many = basket.filter((id) => id === last).length
    return many <= 10 ? [zhClip(NUMBERS[many - 1].id)] : []
  }
  return wareOf(task, last).line
}

/** As much as there is room for. */
export const MOST_IN_BASKET = 10

/** What is said at the stall, besides the wishes. */
export const MARKET_SAYS = {
  hello: [zhPhrase('hello')],
  thanks: [zhPhrase('thanks')],
  bye: [zhPhrase('bye')],
} satisfies Record<string, Line>
export const MARKET_TELLS = {
  how: 'This is your shop! Your friends only speak Chinese. Listen, and give them what they ask for.',
  pay: 'Now you go shopping! The panda says how much it is. Put the coins on the plate.',
  list: 'Your friends have written it down. Read the list, and find it all!',
} as const

/** Everything that is recorded for this game alone. */
export const MARKET_CLIPS: string[] = [
  ...new Set(
    [...ONE_FIRST, ...ONE_MORE, ...TO_THREE, ...TO_FIVE, ...TWO_THINGS, ...COLOURED, ...SIZES, ...NOT_THIS, ...PRICES]
      .flatMap(({ line, wants }) => [...line, ...wants.flatMap((ware) => [...ware.line])])
      .concat(LIST_ASK.line, MARKET_SAYS.thanks)
      .filter((part): part is string => typeof part === 'string'),
  ),
]
/** ...and how each of them is written, for the font and for the recorder. */
export const MARKET_SENTENCES: readonly Sentence[] = [
  ...[
    ...ONE_FIRST,
    ...ONE_MORE,
    ...TO_THREE,
    ...TO_FIVE,
    ...TWO_THINGS,
    ...COLOURED,
    ...SIZES,
    ...NOT_THIS,
    ...PRICES,
  ].map(({ line, hanzi, pinyin, means }) => ({ line, hanzi, pinyin, means })),
  LIST_ASK,
]
