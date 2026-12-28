/**
 * The Chinese words and characters of the Chinese games, in simplified
 * characters.
 *
 * A word is named by how it is said, with a number for each tone: "mao1",
 * "xiong2mao1" (5 is the light tone, ü is written v). That name is also the
 * name of its recording, and the way it is written for a grown-up (māo) is
 * worked out from it.
 */
import type { EmojiId } from './emoji'

/** The things that are drawn in a colour of their own. */
export type Thing = 'flower' | 'car' | 'book' | 'bus' | 'hat' | 'cup'
export type Tint = 'red' | 'yellow' | 'blue' | 'green' | 'white' | 'black'

/** What a word looks like: a picture, how many, which way, how big, or in which colour. */
export type Look = {
  emoji?: EmojiId
  /** That many of the picture; without one, the number itself. */
  count?: number
  size?: 'big' | 'small'
  arrow?: 'up' | 'down'
  tint?: Tint
  thing?: Thing
  /** What the picture stands on. */
  below?: EmojiId
}

export type Chinese = {
  /** How it is said: "mao1". */
  id: string
  hanzi: string
  pinyin: string
  means: string
  look: Look
}

// ------------------------------------------------------------------- pinyin

const MARKS: Record<string, string> = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' }

/** "xiong2mao1" as a grown-up reads it: "xióngmāo". */
export function pinyinOf(id: string): string {
  return id.replace(/([a-z]+)([1-5])/g, (_, letters: string, tone: string) => {
    const plain = letters.replace('v', 'ü')
    if (tone === '5') return plain
    // The mark goes on a or e, on the o of "ou", and otherwise on the last vowel.
    const at = /[ae]/.test(plain) ? plain.search(/[ae]/) : plain.includes('ou') ? plain.indexOf('o') : lastVowel(plain)
    return plain.slice(0, at) + MARKS[plain[at]][Number(tone) - 1] + plain.slice(at + 1)
  })
}

function lastVowel(letters: string): number {
  let at = 0
  for (let i = 0; i < letters.length; i++) if (letters[i] in MARKS) at = i
  return at
}

// -------------------------------------------------------------------- words

type Row = [hanzi: string, id: string, means: string, look: Look | EmojiId]

const words = (rows: Row[]): Chinese[] =>
  rows.map(([hanzi, id, means, look]) => ({
    hanzi,
    id,
    means,
    pinyin: pinyinOf(id),
    look: typeof look === 'string' ? { emoji: look } : look,
  }))

/** The words of the Panda Bus, learned by ear: a set at a time. */
export const WORD_SETS: { title: string; words: Chinese[] }[] = [
  {
    title: 'Animals',
    words: words([
      ['猫', 'mao1', 'cat', 'cat'],
      ['狗', 'gou3', 'dog', 'dog'],
      ['鱼', 'yu2', 'fish', 'fish'],
      ['鸟', 'niao3', 'bird', 'bird'],
      ['兔子', 'tu4zi5', 'rabbit', 'rabbit'],
      ['熊猫', 'xiong2mao1', 'panda', 'panda'],
    ]),
  },
  {
    title: 'Food',
    words: words([
      ['苹果', 'ping2guo3', 'apple', 'apple'],
      ['香蕉', 'xiang1jiao1', 'banana', 'banana'],
      ['西瓜', 'xi1gua1', 'watermelon', 'watermelon'],
      ['牛奶', 'niu2nai3', 'milk', 'milk'],
      ['面包', 'mian4bao1', 'bread', 'bread'],
      ['鸡蛋', 'ji1dan4', 'egg', 'egg'],
      ['米饭', 'mi3fan4', 'rice', 'rice'],
      ['蛋糕', 'dan4gao1', 'cake', 'cake'],
    ]),
  },
  {
    title: 'Numbers',
    words: words([
      ['一', 'yi1', 'one', { count: 1 }],
      ['二', 'er4', 'two', { count: 2 }],
      ['三', 'san1', 'three', { count: 3 }],
      ['四', 'si4', 'four', { count: 4 }],
      ['五', 'wu3', 'five', { count: 5 }],
      ['六', 'liu4', 'six', { count: 6 }],
      ['七', 'qi1', 'seven', { count: 7 }],
      ['八', 'ba1', 'eight', { count: 8 }],
      ['九', 'jiu3', 'nine', { count: 9 }],
      ['十', 'shi2', 'ten', { count: 10 }],
    ]),
  },
  {
    title: 'More animals',
    words: words([
      ['马', 'ma3', 'horse', 'horse'],
      ['牛', 'niu2', 'cow', 'cow'],
      ['羊', 'yang2', 'sheep', 'sheep'],
      ['猪', 'zhu1', 'pig', 'pig'],
      ['鸭子', 'ya1zi5', 'duck', 'duck'],
      ['猴子', 'hou2zi5', 'monkey', 'monkey'],
      ['大象', 'da4xiang4', 'elephant', 'elephant'],
      ['老虎', 'lao3hu3', 'tiger', 'tiger'],
    ]),
  },
  {
    title: 'Colours',
    words: words([
      ['红色', 'hong2se4', 'red', { tint: 'red' }],
      ['黄色', 'huang2se4', 'yellow', { tint: 'yellow' }],
      ['蓝色', 'lan2se4', 'blue', { tint: 'blue' }],
      ['绿色', 'lv4se4', 'green', { tint: 'green' }],
      ['白色', 'bai2se4', 'white', { tint: 'white' }],
      ['黑色', 'hei1se4', 'black', { tint: 'black' }],
    ]),
  },
  {
    title: 'Family and things',
    words: words([
      ['爸爸', 'ba4ba5', 'dad', 'man'],
      ['妈妈', 'ma1ma5', 'mum', 'woman'],
      ['爷爷', 'ye2ye5', "grandpa (dad's dad)", 'grandpa'],
      ['奶奶', 'nai3nai5', "grandma (dad's mum)", 'grandma'],
      ['宝宝', 'bao3bao5', 'baby', 'baby'],
      ['书', 'shu1', 'book', 'book'],
      ['球', 'qiu2', 'ball', 'ball'],
      ['花', 'hua1', 'flower', 'tulip'],
      ['车', 'che1', 'car', 'car'],
      ['雨伞', 'yu2san3', 'umbrella', 'umbrella'],
      ['帽子', 'mao4zi5', 'hat', 'cap'],
    ]),
  },
]

