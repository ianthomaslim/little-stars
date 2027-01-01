/**
 * The songs of Sing Along. The tunes are old ones that belong to everybody, and so are the words, but for those that
 * were written for this app (the boat in Bahasa Indonesia, the stars and the nose in Mandarin, the ducklings).
 *
 * A line has its words and its notes. In the words a hyphen parts the syllables, and each syllable has one note; an
 * underscore behind a syllable gives it one note more. In front of a syllable, `+` lets one more friend come, `-`
 * sends one away, `~` lets somebody jump, and `*` means: clap, and do not sing.
 *
 * In the notes, 1 is do, 8 the do above it, 0 the ti below. A note is one beat: each `-` behind it makes it one beat
 * longer, `.` half as long, and `:` one and a half times as long. `r` is a rest.
 */
import type { EmojiId } from '../data/emoji'
import { zhClip } from '../data/chinese'
import { plain } from '../data/kalimat'
import type { Tongue } from './tongues'

export const SONG_IDS = [
  'twinkle',
  'farm',
  'bus',
  'ducklings',
  'boat',
  'spider',
  'bingo',
  'abc',
  'mary',
  'sheep',
  'jingle',
  'kakatua',
  'topi',
  'dayung',
  'tigers',
  'newyear',
  'nose',
  'stars',
] as const
export type SongId = (typeof SONG_IDS)[number]

/** What goes on behind the singers during a line. */
export type Mood = 'climb' | 'rain' | 'sun' | 'again' | 'wipers' | 'horn' | 'people' | 'baby' | 'croc' | 'dance'

type Written = { words: string; notes: string; sound?: string; mood?: Mood }
type Plan = {
  title: string
  tongue: Tongue
  cover: EmojiId
  colour: string
  /** Seconds to a beat. */
  beat: number
  /** Beats to a bar. */
  meter: number
  /** How many half steps do is above the middle C. */
  key: number
  /** The beats that are sung before the first bar. */
  from?: number
  verses: Written[][]
}

const sing = (words: string, notes: string, mood?: Mood): Written => ({ words, notes, ...(mood && { mood }) })
const chang = (words: string, sound: string, notes: string): Written => ({ words, sound, notes })

const A = '1 1 5 5 6 6 5-'
const B = '4 4 3 3 2 2 1-'
const C = '5 5 4 4 3 3 2-'

const WHEELS = '-2 1 1. 1. 1 3 5 3 1-'
const WIPERS = '-2 1. 1. 1. 1. 1 3 5 3 1-'
const ROUND = '2 0 -2- 5 3 1'
const TOWN = '2- -2: -2. 1--'
const bus = (line: string, notes: string, round: string, mood?: Mood): Written[] => [
  sing(line, notes, mood),
  sing(round, ROUND, mood),
  sing(line, notes, mood),
  sing('all through the town.', TOWN, mood),
]

const SAYS_O = 'E I E I O!'
const farm = (animal: string, sound: string, first: boolean, last: boolean): Written[] => {
  // "a cow", and "a moo moo here": a word of one syllable each.
  const says = `~${sound}`
  const a = /^[aeiou]/.test(sound) ? 'an' : 'a'
  return [
    ...(first ? [sing('Old Mac-Don-ald had a farm,', '1 1 1 -2 -1 -1 -2-'), sing(SAYS_O, '3 3 2 2 1--')] : []),
    sing(`and on that farm he had a +${animal},`, '-2 1 1 1 -2 -1 -1 -2-'),
    sing(SAYS_O, '3 3 2 2 1--'),
    sing(`With ${a} ${says} ${says} here, and ${a} ${says} ${says} there,`, '-2. -2. 1 1 1 -2. -2. 1 1 1-'),
    sing(
      `here ${a} ${says}, there ${a} ${says}, ev-ery-where ${a} ${says} ${says}!`,
      '1. 1. 1 1. 1. 1 1. 1. 1. 1. 1 1',
    ),
    sing('Old Mac-Don-ald had a farm,', '1 1 1 -2 -1 -1 -2-'),
    sing(SAYS_O, last ? '3 3 2 2 1---' : '3 3 2 2 1--'),
  ]
}

