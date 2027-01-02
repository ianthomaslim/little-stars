/**
 * The syllables and words of the Bahasa Indonesia games. Children here learn
 * to read by syllables: ba-ju, bo-la. She speaks the language already, so
 * nothing is explained; only the written form is new.
 *
 * Words are listed syllable by syllable. The letter e has two sounds: the
 * clear one of "bebek" is written e here, and the weak one of "sepeda" ə. On
 * the screen both are e. Recordings are named the same way, with e0 for ə.
 */
import type { EmojiId } from './emoji'
import type { Look, Thing, Tint } from './chinese'

export type Kata = {
  /** As it is written: "sepeda". Also the name of its recording. */
  id: string
  written: string
  /** Its syllables, with ə for the weak e. */
  suku: string[]
  /** For a word that is said twice, kupu-kupu: how many syllables come before the dash. */
  dash?: number
  look: Look
}

/** A syllable as she sees it. */
export const written = (suku: string): string => suku.replaceAll('ə', 'e')

const kata = (suku: string, emoji: EmojiId): Kata => {
  const parts = suku.split('-')
  const id = written(parts.join(''))
  return { id, written: id, suku: parts, look: { emoji } }
}

/** A word that is one word said twice: kupu-kupu. */
const twice = (suku: string, emoji: EmojiId): Kata => {
  const once = kata(suku, emoji)
  return {
    id: once.id + once.id,
    written: `${once.id}-${once.id}`,
    suku: [...once.suku, ...once.suku],
    dash: once.suku.length,
    look: once.look,
  }
}

// -------------------------------------------------------------------- words

/** Two syllables that each end in a vowel: the first words anyone reads. */
export const OPEN_WORDS: Kata[] = [
  kata('ba-ju', 'shirt'),
  kata('bo-la', 'ball'),
  kata('bu-ku', 'book'),
  kata('gi-gi', 'tooth'),
  kata('sa-pi', 'cow'),
  kata('ku-da', 'horse'),
  kata('ro-ti', 'bread'),
  kata('to-pi', 'cap'),
  kata('su-su', 'milk'),
  kata('da-du', 'dice'),
  kata('ke-ju', 'cheese'),
  kata('na-si', 'rice'),
  kata('ru-sa', 'deer'),
  kata('pa-lu', 'hammer'),
  kata('sa-pu', 'broom'),
  kata('pi-ta', 'ribbon'),
  kata('ma-du', 'honey'),
  kata('ka-do', 'gift'),
  kata('ki-wi', 'kiwi'),
  kata('ce-ri', 'cherries'),
  kata('na-ga', 'dragon'),
]

/** Three and four, still ending in a vowel. */
export const LONGER_WORDS: Kata[] = [
  kata('sə-pe-da', 'bicycle'),
  kata('kə-re-ta', 'train'),
  kata('bo-ne-ka', 'teddy'),
  kata('kə-la-pa', 'coconut'),
  kata('cə-la-na', 'jeans'),
  kata('sə-pa-tu', 'shoe'),
  kata('bu-a-ya', 'crocodile'),
  kata('gu-ri-ta', 'octopus'),
  kata('ko-a-la', 'koala'),
  kata('bi-o-la', 'violin'),
  kata('pi-a-no', 'piano'),
  kata('pə-ra-hu', 'canoe'),
  kata('ma-ta-ha-ri', 'sun'),
  kata('sə-ri-ga-la', 'wolf'),
  kata('ka-ca-ma-ta', 'glasses'),
]

