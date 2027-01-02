/**
 * What is written in a card, and what is said while it is made. A card speaks one of three languages. In Bahasa
 * Indonesia and in Mandarin nobody is called "kamu" in it: it may be for Grandpa.
 */
import type { Card, Crayon, Kind, PaperId, Person } from './cards'
import { PLAYER_NAME } from '../lib/store'
import { clipsOf, said, type Said } from './tongues'

/** On the front, and large inside. */
export const TITLES: Record<Kind, Said> = {
  birthday: said('Happy birthday!', 'Selamat ulang tahun!', '生日快乐！', 'sheng1 ri4 kuai4 le4'),
  thanks: said('Thank you!', 'Terima kasih!', '谢谢！', 'xie4 xie5'),
  love: said('I love you!', 'Sayang selalu!', '我爱你！', 'wo3 ai4 ni3'),
  well: said('Get well soon!', 'Cepat sembuh, ya!', '早日康复！', 'zao3 ri4 kang1 fu4'),
  sorry: said('I am sorry!', 'Maafkan aku, ya!', '对不起！', 'dui4 bu5 qi3'),
  hello: said('Hello!', 'Halo!', '你好！', 'ni3 hao3'),
  imlek: said('Happy Chinese New Year!', 'Selamat Tahun Baru Imlek!', '新年快乐！', 'xin1 nian2 kuai4 le4'),
  lebaran: said('Happy Eid!', 'Selamat Idulfitri!', '开斋节快乐！', 'kai1 zhai1 jie2 kuai4 le4'),
  christmas: said('Merry Christmas!', 'Selamat Natal!', '圣诞快乐！', 'sheng4 dan4 kuai4 le4'),
}

const HUG = said(
  'Here is a big hug!',
  'Ini pelukan besar dariku!',
  '给你一个大大的拥抱！',
  'gei3 ni3 yi2 ge5 da4 da4 de5 yong1 bao4',
)
const MADE = said(
  'I made this card myself.',
  'Kartu ini kubuat sendiri.',
  '这张卡片是我自己做的。',
  'zhe4 zhang1 ka3 pian4 shi4 wo3 zi4 ji3 zuo4 de5',
)
const WELL = said('I hope you are well.', 'Semoga sehat selalu.', '祝你身体健康！', 'zhu4 ni3 shen1 ti3 jian4 kang1')
const ALL_OF_YOU = said(
  'Happy days to your whole family!',
  'Semoga sekeluarga bahagia!',
  '祝全家快乐！',
  'zhu4 quan2 jia1 kuai4 le4',
)
const TOGETHER = said("Let's eat together!", 'Ayo makan bersama!', '我们一起吃饭吧！', 'wo3 men5 yi4 qi3 chi1 fan4 ba5')

