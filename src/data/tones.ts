/**
 * The four tones of Chinese, each sung by a bird of its own: one that flies straight and high, one that climbs, one that
 * dips down and comes up again, and one that dives. Nothing else tells soup (tāng) from a sweet (táng).
 *
 * What is sung, and how high it goes, is here; what is asked is in games/tones.ts.
 */
import { COMPOUNDS, pinyinOf, WORDS, zhClip, type Chinese, type Look } from './chinese'
import type { EmojiId } from './emoji'

export type Tone = 1 | 2 | 3 | 4
export const TONES: readonly Tone[] = [1, 2, 3, 4]

/** The tones in the name of a word: "mian4bao1" is 4 and 1. Light ones (5) have no bird, so they are left out. */
export const tonesOf = (id: string): Tone[] => [...id.matchAll(/[1-4]/g)].map(([digit]) => Number(digit) as Tone)
/** Its syllables without the tones: "mian4bao1" is mian and bao. */
export const plainOf = (id: string): string[] => id.split(/\d/).filter(Boolean)

/**
 * How high the voice is from the beginning to the end, from 0 (low) to 1 (high). Measured in the recordings, and drawn a
 * little clearer than they are.
 */
const HEIGHTS: Record<Tone, readonly number[]> = {
  1: [0.84, 0.84, 0.84, 0.84, 0.84, 0.84, 0.84],
  2: [0.3, 0.3, 0.36, 0.5, 0.67, 0.84, 0.97],
  3: [0.56, 0.36, 0.14, 0.04, 0.16, 0.42, 0.7],
  4: [0.98, 0.9, 0.74, 0.53, 0.33, 0.17, 0.06],
}

/** The height after a part `t` (0 to 1) of the tune. */
export function heightAt(tone: Tone, t: number): number {
  const row = HEIGHTS[tone]
  const at = Math.min(Math.max(t, 0), 1) * (row.length - 1)
  const i = Math.min(Math.floor(at), row.length - 2)
  const f = at - i
  // Round through the points (Catmull-Rom), so that nobody flies in corners.
  const [a, b, c, d] = [row[Math.max(i - 1, 0)], row[i], row[i + 1], row[Math.min(i + 2, row.length - 1)]]
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
}

/** Something that is sung: which tunes, one after the other, and how it is written with and without its marks. */
export type Sung = { clip: string; tones: Tone[]; plain: string[]; marked: string[] }
export const sungOf = (id: string): Sung => {
  const plain = plainOf(id)
  const tones = tonesOf(id)
  return { clip: zhClip(id), tones, plain, marked: plain.map((part, i) => pinyinOf(`${part}${tones[i]}`)) }
}

// ------------------------------------------------- one sound in all four tunes

/** A character for each tone, for the recordings: 妈 麻 马 骂. */
const FOUR: Record<string, string> = {
  ma: '妈麻马骂',
  ba: '八拔把爸',
  yi: '一姨椅意',
  yu: '淤鱼雨玉',
  tang: '汤糖躺烫',
  shu: '书熟鼠树',
  mao: '猫毛卯帽',
  bao: '包薄宝抱',
}
export const SOUNDS = Object.keys(FOUR)
export const soundIn = (sound: string, tone: Tone): Sung => sungOf(`${sound}${tone}`)
/** True if this sound has been recorded in every tune, so that each bird can sing it. */
export const hasAllFour = (sound: string): boolean => sound in FOUR

// ------------------------------------------------------------ words with a picture

const word = ([hanzi, id, means, look]: [hanzi: string, id: string, means: string, look: Look | EmojiId]): Chinese => ({
  hanzi,
  id,
  means,
  pinyin: pinyinOf(id),
  look: typeof look === 'string' ? { emoji: look } : look,
})

/** Words of one syllable, so many for each bird. */
export const SHORT: Chinese[] = (
  [
    ['猫', 'mao1', 'cat', 'cat'],
    ['书', 'shu1', 'book', 'book'],
    ['花', 'hua1', 'flower', 'tulip'],
    ['车', 'che1', 'car', 'car'],
    ['猪', 'zhu1', 'pig', 'pig'],
    ['山', 'shan1', 'mountain', 'mountain'],
    ['汤', 'tang1', 'soup', 'soup'],
    ['鱼', 'yu2', 'fish', 'fish'],
    ['牛', 'niu2', 'cow', 'cow'],
    ['羊', 'yang2', 'sheep', 'sheep'],
    ['球', 'qiu2', 'ball', 'ball'],
    ['门', 'men2', 'door', 'door'],
    ['云', 'yun2', 'cloud', 'cloud'],
    ['糖', 'tang2', 'a sweet', 'candy'],
    ['狗', 'gou3', 'dog', 'dog'],
    ['马', 'ma3', 'horse', 'horse'],
    ['鸟', 'niao3', 'bird', 'bird'],
    ['手', 'shou3', 'hand', 'hand'],
    ['脚', 'jiao3', 'foot', 'foot'],
    ['水', 'shui3', 'water', 'water'],
    ['火', 'huo3', 'fire', 'fire'],
    ['雨', 'yu3', 'rain', 'raincloud'],
    ['月', 'yue4', 'moon', 'moon'],
    ['爸', 'ba4', 'dad', 'man'],
    ['树', 'shu4', 'tree', 'tree'],
    ['帽', 'mao4', 'hat', 'cap'],
    ['画', 'hua4', 'picture', 'painting'],
    ['四', 'si4', 'four', { count: 4 }],
    ['六', 'liu4', 'six', { count: 6 }],
  ] as [string, string, string, Look | EmojiId][]
).map(word)