/** With a syllable that ends in a consonant: kan, cing, bek. */
export const CLOSED_WORDS: Kata[] = [
  kata('a-yam', 'chicken'),
  kata('i-kan', 'fish'),
  kata('ku-cing', 'cat'),
  kata('bu-rung', 'bird'),
  kata('an-jing', 'dog'),
  kata('be-bek', 'duck'),
  kata('gi-tar', 'guitar'),
  kata('ro-bot', 'robot'),
  kata('ba-lon', 'balloon'),
  kata('bu-lan', 'moon'),
  kata('bin-tang', 'star'),
  kata('a-wan', 'cloud'),
  kata('hu-jan', 'raincloud'),
  kata('pi-sang', 'banana'),
  kata('jə-ruk', 'orange'),
  kata('a-pəl', 'apple'),
  kata('tə-lur', 'egg'),
  kata('mo-bil', 'car'),
  kata('ka-pal', 'ship'),
  kata('ro-ket', 'rocket'),
  kata('pin-tu', 'door'),
  kata('kun-ci', 'key'),
  kata('lam-pu', 'bulb'),
  kata('ru-mah', 'house'),
  kata('gu-nung', 'mountain'),
  kata('po-hon', 'tree'),
  kata('da-un', 'leaf'),
  kata('to-mat', 'tomato'),
  kata('wor-təl', 'carrot'),
  kata('ja-gung', 'corn'),
  kata('ja-mur', 'mushroom'),
  kata('u-lar', 'snake'),
  kata('ga-jah', 'elephant'),
  kata('si-put', 'snail'),
  kata('sə-mut', 'ant'),
  kata('lə-bah', 'bee'),
  kata('cin-cin', 'ring'),
  kata('sen-dok', 'spoon'),
  kata('em-ber', 'bucket'),
  kata('pen-sil', 'pencil'),
  kata('gun-ting', 'scissors'),
  kata('pa-yung', 'umbrella'),
  kata('ti-kus', 'mouse'),
  kata('kam-bing', 'goat'),
  kata('dom-ba', 'sheep'),
  kata('na-nas', 'pineapple'),
  kata('do-nat', 'doughnut'),
]

/** Ng and ny: two letters, one sound. */
export const NG_WORDS: Kata[] = [
  kata('bu-nga', 'tulip'),
  kata('si-nga', 'lion'),
  kata('ta-ngan', 'hand'),
  kata('mo-nyet', 'monkey'),
  kata('pə-nyu', 'turtle'),
  kata('pə-la-ngi', 'rainbow'),
  kata('mang-ga', 'mango'),
  kata('ang-sa', 'swan'),
  kata('lon-ceng', 'bell'),
]

/** Three syllables with an ending or two. */
export const LONG_CLOSED_WORDS: Kata[] = [
  kata('bə-ru-ang', 'bear'),
  kata('jə-ra-pah', 'giraffe'),
  kata('kə-lin-ci', 'rabbit'),
  kata('pə-sa-wat', 'airplane'),
  kata('sə-mang-ka', 'watermelon'),
  kata('ha-ri-mau', 'tiger'),
]

/** The endings that are said short, -h -k -s -t, and ai and au, which are one sound. */
export const SHORT_END_WORDS: Kata[] = [
  kata('ca-bai', 'chili'),
  kata('tu-pai', 'squirrel'),
  kata('pu-lau', 'island'),
  kata('kər-bau', 'buffalo'),
  kata('ka-tak', 'frog'),
  kata('ba-dak', 'rhino'),
  kata('ko-tak', 'box'),
  kata('mə-rak', 'peacock'),
  kata('lan-dak', 'hedgehog'),
  kata('ba-dut', 'clown'),
  kata('mu-lut', 'mouth'),
  kata('ja-ket', 'coat'),
  kata('co-kə-lat', 'chocolate'),
  kata('pa-us', 'whale'),
  kata('ki-pas', 'fan'),
  kata('sə-ko-lah', 'school'),
]

/** What someone is doing: words that begin with me-, ber- or ter-. */
export const DOING_WORDS: Kata[] = [
  kata('mə-nu-lis', 'writing'),
  kata('mə-na-ri', 'dancer'),
  kata('mə-ma-sak', 'cook'),
  kata('mə-na-ngis', 'crying'),
  kata('mə-nya-nyi', 'singer'),
  kata('mə-lu-kis', 'artist'),
  kata('mə-nga-jar', 'teacher'),
  kata('mən-da-yung', 'rowing'),
  kata('bər-la-ri', 'run'),
  kata('bər-ja-lan', 'walk'),
  kata('bə-rə-nang', 'swim'),
  kata('bər-sə-pe-da', 'biking'),
  kata('tər-sə-nyum', 'smile'),
]

