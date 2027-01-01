import type { RawBook } from '../book'
import { TURNIP } from './turnip'

/** The enormous turnip again, in Mandarin: she knows the story and the pictures, and hears the same few words again and again. */
const pull = '拔|bá 不|bu 动！|dòng'
const LINES: readonly (readonly string[])[] = [
  ['老公公|lǎo_gōnggong 种|zhòng 了|le 一个|yí_gè 萝卜。|luóbo', 'grandpa: 快快|kuàikuài 长大！|zhǎngdà'],
  ['太阳|tàiyáng 出来|chūlái 了。|le 下雨|xiàyǔ 了。|le', '萝卜|luóbo 长大|zhǎngdà 了。|le'],
  ['萝卜|luóbo 很|hěn 大，|dà 很|hěn 大！|dà'],
  ['老公公|lǎo_gōnggong 拔|bá 萝卜。|luóbo', 'grandpa: 嘿哟，|hēiyō 嘿哟！|hēiyō', pull],
  ['grandpa: 老婆婆，|lǎo_pópo 快来|kuài_lái 帮忙！|bāngmáng', pull],
  ['grandma: 小姑娘，|xiǎo_gūniang 快来|kuài_lái 帮忙！|bāngmáng', pull],
  ['mia: 小狗，|xiǎogǒu 快来|kuài_lái 帮忙！|bāngmáng', pull],
  ['dog: 小猫，|xiǎomāo 快来|kuài_lái 帮忙！|bāngmáng', pull],
  ['mouse: 我|wǒ 也|yě 来|lái 帮忙！|bāngmáng', 'cat: 你|nǐ 太|tài 小|xiǎo 了！|le'],
  ['嘿哟，|hēiyō 嘿哟，|hēiyō 嘿哟！|hēiyō'],
  ['萝卜|luóbo 拔|bá 出来|chūlái 了！|le', '大家|dàjiā 都|dōu 笑|xiào 了。|le'],
  ['大家|dàjiā 一起|yìqǐ 喝|hē 萝卜汤。|luóbo_tāng', 'mouse: 真|zhēn 好喝！|hǎohē'],
]
const CALLED: Record<string, string> = {
  grandpa: '老公公|lǎo_gōnggong',
  grandma: '老婆婆|lǎo_pópo',
  mia: '小姑娘|xiǎo_gūniang',
  dog: '小狗|xiǎogǒu',
  cat: '小猫|xiǎomāo',
  mouse: '小老鼠|xiǎo_lǎoshǔ',
}

export const LUOBO: RawBook = {
  ...TURNIP,
  id: 'luobo',
  lang: 'zh',
  title: '拔|bá 萝卜|luóbo',
  colour: '#d0507f',
  cover: ['garden', 'turnip 56 84 62, mouse:cheer 20 95 34, cat:cheer 86 95 44'],
  cast: Object.fromEntries(Object.entries(TURNIP.cast).map(([name, one]) => [name, { ...one, called: CALLED[name] }])),
  called: {
    turnip: '萝卜|luóbo',
    turnipin: '萝卜|luóbo',
    seeds: '种子|zhǒngzi',
    sprout: '小苗|xiǎomiáo',
    raincloud: '云|yún',
    bird: '小鸟|xiǎoniǎo',
    table: '桌子|zhuōzi',
    bowl: '碗|wǎn',
  },
  pages: TURNIP.pages.map(([place, items], i) => [place, items, ...LINES[i]] as const),
}
