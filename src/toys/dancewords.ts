/** What is called out at the Dance Party, in three languages. The recordings are made from these lists. */
import type { Move } from './dance'
import { clipsOf, said, type Said } from './tongues'

export const CALLS: Record<Move, Said> = {
  clap: said('Clap your hands!', 'Tepuk tangan!', '拍拍手！', 'pai1 pai1 shou3'),
  jump: said('Jump!', 'Lompat!', '跳一跳！', 'tiao4 yi2 tiao4'),
  turn: said('Turn around!', 'Berputar!', '转个圈！', 'zhuan4 ge5 quan1'),
  stomp: said('Stomp your feet!', 'Hentakkan kaki!', '跺跺脚！', 'duo4 duo4 jiao3'),
  wave: said('Wave!', 'Lambaikan tangan!', '挥挥手！', 'hui1 hui1 shou3'),
  wiggle: said('Wiggle!', 'Goyang!', '扭一扭！', 'niu3 yi4 niu3'),
  up: said('Hands up!', 'Angkat tangan!', '把手举高！', 'ba3 shou3 ju3 gao1'),
  low: said('Down low!', 'Jongkok!', '蹲下！', 'dun1 xia4'),
  left: said('To the left!', 'Ke kiri!', '向左走！', 'xiang4 zuo3 zou3'),
  right: said('To the right!', 'Ke kanan!', '向右走！', 'xiang4 you4 zou3'),
  hop: said('Hop on one leg!', 'Lompat satu kaki!', '单脚跳！', 'dan1 jiao3 tiao4'),
}
export const COUNT = said('One, two, three, four!', 'Satu, dua, tiga, empat!', '一二三四！', 'yi1 er4 san1 si4')
export const FREEZE = said('Freeze!', 'Jadi patung!', '停下来！', 'ting2 xia4 lai2')
export const AGAIN = said('And dance!', 'Menari lagi!', '继续跳！', 'ji4 xu4 tiao4')

/** Every recording that is not English, with what it says. */
export const DANCE_CLIPS = clipsOf([...Object.values(CALLS), COUNT, FREEZE, AGAIN])

export const DANCE_SAYS = {
  how: 'Make a dance, and dance along!',
  bow: 'What a lovely dance! Bravo, everybody!',
}
/** Everything in English, for the recordings. */
export const DANCE_ENGLISH: readonly string[] = [
  ...Object.values(CALLS).map(({ en }) => en),
  COUNT.en,
  FREEZE.en,
  AGAIN.en,
  ...Object.values(DANCE_SAYS),
]