const LETTERS = ['B', 'I', 'N', 'G', 'O']
/** The first letters are clapped, one more in each verse. */
const bingo = (claps: number, last: boolean): Written[] => {
  const name = LETTERS.map((letter, i) => (i < claps ? `*${letter}` : letter)).join(' ')
  return [
    sing('There was a farm-er had a dog,', '-2 1 1 -2 -2 -1 -1 -2'),
    sing('and Bin-go was his name O.', '-2 1 1 2 2 3- 1-'),
    sing(`${name}!`, '3- 3- 4 4 4-'),
    sing(`${name}!`, '2- 2- 3 3 3-'),
    sing(`${name}!`, '1- 1- 2 2 2'),
    sing('And Bin-go was his name O!', last ? '1 0 -2 -1 0 1- 1-' : '1 0 -2 -1 0 1- 1'),
  ]
}

const PARROT = '5 5- 3 8- 3 2----'
const WINDOW = '3 4- 6 5- 4 3----'
const HAT_END = '8 7- 5 6- 7 8----'
const hat = (claps: 0 | 1 | 2): Written[] => {
  const topi = claps > 0 ? '*To-*pi' : 'To-pi'
  const bundar = claps > 1 ? '*bun-*dar' : 'bun-dar'
  const small = topi.replace('To', 'to')
  return [
    sing(`${topi} sa-ya ${bundar},`, PARROT),
    sing(`${bundar} ${small} sa-ya.`, WINDOW),
    sing(`Ka-lau ti-dak ${bundar},`, PARROT),
    sing(`bu-kan ${small} sa-ya!`, HAT_END),
  ]
}

const YEAR_A = '1. 1. 1 -2 3. 3. 3 1'
const YEAR_B = '1. 3. 5 5 4. 3. 2-'
const YEAR_C = '2. 3. 4 4 3. 2. 3 1'
const YEAR_D = '1. 3. 2 -2 0. 2. 1-'
const year = (): Written[] => [
  chang('+新-年 好 呀！ +新-年 好 呀！', 'xin1 nian2 hao3 ya1 xin1 nian2 hao3 ya1', YEAR_A),
  chang('祝-贺 大-家 新-年 好！', 'zhu4 he4 da4 jia1 xin1 nian2 hao3', YEAR_B),
  chang('我-们 唱 歌， 我-们 跳 舞，', 'wo3 men5 chang4 ge1 wo3 men5 tiao4 wu3', YEAR_C),
  chang('祝-贺 大-家 新-年 好！', 'zhu4 he4 da4 jia1 xin1 nian2 hao3', YEAR_D),
]

const BRIDGE = ['5: 6. 5 4 3 4 5-', '2 3 4- 3 4 5-', '5: 6. 5 4 3 4 5-', '2- 5- 3 1--']

const TIGERS: Written[] = [
  chang('两-只 老-虎， 两-只 老-虎，', 'liang3 zhi1 lao3 hu3 liang3 zhi1 lao3 hu3', '1 2 3 1 1 2 3 1'),
  chang('跑-得 快， 跑-得 快，', 'pao3 de5 kuai4 pao3 de5 kuai4', '3 4 5- 3 4 5-'),
  chang('一-只 没-有 耳-朵，', 'yi4 zhi1 mei2 you3 er3 duo5', '5. 6. 5. 4. 3 1'),
  chang('一-只 没-有 尾-巴，', 'yi4 zhi1 mei2 you3 wei3 ba5', '5. 6. 5. 4. 3 1'),
  chang('~真 奇-怪！ ~真 奇-怪！', 'zhen1 qi2 guai4 zhen1 qi2 guai4', '1 -2 1- 1 -2 1-'),
]

