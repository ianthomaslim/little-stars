import type { RawBook } from '../book'

/** A story of our own: a kitten goes fishing, and what comes up is not what it was hoping for. */
export const DIAOYU: RawBook = {
  id: 'diaoyu',
  lang: 'zh',
  title: '小猫|xiǎomāo 钓到|diàodào 什么？|shénme',
  colour: '#e58a2f',
  cast: {
    mao: { called: '小猫|xiǎomāo', art: 'cat', voice: 'small', wears: 'scarf-blue' },
    mama: { called: '猫妈妈|māo_māma', art: 'cat', voice: 'kind', wears: 'dress-pink' },
    yu: { called: '小鱼|xiǎo_yú', art: 'smallfish', voice: 'girl' },
  },
  called: {
    rod: '鱼竿|yúgān',
    bucket: '水桶|shuǐtǒng',
    table: '桌子|zhuōzi',
    noodles: '面条|miàntiáo',
    bootflower: '花|huā',
    wellie: '鞋子|xiézi',
    heart: '爱心|àixīn',
    sun: '太阳|tàiyáng',
  },
  cover: ['fishing', 'mao:sit 30 78 46, rod:boot 60 74 52'],
  pages: [
    [
      'fishing',
      'sun 84 24 18, mama:walk 26 88 56 walk, mao:cheer 52 90 40 hop, bucket 76 90 16',
      '今天|jīntiān 天气|tiānqì 很|hěn 好。|hǎo',
      '小猫|xiǎomāo 和|hé 妈妈|māma 去|qù 钓鱼。|diàoyú',
    ],
    [
      'fishing',
      'mama:sit 18 74 52, rod 42 68 46, mao:sit 48 88 42 bob, rod 70 84 42',
      '他们|tāmen 坐|zuò 在|zài 河边。|hébiān',
      'mao: 我|wǒ 要|yào 钓|diào 大|dà 鱼！|yú',
    ],
    [
      'fishing',
      'mao:sit 34 78 52 shake, rod 62 72 52 shake, <mama:cheer 90 92 52 bob',
      '动|dòng 了！|le 动|dòng 了！|le',
      'mama: 快！|kuài 快|kuài 拉！|lā',
    ],
    [
      'fishing',
      'mao:gasp 26 80 50, rod:boot 58 74 58 bob, <mama:stand 90 94 54',
      'mao: 一只|yì_zhī 鞋子！|xiézi',
      'mama: 谁的|shéi_de 鞋子？|xiézi',
    ],
    [
      'fishing',
      'mao:sit 34 78 52, rod 62 72 52, wellie 88 92 18',
      '小猫|xiǎomāo 又|yòu 坐|zuò 下来。|xiàlái',
      '动|dòng 了！|le 动|dòng 了！|le',
    ],
    [
      'fishing',
      'mao:cheer 26 80 50 bob, rod:hat 58 74 58 bob, <mama:cheer 90 94 54',
      'mao: 一顶|yì_dǐng 帽子！|màozi',
      'mama: 真|zhēn 漂亮！|piàoliang',
    ],
    [
      'fishing',
      'mao:sit 34 78 52 shake, rod 62 72 52 shake, <mama:cheer 90 92 52 bob',
      '又|yòu 动|dòng 了！|le 又|yòu 动|dòng 了！|le',
      'mama: 这次|zhècì 是|shì 鱼|yú 吗？|ma',
    ],
    [
      'fishing',
      'mao:cheer 24 80 50, rod 56 74 58, yu 80 76 13 shake',
      '是|shì 一条|yì_tiáo 小|xiǎo 鱼。|yú',
      'yu: 我|wǒ 还|hái 很|hěn 小，|xiǎo 我|wǒ 要|yào 回家！|huíjiā',
    ],
    [
      'fishing',
      'mao:wave 26 82 50 bob, yu 70 66 15 hop, heart 58 46 11 float',
      'mao: 小|xiǎo 鱼，|yú 再见！|zàijiàn',
      'yu: 谢谢|xièxie 你，|nǐ 小猫！|xiǎomāo',
    ],
    [
      'fishing',
      'mao:shy 32 90 46, <mama:hug 64 90 60 bob, bucket 86 94 16',
      'mao: 妈妈，|māma 我们|wǒmen 没有|méiyǒu 鱼。|yú',
      'mama: 没关系，|méi_guānxi 我们|wǒmen 有|yǒu 面条！|miàntiáo',
    ],
    [
      'kitchen',
      'mao:cheer 24 88 46 bob, <mama:stand 80 88 60, table 52 96 26, noodles 44 74 17, bootflower 62 74 24',
      '他们|tāmen 回家|huíjiā 吃|chī 面条。|miàntiáo',
      'mao: 真|zhēn 好吃！|hǎochī',
      'mama: 看！|kàn 鞋子里|xiézi_li 有|yǒu 花！|huā',
    ],
  ],
}
