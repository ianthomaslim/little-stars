/** What the friends say while they are dressed, in three languages. The recordings are made from these lists. */
import { kataClip } from '../data/bahasa'
import type { Line } from '../lib/clips'
import type { Colour, ThingId, Weather } from './dressup'
import { clipOf, clipsOf, said, type Said, type Tongue } from './tongues'
import { MIRROR_SAYS } from './words'

export const THING_NAMES: Record<ThingId, Said> = {
  sunhat: said('A sun hat!', 'Topi pantai!', '太阳帽！', 'tai4 yang2 mao4'),
  woolly: said('A woolly hat!', 'Topi wol!', '毛线帽！', 'mao2 xian4 mao4'),
  crown: said('A crown!', 'Mahkota!', '皇冠！', 'huang2 guan1'),
  wreath: said('A flower crown!', 'Mahkota bunga!', '花环！', 'hua1 huan2'),
  party: said('A party hat!', 'Topi pesta!', '派对帽！', 'pai4 dui4 mao4'),
  helmet: said('A helmet!', 'Helm!', '头盔！', 'tou2 kui1'),
  bow: said('A bow!', 'Pita besar!', '蝴蝶结！', 'hu2 die2 jie2'),
  straw: said('A straw hat!', 'Topi jerami!', '草帽！', 'cao3 mao4'),
  chef: said("A chef's hat!", 'Topi koki!', '厨师帽！', 'chu2 shi1 mao4'),
  muffs: said('Earmuffs!', 'Penutup telinga!', '耳罩！', 'er3 zhao4'),
  hijab: said('A hijab!', 'Jilbab!', '头巾！', 'tou2 jin1'),
  peci: said('A peci!', 'Peci!', '宋谷帽！', 'song4 gu3 mao4'),
  tshirt: said('A T-shirt!', 'Kaus!', '短袖衫！', 'duan3 xiu4 shan1'),
  jumper: said('A jumper!', 'Sweter!', '毛衣！', 'mao2 yi1'),
  batik: said('A batik shirt!', 'Kemeja batik!', '蜡染衬衫！', 'la4 ran3 chen4 shan1'),
  football: said('A football shirt!', 'Kaus bola!', '足球衣！', 'zu2 qiu2 yi1'),
  trousers: said('Trousers!', 'Celana!', '裤子！', 'ku4 zi5'),
  skirt: said('A skirt!', 'Rok!', '裙子！', 'qun2 zi5'),
  overalls: said('Overalls!', 'Celana kodok!', '背带裤！', 'bei1 dai4 ku4'),
  dress: said('A dress!', 'Gaun!', '连衣裙！', 'lian2 yi1 qun2'),
  pyjamas: said('Pyjamas!', 'Piyama!', '睡衣！', 'shui4 yi1'),
  kebaya: said('A kebaya!', 'Kebaya!', '可巴雅！', 'ke3 ba1 ya3'),
  cheongsam: said('A cheongsam!', 'Cheongsam!', '旗袍！', 'qi2 pao2'),
  princess: said('An ice princess dress!', 'Gaun putri es!', '冰雪公主裙！', 'bing1 xue3 gong1 zhu3 qun2'),
  hero: said('A hero suit!', 'Baju pahlawan!', '英雄服！', 'ying1 xiong2 fu2'),
  tutu: said('A tutu!', 'Rok balet!', '芭蕾舞裙！', 'ba1 lei2 wu3 qun2'),
  raincoat: said('A raincoat!', 'Jas hujan!', '雨衣！', 'yu3 yi1'),
  doctor: said("A doctor's coat!", 'Jas dokter!', '医生服！', 'yi1 sheng1 fu2'),
  boots: said('Boots!', 'Sepatu bot!', '雨鞋！', 'yu3 xie2'),
  sandals: said('Sandals!', 'Sandal!', '凉鞋！', 'liang2 xie2'),
  trainers: said('Trainers!', 'Sepatu olahraga!', '运动鞋！', 'yun4 dong4 xie2'),
  ballet: said('Ballet shoes!', 'Sepatu balet!', '芭蕾舞鞋！', 'ba1 lei2 wu3 xie2'),
  socks: said('Socks!', 'Kaus kaki!', '袜子！', 'wa4 zi5'),
  slippers: said('Slippers!', 'Sandal rumah!', '拖鞋！', 'tuo1 xie2'),
  flippers: said('Flippers!', 'Sepatu katak!', '脚蹼！', 'jiao2 pu3'),
  glasses: said('Glasses!', 'Kacamata!', '眼镜！', 'yan3 jing4'),
  shades: said('Sunglasses!', 'Kacamata hitam!', '太阳镜！', 'tai4 yang2 jing4'),
  scarf: said('A scarf!', 'Syal!', '围巾！', 'wei2 jin1'),
  necklace: said('A necklace!', 'Kalung!', '项链！', 'xiang4 lian4'),
  mittens: said('Mittens!', 'Sarung tangan!', '手套！', 'shou3 tao4'),
  wings: said('Butterfly wings!', 'Sayap kupu-kupu!', '蝴蝶翅膀！', 'hu2 die2 chi4 bang3'),
  backpack: said('A backpack!', 'Ransel!', '背包！', 'bei1 bao1'),
  umbrella: said('An umbrella!', 'Payung!', '雨伞！', 'yu2 san3'),
  balloon: said('A balloon!', 'Balon!', '气球！', 'qi4 qiu2'),
  wand: said('A magic wand!', 'Tongkat ajaib!', '魔法棒！', 'mo2 fa3 bang4'),
  teddy: said('A teddy!', 'Boneka beruang!', '玩具熊！', 'wan2 ju4 xiong2'),
  ring: said('A swimming ring!', 'Ban renang!', '游泳圈！', 'you2 yong3 quan1'),
}