const PLANS: Record<SongId, Plan> = {
  twinkle: {
    title: 'Twinkle, Twinkle, Little Star',
    tongue: 'en',
    cover: 'star',
    colour: '#3b4a9e',
    beat: 0.56,
    meter: 4,
    key: 0,
    verses: [
      [
        sing('Twin-kle, twin-kle, lit-tle star,', A),
        sing('how I won-der what you are!', B),
        sing('Up a-bove the world so high,', C),
        sing('like a dia-mond in the sky.', C),
        sing('Twin-kle, twin-kle, lit-tle star,', A),
        sing('how I won-der what you are!', B),
      ],
      [
        sing('When the blaz-ing sun is gone,', A),
        sing('when he noth-ing shines up-on,', B),
        sing('then you show your lit-tle light,', C),
        sing('twin-kle, twin-kle, all the night.', C),
        sing('Twin-kle, twin-kle, lit-tle star,', A),
        sing('how I won-der what you are!', B),
      ],
    ],
  },
  farm: {
    title: 'Old MacDonald Had a Farm',
    tongue: 'en',
    cover: 'cow',
    colour: '#c9573a',
    beat: 0.37,
    meter: 4,
    key: 5,
    verses: [
      farm('cow', 'moo', true, false),
      farm('duck', 'quack', false, false),
      farm('pig', 'oink', false, false),
      farm('sheep', 'baa', false, true),
    ],
  },
  bus: {
    title: 'The Wheels on the Bus',
    tongue: 'en',
    cover: 'bus',
    colour: '#e08a1e',
    beat: 0.38,
    meter: 4,
    key: 5,
    from: 1,
    verses: [
      bus('The wheels on the bus go round and round,', WHEELS, 'round and round, round and round.'),
      bus(
        'The wip-ers on the bus go swish, swish, swish,',
        WIPERS,
        'swish, swish, swish, swish, swish, swish.',
        'wipers',
      ),
      bus('The horn on the bus goes beep, beep, beep,', WHEELS, 'beep, beep, beep, beep, beep, beep.', 'horn'),
      bus('The peo-ple on the bus go up and down,', WIPERS, 'up and down, up and down.', 'people'),
      bus('The ba-by on the bus goes wah, wah, wah,', WIPERS, 'wah, wah, wah, wah, wah, wah.', 'baby'),
    ],
  },
  ducklings: {
    title: 'Ten Little Ducklings',
    tongue: 'en',
    cover: 'duck',
    colour: '#2f9e8f',
    beat: 0.5,
    meter: 4,
    key: 0,
    verses: [
      [
        sing('+One lit-tle, +two lit-tle, +three lit-tle duck-lings,', '1 1. 1. 1 1. 1. 3 5. 5. 3 1'),
        sing('+four lit-tle, +five lit-tle, +six lit-tle duck-lings,', '2 2. 2. 2 2. 2. 0 2. 2. 0 -2'),
        sing('+sev-en lit-tle, +eight lit-tle, +nine lit-tle duck-lings,', '1. 1. 1. 1. 1 1. 1. 3 5. 5. 3 1'),
        sing('+ten lit-tle duck-lings swim!', '5 4. 4. 3 2 1---'),
      ],
      [
        sing('Ten lit-tle, -nine lit-tle, -eight lit-tle duck-lings,', '1 1. 1. 1 1. 1. 3 5. 5. 3 1'),
        sing('-sev-en lit-tle, -six lit-tle, -five lit-tle duck-lings,', '2. 2. 2. 2. 2 2. 2. 0 2. 2. 0 -2'),
        sing('-four lit-tle, -three lit-tle, -two lit-tle duck-lings,', '1 1. 1. 1 1. 1. 3 5. 5. 3 1'),
        sing('-one lit-tle duck-ling swims!', '5 4. 4. 3 2 1---'),
      ],
    ],
  },
  boat: {
    title: 'Row, Row, Row Your Boat',
    tongue: 'en',
    cover: 'rowing',
    colour: '#2f7fd0',
    beat: 0.23,
    meter: 6,
    key: 0,
    verses: [
      [
        sing('Row, row, row your boat,', '1-- 1-- 1- 2 3--'),
        sing('gent-ly down the stream.', '3- 2 3- 4 5-----'),
        sing('Mer-ri-ly, mer-ri-ly, mer-ri-ly, mer-ri-ly,', '8 8 8 5 5 5 3 3 3 1 1 1'),
        sing('life is but a dream.', '5- 4 3- 2 1-----'),
      ],
      [
        sing('Row, row, row your boat,', '1-- 1-- 1- 2 3--'),
        sing('gent-ly down the stream.', '3- 2 3- 4 5-----'),
        sing('If you see a croc-o-dile,', '8- 8 5- 5 3- 3 1--', 'croc'),
        sing('don’t for-get to scream!', '5- 4 3- 2 1-----', 'croc'),
      ],
    ],
  },
  spider: {
    title: 'Itsy Bitsy Spider',
    tongue: 'en',
    cover: 'spider',
    colour: '#8fd0a0',
    beat: 0.21,
    meter: 6,
    key: 5,
    from: 1,
    verses: [
      [
        sing(
          'The it-sy bit-sy spi-der climbed up the wa-ter spout.',
          '-2 1- 1 1- 2 3-- 3- 3 2- 1 2- 3 1-----',
          'climb',
        ),
        sing('Down came the rain and washed the spi-der out.', '3-- 3- 4 5-- 5-- 4- 3 4- 5 3-----', 'rain'),
        sing('Out came the sun and dried up all the rain,', '1-- 1- 2 3-- 3-- 2- 1 2- 3 1--', 'sun'),
        sing(
          'and the it-sy bit-sy spi-der climbed up the spout a-gain.',
          '0- 0 1- 1 1- 2 3-- 3- 3 2- 1 2- 3 1----',
          'again',
        ),
      ],
    ],
  },
  bingo: {
    title: 'Bingo',
    tongue: 'en',
    cover: 'dog',
    colour: '#3f8f4e',
    beat: 0.33,
    meter: 4,
    key: 3,
    from: 1,
    verses: [0, 1, 2, 3, 5].map((claps) => bingo(claps, claps === 5)),
  },
  abc: {
    title: 'The Alphabet Song',
    tongue: 'en',
    cover: 'pencil',
    colour: '#d5487b',
    beat: 0.55,
    meter: 4,
    key: 0,
    verses: [
      [
        sing('A B C D E F G', A),
        sing('H I J K L M N O P', '4 4 3 3 2. 2. 2. 2. 1-'),
        sing('Q R S T U V', '5 5 4- 3 3 2-'),
        sing('W__ X Y and Z', '5. 5. 5 4- 3 3 2-'),
        sing('Now I know my A B Cs.', A),
        sing('Next time, won’t you sing with me?', B),
      ],
    ],
  },
  mary: {
    title: 'Mary Had a Little Lamb',
    tongue: 'en',
    cover: 'sheep',
    colour: '#4fa35a',
    beat: 0.44,
    meter: 4,
    key: 3,
    verses: [
      [
        sing('Ma-ry had a lit-tle lamb,', '3 2 1 2 3 3 3-'),
        sing('lit-tle lamb, lit-tle lamb.', '2 2 2- 3 5 5-'),
        sing('Ma-ry had a lit-tle lamb,', '3 2 1 2 3 3 3'),
        sing('its fleece was white as snow.', '3 2 2 3 2 1---'),
      ],
      [
        sing('Ev-ery-where that Ma-ry went,', '3 2 1 2 3 3 3-'),
        sing('Ma-ry went, Ma-ry went,', '2 2 2- 3 5 5-'),
        sing('ev-ery-where that Ma-ry went,', '3 2 1 2 3 3 3'),
        sing('the lamb was sure to go.', '3 2 2 3 2 1---'),
      ],
    ],
  },
  sheep: {
    title: 'Baa, Baa, Black Sheep',
    tongue: 'en',
    cover: 'yarn',
    colour: '#5b6690',
    beat: 0.5,
    meter: 4,
    key: 2,
    verses: [
      [
        sing('Baa, baa, black sheep,', '1 1 5 5'),
        sing('have you an-y wool?', '6. 7. 8. 6. 5-'),
        sing('Yes, sir, yes, sir,', '4 4 3 3'),
        sing('three bags full.', '2 2 1-'),
        sing('+One for the mas-ter,', '5 5. 5. 4 4.'),
        sing('and +one for the dame,', '4. 3 3. 3. 2:'),
        sing('and +one for the lit-tle boy', '2. 5 5. 5. 4. 5. 6.'),
        sing('who lives down the lane.', '4. 3 2. 2. 1-'),
      ],
    ],
  },
  jingle: {
    title: 'Jingle Bells',
    tongue: 'en',
    cover: 'bell',
    colour: '#3f7fc0',
    beat: 0.34,
    meter: 4,
    key: 3,
    verses: [
      [
        sing('Jin-gle bells, jin-gle bells,', '3 3 3- 3 3 3-'),
        sing('jin-gle all the way!', '3 5 1: 2. 3---'),
        sing('Oh, what fun it is to ride', '4 4 4: 4. 4 3 3'),
        sing('in a one horse o-pen sleigh! Hey!', '3. 3. 3 2 2 3 2- 5-'),
        sing('Jin-gle bells, jin-gle bells,', '3 3 3- 3 3 3-'),
        sing('jin-gle all the way!', '3 5 1: 2. 3---'),
        sing('Oh, what fun it is to ride', '4 4 4: 4. 4 3 3'),
        sing('in a one horse o-pen sleigh!', '3. 3. 5 5 4 2 1---'),
      ],
    ],
  },
  kakatua: {
    title: 'Burung Kakatua',
    tongue: 'id',
    cover: 'parrot',
    colour: '#d9742b',
    beat: 0.38,
    meter: 3,
    key: 0,
    from: 1,
    verses: [
      [
        sing('Bu-rung ka-ka-tu-a', PARROT),
        sing('hing-gap di jen-de-la.', WINDOW),
        sing('Ne-nek su-dah tu-a,', PARROT),
        sing('gi-gi-nya ting-gal du-a!', '8 7 7 5 6- 7 8----'),
        sing('Tek-dung, tek-dung, tek-dung, la la la!', '5 3- 5 3- 5 6 6 6 6-', 'dance'),
        sing('Tek-dung, tek-dung, tek-dung, la la la!', '4 2- 4 2- 4 5 5 5 5-', 'dance'),
        sing('Tek-dung, tek-dung, tek-dung, la la la!', '5 3- 5 3- 5 6 6 6 9-', 'dance'),
        sing('Bu-rung ka-ka-tu-a!', HAT_END, 'dance'),
      ],
    ],
  },
  topi: {
    title: 'Topi Saya Bundar',
    tongue: 'id',
    cover: 'hat',
    colour: '#a8557a',
    beat: 0.38,
    meter: 3,
    key: 0,
    from: 1,
    verses: [hat(0), hat(1), hat(2)],
  },
  dayung: {
    title: 'Ayo Dayunglah',
    tongue: 'id',
    cover: 'canoe',
    colour: '#1f93a8',
    beat: 0.24,
    meter: 6,
    key: 0,
    verses: [
      [
        sing('A-yo da-yung-lah', '1-- 1-- 1- 2 3--'),
        sing('di su-ngai bi-ru.', '3- 2 3- 4 5-----'),
        sing('Gem-bi-ra, gem-bi-ra, gem-bi-ra, gem-bi-ra,', '8 8 8 5 5 5 3 3 3 1 1 1'),
        sing('ber-sa-ma i-bu!', '5- 4 3- 2 1-----'),
      ],
      [
        sing('A-yo da-yung-lah', '1-- 1-- 1- 2 3--'),
        sing('di su-ngai bi-ru.', '3- 2 3- 4 5-----'),
        sing('Ka-lau a-da bu-a-ya,', '8- 8 5- 5 3- 3 1--', 'croc'),
        sing('ka-ta-kan ha-lo!', '5- 4 3- 2 1-----', 'croc'),
      ],
    ],
  },
  tigers: {
    title: '两只老虎',
    tongue: 'zh',
    cover: 'tiger',
    colour: '#d98a14',
    beat: 0.46,
    meter: 4,
    key: 3,
    verses: [TIGERS, TIGERS],
  },
  newyear: {
    title: '新年好',
    tongue: 'zh',
    cover: 'lantern',
    colour: '#f2b632',
    beat: 0.44,
    meter: 3,
    key: 3,
    verses: [year(), year()],
  },
  nose: {
    title: '小鼻子',
    tongue: 'zh',
    cover: 'nose',
    colour: '#8a5bc7',
    beat: 0.46,
    meter: 4,
    key: 0,
    verses: [
      [
        chang('眼-睛 耳-朵 小 鼻-子，', 'yan3 jing5 er3 duo5 xiao3 bi2 zi5', BRIDGE[0]),
        chang('小 鼻-子， 小 鼻-子，', 'xiao3 bi2 zi5 xiao3 bi2 zi5', BRIDGE[1]),
        chang('小 手 小 脚 摇 一 摇，', 'xiao3 shou3 xiao3 jiao3 yao2 yi4 yao2', BRIDGE[2]),
        chang('真 好 玩 呀！', 'zhen1 hao3 wan2 ya1', BRIDGE[3]),
      ],
      [
        chang('小 手 小 脚 大 肚-子，', 'xiao3 shou3 xiao3 jiao3 da4 du4 zi5', BRIDGE[0]),
        chang('大 肚-子， 大 肚-子，', 'da4 du4 zi5 da4 du4 zi5', BRIDGE[1]),
        chang('点-点 头 呀 转 一 转，', 'dian3 dian3 tou2 ya1 zhuan4 yi2 zhuan4', BRIDGE[2]),
        chang('真 好 玩 呀！', 'zhen1 hao3 wan2 ya1', BRIDGE[3]),
      ],
    ],
  },
  stars: {
    title: '数星星',
    tongue: 'zh',
    cover: 'glowstar',
    colour: '#27306f',
    beat: 0.56,
    meter: 4,
    key: 0,
    verses: [
      [
        chang('+一 +二 +三 +四 +五 +六 +七，', 'yi1 er4 san1 si4 wu3 liu4 qi1', A),
        chang('天-上 星-星 在 哪-里？', 'tian1 shang4 xing1 xing5 zai4 na3 li3', B),
        chang('红-的 黄-的 亮 晶-晶，', 'hong2 de5 huang2 de5 liang4 jing1 jing1', C),
        chang('大-的 小-的 看-着 你。', 'da4 de5 xiao3 de5 kan4 zhe5 ni3', C),
        chang('~一 ~二 ~三 ~四 ~五 ~六 ~七，', 'yi1 er4 san1 si4 wu3 liu4 qi1', A),
        chang('天-上 星-星 在 这-里！', 'tian1 shang4 xing1 xing5 zai4 zhe4 li3', B),
      ],
    ],
  },
}