/** Words said twice, with a dash between. */
export const TWICE_WORDS: Kata[] = [
  twice('ku-pu', 'butterfly'),
  twice('ku-ra', 'turtle'),
  twice('cu-mi', 'squid'),
  twice('u-bur', 'jellyfish'),
  twice('lum-ba', 'dolphin'),
  twice('la-yang', 'kite'),
  twice('la-ki', 'boy'),
]

/** The words by what makes them hard, for the grown-ups' list. */
export const KATA_SETS: { title: string; words: Kata[] }[] = [
  { title: 'two open syllables', words: OPEN_WORDS },
  { title: 'three and four syllables', words: LONGER_WORDS },
  { title: 'with an ending', words: CLOSED_WORDS },
  { title: 'with ng and ny', words: NG_WORDS },
  { title: 'long, with endings', words: LONG_CLOSED_WORDS },
  { title: 'with ai and au, and with -h, -k, -s and -t', words: SHORT_END_WORDS },
  { title: 'with me- and ber-', words: DOING_WORDS },
  { title: 'said twice, with a dash', words: TWICE_WORDS },
]

/** The words of the first levels of the games. */
export const KATA: Kata[] = [...OPEN_WORDS, ...LONGER_WORDS, ...CLOSED_WORDS, ...NG_WORDS, ...LONG_CLOSED_WORDS]
/** Every word, with those that came later. */
export const ALL_KATA: Kata[] = KATA_SETS.flatMap((set) => set.words)
export const KATA_BY_ID: Record<string, Kata> = Object.fromEntries(ALL_KATA.map((word) => [word.id, word]))

// ---------------------------------------------------------------- syllables

const family = (consonants: string, vowels: string): string[] =>
  consonants.split(' ').flatMap((c) => [...vowels].map((v) => c + v))

/** The syllables in the order they come: few letters at first, then the rest, then two letters for one sound, then endings. */
export const SUKU_SETS: { title: string; suku: string[] }[] = [
  { title: 'b, m, s with a, i, u', suku: family('b m s', 'aiu') },
  { title: 'k, t, l with a, i, u', suku: family('k t l', 'aiu') },
  { title: 'With e and o', suku: family('b m s k t l', 'eo') },
  { title: 'p, d, n, r', suku: family('p d n r', 'aiueo') },
  { title: 'g, j, c, h, w, y', suku: [...family('g j c h', 'aiueo'), 'wa', 'wi', 'ya', 'yu'] },
  { title: 'ng and ny', suku: ['nga', 'ngi', 'ngu', 'ngo', 'nya', 'nyi', 'nyu', 'nyo'] },
  {
    title: 'With an ending',
    suku: [
      ...new Set(CLOSED_WORDS.map((word) => word.suku.at(-1)!).filter((s) => /[^aiueoə]$/.test(s) && s.length > 2)),
    ],
  },
  {
    title: 'Two consonants together',
    suku: ['pra', 'pro', 'bra', 'bro', 'tra', 'tri', 'dra', 'kra', 'kri', 'gra', 'bla', 'blu', 'sta', 'sto', 'spi'],
  },
  // Said short: the last letter is hardly heard, and has to be read. There is a "bah" among the ones before.
  {
    title: 'Short endings: -h, -k, -s, -t',
    suku: ['bak', 'bas', 'bat', 'lah', 'lak', 'las', 'lat', 'luh', 'luk', 'lus', 'lut', 'tah', 'tak', 'tas'],
  },
  { title: 'ai and au', suku: ['lai', 'mai', 'bai', 'pai', 'sai', 'rai', 'lau', 'mau', 'bau', 'pau', 'sau', 'kau'] },
]
export const SUKU: string[] = SUKU_SETS.flatMap((set) => set.suku)
/** The first seven sets, which are all put together before the others come. */
export const FIRST_SUKU: string[] = SUKU_SETS.slice(0, 7).flatMap((set) => set.suku)

