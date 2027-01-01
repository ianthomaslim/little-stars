/**
 * The warung, a little Indonesian roadside shop: its money, what it sells, who comes, and everything that is said there
 * in Bahasa Indonesia. Bu Bebek, the duck, keeps the shop. The recordings are made from the list at the end.
 */
import { ID_CLIPS, kataClip } from './bahasa'
import type { EmojiId } from './emoji'
import { kalimatClip } from './kalimat'

// -------------------------------------------------------------------- money

/** Coins begin with c, notes with n: of 1.000 there are both. */
export const MONEY = {
  c500: 500,
  c1000: 1000,
  n1000: 1000,
  n2000: 2000,
  n5000: 5000,
  n10000: 10000,
  n20000: 20000,
} as const
export type Money = keyof typeof MONEY
export type Note = Exclude<Money, 'c500' | 'c1000'>

export const isCoin = (money: Money): money is 'c500' | 'c1000' => money[0] === 'c'

/** The Indonesian way, with a full stop: 2.000. */
export const written = (amount: number): string => String(amount).replace(/\B(?=(\d{3})+$)/g, '.')

const ID_NUMBERS = [
  'nol',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
]
const EN_NUMBERS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
]
const idNumber = (n: number): string => (n < 12 ? ID_NUMBERS[n] : n < 20 ? `${ID_NUMBERS[n - 10]} belas` : 'dua puluh')

/** An amount up to 20.000 as it is said: "seribu lima ratus", "dua belas ribu". */
export function inBahasa(amount: number): string {
  const [thousands, rest] = [Math.floor(amount / 1000), amount % 1000]
  const first = thousands === 0 ? '' : thousands === 1 ? 'seribu' : `${idNumber(thousands)} ribu`
  return [first, rest ? 'lima ratus' : ''].filter(Boolean).join(' ')
}
/** The same in English: "one thousand five hundred". */
export function inEnglish(amount: number): string {
  const [thousands, rest] = [Math.floor(amount / 1000), amount % 1000]
  return [thousands ? `${EN_NUMBERS[thousands]} thousand` : '', rest ? 'five hundred' : ''].filter(Boolean).join(' ')
}
export const capital = (words: string): string => words[0].toUpperCase() + words.slice(1)

// -------------------------------------------------------------------- goods

/** What the shop sells. `beli` is what somebody calls out who wants it, and `prices` are what it can cost. */
type Good = {
  kata: string
  means: string
  emoji?: EmojiId
  beli: string
  prices: readonly number[]
  /** Nobody eats it. */
  notFood?: true
  /** Only for big animals. */
  grown?: true
}
export const GOODS = {
  permen: {
    kata: 'permen',
    means: 'sweets',
    emoji: 'candy',
    beli: 'Bu, beli permen!',
    prices: [500, 1000, 1500, 2000],
  },
  kerupuk: { kata: 'kerupuk', means: 'crackers', beli: 'Bu, beli kerupuk!', prices: [1000, 1500, 2000, 2500, 3000] },
  pisang: {
    kata: 'pisang',
    means: 'bananas',
    emoji: 'banana',
    beli: 'Beli pisang, Bu!',
    prices: [1500, 2000, 2500, 3000, 4000],
  },
  telur: {
    kata: 'telur',
    means: 'eggs',
    emoji: 'egg',
    beli: 'Beli telur, ya, Bu.',
    prices: [2000, 2500, 3000, 3500, 4000],
  },
  jeruk: {
    kata: 'jeruk',
    means: 'oranges',
    emoji: 'orange',
    beli: 'Beli jeruk, Bu!',
    prices: [2000, 2500, 3000, 4000, 5000],
  },
  air: { kata: 'air', means: 'water', beli: 'Aku haus. Beli air, Bu!', prices: [3000, 3500, 4000, 5000] },
  kopi: { kata: 'kopi', means: 'coffee', beli: 'Kopi satu, Bu!', prices: [3000, 4000, 4500, 5000, 6000], grown: true },
  sabun: {
    kata: 'sabun',
    means: 'soap',
    beli: 'Ada sabun, Bu?',
    prices: [3000, 3500, 4000, 4500, 5000, 6000, 7000],
    notFood: true,
  },
  roti: {
    kata: 'roti',
    means: 'bread',
    emoji: 'bread',
    beli: 'Bu, beli roti!',
    prices: [4000, 4500, 5000, 5500, 6000, 7000, 8000],
  },
  mi: {
    kata: 'mi',
    means: 'noodles',
    emoji: 'noodles',
    beli: 'Aku lapar. Beli mi, Bu!',
    prices: [5000, 5500, 6000, 7000, 8000, 9000],
  },
  susu: {
    kata: 'susu',
    means: 'milk',
    emoji: 'milk',
    beli: 'Beli susu, ya, Bu.',
    prices: [4000, 5000, 6000, 7000, 8000],
  },
  eskrim: {
    kata: 'es krim',
    means: 'ice cream',
    emoji: 'icecream',
    beli: 'Bu, beli es krim, dong!',
    prices: [5000, 6000, 7000, 8000, 9000],
  },
  mangga: {
    kata: 'mangga',
    means: 'mangoes',
    emoji: 'mango',
    beli: 'Beli mangga, Bu!',
    prices: [6000, 7000, 8000, 9000, 10000],
  },
  cokelat: {
    kata: 'cokelat',
    means: 'chocolate',
    emoji: 'chocolate',
    beli: 'Ada cokelat, Bu?',
    prices: [7000, 8000, 9000, 10000, 12000],
  },
  kelapa: {
    kata: 'kelapa',
    means: 'coconut',
    emoji: 'coconut',
    beli: 'Beli kelapa, Bu!',
    prices: [10000, 12000, 15000, 20000],
  },
  semangka: {
    kata: 'semangka',
    means: 'watermelon',
    emoji: 'watermelon',
    beli: 'Wah, semangka! Beli, Bu!',
    prices: [10000, 12000, 15000, 20000],
  },
} as const satisfies Record<string, Good>
export type GoodId = keyof typeof GOODS
export const GOOD_IDS = Object.keys(GOODS) as GoodId[]
export const aboutGood = (good: GoodId): Good => GOODS[good]
/** Its name, as a recording. */
export const goodClip = (good: GoodId): string => kataClip(good)

