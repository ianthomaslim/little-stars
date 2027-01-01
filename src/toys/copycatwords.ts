/** What the Copycats can be asked to repeat: words that are fun to say, and twisters for the tongue. */
import type { EmojiId } from '../data/emoji'
import type { Copycat } from './copycat'
import { clipsOf, said, type Said } from './tongues'

export type Card = { picture: EmojiId; text: string; /** How the Mandarin is said. */ sound?: string }

export const ENGLISH_CARDS: readonly Card[] = [
  { picture: 'hand', text: 'Hello! How are you?' },
  { picture: 'hippo', text: 'Hippopotamus!' },
  { picture: 'star', text: 'Twinkle, twinkle, little star!' },
  { picture: 'snail', text: 'Six slow snails.' },
  { picture: 'shell', text: 'She sells sea shells.' },
  { picture: 'truck', text: 'Red lorry, yellow lorry.' },
  { picture: 'bear', text: 'A big brown bear bakes bread.' },
  { picture: 'frog', text: 'Five funny frogs.' },
]
export const BAHASA_CARDS: readonly Card[] = [
  { picture: 'hand', text: 'Halo! Apa kabar?' },
  { picture: 'foot', text: 'Kuku kaki kakakku kaku.' },
  { picture: 'snake', text: 'Ular melingkar di atas pagar.' },
  { picture: 'coconut', text: 'Kelapa diparut, kepala digaruk.' },
  { picture: 'duck', text: 'Bebek berenang, bebek berbaris.' },
  { picture: 'cat', text: 'Kucing kuning kejar-kejaran.' },
  { picture: 'crocodile', text: 'Buaya besar bobo di bawah batu.' },
]
export const MANDARIN_CARDS: readonly Card[] = [
  { picture: 'hand', text: '你好！你好吗？', sound: 'ni2 hao3 ni2 hao3 ma5' },
  { picture: 'horse', text: '妈妈骑马，马慢。', sound: 'ma1 ma5 qi2 ma3 ma3 man4' },
  { picture: 'dice', text: '四是四，十是十。', sound: 'si4 shi4 si4 shi2 shi4 shi2' },
  { picture: 'grapes', text: '吃葡萄，不吐葡萄皮。', sound: 'chi1 pu2 tao5 bu4 tu3 pu2 tao5 pi2' },
  { picture: 'rabbit', text: '小兔子，白又白。', sound: 'xiao3 tu4 zi5 bai2 you4 bai2' },
  { picture: 'bird', text: '小鸟飞，小鱼游。', sound: 'xiao2 niao3 fei1 xiao3 yu2 you2' },
  { picture: 'cat', text: '小猫喵喵叫。', sound: 'xiao3 mao1 miao1 miao1 jiao4' },
]

/** One card in the form that the recordings are made from. */
const asSaid = ({ text, sound }: Card): Said => (sound ? said('', '', text, sound) : said('', text, '', ''))
export const saidOn = asSaid
/** The recordings that are not English. */
export const COPYCAT_CLIPS = [
  ...clipsOf(BAHASA_CARDS.map(asSaid)).filter(({ tongue }) => tongue === 'id'),
  ...clipsOf(MANDARIN_CARDS.map(asSaid)).filter(({ tongue }) => tongue === 'zh'),
]

export const COPYCAT_SAYS = {
  how: 'Tap the microphone, and say something!',
  deaf: 'I cannot hear you. Ask a grown-up to help!',
  nap: 'Tap the microphone to wake me up!',
}
export const COPYCAT_NAMES: Record<Copycat, string> = {
  parrot: 'The parrot says what you say!',
  mouse: 'The mouse has a tiny voice!',
  bear: 'The bear has a deep voice!',
  robot: 'The robot hums when it talks!',
  owl: 'The owl lives in a tree with an echo!',
  bat: 'The bat says it backwards!',
}
export const COPYCAT_ENGLISH: readonly string[] = [
  ...ENGLISH_CARDS.map(({ text }) => text),
  ...Object.values(COPYCAT_SAYS),
  ...Object.values(COPYCAT_NAMES),
]
