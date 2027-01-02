/**
 * The first books in Mandarin that she reads herself: a few characters to a page, most of them ones that she meets in the
 * games, and the same words again and again. The pinyin stands above them for whoever reads with her.
 */
import type { RawBook } from '../book'

const DAXIAO: RawBook = {
  id: 'daxiao',
  row: 'first',
  lang: 'zh',
  title: '大|dà 和|hé 小|xiǎo',
  colour: '#d6492f',
  cast: {
    big: { called: '大熊|dàxióng', art: 'bear', voice: 'old', wears: 'scarf-red' },
    small: { called: '小熊|xiǎoxióng', art: 'bear', voice: 'small', wears: 'scarf-yellow' },
  },
  called: {
    fish: '鱼|yú',
    bird: '鸟|niǎo',
    mountain: '山|shān',
    car: '车|chē',
    tree: '树|shù',
    heart: '爱心|àixīn',
  },
  cover: ['meadow', 'big:wave 38 93 74, small:wave 74 93 40'],
  pages: [
    ['sea', 'fish 34 74 46 bob', '大|dà 鱼。|yú'],
    ['sea', 'fish 30 70 40 bob, fish 76 82 13 bob', '小|xiǎo 鱼。|yú'],
    ['meadow', 'bird 32 62 40 hop, bird 74 90 13 hop', '大|dà 鸟，|niǎo 小|xiǎo 鸟。|niǎo'],
    ['field', 'mountain 34 88 66, mountain 80 90 22', '大|dà 山，|shān 小|xiǎo 山。|shān'],
    ['street', 'car 32 92 46 bob, car 80 92 16 bob', '大|dà 车，|chē 小|xiǎo 车。|chē'],
    ['wood', 'big:wave 50 93 76 bob', '大熊|dàxióng 很|hěn 大。|dà'],
    ['wood', 'small:wave 50 93 36 hop', '小熊|xiǎoxióng 很|hěn 小。|xiǎo'],
    [
      'sunset',
      'big:give 36 93 72 bob, small:cheer 66 93 38 hop, heart 62 36 16 float',
      'big: 我|wǒ 爱|ài 你，|nǐ 小熊！|xiǎoxióng',
    ],
    ['bedtime', 'big:hug 40 93 72 bob, small:hug 60 93 38, heart 76 40 14 float', 'small: 我|wǒ 也|yě 爱|ài 你！|nǐ'],
  ],
}

const NALI: RawBook = {
  id: 'nali',
  row: 'first',
  lang: 'zh',
  title: '小猫|xiǎomāo 在|zài 哪里？|nǎlǐ',
  colour: '#2f9a78',
  cast: {
    mia: { called: '小姑娘|xiǎo_gūniang', art: 'girl', voice: 'girl', wears: 'dress-yellow' },
    cat: { called: '小猫|xiǎomāo', art: 'cat', voice: 'small', wears: 'scarf-blue' },
  },
  called: {
    sheep: '羊|yáng',
    mountain: '山|shān',
    dog: '狗|gǒu',
    tree: '树|shù',
    fish: '鱼|yú',
    panda: '熊猫|xióngmāo',
    bus: '车|chē',
    hatcup: '帽子|màozi',
    hat: '帽子|màozi',
    question: '哪里|nǎlǐ',
  },
  cover: ['garden', 'mia:point 30 93 66, hatcup 74 94 34, question 74 44 16'],
  pages: [
    ['garden', 'mia:gasp 42 92 64 bob, question 76 54 22 float', 'mia: 小猫|xiǎomāo 在|zài 哪里？|nǎlǐ'],
    ['field', 'mountain 64 88 64, mia:point 18 94 50', 'mia: 在|zài 山上|shān_shang 吗？|ma'],
    ['field', 'mountain 64 88 64, sheep 64 34 20 hop, mia:stand 18 94 50', '不在。|bú_zài 这是|zhè_shì 羊。|yáng'],
    ['garden', 'tree 66 92 74, mia:point 18 94 50', 'mia: 在|zài 树下|shù_xià 吗？|ma'],
    ['garden', 'tree 66 92 74, dog:wave 66 97 36 hop, mia:stand 18 94 50', '不在。|bú_zài 这是|zhè_shì 狗。|gǒu'],
    ['river', 'mia:point 18 95 50', 'mia: 在|zài 水里|shuǐ_li 吗？|ma'],
    ['river', 'mia:stand 18 95 50, fish 62 78 24 hop', '不在。|bú_zài 这是|zhè_shì 鱼。|yú'],
    ['street', 'bus 62 92 50 bob, mia:point 16 94 48', 'mia: 在|zài 车上|chē_shang 吗？|ma'],
    [
      'street',
      'bus 66 92 46, panda:wave 36 95 48 hop, mia:stand 13 95 46',
      '不在。|bú_zài 这是|zhè_shì 熊猫。|xióngmāo',
    ],
    ['room', 'hatcup 62 94 44 shake, mia:point 20 94 52', 'mia: 在|zài 帽子里|màozi_li 吗？|ma'],
    ['room', 'cat:head 62 64 54 hop, hatcup 62 94 44, mia:cheer 20 94 52 hop', 'cat: 我|wǒ 在|zài 这里！|zhèlǐ'],
  ],
}

