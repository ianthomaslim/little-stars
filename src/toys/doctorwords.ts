/**
 * What is said in the surgery. The patients speak English, Bahasa Indonesia or Mandarin, as she likes; the star always
 * speaks English. The recordings are made from these lists.
 */
import type { Part, Tool, Visit } from './doctor'
import { clipsOf, said, type Said } from './tongues'

/** What somebody says when she points at a part of them. */
export const MINE: Record<Part, Said> = {
  head: said('This is my head.', 'Ini kepalaku.', '这是我的头。', 'zhe4 shi4 wo3 de5 tou2'),
  eye: said('This is my eye.', 'Ini mataku.', '这是我的眼睛。', 'zhe4 shi4 wo3 de5 yan3 jing5'),
  ear: said('This is my ear.', 'Ini telingaku.', '这是我的耳朵。', 'zhe4 shi4 wo3 de5 er3 duo5'),
  nose: said('This is my nose.', 'Ini hidungku.', '这是我的鼻子。', 'zhe4 shi4 wo3 de5 bi2 zi5'),
  mouth: said('This is my mouth.', 'Ini mulutku.', '这是我的嘴巴。', 'zhe4 shi4 wo3 de5 zui3 ba5'),
  tummy: said('This is my tummy.', 'Ini perutku.', '这是我的肚子。', 'zhe4 shi4 wo3 de5 du4 zi5'),
  arm: said('This is my arm.', 'Ini lenganku.', '这是我的手臂。', 'zhe4 shi4 wo3 de5 shou3 bi4'),
  hand: said('This is my hand.', 'Ini tanganku.', '这是我的手。', 'zhe4 shi4 wo3 de5 shou3'),
  knee: said('This is my knee.', 'Ini lututku.', '这是我的膝盖。', 'zhe4 shi4 wo3 de5 xi1 gai4'),
  foot: said('This is my foot.', 'Ini kakiku.', '这是我的脚。', 'zhe4 shi4 wo3 de5 jiao3'),
}

const HURTS: Partial<Record<Part, Said>> = {
  head: said('My head hurts.', 'Kepalaku sakit.', '我头疼。', 'wo3 tou2 teng2'),
  ear: said('My ear hurts.', 'Telingaku sakit.', '我耳朵疼。', 'wo3 er3 duo5 teng2'),
  nose: said('My nose hurts.', 'Hidungku sakit.', '我鼻子疼。', 'wo3 bi2 zi5 teng2'),
  mouth: said('My tooth hurts.', 'Gigiku sakit.', '我牙疼。', 'wo3 ya2 teng2'),
  tummy: said('My tummy hurts.', 'Perutku sakit.', '我肚子疼。', 'wo3 du4 zi5 teng2'),
  arm: said('My arm hurts.', 'Lenganku sakit.', '我手臂疼。', 'wo3 shou3 bi4 teng2'),
  hand: said('My hand hurts.', 'Tanganku sakit.', '我手疼。', 'wo3 shou3 teng2'),
  knee: said('My knee hurts.', 'Lututku sakit.', '我膝盖疼。', 'wo3 xi1 gai4 teng2'),
  foot: said('My foot hurts.', 'Kakiku sakit.', '我脚疼。', 'wo3 jiao3 teng2'),
  eye: said('Something is in my eye.', 'Mataku kelilipan.', '我眼睛疼。', 'wo3 yan3 jing5 teng2'),
}
const HOT = said('I feel so hot.', 'Badanku panas.', '我很热。', 'wo3 hen3 re4')
const MUDDY = said('I fell in the mud.', 'Aku jatuh ke lumpur.', '我掉进泥里了。', 'wo3 diao4 jin4 ni2 li3 le5')
const SCARED = said('I am a little scared.', 'Aku sedikit takut.', '我有点怕。', 'wo3 you3 dian3 pa4')
const HELLO = said(
  'I am fine. I came for a hug!',
  'Aku sehat. Aku mau dipeluk!',
  '我很好。我要抱抱！',
  'wo3 hen3 hao3 wo3 yao4 bao4 bao5',
)
export const THANKS = said('Thank you, doctor!', 'Terima kasih, Dokter!', '谢谢医生！', 'xie4 xie5 yi1 sheng1')

/** What the matter is. */
export function complaint({ matter, part }: Pick<Visit, 'matter' | 'part'>): Said {
  switch (matter) {
    case 'hot':
      return HOT
    case 'mud':
      return MUDDY
    case 'scared':
      return SCARED
    case 'hello':
      return HELLO
    default:
      return HURTS[part]!
  }
}

const ALL: readonly Said[] = [...Object.values(MINE), ...Object.values(HURTS), HOT, MUDDY, SCARED, HELLO, THANKS]

/** Every recording that is not English, with what it says. */
export const DOCTOR_CLIPS = clipsOf(ALL)

export const TOOL_NAMES: Record<Tool, string> = {
  hand: 'My hand',
  hug: 'A big hug',
  listen: 'To hear the heart',
  warm: 'A thermometer',
  xray: 'The X-ray',
  wash: 'A wet sponge',
  brush: 'A toothbrush',
  cool: 'Something cold',
  pull: 'Tweezers',
  plaster: 'A plaster',
  bandage: 'A bandage',
  snack: 'Something to eat',
}

/** What could help now, said when nothing happens for a while. */
export const HELPS: Record<Visit['matter'], readonly [first: string, then?: string]> = {
  scratch: ['Wash it with the sponge first.', 'Now a plaster!'],
  bump: ['Something cold will help.'],
  hot: ['Something cold will help.'],
  mud: ['Wash the mud off.'],
  dust: ['A little water will help.'],
  splinter: ['Pull it out with the tweezers.'],
  tummy: ['Rub the tummy, round and round.'],
  bone: ['Let us look with the X-ray.', 'Now a bandage!'],
  tooth: ['Let us brush the teeth.'],
  scared: ['A big hug will help.'],
  hello: ['A big hug will help.'],
}

export const DOCTOR_SAYS = {
  how: 'You are the doctor! Who needs your help?',
  next: 'Next, please!',
  better: 'All better!',
  heart: 'I can hear the heart!',
  hot: 'That is very hot!',
  right: 'Just right!',
  bones: 'Look, all the bones!',
  crack: 'There is a little crack in the bone.',
  cookies: 'So many cookies in the tummy!',
  full: 'The tummy is full!',
}

/** Everything in English, for the recordings. */
export const DOCTOR_ENGLISH: readonly string[] = [
  ...Object.values(DOCTOR_SAYS),
  ...ALL.map(({ en }) => en),
  ...Object.values(TOOL_NAMES),
  ...Object.values(HELPS).flatMap((list) => list.filter((one): one is string => !!one)),
]