/** Four for each kind of card. The first one is in it from the beginning. */
export const WISH_LINES: Record<Kind, readonly [Said, Said, Said, Said]> = {
  birthday: [
    said(
      'I hope today is lots of fun!',
      'Semoga hari ini seru sekali!',
      '今天要玩得开心！',
      'jin1 tian1 yao4 wan2 de5 kai1 xin1',
    ),
    said(
      "Let's eat cake together!",
      'Ayo makan kue bersama!',
      '我们一起吃蛋糕吧！',
      'wo3 men5 yi4 qi3 chi1 dan4 gao1 ba5',
    ),
    HUG,
    MADE,
  ],
  thanks: [
    said(
      'Thank you for helping me.',
      'Terima kasih sudah membantuku.',
      '谢谢你帮助我。',
      'xie4 xie5 ni3 bang1 zhu4 wo3',
    ),
    said(
      'Thank you for the present.',
      'Terima kasih atas hadiahnya.',
      '谢谢你送我礼物。',
      'xie4 xie5 ni3 song4 wo3 li3 wu4',
    ),
    said(
      'Thank you for playing with me.',
      'Terima kasih sudah bermain denganku.',
      '谢谢你陪我玩。',
      'xie4 xie5 ni3 pei2 wo3 wan2',
    ),
    said(
      'Thank you for teaching me so much.',
      'Terima kasih sudah mengajariku.',
      '谢谢你教我。',
      'xie4 xie5 ni3 jiao1 wo3',
    ),
  ],
  love: [
    said(
      'It is so nice to be with you.',
      'Senang sekali kalau kita bersama.',
      '和你在一起真开心。',
      'he2 ni3 zai4 yi4 qi3 zhen1 kai1 xin1',
    ),
    said('I think of you every day.', 'Aku rindu setiap hari.', '我每天都想你。', 'wo3 mei3 tian1 dou1 xiang3 ni3'),
    HUG,
    MADE,
  ],
  well: [
    said(
      'Drink a lot, and sleep a lot.',
      'Banyak minum dan banyak tidur, ya.',
      '多喝水，多休息。',
      'duo1 he1 shui3 duo1 xiu1 xi5',
    ),
    said('I hope it does not hurt.', 'Semoga tidak sakit lagi.', '希望你不疼了。', 'xi1 wang4 ni3 bu4 teng2 le5'),
    said(
      'Soon we will play again.',
      'Nanti kita bermain lagi, ya.',
      '好了以后，我们再一起玩。',
      'hao3 le5 yi3 hou4 wo3 men5 zai4 yi4 qi3 wan2',
    ),
    HUG,
  ],
  sorry: [
    said('I did not mean it.', 'Aku tidak sengaja.', '我不是故意的。', 'wo3 bu2 shi4 gu4 yi4 de5'),
    said(
      'Next time I will be careful.',
      'Lain kali aku akan hati-hati.',
      '下次我会小心的。',
      'xia4 ci4 wo3 hui4 xiao3 xin1 de5',
    ),
    said('Are we friends again?', 'Kita berteman lagi, ya?', '我们和好吧！', 'wo3 men5 he2 hao3 ba5'),
    HUG,
  ],
  hello: [
    said('I miss you.', 'Aku rindu.', '我想你了。', 'wo3 xiang3 ni3 le5'),
    said(
      'When are you coming to see me?',
      'Kapan main ke rumahku?',
      '什么时候来看我？',
      'shen2 me5 shi2 hou5 lai2 kan4 wo3',
    ),
    WELL,
    MADE,
  ],
  imlek: [
    said('May you be rich and happy!', 'Semoga banyak rezeki!', '恭喜发财！', 'gong1 xi3 fa1 cai2'),
    said('May all your wishes come true!', 'Semoga semua keinginan tercapai!', '万事如意！', 'wan4 shi4 ru2 yi4'),
    TOGETHER,
    WELL,
  ],
  lebaran: [
    said(
      'Please forgive me for my mistakes.',
      'Mohon maaf lahir dan batin.',
      '请原谅我的错。',
      'qing3 yuan2 liang4 wo3 de5 cuo4',
    ),
    ALL_OF_YOU,
    TOGETHER,
    WELL,
  ],
  christmas: [
    said(
      'I hope you get lovely presents.',
      'Semoga dapat hadiah yang bagus.',
      '希望你收到好多礼物。',
      'xi1 wang4 ni3 shou1 dao4 hao3 duo1 li3 wu4',
    ),
    ALL_OF_YOU,
    HUG,
    MADE,
  ],
}

/** The first line of the letter. */
export const DEAR: Record<Person, Said> = {
  mama: said('Dear Mama,', 'Mama tersayang,', '亲爱的妈妈：', 'qin1 ai4 de5 ma1 ma5'),
  papa: said('Dear Papa,', 'Papa tersayang,', '亲爱的爸爸：', 'qin1 ai4 de5 ba4 ba5'),
  grandma: said('Dear Grandma,', 'Nenek tersayang,', '亲爱的奶奶：', 'qin1 ai4 de5 nai3 nai5'),
  grandpa: said('Dear Grandpa,', 'Kakek tersayang,', '亲爱的爷爷：', 'qin1 ai4 de5 ye2 ye5'),
  sister: said('Dear sister,', 'Kakakku tersayang,', '亲爱的姐姐：', 'qin1 ai4 de5 jie3 jie5'),
  brother: said('Dear brother,', 'Kakak tersayang,', '亲爱的哥哥：', 'qin1 ai4 de5 ge1 ge5'),
  baby: said('Dear little one,', 'Adik tersayang,', '亲爱的宝宝：', 'qin1 ai4 de5 bao3 bao5'),
  teacher: said('Dear teacher,', 'Guruku tersayang,', '亲爱的老师：', 'qin1 ai4 de5 lao3 shi1'),
  friend: said('Dear friend,', 'Temanku tersayang,', '亲爱的朋友：', 'qin1 ai4 de5 peng2 you5'),
}
/** And the last one, over her name. */
export const HUGS = said('Hugs and kisses', 'Peluk cium', '抱抱，亲亲', 'bao4 bao5 qin1 qin5')