// ------------------------------------------------------------------- guests

/** Who comes to the shop, what they say when they have tasted it, and how they say thank you. */
export const GUESTS = {
  monkey: { yum: 'Enak!', thanks: 'Terima kasih, ya!' },
  tiger: { yum: 'Mantap!', thanks: 'Sip! Terima kasih.' },
  rabbit: { yum: 'Hmm, enak sekali!', thanks: 'Makasih, ya!' },
  frog: { yum: 'Wah, segar!', thanks: 'Asyik! Makasih, ya!' },
  bear: { yum: 'Kenyang, deh!', thanks: 'Terima kasih, ya!' },
  mouse: { yum: 'Nyam, nyam, nyam!', thanks: 'Makasih, ya!' },
  dog: { yum: 'Hore! Enak!', thanks: 'Asyik! Makasih, ya!' },
  cow: { yum: 'Lezat!', thanks: 'Sip! Terima kasih.' },
} as const satisfies Partial<Record<EmojiId, { yum: string; thanks: string }>>
export type Guest = keyof typeof GUESTS
export const GUEST_IDS = Object.keys(GUESTS) as Guest[]
/** These may have a coffee. */
export const GROWN: readonly Guest[] = ['tiger', 'bear', 'cow']

// ----------------------------------------------------------- what is said

export type Speaker = 'ibu' | 'guest'
/** Somebody says something, in Bahasa. A single word has a recording that is named otherwise than a sentence. */
export type Spoken = { who: Speaker; text: string; clip?: string }
const ibu = (text: string): Spoken => ({ who: 'ibu', text })
const guest = (text: string): Spoken => ({ who: 'guest', text })

export const SAYS = {
  halo: ibu('Halo! Selamat datang di warung Bu Bebek!'),
  bantu: ibu('Bantu Ibu, yuk!'),
  murah: guest('Mana yang lebih murah?'),
  mahal: guest('Mana yang lebih mahal?'),
  termurah: guest('Mana yang paling murah?'),
  termahal: guest('Mana yang paling mahal?'),
  semuanya: guest('Beli ini sama ini. Semuanya berapa, Bu?'),
  kembalian: ibu('Kembaliannya berapa, ya?'),
  daftar: ibu('Mau beli apa? Baca daftarnya, ya.'),
  cukup: ibu('Cukup!'),
  tidakCukup: ibu('Tidak cukup.'),
  permen: ibu('Ini permen buat kamu!'),
  hitung: ibu('Kita hitung, ya.'),
  bel: ibu('Sudah? Bunyikan belnya, ya.'),
  pas: ibu('Pas! Terima kasih, ya.'),
  nahPas: ibu('Nah, uangnya pas!'),
  betul: ibu('Nah, betul!'),
  pintar: ibu('Wah, pintar!'),
  kurang: ibu('Masih kurang.'),
  lebih: ibu('Wah, kelebihan.'),
  tutup: ibu('Warungnya tutup dulu, ya. Ayo makan kerupuk!'),
  kriuk: guest('Kriuk, kriuk, kriuk!'),
  besok: ibu('Sampai besok!'),
} as const