const WOHUI: RawBook = {
  id: 'wohui',
  row: 'first',
  lang: 'zh',
  title: '我|wǒ 会！|huì',
  colour: '#e08a2c',
  cast: {
    bear: { called: '小熊|xiǎoxióng', art: 'bear', voice: 'small', wears: 'shirt-red' },
    mama: { called: '大熊|dàxióng', art: 'bear', voice: 'kind', wears: 'apron-blue' },
    bird: { called: '鸟|niǎo', art: 'bird', voice: 'cheeky' },
    fish: { called: '鱼|yú', art: 'fish', voice: 'girl' },
    frog: { called: '青蛙|qīngwā', art: 'frog', voice: 'gruff' },
  },
  called: { mud: '泥|ní', splats: '泥|ní', heart: '爱心|àixīn', water: '水|shuǐ' },
  cover: ['meadow', 'bear:cheer 50 93 70'],
  pages: [
    ['meadow', 'bird 50 50 30 float', 'bird: 我|wǒ 会|huì 飞！|fēi'],
    ['meadow', 'bear:raise 50 93 66 hop', 'bear: 我|wǒ 不会|bú_huì 飞。|fēi'],
    ['river', 'fish 54 78 34 hop', 'fish: 我|wǒ 会|huì 游泳！|yóuyǒng'],
    ['river', 'bear:shy 22 95 56 shake, fish 66 80 22 bob', 'bear: 我|wǒ 不会|bú_huì 游泳。|yóuyǒng'],
    ['garden', 'frog:cheer 50 84 56 hop', 'frog: 我|wǒ 会|huì 跳！|tiào'],
    ['garden', 'mud 50 97 26, bear:droop 50 94 62 shake', 'bear: 我|wǒ 不会|bú_huì 跳。|tiào'],
    ['sunset', 'mama:give 34 93 72 bob, <bear:droop 70 93 46', 'mama: 小熊，|xiǎoxióng 你|nǐ 会|huì 什么？|shénme'],
    [
      'sunset',
      'mama:hug 40 93 72 bob, bear:hug 60 93 46 bob, heart 74 36 16 float',
      'bear: 我|wǒ 会|huì 抱抱！|bàobao',
    ],
    [
      'river',
      'mama:hug 20 95 54, bear:hug 35 95 38, frog:cheer 54 95 40 hop, bird 60 40 16 float, heart 34 34 13 float, fish 80 80 20 hop',
      '我们|wǒmen 都|dōu 会|huì 抱抱！|bàobao',
    ],
  ],
}

const CAIHONG: RawBook = {
  id: 'caihong',
  row: 'first',
  lang: 'zh',
  title: '彩虹|cǎihóng',
  colour: '#7a5cc9',
  cast: { mia: { called: '小姑娘|xiǎo_gūniang', art: 'girl', voice: 'girl', wears: 'dress-blue' } },
  called: {
    apple: '苹果|píngguǒ',
    sunflower: '花|huā',
    tree: '树|shù',
    grapes: '葡萄|pútao',
    raincloud: '雨|yǔ',
    sun: '太阳|tàiyáng',
    rainbow: '彩虹|cǎihóng',
    bird: '鸟|niǎo',
    heart: '爱心|àixīn',
  },
  cover: ['meadow', 'rainbow 50 62 56, mia:cheer 50 95 54'],
  pages: [
    ['garden', 'apple 64 88 46 bob, mia:point 22 94 52', '红|hóng 苹果，|píngguǒ 好看！|hǎokàn'],
    ['field', 'sunflower 62 92 56 sway, mia:point 20 94 52', '黄|huáng 花，|huā 好看！|hǎokàn'],
    ['garden', 'tree 64 92 74 sway, mia:point 20 94 52', '绿|lǜ 树，|shù 好看！|hǎokàn'],
    ['meadow', 'bird 70 40 20 float, mia:raise 34 94 58', '蓝|lán 天，|tiān 好看！|hǎokàn'],
    ['kitchen', 'grapes 64 88 44 bob, mia:point 22 94 52', '紫|zǐ 葡萄，|pútao 好看！|hǎokàn'],
    ['garden', 'raincloud 30 36 28 bob, raincloud 76 34 26 bob, mia:gasp 50 94 58 shake', '下雨|xiàyǔ 了！|le'],
    ['garden', 'sun 72 40 32 twinkle, mia:cheer 34 94 60 hop', '太阳|tàiyáng 出来|chūlái 了！|le'],
    ['meadow', 'rainbow 50 74 66 grow', '红，|hóng 黄，|huáng 绿，|lǜ 蓝，|lán 紫！|zǐ'],
    ['meadow', 'rainbow 50 60 52, mia:raise 50 95 50', 'mia: 彩虹|cǎihóng 真|zhēn 好看！|hǎokàn'],
    ['sunset', 'rainbow 50 56 46, mia:cheer 50 95 54 hop, heart 78 46 15 float', 'mia: 我|wǒ 爱|ài 彩虹！|cǎihóng'],
  ],
}

export const MANDARIN_READERS = [DAXIAO, NALI, WOHUI, CAIHONG]
