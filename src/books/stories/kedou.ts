import type { RawBook } from '../book'

/** A story of our own about what tadpoles turn into: they want to sing up on the leaf, and have to grow first. */
export const KEDOU: RawBook = {
  id: 'kedou',
  lang: 'zh',
  title: '小蝌蚪|xiǎo_kēdǒu 长大|zhǎngdà 了|le',
  colour: '#3a95b8',
  cast: {
    kedou: { called: '小蝌蚪|xiǎo_kēdǒu', art: 'kedou', voice: 'small' },
    duck: { called: '鸭子|yāzi', art: 'duckbowed', voice: 'cheeky' },
    fish: { called: '金鱼|jīnyú', art: 'goldfish', voice: 'girl' },
    turtle: { called: '乌龟|wūguī', art: 'oldturtle', voice: 'old' },
    mama: { called: '青蛙|qīngwā', art: 'frog', voice: 'kind' },
  },
  called: {
    bubbles: '泡泡|pàopao',
    lilypad: '叶子|yèzi',
    lotus: '花|huā',
    songnotes: '歌|gē',
    heart: '爱心|àixīn',
  },
  cover: ['pond', 'lotus 20 36 12, lilypad 76 63.5 34, kedou:four 46 88 52'],
  pages: [
    [
      'pond',
      'lotus 84 36 12, lilypad 24 60.5 30, kedou:glad 50 86 40 bob',
      '春天|chūntiān 来了。|lái_le',
      '水里|shuǐ_li 有|yǒu 很多|hěn_duō 小蝌蚪。|xiǎo_kēdǒu',
    ],
    [
      'pond',
      'lilypad 78 56 25, mama:sit 78 36.5 27 bob, songnotes 60 22 16 float, kedou 32 86 38 bob',
      '呱！|guā 呱！|guā 呱！|guā',
      'kedou: 谁|shéi 在|zài 唱歌？|chànggē',
    ],
    [
      'pond',
      'lilypad 72 65.5 36, mama:cheer 72 37 38 bob, kedou:glad 32 86 42 bob',
      'mama: 我|wǒ 是|shì 青蛙。|qīngwā 你们|nǐmen 上来，|shànglái 一起|yìqǐ 唱歌|chànggē 吧！|ba',
    ],
    [
      'pond',
      'lilypad 72 65.5 36, mama:sit 72 37 38, kedou 32 80 42 hop',
      'kedou: 叶子|yèzi 太|tài 高|gāo 了！|le 我们|wǒmen 没有|méiyǒu 腿！|tuǐ',
      'mama: 慢慢|mànmàn 来。|lái 你们|nǐmen 会|huì 长大。|zhǎngdà',
    ],
    [
      'pond',
      '<duck 72 50 40 bob, kedou:glad 32 78 36 bob',
      '小蝌蚪|xiǎo_kēdǒu 和|hé 鸭子|yāzi 一起|yìqǐ 游泳。|yóuyǒng',
      'duck: 你们|nǐmen 游得|yóu_de 真|zhēn 快！|kuài',
    ],
    [
      'pond',
      '<fish 76 84 38 bob, kedou:glad 31 88 36 bob, bubbles 55 54 26 float',
      '小蝌蚪|xiǎo_kēdǒu 和|hé 金鱼|jīnyú 一起|yìqǐ 吹|chuī 泡泡。|pàopao',
      'fish: 看！|kàn 好|hǎo 大|dà 的|de 泡泡！|pàopao',
    ],
    [
      'pond',
      'lilypad 80 56 25, mama:sit 80 36.5 27, kedou:two 47 92 56 bob',
      '小蝌蚪|xiǎo_kēdǒu 长大|zhǎngdà 了。|le',
      'kedou: 看！|kàn 我们|wǒmen 有|yǒu 两条|liǎng_tiáo 腿|tuǐ 了！|le',
    ],
    [
      'pond',
      '<turtle 74 80 38 bob, kedou:two 31 88 44 bob',
      'kedou: 可是|kěshì 叶子|yèzi 还是|háishi 太|tài 高！|gāo',
      'turtle: 别|bié 着急，|zháojí 慢慢|mànmàn 来。|lái',
    ],
    [
      'pond',
      'lilypad 80 56 25, mama:sit 80 36.5 27, kedou:four 47 92 56 bob',
      'kedou: 看！|kàn 我们|wǒmen 有|yǒu 四条|sì_tiáo 腿|tuǐ 了！|le',
    ],
    [
      'pond',
      'lilypad 76 65.5 36, mama:cheer 76 37 36 hop, kedou:four 36 74 54 hop',
      'mama: 来！|lái 一，|yī 二，|èr 三，|sān 跳！|tiào',
    ],
    [
      'pond',
      'lilypad 78 64.5 35, mama:cheer 78 37 42 bob, kedou:frogs 31 86 90 hop, heart 56 24 12 float',
      '小蝌蚪|xiǎo_kēdǒu 变成|biànchéng 了|le 小|xiǎo 青蛙！|qīngwā',
      'kedou: 我们|wǒmen 上来|shànglái 了！|le',
    ],
    [
      'pond',
      'lilypad 78 64.5 35, mama:sit 78 37 42 bob, kedou:frogs 31 86 90, songnotes 58 13 14 float, lotus 92 50 11',
      '呱！|guā 呱！|guā 呱！|guā',
      'mama: 我的|wǒ_de 小|xiǎo 青蛙，|qīngwā 你们|nǐmen 唱得|chàng_de 真|zhēn 好！|hǎo',
    ],
  ],
}