const range = (from: number, to: number, step = 1000): number[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step)

/** So much is counted aloud. */
export const COUNTED: readonly number[] = [...range(500, 5500, 500), ...range(6000, 20000)]
const PRICES: readonly number[] = [...range(1000, 10000), 1500, 2500, 3500, 4500, 5500, 12000, 15000, 20000]
const SUMS: readonly number[] = range(2000, 12000)
const MISSING: readonly number[] = [500, 1500, 2500, ...range(1000, 9000)]
const OVER: readonly number[] = [500, ...range(1000, 5000)]
export const NOTES: readonly number[] = [1000, 2000, 5000, 10000, 20000]
/** What she can have when it may not be enough. */
const HAS: readonly number[] = [2000, 3000, 4000, 5000, 6000, 7000, 8000, 10000]
/** What a customer pays with who wants something back. */
const PAID: readonly number[] = [5000, 10000]

export const countSay = (amount: number): Spoken => ibu(`${capital(inBahasa(amount))}.`)
export const priceSay = (amount: number): Spoken => ibu(`Harganya ${inBahasa(amount)}, ya.`)
export const whereSay = (amount: number): Spoken => ibu(`Mana yang ${inBahasa(amount)}?`)
export const thatSay = (amount: number): Spoken => ibu(`Itu ${inBahasa(amount)}.`)
export const sumSay = (amount: number): Spoken => ibu(`Semuanya ${inBahasa(amount)}.`)
export const hasSay = (amount: number): Spoken => ibu(`Uangmu ${inBahasa(amount)}. Cukup?`)
export const paidSay = (amount: number): Spoken => guest(`Ini uangnya, ${inBahasa(amount)}.`)
export const buySay = (good: GoodId): Spoken => guest(GOODS[good].beli)
/** What is still missing, as long as there is a recording for it. */
export const missingSay = (amount: number): Spoken =>
  MISSING.includes(amount) ? ibu(`Masih kurang ${inBahasa(amount)}.`) : SAYS.kurang
export const overSay = (amount: number): Spoken =>
  OVER.includes(amount) ? ibu(`Wah, kelebihan ${inBahasa(amount)}.`) : SAYS.lebih
/** What a guest says with it in the hand. */
export const gladSay = (who: Guest, good: GoodId): Spoken =>
  guest(aboutGood(good).notFood ? GUESTS[who].thanks : GUESTS[who].yum)

export const nameSay = (good: GoodId): Spoken => ({
  who: 'ibu',
  text: `${capital(GOODS[good].kata)}.`,
  clip: goodClip(good),
})

/** The name of a recording is what is said: d-bubeliroti. */
export const clipOf = kalimatClip

/** Every recording in Bahasa that the shop needs and no other game has, with what it says and whose voice it is. */
export const WARUNG_CLIPS: readonly { clip: string; tongue: 'id'; text: string; who: Speaker }[] = (() => {
  const all: Spoken[] = [
    ...Object.values(SAYS),
    ...COUNTED.map(countSay),
    ...PRICES.map(priceSay),
    ...NOTES.flatMap((n) => [whereSay(n), thatSay(n)]),
    ...SUMS.map(sumSay),
    ...HAS.map(hasSay),
    ...PAID.map(paidSay),
    ...MISSING.map(missingSay),
    ...OVER.map(overSay),
    ...GOOD_IDS.map(buySay),
    ...GUEST_IDS.flatMap((who) => [guest(GUESTS[who].yum), guest(GUESTS[who].thanks)]),
  ]
  const clips = [
    ...all.map(({ who, text }) => ({ clip: clipOf(text), tongue: 'id' as const, text, who })),
    ...GOOD_IDS.map((good) => ({
      clip: goodClip(good),
      tongue: 'id' as const,
      text: GOODS[good].kata,
      who: 'ibu' as const,
    })),
  ]
  const there = new Set(ID_CLIPS)
  return clips.filter(({ clip }, i) => !there.has(clip) && clips.findIndex((one) => one.clip === clip) === i)
})()
