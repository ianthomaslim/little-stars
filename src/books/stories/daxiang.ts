import type { RawBook } from '../book'

/**
 * The old Chinese tale of Cao Chong, who was about six when he found out how to weigh an elephant: with a boat, a line
 * and a heap of stones.
 */
export const DAXIANG: RawBook = {
  id: 'daxiang',
  lang: 'zh',
  title: '大象|dàxiàng 有|yǒu 多|duō 重？|zhòng',
  colour: '#6f86b8',
  cast: {
    chong: { called: '小冲|Xiǎochōng', art: 'boy', voice: 'girl', wears: 'overalls-red' },
    baba: { called: '爸爸|bàba', art: 'man', voice: 'gruff', wears: 'shirt-purple' },
    yeye: { called: '爷爷|yéye', art: 'grandpa', voice: 'old', wears: 'shirt-brown' },
    jiejie: { called: '姐姐|jiějie', art: 'girl', voice: 'small', wears: 'dress-yellow' },
  },
  called: {
    elephant: '大象|dàxiàng',
    balance: '秤|chèng',
    boathigh: '船|chuán',
    boatdeep: '船|chuán',
    boathighline: '船|chuán',
    boatdeepline: '船|chuán',
    cargo: '石头|shítou',
    rock: '石头|shítou',
    paintbrush: '画笔|huàbǐ',
  },
  cover: ['river', 'elephant 62 71 54, boatdeepline 62 84 44, chong:cheer 24 96 46'],
  pages: [
    [
      'river',
      'elephant 64 94 66 bob, jiejie:gasp 22 95 44',
      '河边|hébiān 来|lái 了|le 一头|yì_tóu 大象。|dàxiàng',
      'jiejie: 哇！|wā 真|zhēn 大！|dà',
    ],
    [
      'river',
      'baba:point 24 95 56, elephant 70 94 62, chong:stand 42 96 40',
      'baba: 大象|dàxiàng 有|yǒu 多|duō 重？|zhòng',
      '没有|méiyǒu 人|rén 知道。|zhīdào',
    ],
    [
      'river',
      'yeye:shy 22 95 54, balance 44 95 28, elephant 76 94 60',
      '爷爷|yéye 有|yǒu 一个|yí_ge 秤。|chèng',
      'yeye: 秤|chèng 太|tài 小|xiǎo 了！|le',
    ],
    [
      'river',
      'boathigh 62 84 44 bob, chong:raise 24 96 46',
      '小冲|Xiǎochōng 看看|kànkan 大|dà 船。|chuán',
      'chong: 我|wǒ 有|yǒu 办法！|bànfǎ',
    ],
    [
      'river',
      'elephant 62 71 54, boatdeep 62 84 44, jiejie:gasp 18 96 42',
      '大象|dàxiàng 上|shàng 船|chuán 了。|le',
      '船|chuán 往|wǎng 下|xià 沉。|chén',
    ],
    [
      'river',
      'elephant 66 71 54, boatdeepline 66 84 44, chong:give 22 96 46, paintbrush 37 82 14',
      '小冲|Xiǎochōng 画|huà 一条|yì_tiáo 红|hóng 线。|xiàn',
      'chong: 水|shuǐ 到|dào 这里！|zhèlǐ',
    ],
    [
      'river',
      'boathighline 64 84 44 bob, elephant 24 96 54 walk',
      '大象|dàxiàng 下|xià 船|chuán 了。|le',
      '船|chuán 又|yòu 高|gāo 了。|le',
    ],
    [
      'river',
      'cargo 68 62 16, boathighline 66 84 44, baba:give 36 96 54, rock 50 74 13, jiejie:hold 20 96 40, rock 20 83 9, chong:raise 7 96 42',
      'chong: 大家|dàjiā 一起|yìqǐ 搬|bān 石头！|shítou',
      '一块，|yí_kuài 两块，|liǎng_kuài 三块……|sān_kuài',
    ],
    [
      'river',
      'cargo 64 71 27, boatdeepline 64 84 44, chong:cheer 22 96 46 hop',
      '水|shuǐ 到|dào 红|hóng 线|xiàn 了！|le',
      'chong: 停！|tíng',
    ],
    [
      'river',
      'yeye:point 20 95 54, balance 44 95 30, rock 35.5 81 9, cargo 72 95 26',
      '石头|shítou 小，|xiǎo 可以|kěyǐ 称。|chēng',
      'yeye: 一百，|yì_bǎi 两百，|liǎng_bǎi 三百……|sān_bǎi',
    ],
    [
      'river',
      'cargo 24 95 30, chong:raise 48 96 44, elephant 78 94 56',
      'chong: 石头|shítou 和|hé 大象|dàxiàng 一样|yíyàng 重！|zhòng',
    ],
    [
      'river',
      'baba:hug 20 95 56 bob, chong:cheer 42 96 42 hop, elephant 74 94 62 bob',
      'baba: 小冲|Xiǎochōng 真|zhēn 聪明！|cōngming',
      '大象|dàxiàng 也|yě 很|hěn 高兴。|gāoxìng',
    ],
  ],
}
