import type { RawBook } from '../book'

/** After the old Chinese tale of Kong Rong, in a few simple words of Mandarin. */
export const PEARS: RawBook = {
  id: 'pears',
  lang: 'zh',
  title: '大|dà 梨|lí 和|hé 小|xiǎo 梨|lí',
  colour: '#9bb03a',
  cast: {
    grandpa: { called: '爷爷|yéye', art: 'grandpa', voice: 'old', wears: 'shirt-brown' },
    gege: { called: '哥哥|gēge', art: 'boy', voice: 'cheeky', wears: 'overalls-blue' },
    rong: { called: '小龙|xiǎolóng', art: 'boy', voice: 'girl', wears: 'overalls-red' },
    didi: { called: '妹妹|mèimei', art: 'girl', voice: 'small', wears: 'dress-pink' },
  },
  called: { pear: '梨|lí', table: '桌子|zhuōzi' },
  cover: ['garden', 'rong:give 28 92 50, pear 52 92 20, pear 74 92 42'],
  pages: [
    [
      'room',
      'grandpa:give 30 92 54, table 68 92 28, pear 50 66 16, pear 62 66 16, pear 73 66 16, pear 86 66 28',
      '爷爷|yéye 买|mǎi 了|le 梨。|lí',
      'grandpa: 孩子们，|háizimen 来|lái 吃|chī 梨！|lí',
    ],
    [
      'room',
      'table 50 92 34, pear 24 60 18, pear 39 60 18, pear 54 60 18, pear 76 60 40',
      '一个|yí_gè 梨|lí 很|hěn 大。|dà',
      '三个|sān_gè 梨|lí 很|hěn 小。|xiǎo',
    ],
    [
      'room',
      'grandpa:point 24 92 54, rong:stand 56 92 42, gege:stand 80 92 48',
      'grandpa: 小龙，|xiǎolóng 你|nǐ 先|xiān 拿。|ná',
    ],
    [
      'room',
      'rong:raise 24 92 44, table 66 92 28, pear 50 66 16, pear 62 66 16, pear 73 66 16, pear 86 66 28',
      '小龙|xiǎolóng 看看|kànkan 大|dà 梨，|lí 看看|kànkan 小|xiǎo 梨。|lí',
    ],
    ['room', 'rong:hold 40 92 50 bob, pear 62 92 18', '小龙|xiǎolóng 拿|ná 了|le 小|xiǎo 梨。|lí'],
    ['room', 'gege:gasp 30 92 50, rong:hold 68 92 44', 'gege: 你|nǐ 为什么|wèishénme 不|bù 拿|ná 大|dà 梨？|lí'],
    [
      'room',
      'rong:point 34 92 46, gege:stand 72 92 52',
      'rong: 哥哥|gēge 大，|dà 吃|chī 大|dà 梨。|lí',
      'rong: 我|wǒ 小，|xiǎo 吃|chī 小|xiǎo 梨。|lí',
    ],
    [
      'room',
      'grandpa:hug 30 92 54 bob, rong:hug 54 92 44, gege:cheer 82 92 48',
      'grandpa: 小龙|xiǎolóng 真|zhēn 好！|hǎo',
      'gege: 谢谢|xièxie 你，|nǐ 小龙！|xiǎolóng',
    ],
    [
      'room',
      'gege:give 26 92 50, pear 52 92 40 bob, didi:cheer 80 92 38 hop',
      'gege: 大|dà 梨，|lí 大家|dàjiā 一起|yìqǐ 吃！|chī',
    ],
    [
      'garden',
      'didi:hold 18 92 36 bob, rong:hold 40 92 42 bob, gege:hold 62 92 46 bob, grandpa:sit 86 92 46, pear 30 97 10, pear 74 97 10',
      '大|dà 梨|lí 很|hěn 甜。|tián 小|xiǎo 梨|lí 也|yě 很|hěn 甜。|tián',
      'didi: 真|zhēn 好吃！|hǎochī',
    ],
  ],
}