// ------------------------------------------------------------------- read

export type Cue = 'come' | 'go' | 'jump' | 'clap'
export type Syllable = { text: string; cue: Cue | null; notes: number; sound: string }
/** Syllables that are written together. */
export type Word = Syllable[]
export type SungLine = {
  verse: number
  words: Word[]
  mood: Mood | null
  /** As it is written, without the marks. */
  text: string
  /** How it is said, for Mandarin. */
  sound: string
}
/** A note, in beats from the first one. `line` and `syllable` say where it stands in the words. */
export type Sung = { at: number; beats: number; step: number; line: number; syllable: number; cue: Cue | null }
export type Song = Omit<Plan, 'verses' | 'from'> & {
  id: SongId
  lines: SungLine[]
  notes: Sung[]
  /** When each line begins. */
  starts: number[]
  from: number
  beats: number
  /** What goes along with each bar: the lowest note and the other two. */
  chords: Chord[]
}

const CUES: Record<string, Cue> = { '+': 'come', '-': 'go', '~': 'jump', '*': 'clap' }

function wordsOf({ words, sound }: Written): Word[] {
  const sounds = (sound ?? '').split(' ')
  let n = 0
  return words.split(' ').map((word) => {
    // A mark in front of the word, or behind the hyphen.
    const parts = word.replace(/^-/, '\u0000').split('-')
    return parts.map((part) => {
      const raw = part.replace('\u0000', '-')
      const cue = CUES[raw[0]] ?? null
      const text = cue ? raw.slice(1) : raw
      const more = /_+/.exec(text)?.[0].length ?? 0
      return { text: text.replaceAll('_', ''), cue, notes: 1 + more, sound: sounds[n++] ?? '' }
    })
  })
}

