/**
 * Panda TV: everything the guests say about themselves in Chinese. "我喜欢苹果": I like apples. "我会跳舞": I can dance.
 *
 * Every sentence is recorded in one go, and its recording is named by how it is said: "wo2xi3huan5ping2guo3". Before
 * another third tone the third is said as a second ("wó xǐhuan"), and still written as a third.
 */
import { pinyinOf, SIBLINGS, WORDS, zhClip, type Chinese, type Look } from './chinese'
import type { EmojiId } from './emoji'

/** Something that is said, as it is heard, written and meant. */
export type Said = { clip: string; hanzi: string; pinyin: string; means: string }

const WRITTEN: Record<string, string> = {
  wo2: 'wo3',
  ni2: 'ni3',
  hen2: 'hen3',
  you2: 'you3',
  liang2: 'liang3',
  ye2: 'ye3',
}

/** `said` word by word: "wo2 xi3huan5 ping2guo3". */
function saying(hanzi: string, said: string, means: string): Said {
  const pinyin = pinyinOf(said.replace(/[a-z]+2(?![a-z\d])/g, (word) => WRITTEN[word] ?? word))
  return {
    clip: zhClip(said.replace(/[^a-z\d]/g, '')),
    hanzi,
    pinyin: pinyin[0].toUpperCase() + pinyin.slice(1),
    means,
  }
}

const wordOf = (hanzi: string): Chinese => [...WORDS, ...SIBLINGS].find((word) => word.hanzi === hanzi)!
const THIRD = /^[a-z]+3/

/** One thing that can be said about somebody: the word it turns on, its picture, and the whole sentence. */
export type Fact = { word: Chinese; look: Look; said: Said }

// --------------------------------------------------------------- I am a cat

const named = (word: Chinese) => (word.look.emoji === 'elephant' ? 'an elephant' : `a ${word.means}`)
export const ANIMALS: Fact[] = [
  ...['猫', '狗', '鱼', '鸟', '兔子', '鸭子'],
  ...['马', '牛', '羊', '猪', '猴子', '大象', '老虎'],
].map((hanzi) => {
  const word = wordOf(hanzi)
  return { word, look: word.look, said: saying(`我是${hanzi}。`, `wo3 shi4 ${word.id}.`, `I am ${named(word)}.`) }
})

// ------------------------------------------------------------- I like apples

const LIKED: [hanzi: string, means: string][] = [
  ['苹果', 'apples'],
  ['香蕉', 'bananas'],
  ['西瓜', 'watermelon'],
  ['牛奶', 'milk'],
  ['面包', 'bread'],
  ['蛋糕', 'cake'],
  ['草莓', 'strawberries'],
  ['葡萄', 'grapes'],
  ['米饭', 'rice'],
  ['鸡蛋', 'eggs'],
]
const likes = ([hanzi, means]: [hanzi: string, means: string]): Fact => {
  const word = wordOf(hanzi)
  return { word, look: word.look, said: saying(`我喜欢${hanzi}。`, `wo2 xi3huan5 ${word.id}.`, `I like ${means}.`) }
}
export const FOODS: Fact[] = LIKED.map(likes)
export const COLOURS: Fact[] = (
  [
    ['红色', 'red'],
    ['黄色', 'yellow'],
    ['蓝色', 'blue'],
    ['绿色', 'green'],
  ] as [string, string][]
).map(likes)

/** One thing that somebody likes, and one that they do not. */
export type Taste = { yes: Fact; no: Fact; said: Said }
export const TASTES: Taste[] = (
  [
    ['香蕉', '牛奶'],
    ['苹果', '鸡蛋'],
    ['西瓜', '面包'],
    ['蛋糕', '米饭'],
    ['草莓', '香蕉'],
    ['葡萄', '苹果'],
    ['牛奶', '西瓜'],
    ['面包', '葡萄'],
    ['米饭', '蛋糕'],
    ['鸡蛋', '草莓'],
  ] as const
).map(([a, b]) => {
  const [yes, no] = [a, b].map((hanzi) => FOODS.find(({ word }) => word.hanzi === hanzi)!)
  const means = (fact: Fact) => LIKED.find(([hanzi]) => hanzi === fact.word.hanzi)![1]
  return {
    yes,
    no,
    said: saying(
      `我喜欢${a}，不喜欢${b}。`,
      `wo2 xi3huan5 ${yes.word.id}, bu4 xi3huan5 ${no.word.id}.`,
      `I like ${means(yes)}. I do not like ${means(no)}.`,
    ),
  }
})

// ---------------------------------------------------------------- I am five

