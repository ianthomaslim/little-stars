/**
 * Sentences in Bahasa Indonesia, for reading and for putting in order. They
 * come in sets of four: two who do something, and two things they do, so that
 * a picture can be right about one half of a sentence and wrong about the other.
 */
import { KATA_BY_ID, kataClip } from './bahasa'
import type { Look } from './chinese'
import type { EmojiId } from './emoji'

export type SentenceKind = 'makan' | 'naik' | 'main' | 'pakai'

export type Kalimat = {
  /** As it is written: "Kucing makan ikan." */
  text: string
  /** Its words as they stand in it, the first with its capital and the last with the full stop. */
  words: string[]
  kind: SentenceKind
  look: Look
}

/** Who does it, and the words for it that are not among the words with a picture of their own. */
const WHO: Record<string, EmojiId> = {
  Kucing: 'cat',
  Anjing: 'dog',
  Kelinci: 'rabbit',
  Monyet: 'monkey',
  Ayah: 'man',
  Ibu: 'woman',
  Kakek: 'grandpa',
  Nenek: 'grandma',
  Adik: 'baby',
}
const WITH: Record<string, EmojiId> = { jus: 'juice', tas: 'bag' }

/** The plain word: "ikan." is ikan. */
export const plain = (word: string): string => word.toLowerCase().replace(/[^a-z]/g, '')

function sentence(who: string, does: string, kind: SentenceKind): Kalimat {
  const words = `${who} ${does}.`.split(' ')
  const thing = plain(words.at(-1)!)
  return {
    text: words.join(' '),
    words,
    kind,
    look: { emoji: WHO[who], with: WITH[thing] ?? KATA_BY_ID[thing].look.emoji },
  }
}

const four = (kind: SentenceKind, who: [string, string], does: [string, string]): Kalimat[] =>
  who.flatMap((one) => does.map((what) => sentence(one, what, kind)))

export const KALIMAT_SETS: Kalimat[][] = [
  four('makan', ['Kucing', 'Anjing'], ['makan ikan', 'makan roti']),
  four('makan', ['Kelinci', 'Monyet'], ['makan wortel', 'makan pisang']),
  four('makan', ['Ayah', 'Ibu'], ['makan nasi', 'minum jus']),
  four('naik', ['Ayah', 'Ibu'], ['naik sepeda', 'naik mobil']),
  four('naik', ['Kakek', 'Nenek'], ['naik kereta', 'naik perahu']),
  four('main', ['Adik', 'Anjing'], ['bermain bola', 'minum susu']),
  four('pakai', ['Kakek', 'Nenek'], ['membaca buku', 'memakai topi']),
  four('pakai', ['Ayah', 'Ibu'], ['membawa payung', 'membawa tas']),
]
export const KALIMAT: Kalimat[] = KALIMAT_SETS.flat()

/**
 * Riddles of two short sentences. The answers all lie on the same map, so
 * each riddle fits one of them and no other.
 */
export const RIDDLES: { answer: string; lines: [string, string] }[] = [
  { answer: 'gajah', lines: ['Badanku besar.', 'Belalaiku panjang.'] },
  { answer: 'jerapah', lines: ['Leherku panjang.', 'Aku makan daun.'] },
  { answer: 'kelinci', lines: ['Telingaku panjang.', 'Aku suka wortel.'] },
  { answer: 'ular', lines: ['Badanku panjang.', 'Aku tidak punya kaki.'] },
  { answer: 'ikan', lines: ['Aku punya sirip.', 'Rumahku di air.'] },
  { answer: 'bebek', lines: ['Aku pandai berenang.', 'Suaraku kwek-kwek.'] },
  { answer: 'sapi', lines: ['Aku makan rumput.', 'Kamu minum susuku.'] },
  { answer: 'monyet', lines: ['Aku pandai memanjat.', 'Aku suka pisang.'] },
  { answer: 'kucing', lines: ['Aku suka ikan.', 'Suaraku meong.'] },
  { answer: 'lebah', lines: ['Badanku kecil.', 'Aku membuat madu.'] },
  { answer: 'payung', lines: ['Hari ini hujan.', 'Kamu perlu aku.'] },
  { answer: 'matahari', lines: ['Aku ada di langit.', 'Aku bersinar siang hari.'] },
  { answer: 'bulan', lines: ['Aku ada di langit.', 'Aku muncul pada malam hari.'] },
  { answer: 'pisang', lines: ['Kulitku kuning.', 'Monyet suka aku.'] },
  { answer: 'semangka', lines: ['Kulitku hijau.', 'Dagingku merah.'] },
  { answer: 'sepeda', lines: ['Rodaku dua.', 'Ayo kayuh aku!'] },
  { answer: 'bola', lines: ['Badanku bulat.', 'Ayo tendang aku!'] },
  { answer: 'buku', lines: ['Halamanku banyak.', 'Ayo baca aku!'] },
  { answer: 'kunci', lines: ['Badanku kecil.', 'Aku membuka pintu.'] },
]
export const riddleClip = (answer: string): string => `d-teka${answer}`