export const fromHer = (name: string): string => `From ${name}!`

/** What stands inside, from top to bottom, without her name. */
export const linesOf = ({ kind, who, wishes }: Card): Said[] => [
  DEAR[who],
  TITLES[kind],
  ...wishes.map((n) => WISH_LINES[kind][n]),
  HUGS,
]

export const KIND_ASKS: Record<Kind, string> = {
  birthday: 'A birthday card',
  thanks: 'A thank you card',
  love: 'A card that says: I love you',
  well: 'A card for somebody who is ill',
  sorry: 'A card to say sorry',
  hello: 'A card to say hello',
  imlek: 'A card for Chinese New Year',
  lebaran: 'A card for Lebaran',
  christmas: 'A Christmas card',
}
export const FOR_WHOM: Record<Person, string> = {
  mama: 'For Mama',
  papa: 'For Papa',
  grandma: 'For Grandma',
  grandpa: 'For Grandpa',
  sister: 'For my sister',
  brother: 'For my brother',
  baby: 'For the little one',
  teacher: 'For my teacher',
  friend: 'For a friend',
}
export const PAPER_SAYS: Record<PaperId, string> = {
  sky: 'Blue with dots',
  candy: 'Pink with hearts',
  sun: 'Yellow with stars',
  leaf: 'Green with checks',
  plum: 'Purple with flowers',
  berry: 'Red with stars',
  orange: 'Orange with stripes',
  batik: 'Brown batik',
  rainbow: 'Rainbow stripes',
  snow: 'Blue with stars',
  grass: 'Green with flowers',
  cloud: 'White with hearts',
}
export const CRAYON_NAMES: Record<Crayon, string> = {
  red: 'Red',
  orange: 'Orange',
  yellow: 'Yellow',
  green: 'Green',
  blue: 'Blue',
  purple: 'Purple',
  pink: 'Pink',
  brown: 'Brown',
  black: 'Black',
  white: 'White',
}

export const CARD_SAYS = {
  what: 'What is your card for?',
  who: 'Who is it for?',
  paper: 'Choose a paper for your card.',
  stick: 'Choose a picture, and push it to its place.',
  grow: 'Tap a picture on the card, and it grows.',
  draw: 'Now draw something yourself!',
  words: 'What do you want to write? You can choose two.',
  sign: 'Write your name with your finger.',
  signed: 'Now everybody knows who it is from!',
  ready: 'Your card is ready. Open it!',
  give: 'Now show it to somebody. What a lovely present!',
  full: 'The card is full.',
  none: 'Choose some words first.',
  shelf: 'These are your cards!',
  many: 'The shelf is full. Take a card away, and there is room for a new one.',
  sure: 'Shall we throw this card away?',
  gone: 'It is gone. Now there is room for a new one.',
  closed: 'And shut!',
  thick: 'A thick line',
  thin: 'A thin line',
} as const

const ALL: readonly Said[] = [
  ...new Set([...Object.values(TITLES), ...Object.values(WISH_LINES).flat(), ...Object.values(DEAR), HUGS]),
]
/** The recordings that are not English. */
export const CARD_CLIPS = clipsOf(ALL)

/** Everything in English, for the recordings. */
export const CARD_ENGLISH: readonly string[] = [
  ...ALL.map(({ en }) => en),
  ...Object.values(KIND_ASKS),
  ...Object.values(FOR_WHOM),
  ...Object.values(PAPER_SAYS),
  ...Object.values(CRAYON_NAMES),
  ...Object.values(CARD_SAYS),
  fromHer(PLAYER_NAME),
]