const NUMBERS = ['三', '四', '五', '六', '七', '八', '九', '十'].map(wordOf)
const NAMES = ['three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
/** Three to ten years old. */
export const AGES: (Fact & { years: number })[] = NUMBERS.map((word, i) => ({
  word,
  years: i + 3,
  look: { emoji: 'cake', with: 'candle' },
  said: saying(`我${word.hanzi}岁。`, `${THIRD.test(word.id) ? 'wo2' : 'wo3'} ${word.id} sui4.`, `I am ${NAMES[i]}.`),
}))

// --------------------------------------------------------------- I can dance

export const SKILLS: Fact[] = ['唱歌', '跳舞', '画画', '跑步', '游泳', '写字'].map((hanzi) => {
  const word = wordOf(hanzi)
  return {
    word,
    look: word.look,
    said: saying(`我会${hanzi}。`, `wo3 hui4 ${word.id}.`, `I can ${word.means.replace('to ', '')}.`),
  }
})

// ----------------------------------------------------------- this is my dad

export const FAMILY: Fact[] = ['爸爸', '妈妈', '哥哥', '姐姐', '弟弟', '妹妹', '爷爷', '奶奶'].map((hanzi) => {
  const word = wordOf(hanzi)
  return {
    word,
    look: word.look,
    said: saying(
      `这是我的${hanzi}。`,
      `zhe4 shi4 wo3 de5 ${word.id}.`,
      `This is my ${word.means.replace(/ \(.*/, '')}.`,
    ),
  }
})

// --------------------------------------------------------- I have three cats

/** What is counted with which word: two dogs are "two zhī of dog", two books "two běn of book". */
const OWNED: [hanzi: string, piece: string, said: string, many: string][] = [
  ['猫', '只', 'zhi1', 'cats'],
  ['狗', '只', 'zhi1', 'dogs'],
  ['鸟', '只', 'zhi1', 'birds'],
  ['兔子', '只', 'zhi1', 'rabbits'],
  ['球', '个', 'ge5', 'balls'],
  ['书', '本', 'ben3', 'books'],
]
/** One sounds different before each of them, and two is another word than the two of counting. */
const COUNTS: [hanzi: string, said: (piece: string) => string, name: string][] = [
  ['一', (piece) => (piece === 'ge5' ? 'yi2' : 'yi4'), 'one'],
  ['两', (piece) => (piece === 'ben3' ? 'liang2' : 'liang3'), 'two'],
  ['三', () => 'san1', 'three'],
  ['四', () => 'si4', 'four'],
]
export type Owned = Fact & { count: number }
export const HAVES: Owned[] = OWNED.flatMap(([hanzi, piece, pieceSaid, many]) => {
  const word = wordOf(hanzi)
  return COUNTS.map(([count, said, name], i) => {
    const number = said(pieceSaid)
    // "wó yǒu yí", "wǒ yóu liǎng", "wó yǒu liáng běn": the third tones go in pairs.
    const have = number === 'liang3' ? 'wo3 you2' : 'wo2 you3'
    return {
      word,
      count: i + 1,
      look: { ...word.look, count: i + 1 },
      said: saying(
        `我有${count}${piece}${hanzi}。`,
        `${have} ${number} ${pieceSaid} ${word.id}.`,
        `I have ${name} ${i === 0 ? word.means : many}.`,
      ),
    }
  })
})

/** The same without a number, short enough to be put together from its words. */
export const PETS: Fact[] = ['猫', '狗', '球', '书'].map((hanzi) => {
  const word = wordOf(hanzi)
  return {
    word,
    look: word.look,
    said: saying(
      `我有${hanzi}。`,
      `${THIRD.test(word.id) ? 'wo3 you2' : 'wo2 you3'} ${word.id}.`,
      `I have a ${word.means}.`,
    ),
  }
})

// ------------------------------------------------------------------ who am I?

/** Two things about an animal, and the animals that the same could be said of: they are never beside it. */
export type Riddle = { word: Chinese; said: Said; never: string }
const RIDDLE_ROWS: [hanzi: string, text: string, said: string, means: string, never: string][] = [
  ['大象', '我很大，我的鼻子很长。', 'wo2 hen3 da4, wo3 de5 bi2zi5 hen3 chang2.', 'I am big. My nose is long.', ''],
  [
    '兔子',
    '我很小，我的耳朵很长。',
    'wo3 hen2 xiao3, wo3 de5 er3duo5 hen3 chang2.',
    'I am small. My ears are long.',
    '',
  ],
  [
    '猴子',
    '我喜欢香蕉，我会爬树。',
    'wo2 xi3huan5 xiang1jiao1, wo3 hui4 pa2 shu4.',
    'I like bananas. I can climb trees.',
    '',
  ],
  [
    '鱼',
    '我住在水里，我会游泳。',
    'wo3 zhu4 zai4 shui3 li5, wo3 hui4 you2yong3.',
    'I live in the water. I can swim.',
    '鸭子',
  ],
  ['鸟', '我会飞，我会唱歌。', 'wo3 hui4 fei1, wo3 hui4 chang4ge1.', 'I can fly. I can sing.', '鸭子'],
  [
    '牛',
    '我喜欢吃草，我会哞哞叫。',
    'wo2 xi3huan5 chi1 cao3, wo3 hui4 mou1 mou1 jiao4.',
    'I like grass. I say moo.',
    '羊马兔子大象',
  ],
  [
    '猫',
    '我喜欢吃鱼，我会喵喵叫。',
    'wo2 xi3huan5 chi1 yu2, wo3 hui4 miao1 miao1 jiao4.',
    'I like fish. I say miaow.',
    '',
  ],
  ['狗', '我会跑步，我会汪汪叫。', 'wo3 hui4 pao3bu4, wo3 hui4 wang1 wang1 jiao4.', 'I can run. I say woof.', ''],
  ['鸭子', '我会游泳，我会嘎嘎叫。', 'wo3 hui4 you2yong3, wo3 hui4 ga1 ga1 jiao4.', 'I can swim. I say quack.', ''],
  [
    '老虎',
    '我很大，我的牙齿也很大。',
    'wo2 hen3 da4, wo3 de5 ya2chi3 ye2 hen3 da4.',
    'I am big. My teeth are big, too.',
    '大象马牛',
  ],
]
export const RIDDLES: Riddle[] = RIDDLE_ROWS.map(([hanzi, text, said, means, never]) => ({
  word: wordOf(hanzi),
  said: saying(text, said, means),
  never,
}))

// -------------------------------------------------------- what the panda says

export const ASKS = {
  who: saying('你是谁？', 'ni3 shi4 shei2?', 'Who are you?'),
  like: saying('你喜欢什么？', 'ni2 xi3huan5 shen2me5?', 'What do you like?'),
  age: saying('你几岁？', 'ni2 ji3 sui4?', 'How old are you?'),
  can: saying('你会什么？', 'ni3 hui4 shen2me5?', 'What can you do?'),
  family: saying('这是谁？', 'zhe4 shi4 shei2?', 'Who is this?'),
  have: saying('你有什么？', 'ni2 you3 shen2me5?', 'What do you have?'),
  riddle: saying('我是谁？', 'wo3 shi4 shei2?', 'Who am I?'),
  colour: saying('你喜欢什么颜色？', 'ni2 xi3huan5 shen2me5 yan2se4?', 'Which colour do you like?'),
} satisfies Record<string, Said>
export type Ask = keyof typeof ASKS

export const TALK = {
  everybody: saying('大家好！', 'da4jia1 hao3!', 'Hello, everybody!'),
  turn: saying('轮到你了！', 'lun2 dao4 ni3 le5!', 'Your turn!'),
  thanks: saying('谢谢大家！', 'xie4xie5 da4jia1!', 'Thank you, everybody!'),
  hello: saying('你好！', 'ni2 hao3!', 'Hello!'),
  again: saying('再听一次。', 'zai4 ting1 yi2 ci4.', 'Listen again.'),
  bye: saying('再见！', 'zai4jian4!', 'Goodbye!'),
  thanked: saying('谢谢！', 'xie4xie5!', 'Thank you!'),
  great: saying('太棒了！', 'tai4 bang4 le5!', 'Great!'),
  right: saying('对了！', 'dui4 le5!', "That's right!"),
  clever: saying('真聪明！', 'zhen1 cong1ming5!', 'So clever!'),
} satisfies Record<string, Said>

// ---------------------------------------------------- a sentence from its words

/** A word on a card of its own. */
export type Tile = { clip: string; hanzi: string; pinyin: string }
const tile = (hanzi: string, id: string): Tile => ({ clip: zhClip(id), hanzi, pinyin: pinyinOf(id) })
export const TILES = {
  me: tile('我', 'wo3'),
  like: tile('喜欢', 'xi3huan5'),
  can: tile('会', 'hui4'),
  have: tile('有', 'you3'),
  years: tile('岁', 'sui4'),
} satisfies Record<string, Tile>
export const tileOf = (word: Chinese): Tile => ({ clip: zhClip(word.id), hanzi: word.hanzi, pinyin: word.pinyin })

// ----------------------------------------------------------------- the guests

/** Who can come to the studio: all of them have arms to wave with. */
export const GUESTS = [
  ...(['pig', 'koala', 'tiger', 'cow', 'frog', 'mouse'] as const),
  ...(['rabbit', 'monkey', 'dog', 'fox', 'lion', 'cat'] as const),
] satisfies EmojiId[]

// ------------------------------------------------------------- the recordings

/** Everything that is recorded for Panda TV. Some of it is used elsewhere as well. */
export const TV_CLIPS: { clip: string; tongue: 'zh'; text: string }[] = [
  ...new Map(
    [
      ...[ANIMALS, FOODS, COLOURS, TASTES, AGES, SKILLS, FAMILY, HAVES, PETS, RIDDLES].flatMap((facts) =>
        (facts as readonly { said: Said }[]).map(({ said }) => said),
      ),
      ...Object.values(ASKS),
      ...Object.values(TALK),
      ...Object.values(TILES),
      ...SIBLINGS.map(tileOf),
    ].map(({ clip, hanzi }) => [clip, { clip, tongue: 'zh' as const, text: hanzi.replace(/[。！？]$/, '') }]),
  ).values(),
]