export const WORDS: Chinese[] = WORD_SETS.flatMap((set) => set.words)

/** The first characters, five at a time: read in Lantern Night and Dragon Dance. */
export const CHARACTER_SETS: { title: string; words: Chinese[] }[] = [
  {
    title: '1 to 5',
    words: words([
      ['一', 'yi1', 'one', { count: 1 }],
      ['二', 'er4', 'two', { count: 2 }],
      ['三', 'san1', 'three', { count: 3 }],
      ['四', 'si4', 'four', { count: 4 }],
      ['五', 'wu3', 'five', { count: 5 }],
    ]),
  },
  {
    title: 'Me and my size',
    words: words([
      ['人', 'ren2', 'person', 'person'],
      ['口', 'kou3', 'mouth', 'mouth'],
      ['手', 'shou3', 'hand', 'hand'],
      ['大', 'da4', 'big', { size: 'big' }],
      ['小', 'xiao3', 'small', { size: 'small' }],
    ]),
  },
  {
    title: '6 to 10',
    words: words([
      ['六', 'liu4', 'six', { count: 6 }],
      ['七', 'qi1', 'seven', { count: 7 }],
      ['八', 'ba1', 'eight', { count: 8 }],
      ['九', 'jiu3', 'nine', { count: 9 }],
      ['十', 'shi2', 'ten', { count: 10 }],
    ]),
  },
  {
    title: 'The world outside',
    words: words([
      ['日', 'ri4', 'sun', 'sun'],
      ['月', 'yue4', 'moon', 'moon'],
      ['山', 'shan1', 'mountain', 'mountain'],
      ['水', 'shui3', 'water', 'water'],
      ['火', 'huo3', 'fire', 'fire'],
    ]),
  },
  {
    title: 'Up, down and weather',
    words: words([
      ['上', 'shang4', 'up', { arrow: 'up' }],
      ['下', 'xia4', 'down', { arrow: 'down' }],
      ['木', 'mu4', 'tree, wood', 'tree'],
      ['云', 'yun2', 'cloud', 'cloud'],
      ['雨', 'yu3', 'rain', 'raincloud'],
    ]),
  },
  {
    title: 'Animals',
    words: words([
      ['牛', 'niu2', 'cow', 'cow'],
      ['羊', 'yang2', 'sheep', 'sheep'],
      ['马', 'ma3', 'horse', 'horse'],
      ['鱼', 'yu2', 'fish', 'fish'],
      ['鸟', 'niao3', 'bird', 'bird'],
    ]),
  },
  {
    title: 'Family and things',
    words: words([
      ['爸', 'ba4', 'dad', 'man'],
      ['妈', 'ma1', 'mum', 'woman'],
      ['花', 'hua1', 'flower', 'tulip'],
      ['车', 'che1', 'car', 'car'],
      ['书', 'shu1', 'book', 'book'],
    ]),
  },
  {
    title: 'Colours',
    words: words([
      ['红', 'hong2', 'red', { tint: 'red' }],
      ['黄', 'huang2', 'yellow', { tint: 'yellow' }],
      ['蓝', 'lan2', 'blue', { tint: 'blue' }],
      ['绿', 'lv4', 'green', { tint: 'green' }],
      ['白', 'bai2', 'white', { tint: 'white' }],
    ]),
  },
]

