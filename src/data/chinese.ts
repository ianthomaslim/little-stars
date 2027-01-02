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
export type Thing = 'flower' | 'car' | 'fish' | 'umbrella' | 'book' | 'bus' | 'hat' | 'cup' | 'lamp'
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
  /** What somebody has with them: a cat with a fish, a man with a bicycle. */
  with?: EmojiId
  /** Where it is seen from an open box. */
  box?: 'in' | 'on' | 'under' | 'beside'
  /** Which of three in a row. */
  row?: 'left' | 'middle' | 'right'
  /** The full basket or the nearly empty one. */
  much?: 'many' | 'few'
  /** A piece of the world outside: the sky over the land, a field, the grass. */
  view?: 'sky' | 'land' | 'field' | 'grass'
  /** A brother or a sister, bigger or smaller than the child who tells about them. */
  than?: 'bigger' | 'smaller'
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

/** Before another third tone the third is said as a second. It is still written as a third. */
const WRITTEN: Record<string, string> = { yu2san3: 'yǔsǎn', shui2guo3: 'shuǐguǒ' }

const words = (rows: Row[]): Chinese[] =>
  rows.map(([hanzi, id, means, look]) => ({
    hanzi,
    id,
    means,
    pinyin: WRITTEN[id] ?? pinyinOf(id),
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
  {
    title: 'My body',
    words: words([
      ['眼睛', 'yan3jing5', 'eyes', 'eyes'],
      ['耳朵', 'er3duo5', 'ear', 'ear'],
      ['鼻子', 'bi2zi5', 'nose', 'nose'],
      ['嘴巴', 'zui3ba5', 'mouth', 'mouth'],
      ['牙齿', 'ya2chi3', 'tooth', 'tooth'],
      ['手', 'shou3', 'hand', 'hand'],
      ['脚', 'jiao3', 'foot', 'foot'],
    ]),
  },
  {
    title: 'Eating and drinking',
    words: words([
      ['水', 'shui3', 'water', 'water'],
      ['果汁', 'guo3zhi1', 'fruit juice', 'juice'],
      ['面条', 'mian4tiao2', 'noodles', 'noodles'],
      ['汤', 'tang1', 'soup', 'soup'],
      ['糖果', 'tang2guo3', 'sweet', 'candy'],
      ['饼干', 'bing3gan1', 'biscuit', 'cookie'],
      ['葡萄', 'pu2tao5', 'grapes', 'grapes'],
      ['草莓', 'cao3mei2', 'strawberry', 'strawberry'],
    ]),
  },
  {
    title: 'At school',
    words: words([
      ['学校', 'xue2xiao4', 'school', 'school'],
      ['老师', 'lao3shi1', 'teacher', 'teacher'],
      ['书包', 'shu1bao1', 'school bag', 'bag'],
      ['椅子', 'yi3zi5', 'chair', 'chair'],
      ['铅笔', 'qian1bi3', 'pencil', 'pencil'],
      ['尺子', 'chi3zi5', 'ruler', 'ruler'],
      ['剪刀', 'jian3dao1', 'scissors', 'scissors'],
      ['蜡笔', 'la4bi3', 'crayon', 'crayon'],
    ]),
  },
  {
    title: 'Things we do',
    words: words([
      ['跑步', 'pao3bu4', 'to run', 'run'],
      ['走路', 'zou3lu4', 'to walk', 'walk'],
      ['游泳', 'you2yong3', 'to swim', 'swim'],
      ['睡觉', 'shui4jiao4', 'to sleep', 'asleep'],
      ['唱歌', 'chang4ge1', 'to sing', 'singer'],
      ['跳舞', 'tiao4wu3', 'to dance', 'dancer'],
      ['画画', 'hua4hua4', 'to paint', 'artist'],
      ['写字', 'xie3zi4', 'to write', 'writing'],
      ['哭', 'ku1', 'to cry', 'crying'],
      ['笑', 'xiao4', 'to smile', 'smile'],
    ]),
  },
  {
    title: 'Where it is',
    words: words([
      ['里面', 'li3mian4', 'inside', { emoji: 'ball', box: 'in' }],
      ['上面', 'shang4mian4', 'on top', { emoji: 'ball', box: 'on' }],
      ['下面', 'xia4mian4', 'underneath', { emoji: 'ball', box: 'under' }],
      ['旁边', 'pang2bian1', 'beside it', { emoji: 'ball', box: 'beside' }],
    ]),
  },
]

export const WORDS: Chinese[] = WORD_SETS.flatMap((set) => set.words)
/** Brothers and sisters, older and younger: Chinese has four words where English has two. They come in Panda TV. */
export const SIBLINGS: Chinese[] = words([
  ['哥哥', 'ge1ge5', 'older brother', { emoji: 'boy', than: 'bigger' }],
  ['姐姐', 'jie3jie5', 'older sister', { emoji: 'girl', than: 'bigger' }],
  ['弟弟', 'di4di5', 'younger brother', { emoji: 'boy', than: 'smaller' }],
  ['妹妹', 'mei4mei5', 'younger sister', { emoji: 'girl', than: 'smaller' }],
])
/** The first six sets, which are all put together before the others come. */
export const FIRST_WORDS: Chinese[] = WORD_SETS.slice(0, 6).flatMap((set) => set.words)

/** Something said about somebody. In each group two begin alike and two end alike, so that all of it has to be heard. */
const both = (rows: [begins: Row, ends: Row][]): Chinese[] =>
  rows.map(([[hanzi, id, means, look], [hanzi2, id2, means2, look2]]) => ({
    hanzi: hanzi + hanzi2,
    id: `${id}${id2.replace(' ', '')}`,
    pinyin: `${pinyinOf(id)} ${pinyinOf(id2)}`,
    means: `${means} ${means2}`,
    look: { ...(typeof look === 'string' ? { emoji: look } : look), ...(look2 as Look) },
  }))
const grid = (begins: Row[], ends: Row[]): Chinese[] => both(begins.flatMap((a) => ends.map((b): [Row, Row] => [a, b])))

/** "The cat is inside." */
export const PLACED: Chinese[] = grid(
  [
    ['猫', 'mao1', 'The cat', 'cat'],
    ['狗', 'gou3', 'The dog', 'dog'],
    ['球', 'qiu2', 'The ball', 'ball'],
  ],
  [
    ['在里面', 'zai4 li3mian4', 'is inside', { box: 'in' }],
    ['在上面', 'zai4 shang4mian4', 'is on top', { box: 'on' }],
    ['在下面', 'zai4 xia4mian4', 'is underneath', { box: 'under' }],
    ['在旁边', 'zai4 pang2bian1', 'is beside it', { box: 'beside' }],
  ],
)

/** "The cat eats fish." */
export const DOING: Chinese[] = [
  ...grid(
    [
      ['猫', 'mao1', 'The cat', 'cat'],
      ['狗', 'gou3', 'The dog', 'dog'],
    ],
    [
      ['吃鱼', 'chi1 yu2', 'eats fish', { with: 'fish' }],
      ['喝牛奶', 'he1 niu2nai3', 'drinks milk', { with: 'milk' }],
    ],
  ),
  ...grid(
    [
      ['爸爸', 'ba4ba5', 'Dad', 'man'],
      ['妈妈', 'ma1ma5', 'Mum', 'woman'],
    ],
    [
      ['看书', 'kan4 shu1', 'reads a book', { with: 'book' }],
      ['吃面包', 'chi1 mian4bao1', 'eats bread', { with: 'bread' }],
    ],
  ),
  ...grid(
    [
      ['爷爷', 'ye2ye5', 'Grandpa', 'grandpa'],
      ['奶奶', 'nai3nai5', 'Grandma', 'grandma'],
    ],
    [
      ['喝果汁', 'he1 guo3zhi1', 'drinks juice', { with: 'juice' }],
      ['吃苹果', 'chi1 ping2guo3', 'eats an apple', { with: 'apple' }],
    ],
  ),
  ...grid(
    [
      ['猴子', 'hou2zi5', 'The monkey', 'monkey'],
      ['熊猫', 'xiong2mao1', 'The panda', 'panda'],
    ],
    [
      ['吃香蕉', 'chi1 xiang1jiao1', 'eats a banana', { with: 'banana' }],
      ['吃西瓜', 'chi1 xi1gua1', 'eats watermelon', { with: 'watermelon' }],
    ],
  ),
]

/** The characters, five at a time: read in Lantern Night and Dragon Dance. */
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
  {
    title: 'My body',
    words: words([
      ['目', 'mu4', 'eye', 'eye'],
      ['耳', 'er3', 'ear', 'ear'],
      ['牙', 'ya2', 'tooth', 'tooth'],
      ['脚', 'jiao3', 'foot', 'foot'],
      ['心', 'xin1', 'heart', 'heart'],
    ]),
  },
  {
    title: 'Sky and land',
    words: words([
      ['天', 'tian1', 'sky', { view: 'sky' }],
      ['地', 'di4', 'ground, land', { view: 'land' }],
      ['田', 'tian2', 'field', { view: 'field' }],
      ['草', 'cao3', 'grass', { view: 'grass' }],
      ['石', 'shi2', 'stone', 'rock'],
    ]),
  },
  {
    title: 'Things around me',
    words: words([
      ['门', 'men2', 'door', 'door'],
      ['灯', 'deng1', 'light', 'bulb'],
      ['笔', 'bi3', 'pen, pencil', 'pencil'],
      ['伞', 'san3', 'umbrella', 'umbrella'],
      ['果', 'guo3', 'fruit', { emoji: 'apple', with: 'pear' }],
    ]),
  },
  {
    title: 'Which one and how many',
    words: words([
      ['左', 'zuo3', 'left', { row: 'left' }],
      ['中', 'zhong1', 'middle', { row: 'middle' }],
      ['右', 'you4', 'right', { row: 'right' }],
      ['多', 'duo1', 'many', { much: 'many' }],
      ['少', 'shao3', 'few', { much: 'few' }],
    ]),
  },
  {
    title: 'Doing',
    words: words([
      ['吃', 'chi1', 'to eat', { emoji: 'boy', with: 'noodles' }],
      ['喝', 'he1', 'to drink', { emoji: 'boy', with: 'milk' }],
      ['看', 'kan4', 'to look', 'eyes'],
      ['走', 'zou3', 'to walk', 'walk'],
      ['飞', 'fei1', 'to fly', 'airplane'],
    ]),
  },
]

/** All of them, and the first forty: the levels that put the characters together came when there were no more. */
export const FIRST_CHARACTER_SETS = 8
export const CHARACTERS: Chinese[] = CHARACTER_SETS.flatMap((set) => set.words)
export const FIRST_CHARACTERS: Chinese[] = CHARACTER_SETS.slice(0, FIRST_CHARACTER_SETS).flatMap((set) => set.words)
export const BY_HANZI: Record<string, Chinese> = Object.fromEntries(CHARACTERS.map((c) => [c.hanzi, c]))

/**
 * Characters that look alike to someone new to them. They are kept apart
 * while they are being learned, and put together at the last level.
 */
const LOOK_ALIKE = [
  '大人火木天',
  '日口白月目田中',
  '木水火小',
  '牛羊',
  '马鸟',
  '上下',
  '一二三',
  '七十九',
  '八人六',
  '六大天',
  '手羊',
  '左右石',
  '牙耳',
  '多少',
  '小少水',
  '吃喝',
  '田果',
]

export const lookAlike = (a: string, b: string): boolean =>
  a !== b && LOOK_ALIKE.some((group) => group.includes(a) && group.includes(b))

// ------------------------------------------------------- two words together

const COLOURS = CHARACTER_SETS[7].words
/**
 * What a colour must not stand beside, because together it means something else: a yellow book (or film, or picture) is
 * what is not for children, and a green hat is a husband who is laughed at. No game puts these together.
 */
export const UNFIT = /黄色?的?(书|片|图|画|照片|电影|电视|网|笑话)|绿色?的?帽/
const THINGS: [hanzi: string, thing: Thing, means: string][] = [
  ['花', 'flower', 'flower'],
  ['车', 'car', 'car'],
  ['鱼', 'fish', 'fish'],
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

/**
 * Words of two of the characters she knows. What they mean is more than the
 * two one after the other: a fire car is a train. Beside each stand the
 * pictures of what it could be taken for by someone who read half of it.
 */
export const COMPOUNDS: (Chinese & { beside: string[] })[] = (
  [
    ['火车', 'huo3che1', 'train', 'train', ['火', '车', '火山']],
    ['火山', 'huo3shan1', 'volcano', 'volcano', ['火', '山', '火车']],
    ['水牛', 'shui3niu2', 'water buffalo', 'buffalo', ['水', '牛', '水果']],
    ['水果', 'shui2guo3', 'fruit', { emoji: 'grapes', with: 'orange' }, ['水', '水牛', '花']],
    ['山羊', 'shan1yang2', 'goat', 'goat', ['山', '羊', '火山']],
    ['木马', 'mu4ma3', 'carousel horse', 'carousel', ['木', '马', '山羊']],
    ['雨伞', 'yu2san3', 'umbrella', 'umbrella', ['下雨', '云', '灯']],
    ['下雨', 'xia4yu3', 'it is raining', 'raincloud', ['下', '云', '雨伞']],
    ['红灯', 'hong2deng1', 'red light', { tint: 'red', thing: 'lamp' }, ['绿灯', '红', '灯']],
    ['绿灯', 'lv4deng1', 'green light', { tint: 'green', thing: 'lamp' }, ['红灯', '绿', '灯']],
    ['看书', 'kan4shu1', 'to read a book', { emoji: 'girl', with: 'book' }, ['看', '书', '喝水']],
    ['喝水', 'he1shui3', 'to drink water', { emoji: 'girl', with: 'water' }, ['水', '看书', '吃']],
  ] satisfies [...Row, string[]][]
).map(([hanzi, id, means, look, beside]) => ({ ...words([[hanzi, id, means, look]])[0], beside }))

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
  clever: ['zhen1cong1ming5', '真聪明', 'So clever'],
  again: ['zai4ting1yi2ci4', '再听一次', 'Listen again'],
  this: ['zhe4shi4', '这是', 'This is'],
  find: ['zhao3yi5zhao3', '找一找', "Let's look for"],
  friend: ['xin1peng2you5', '新朋友', 'A new friend'],
  thanks: ['xie4xie5', '谢谢', 'Thank you'],
} as const

export type ZhPhrase = keyof typeof ZH_PHRASES
export const zhPhrase = (name: ZhPhrase): string => zhClip(ZH_PHRASES[name][0])
export const ZH_PRAISE: ZhPhrase[] = ['great', 'right', 'clever']

/** For a grown-up reading along: "猫 māo · cat". */
export const gloss = (word: Chinese): string => `${word.hanzi} ${word.pinyin} · ${word.means}`