/** How many beats a note is: see at the top. */
export function beatsOf(marks: string): number {
  let beats = 1
  for (const mark of marks) beats = mark === '-' ? beats + 1 : mark === ':' ? beats * 1.5 : beats * 0.5
  return beats
}

/** do, re, mi ... in half steps. */
const SCALE = [0, 2, 4, 5, 7, 9, 11]
const halves = (step: number): number => Math.floor((step - 1) / 7) * 12 + SCALE[(((step - 1) % 7) + 7) % 7]
export const pitchOf = (key: number, step: number): number => 261.63 * 2 ** ((halves(step) + key) / 12)

export type Chord = readonly [root: number, third: number, fifth: number]
/** The three chords that nearly every nursery rhyme gets along with. */
const CHORDS: readonly Chord[] = [
  [1, 3, 5],
  [4, 6, 1],
  [5, 7, 2],
]
const degree = (step: number): number => ((((step - 1) % 7) + 7) % 7) + 1

/** For each bar the chord that goes best with what is sung in it. */
function chordsFor(notes: readonly Sung[], from: number, meter: number, beats: number): Chord[] {
  const bars = Math.ceil((beats - from) / meter)
  return Array.from({ length: bars }, (_, bar) => {
    if (bar === bars - 1) return CHORDS[0]
    const begins = from + bar * meter
    const fits = CHORDS.map((chord, i) => {
      // At home whenever there is a choice.
      let fit = i === 0 ? 0.3 : 0
      for (const { at, beats: long, step } of notes) {
        const inside = Math.min(at + long, begins + meter) - Math.max(at, begins)
        if (inside <= 0) continue
        const weight = inside * (Math.abs(at - begins) < 0.01 ? 2 : 1)
        fit += chord.includes(degree(step)) ? weight : -weight
      }
      return fit
    })
    return CHORDS[fits.indexOf(Math.max(...fits))]
  })
}