export const COLOUR_NAMES: Record<Colour, Said> = {
  red: said('Red!', 'Merah!', '红色！', 'hong2 se4'),
  orange: said('Orange!', 'Oranye!', '橙色！', 'cheng2 se4'),
  yellow: said('Yellow!', 'Kuning!', '黄色！', 'huang2 se4'),
  green: said('Green!', 'Hijau!', '绿色！', 'lv4 se4'),
  blue: said('Blue!', 'Biru!', '蓝色！', 'lan2 se4'),
  purple: said('Purple!', 'Ungu!', '紫色！', 'zi3 se4'),
  pink: said('Pink!', 'Merah muda!', '粉色！', 'fen3 se4'),
  brown: said('Brown!', 'Cokelat!', '棕色！', 'zong1 se4'),
  white: said('White!', 'Putih!', '白色！', 'bai2 se4'),
  black: said('Black!', 'Hitam!', '黑色！', 'hei1 se4'),
}

export const WEATHER_SAYS: Record<Weather, Said> = {
  sun: said('It is sunny!', 'Cerah sekali!', '出太阳了！', 'chu1 tai4 yang2 le5'),
  rain: said('It is raining!', 'Hujan turun!', '下雨了！', 'xia4 yu3 le5'),
  snow: said('Brr, it is cold!', 'Aduh, dingin!', '好冷啊！', 'hao2 leng3 a5'),
  wind: said('It is windy!', 'Anginnya kencang!', '刮风了！', 'gua1 feng1 le5'),
  night: said('Good night!', 'Selamat malam!', '晚安！', 'wan3 an1'),
}

/** These five are words she reads in the Bahasa games, and are recorded there. */
const READ: readonly Colour[] = ['red', 'yellow', 'blue', 'green', 'white']
const READ_NAMES = READ.map((colour) => COLOUR_NAMES[colour])

/** How something is said that is not English. */
export const spoken = (words: Said, tongue: Exclude<Tongue, 'en'>): Line =>
  tongue === 'id' && READ_NAMES.includes(words)
    ? [kataClip(words.id.replace('!', '').toLowerCase())]
    : [clipOf(words, tongue)]

const ALL: readonly Said[] = [
  ...Object.values(THING_NAMES),
  ...Object.values(COLOUR_NAMES),
  ...Object.values(WEATHER_SAYS),
]
/** Every recording that is not English, with what it says. */
export const DRESSUP_CLIPS = clipsOf(ALL).filter(
  ({ clip, tongue }) => tongue === 'zh' || !READ_NAMES.some((words) => clipOf(words, 'id') === clip),
)

export const DRESSUP_SAYS = {
  how: 'What shall I wear?',
  surprise: 'Surprise!',
  hung: MIRROR_SAYS.hung,
}
/** Everything in English, for the recordings. */
export const DRESSUP_ENGLISH: readonly string[] = [...ALL.map(({ en }) => en), ...Object.values(DRESSUP_SAYS)]
