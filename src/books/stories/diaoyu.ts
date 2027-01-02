import type { RawBook } from '../book'

/** A tale out of every Chinese schoolbook: the kitten that goes fishing and runs after everything that flies. */
export const DIAOYU: RawBook = {
  id: 'diaoyu',
  lang: 'zh',
  title: '小猫|xiǎo_māo 钓鱼|diàoyú',
  colour: '#e58a2f',
  cast: {
    mao: { called: '小猫|xiǎo_māo', art: 'cat', voice: 'small', wears: 'scarf-blue' },
    mama: { called: '猫妈妈|māo_māma', art: 'cat', voice: 'kind', wears: 'dress-pink' },
  },
  called: {
    qingting: '蜻蜓|qīngtíng',
    butterfly: '蝴蝶|húdié',
    rod: '鱼竿|yúgān',
    bucket: '水桶|shuǐtǒng',
    soup: '鱼汤|yútāng',
    table: '桌子|zhuōzi',
    heart: '爱|ài',
    sun: '太阳|tàiyáng',
  },
  cover: ['fishing', 'mao:sit 30 78 46, rod 58 74 50, qingting 74 26 16'],
  pages: [
    [
      'fishing',
      'sun 84 24 18, mama:walk 26 88 56 walk, mao:cheer 52 90 40 hop, bucket 76 90 16',
      '今天|jīntiān 天气|tiānqì 很|hěn 好。|hǎo',
      '小猫|xiǎo_māo 和|hé 妈妈|māma 去|qù 钓鱼。|diàoyú',
    ],
    [
      'fishing',
      'mama:sit 18 74 52, rod 42 68 46, mao:sit 48 88 42 bob, rod 70 84 42',
      '他们|tāmen 坐|zuò 在|zài 河边。|hébiān',
      'mao: 我|wǒ 要|yào 钓|diào 大|dà 鱼！|yú',
    ],
    [
      'fishing',
      'mama:sit 18 74 52, rod 42 68 46, mao:run 62 90 42 run, qingting 86 46 18 float',
      '一只|yì_zhī 蜻蜓|qīngtíng 飞|fēi 来|lái 了。|le',
      'mao: 蜻蜓！|qīngtíng 等等|děngdeng 我！|wǒ',
    ],
    [
      'fishing',
      'mama:sit 24 76 56 bob, rod:fish 50 70 52 bob, <mao:droop 82 90 42',
      '蜻蜓|qīngtíng 飞|fēi 走|zǒu 了。|le',
      'mama: 看！|kàn 我|wǒ 钓到|diàodào 一条|yì_tiáo 大|dà 鱼！|yú',
    ],
    [
      'fishing',
      'mama:sit 18 74 52, rod 42 68 46, mao:run 64 90 42 run, butterfly 86 48 15 float',
      '一只|yì_zhī 蝴蝶|húdié 飞|fēi 来|lái 了。|le',
      'mao: 蝴蝶！|húdié 等等|děngdeng 我！|wǒ',
    ],
    [
      'fishing',
      'mama:sit 24 76 56 bob, rod:fish 50 70 52 bob, bucket:fish 40 94 20, <mao:droop 82 90 42',
      '蝴蝶|húdié 也|yě 飞|fēi 走|zǒu 了。|le',
      'mama: 看！|kàn 我|wǒ 又|yòu 钓到|diàodào 一条|yì_tiáo 大|dà 鱼！|yú',
    ],
    [
      'fishing',
      'mao:cry 34 90 46, <mama:stand 70 90 60, bucket 50 94 16',
      'mao: 妈妈，|māma 为什么|wèishénme 我|wǒ 没有|méiyǒu 鱼？|yú',
    ],
    [
      'fishing',
      'mao:shy 32 90 46, <mama:point 66 90 60 bob, qingting 20 22 14 float, butterfly 84 26 12 float',
      'mama: 你|nǐ 去|qù 找|zhǎo 蜻蜓，|qīngtíng 又|yòu 去|qù 找|zhǎo 蝴蝶。|húdié',
      'mama: 钓鱼|diàoyú 要|yào 慢慢|mànmàn 等。|děng',
    ],
    [
      'fishing',
      'mao:sit 34 78 52, rod 62 72 52, qingting 46 20 16 float, butterfly 72 22 13 float',
      '蜻蜓|qīngtíng 来|lái 了，|le 蝴蝶|húdié 也|yě 来|lái 了。|le',
      '小猫|xiǎo_māo 不|bú 看。|kàn 小猫|xiǎo_māo 慢慢|mànmàn 等。|děng',
    ],
    [
      'fishing',
      'mao:sit 34 78 52 shake, rod 62 72 52 shake, <mama:cheer 90 92 52 bob',
      '动|dòng 了！|le 动|dòng 了！|le',
      'mama: 快！|kuài 快|kuài 拉！|lā',
    ],
    [
      'fishing',
      'mao:sit 26 78 52 hop, rod:big 58 74 64 hop, <mama:cheer 90 92 52 hop',
      'mao: 我|wǒ 钓到|diàodào 大|dà 鱼|yú 了！|le',
      'mama: 你|nǐ 真|zhēn 棒！|bàng',
    ],
    [
      'kitchen',
      'mao:cheer 26 88 46 bob, <mama:hug 78 88 60, table 52 96 26, soup 52 74 18, heart 52 34 12 float',
      '他们|tāmen 回家|huíjiā 喝|hē 鱼汤。|yútāng',
      'mao: 真|zhēn 好喝！|hǎohē',
    ],
  ],
}