export const CHARACTERS: Chinese[] = CHARACTER_SETS.flatMap((set) => set.words)
export const BY_HANZI: Record<string, Chinese> = Object.fromEntries(CHARACTERS.map((c) => [c.hanzi, c]))

/**
 * Characters that look alike to someone new to them. They are kept apart
 * while they are being learned, and put together at the last level.
 */
const LOOK_ALIKE = [
  '大人火木',
  '日口白月',
  '木水火小',
  '牛羊',
  '马鸟',
  '上下',
  '一二三',
  '七十九',
  '八人六',
  '六大',
  '手羊',
]

export const lookAlike = (a: string, b: string): boolean =>
  a !== b && LOOK_ALIKE.some((group) => group.includes(a) && group.includes(b))

// ------------------------------------------------------- two words together

const COLOURS = CHARACTER_SETS[7].words
const THINGS: [hanzi: string, thing: Thing, means: string][] = [
  ['花', 'flower', 'flower'],
  ['车', 'car', 'car'],
  ['书', 'book', 'book'],
]

/** Two characters read together: 大鱼 is a big fish, 红花 a red flower. */
export const PAIRS: Chinese[] = [
  ...(['大', '小'] as const).flatMap((size) =>
    CHARACTER_SETS[5].words.map((animal): Chinese => {
      // Two third tones in a row: the first one is said as a second tone.
      const first = size === '大' ? 'da4' : animal.id.endsWith('3') ? 'xiao2' : 'xiao3'
      return {
        id: first + animal.id,
        hanzi: size + animal.hanzi,
        pinyin: `${size === '大' ? 'dà' : 'xiǎo'} ${animal.pinyin}`,
        means: `${size === '大' ? 'big' : 'small'} ${animal.means}`,
        look: { ...animal.look, size: size === '大' ? 'big' : 'small' },
      }
    }),
  ),
  ...COLOURS.flatMap((colour) =>
    THINGS.map(([hanzi, thing, means]): Chinese => {
      const { id, pinyin } = BY_HANZI[hanzi]
      return {
        id: colour.id + id,
        hanzi: colour.hanzi + hanzi,
        pinyin: `${colour.pinyin} ${pinyin}`,
        means: `${colour.means} ${means}`,
        look: { tint: colour.look.tint, thing },
      }
    }),
  ),
]

// --------------------------------------------------------------- recordings

export const zhClip = (id: string): string => `z-${id}`

/** What is said around the words, with its meaning for a grown-up. */
export const ZH_PHRASES = {
  hello: ['ni2hao3', '你好', 'Hello'],
  who: ['shei2shang4che1', '谁上车？', 'Who gets on?'],
  aboard: ['qing3shang4che1', '请上车', 'Please get on'],
  bye: ['zai4jian4', '再见', 'Goodbye'],
  great: ['tai4bang4le5', '太棒了', 'Great!'],
  right: ['dui4le5', '对了', "That's right"],
  clever: ['zhen1cong1ming2', '真聪明', 'So clever'],
  again: ['zai4ting1yi2ci4', '再听一次', 'Listen again'],
  this: ['zhe4shi4', '这是', 'This is'],
  find: ['zhao3yi4zhao3', '找一找', "Let's look for"],
  friend: ['xin1peng2you3', '新朋友', 'A new friend'],
} as const

export type ZhPhrase = keyof typeof ZH_PHRASES
export const zhPhrase = (name: ZhPhrase): string => zhClip(ZH_PHRASES[name][0])
export const ZH_PRAISE: ZhPhrase[] = ['great', 'right', 'clever']

/** For a grown-up reading along: "猫 māo · cat". */
export const gloss = (word: Chinese): string => `${word.hanzi} ${word.pinyin} · ${word.means}`