function read(id: SongId): Song {
  const { verses, from = 0, ...plan } = PLANS[id]
  const lines: SungLine[] = []
  const notes: Sung[] = []
  const starts: number[] = []
  let at = 0
  verses.forEach((verse, v) => {
    for (const written of verse) {
      const words = wordsOf(written)
      const syllables = words.flat()
      const line = lines.length
      lines.push({
        verse: v,
        words,
        mood: written.mood ?? null,
        text: words.map((word) => word.map(({ text }) => text).join('')).join(plan.tongue === 'zh' ? '' : ' '),
        sound: written.sound ?? '',
      })
      starts.push(at)
      let syllable = 0
      let left = syllables[0].notes
      let fresh = true
      for (const token of written.notes.split(' ')) {
        const [, step, marks] = /^(r|-?\d+)([-.:,]*)$/.exec(token)!
        const beats = beatsOf(marks)
        if (step !== 'r') {
          notes.push({
            at,
            beats,
            step: Number(step),
            line,
            syllable,
            cue: fresh ? (syllables[syllable]?.cue ?? null) : null,
          })
          fresh = --left <= 0
          if (fresh) left = syllables[++syllable]?.notes ?? 0
        }
        at += beats
      }
      if (syllable !== syllables.length)
        throw new Error(`${id}: "${written.words}" has ${syllables.length} syllables, and notes for ${syllable}`)
    }
  })
  return { ...plan, id, lines, notes, starts, from, beats: at, chords: chordsFor(notes, from, plan.meter, at) }
}