/** A word that starts with the syllable, or else has it somewhere, to show what it is good for: "ba, as in baju". */
export const wordWith = (suku: string): Kata | undefined =>
  KATA.find((word) => word.suku[0] === suku) ??
  KATA.find((word) => word.suku.includes(suku)) ??
  ALL_KATA.find((word) => word.suku.includes(suku))

// ---------------------------------------------------------------- two words

/** Words that stand beside another: how many, which colour, what size. */
export const BESIDE = {
  dua: 'dua',
  tiga: 'tiga',
  empat: 'empat',
  lima: 'lima',
  besar: 'besar',
  kecil: 'kecil',
  merah: 'merah',
  kuning: 'kuning',
  biru: 'biru',
  hijau: 'hijau',
  putih: 'putih',
  diatas: 'di atas',
  dibawah: 'di bawah',
} as const
export type BesideId = keyof typeof BESIDE

export const NUMBER_WORDS: [BesideId, number][] = [
  ['dua', 2],
  ['tiga', 3],
  ['empat', 4],
  ['lima', 5],
]
export const TINT_WORDS: [BesideId, Tint][] = [
  ['merah', 'red'],
  ['kuning', 'yellow'],
  ['biru', 'blue'],
  ['hijau', 'green'],
  ['putih', 'white'],
]
/** The things that can be drawn in any colour. */
export const TINTED: [kata: string, thing: Thing][] = [
  ['bunga', 'flower'],
  ['mobil', 'car'],
  ['buku', 'book'],
]

// --------------------------------------------------------------- recordings

/** What the games say. All of it is recorded: few devices have an Indonesian voice. */
export const ID_PHRASES = {
  ayoangklung: 'Ayo main angklung! Dengar, lalu bunyikan yang sama.',
  ayosate: 'Ayo bikin sate buah! Susun suku katanya menjadi satu kata.',
  ayoharta: 'Ayo cari harta karun! Baca petunjuknya, lalu cari gambarnya.',
  bunyikan: 'Bunyikan!',
  mana: 'Mana?',
  baru: 'Ini baru!',
  ini: 'Ini',
  seperti: 'seperti',
  lagi: 'Coba lagi!',
  dengar: 'Dengar lagi, ya.',
  mau: 'Aku mau',
  enak: 'Enak!',
  makasih: 'Terima kasih!',
  baca: 'Baca, lalu cari!',
  ketemu: 'Ketemu!',
  hore: 'Hore! Harta karunnya ketemu!',
  ayokalimat: 'Ayo bikin kalimat! Susun kata-katanya.',
  teka: 'Baca teka-tekinya. Siapa aku?',
  tanya: 'Baca pertanyaannya. Ya atau tidak?',
  ya: 'Ya!',
  tidak: 'Tidak!',
  hebat: 'Hebat!',
  pintar: 'Pintar!',
  bagus: 'Bagus!',
  betul: 'Betul!',
  keren: 'Keren!',
} as const
export type IdPhrase = keyof typeof ID_PHRASES

export const ID_PRAISE: IdPhrase[] = ['hebat', 'pintar', 'bagus', 'betul', 'keren']

/** `k-` a syllable, `i-` a word, `d-` something said. */
export const sukuClip = (suku: string): string => `k-${suku.replaceAll('ə', 'e0')}`
export const kataClip = (id: string): string => `i-${id}`
export const idPhrase = (phrase: IdPhrase): string => `d-${phrase}`

/** Every syllable that can be heard: those to learn, and those the words are made of. */
export const SPOKEN_SUKU: string[] = [...new Set([...SUKU, ...ALL_KATA.flatMap((word) => word.suku)])]
export const ID_CLIPS: string[] = [
  ...SPOKEN_SUKU.map(sukuClip),
  ...ALL_KATA.map((word) => kataClip(word.id)),
  ...Object.keys(BESIDE).map(kataClip),
  ...(Object.keys(ID_PHRASES) as IdPhrase[]).map(idPhrase),
]