export type QuestionKind = 'letak' | 'kalimat' | 'jumlah' | 'warna' | 'tahu'
/** A question to be answered with ya or tidak, with a picture for which it is ya and pictures for which it is tidak. */
export type Question = { kind: QuestionKind; text: string; yes: Look[]; no: Look[] }

const boxed = (id: string, emoji: EmojiId): Question[] =>
  (['in', 'on', 'beside'] as const).map((box, _, all) => ({
    kind: 'letak',
    text: `Apakah ${id} ada di ${{ in: 'dalam', on: 'atas', beside: 'samping' }[box]} kotak?`,
    yes: [{ emoji, box }],
    no: all.filter((other) => other !== box).map((other) => ({ emoji, box: other })),
  }))

export const QUESTIONS: Question[] = [
  ...boxed('bola', 'ball'),
  ...boxed('kucing', 'cat'),
  {
    kind: 'kalimat',
    text: 'Apakah kucing makan ikan?',
    yes: [{ emoji: 'cat', with: 'fish' }],
    no: [
      { emoji: 'cat', with: 'bread' },
      { emoji: 'dog', with: 'fish' },
    ],
  },
  {
    kind: 'kalimat',
    text: 'Apakah monyet makan pisang?',
    yes: [{ emoji: 'monkey', with: 'banana' }],
    no: [
      { emoji: 'monkey', with: 'carrot' },
      { emoji: 'rabbit', with: 'banana' },
    ],
  },
  {
    kind: 'kalimat',
    text: 'Apakah ayah naik mobil?',
    yes: [{ emoji: 'man', with: 'car' }],
    no: [
      { emoji: 'man', with: 'bicycle' },
      { emoji: 'woman', with: 'car' },
    ],
  },
  {
    kind: 'kalimat',
    text: 'Apakah nenek naik kereta?',
    yes: [{ emoji: 'grandma', with: 'train' }],
    no: [
      { emoji: 'grandma', with: 'canoe' },
      { emoji: 'grandpa', with: 'train' },
    ],
  },
  {
    kind: 'jumlah',
    text: 'Apakah ada tiga bebek?',
    yes: [{ emoji: 'duck', count: 3 }],
    no: [
      { emoji: 'duck', count: 2 },
      { emoji: 'duck', count: 4 },
    ],
  },
  {
    kind: 'jumlah',
    text: 'Apakah ada dua kucing?',
    yes: [{ emoji: 'cat', count: 2 }],
    no: [{ emoji: 'cat', count: 3 }, { emoji: 'cat' }],
  },
  {
    kind: 'jumlah',
    text: 'Apakah ada empat ikan?',
    yes: [{ emoji: 'fish', count: 4 }],
    no: [
      { emoji: 'fish', count: 3 },
      { emoji: 'fish', count: 5 },
    ],
  },
  {
    kind: 'warna',
    text: 'Apakah mobil ini merah?',
    yes: [{ thing: 'car', tint: 'red' }],
    no: [
      { thing: 'car', tint: 'blue' },
      { thing: 'car', tint: 'green' },
    ],
  },
  {
    kind: 'warna',
    text: 'Apakah bunga ini kuning?',
    yes: [{ thing: 'flower', tint: 'yellow' }],
    no: [
      { thing: 'flower', tint: 'red' },
      { thing: 'flower', tint: 'white' },
    ],
  },
  {
    kind: 'warna',
    text: 'Apakah buku ini biru?',
    yes: [{ thing: 'book', tint: 'blue' }],
    no: [
      { thing: 'book', tint: 'yellow' },
      { thing: 'book', tint: 'green' },
    ],
  },
  // These have one answer, whatever the picture: she has to know, not to look.
  { kind: 'tahu', text: 'Apakah sapi bisa terbang?', yes: [], no: [{ emoji: 'cow' }] },
  { kind: 'tahu', text: 'Apakah burung bisa terbang?', yes: [{ emoji: 'bird' }], no: [] },
  { kind: 'tahu', text: 'Apakah kuda bisa berlari?', yes: [{ emoji: 'horse' }], no: [] },
  { kind: 'tahu', text: 'Apakah ular punya kaki?', yes: [], no: [{ emoji: 'snake' }] },
  { kind: 'tahu', text: 'Apakah kucing punya ekor?', yes: [{ emoji: 'cat' }], no: [] },
  { kind: 'tahu', text: 'Apakah gajah bisa membaca?', yes: [], no: [{ emoji: 'elephant' }] },
]

/** A whole sentence as it is said, and one word of it. */
export const kalimatClip = (text: string): string => `d-${plain(text)}`
export const wordOfClip = (word: string): string => kataClip(plain(word))

export const KALIMAT_CLIPS: string[] = [
  ...KALIMAT.map(({ text }) => kalimatClip(text)),
  ...new Set(KALIMAT.flatMap(({ words }) => words.map(wordOfClip))),
  ...RIDDLES.map(({ answer }) => riddleClip(answer)),
  ...QUESTIONS.map(({ text }) => kalimatClip(text)),
]
