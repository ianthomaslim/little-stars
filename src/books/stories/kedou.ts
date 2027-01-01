import type { RawBook } from '../book'

/** After the story every child in China knows: tadpoles look for their mother. In a few simple words of Mandarin. */
export const KEDOU: RawBook = {
  id: 'kedou',
  lang: 'zh',
  title: '小蝌蚪|xiǎo_kēdǒu 找|zhǎo 妈妈|māma',
  colour: '#3a95b8',
  cast: {
    kedou: { called: '小蝌蚪|xiǎo_kēdǒu', art: 'kedou', voice: 'small' },
    duck: { called: '鸭子|yāzi', art: 'duckbowed', voice: 'cheeky' },
    fish: { called: '金鱼|jīnyú', art: 'goldfish', voice: 'girl' },
    turtle: { called: '乌龟|wūguī', art: 'oldturtle', voice: 'old' },
    mama: { called: '青蛙|qīngwā', art: 'frog', voice: 'kind' },
  },
  called: {
    motherduckswim: '鸭子|yāzi',
    ducklingswim: '小|xiǎo 鸭子|yāzi',
    lilypad: '叶子|yèzi',
    lotus: '花|huā',
    songnotes: '歌|gē',
    heart: '爱|ài',
  },
  cover: ['pond', 'lotus 20 36 12, lilypad 76 63.5 34, kedou:glad 48 86 44'],
  pages: [
    [
      'pond',
      'lotus 84 36 12, lilypad 24 60.5 30, kedou:glad 50 86 40 bob',
      '春天|chūntiān 来了。|lái_le',
      '水里|shuǐ_li 有|yǒu 很多|hěn_duō 小蝌蚪。|xiǎo_kēdǒu',
    ],
    [
      'pond',
      'motherduckswim 72 42 30, ducklingswim 48 40 15, ducklingswim 32 40 15, kedou 44 86 38 bob',
      'kedou: 我们的|wǒmen_de 妈妈|māma 在|zài 哪里？|nǎlǐ',
      '小蝌蚪|xiǎo_kēdǒu 去|qù 找|zhǎo 妈妈。|māma',
    ],
    [
      'pond',
      '<duck 72 50 40 bob, kedou 32 78 36 bob',
      'kedou: 你|nǐ 是|shì 我们的|wǒmen_de 妈妈|māma 吗？|ma',
      'duck: 不是。|bú_shì 我|wǒ 是|shì 鸭子。|yāzi',
      'duck: 你们的|nǐmen_de 妈妈|māma 有|yǒu 大|dà 眼睛。|yǎnjing',
    ],
    [
      'pond',
      '<fish 76 78 38 bob, kedou 31 82 36 bob',
      'kedou: 你|nǐ 有|yǒu 大|dà 眼睛！|yǎnjing 你|nǐ 是|shì 我们的|wǒmen_de 妈妈|māma 吗？|ma',
      'fish: 不是。|bú_shì 我|wǒ 是|shì 金鱼。|jīnyú',
      'fish: 你们的|nǐmen_de 妈妈|māma 有|yǒu 四条|sì_tiáo 腿。|tuǐ',
    ],
    [
      'pond',
      '<turtle 74 80 38 bob, kedou 31 86 35 bob',
      'kedou: 你|nǐ 有|yǒu 四条|sì_tiáo 腿！|tuǐ 你|nǐ 是|shì 我们的|wǒmen_de 妈妈|māma 吗？|ma',
      'turtle: 不是。|bú_shì 我|wǒ 是|shì 乌龟。|wūguī',
      'turtle: 你们的|nǐmen_de 妈妈|māma 会|huì 唱歌。|chànggē',
    ],
    [
      'pond',
      'lilypad 78 56 25, mama:sit 78 36.5 27 bob, songnotes 60 22 16 float, kedou 32 86 38 bob',
      '呱！|guā 呱！|guā 呱！|guā',
      'kedou: 谁|shéi 在|zài 唱歌？|chànggē',
    ],
    [
      'pond',
      'lilypad 72 65.5 36, mama:sit 72 37 38, kedou 36 86 42 hop',
      'kedou: 你|nǐ 有|yǒu 大|dà 眼睛！|yǎnjing 你|nǐ 有|yǒu 四条|sì_tiáo 腿！|tuǐ 你|nǐ 会|huì 唱歌！|chànggē',
      'kedou: 你|nǐ 是|shì 我们的|wǒmen_de 妈妈|māma 吗？|ma',
    ],
    [
      'pond',
      'mama:cheer 72 92 54 bob, kedou:glad 33 82 38 bob, heart 54 54 11 float',
      'mama: 是的！|shì_de 我|wǒ 是|shì 你们的|nǐmen_de 妈妈！|māma',
      'kedou: 我们|wǒmen 找到|zhǎodào 妈妈|māma 了！|le',
    ],
    [
      'pond',
      'mama:stand 74 92 54 bob, kedou 32 82 40 bob',
      'kedou: 妈妈，|māma 我们|wǒmen 没有|méiyǒu 腿。|tuǐ',
      'mama: 你们|nǐmen 会|huì 长大，|zhǎngdà 也|yě 会|huì 有|yǒu 腿。|tuǐ',
    ],
    [
      'pond',
      'lilypad 80 56 25, mama:sit 80 36.5 27, kedou:two 47 92 56 bob',
      '小蝌蚪|xiǎo_kēdǒu 长大|zhǎngdà 了。|le',
      'kedou: 看！|kàn 我们|wǒmen 有|yǒu 两条|liǎng_tiáo 腿|tuǐ 了！|le',
    ],
    [
      'pond',
      'lilypad 80 56 25, mama:sit 80 36.5 27, kedou:four 47 92 56 bob',
      'kedou: 看！|kàn 我们|wǒmen 有|yǒu 四条|sì_tiáo 腿|tuǐ 了！|le',
    ],
    [
      'pond',
      'lilypad 78 64.5 35, mama:sit 78 37 42 bob, kedou:frogs 31 86 90, songnotes 58 13 14 float',
      '小蝌蚪|xiǎo_kēdǒu 变成|biànchéng 了|le 小|xiǎo 青蛙！|qīngwā',
      'kedou: 妈妈，|māma 我们|wǒmen 会|huì 唱歌|chànggē 了！|le',
      '呱！|guā 呱！|guā 呱！|guā',
    ],
  ],
}