const made = new Map<SongId, Song>()
export function songOf(id: SongId): Song {
  let song = made.get(id)
  if (!song) made.set(id, (song = read(id)))
  return song
}
export const titleOf = (id: SongId): string => PLANS[id].title
export const sleeveOf = (id: SongId): Pick<Plan, 'title' | 'tongue' | 'cover' | 'colour'> => PLANS[id]
export const isSong = (id: unknown): id is SongId => (SONG_IDS as readonly unknown[]).includes(id)

/** The line that is sung at a beat. The next one is there a moment before it begins. */
export function lineAt({ starts }: Song, beat: number): number {
  let line = 0
  while (line + 1 < starts.length && beat >= starts[line + 1] - 0.3) line++
  return line
}

/** What has happened on the stage until a beat. */
export type Standing = {
  line: number
  /** The note that is sung, or -1 before the first. */
  note: number
  verse: number
  mood: Mood | null
  /** How many have come, less those who have left. */
  come: number
  /** How often somebody has jumped. */
  jumps: number
}
export function standingAt(song: Song, beat: number): Standing {
  let note = -1
  let come = 0
  let jumps = 0
  while (note + 1 < song.notes.length && song.notes[note + 1].at <= beat + 0.02) {
    const { cue } = song.notes[++note]
    if (cue === 'come') come++
    if (cue === 'go') come--
    if (cue === 'jump') jumps++
  }
  const line = lineAt(song, beat)
  return { line, note, verse: song.lines[line].verse, mood: song.lines[line].mood, come, jumps }
}

// ------------------------------------------------------------------- said aloud

/** A line that is claped in part is read with all its words. */
export const clipOf = ({ text, sound }: SungLine, tongue: 'id' | 'zh'): string =>
  tongue === 'id' ? `d-${plain(text)}` : zhClip(sound.replaceAll(' ', ''))

/** What a grown-up's ear has to hear of the songs that are not in English. */
export const SONG_CLIPS: readonly { clip: string; tongue: 'id' | 'zh'; text: string }[] = [
  ...new Map(
    SONG_IDS.flatMap((id) => {
      const { lines, tongue } = songOf(id)
      if (tongue === 'en') return []
      return lines.map(
        (line) => [clipOf(line, tongue), { clip: clipOf(line, tongue), tongue, text: line.text }] as const,
      )
    }),
  ).values(),
]
/** And of those that are. */
export const SONG_WORDS: readonly string[] = [
  ...new Set(
    SONG_IDS.flatMap((id) =>
      PLANS[id].tongue === 'en' ? [`${PLANS[id].title}!`, ...songOf(id).lines.map(({ text }) => text)] : [],
    ),
  ),
]