/** Two things that sound the same but for the tune. */
export const PAIRS_BY_TUNE: [Chinese, Chinese][] = (
  [
    [
      ['汤', 'tang1', 'soup', 'soup'],
      ['糖', 'tang2', 'a sweet', 'candy'],
    ],
    [
      ['妈', 'ma1', 'mum', 'woman'],
      ['马', 'ma3', 'horse', 'horse'],
    ],
    [
      ['书', 'shu1', 'book', 'book'],
      ['树', 'shu4', 'tree', 'tree'],
    ],
    [
      ['鼠', 'shu3', 'mouse', 'mouse'],
      ['树', 'shu4', 'tree', 'tree'],
    ],
    [
      ['鱼', 'yu2', 'fish', 'fish'],
      ['雨', 'yu3', 'rain', 'raincloud'],
    ],
    [
      ['八', 'ba1', 'eight', { count: 8 }],
      ['爸', 'ba4', 'dad', 'man'],
    ],
    [
      ['花', 'hua1', 'flower', 'tulip'],
      ['画', 'hua4', 'picture', 'painting'],
    ],
    [
      ['鸭', 'ya1', 'duck', 'duck'],
      ['牙', 'ya2', 'tooth', 'tooth'],
    ],
    [
      ['猫', 'mao1', 'cat', 'cat'],
      ['帽', 'mao4', 'hat', 'cap'],
    ],
    [
      ['山', 'shan1', 'mountain', 'mountain'],
      ['扇', 'shan4', 'fan', 'fan'],
    ],
    [
      ['鼻', 'bi2', 'nose', 'nose'],
      ['笔', 'bi3', 'pen', 'pen'],
    ],
    [
      ['窗', 'chuang1', 'window', 'window'],
      ['床', 'chuang2', 'bed', 'bed'],
    ],
  ] as [[string, string, string, Look | EmojiId], [string, string, string, Look | EmojiId]][]
).map(([a, b]) => [word(a), word(b)])

/** Words of two syllables that she knows from the other games. A third tone before a third is sung as a second: none of those. */
export const LONG: Chinese[] = [...WORDS, ...COMPOUNDS].filter(
  ({ id, hanzi }, i, all) =>
    /^[a-z]+[1-4][a-z]+[1-4]$/.test(id) &&
    !/3[a-z]+3$/.test(id) &&
    !['雨伞', '水果'].includes(hanzi) &&
    !/色$/.test(hanzi) &&
    all.findIndex((one) => one.id === id) === i,
)

// ---------------------------------------------------------------- the recordings

/** The name of each tone, as a teacher says it. */
export const NAMES: Record<Tone, { clip: string; hanzi: string; pinyin: string; means: string }> = {
  1: { clip: zhClip('di4yi1sheng1'), hanzi: '第一声', pinyin: 'dì-yī shēng', means: 'the first tone' },
  2: { clip: zhClip('di4er4sheng1'), hanzi: '第二声', pinyin: 'dì-èr shēng', means: 'the second tone' },
  3: { clip: zhClip('di4san1sheng1'), hanzi: '第三声', pinyin: 'dì-sān shēng', means: 'the third tone' },
  4: { clip: zhClip('di4si4sheng1'), hanzi: '第四声', pinyin: 'dì-sì shēng', means: 'the fourth tone' },
}

/** Everything that is recorded for the birds. Some of it is used elsewhere as well. */
export const TONE_CLIPS: { clip: string; tongue: 'zh'; text: string }[] = [
  ...new Map(
    [
      ...Object.entries(FOUR).flatMap(([sound, four]) =>
        [...four].map((hanzi, i) => ({ clip: zhClip(`${sound}${i + 1}`), hanzi })),
      ),
      ...[...SHORT, ...PAIRS_BY_TUNE.flat(), ...LONG].map(({ id, hanzi }) => ({ clip: zhClip(id), hanzi })),
      ...Object.values(NAMES),
    ].map(({ clip, hanzi }) => [clip, { clip, tongue: 'zh' as const, text: hanzi }]),
  ).values(),
]
