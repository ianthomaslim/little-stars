/** What the animals say on the Little Railway, in three languages. The recordings are made from these lists. */
import type { Place } from './train'
import { clipsOf, said, type Said } from './tongues'

/** The names of the places, as they are heard when she taps a station. */
export const PLACE_NAMES: Record<Place, Said> = {
  beach: said('The beach', 'Pantai', '海滩', 'hai3 tan1'),
  forest: said('The forest', 'Hutan', '森林', 'sen1 lin2'),
  farm: said('The farm', 'Peternakan', '农场', 'nong2 chang3'),
  school: said('The school', 'Sekolah', '学校', 'xue2 xiao4'),
  zoo: said('The zoo', 'Kebun binatang', '动物园', 'dong4 wu4 yuan2'),
  market: said('The market', 'Pasar', '市场', 'shi4 chang3'),
  mountain: said('The mountain', 'Gunung', '山', 'shan1'),
  home: said('Home', 'Rumah', '家', 'jia1'),
}

/** Getting on. */
export const WISHES: Record<Place, Said> = {
  beach: said('To the beach, please!', 'Aku mau ke pantai!', '我要去海滩！', 'wo3 yao4 qu4 hai3 tan1'),
  forest: said('To the forest, please!', 'Aku mau ke hutan!', '我要去森林！', 'wo3 yao4 qu4 sen1 lin2'),
  farm: said('To the farm, please!', 'Aku mau ke peternakan!', '我要去农场！', 'wo3 yao4 qu4 nong2 chang3'),
  school: said('To school, please!', 'Aku mau ke sekolah!', '我要去学校！', 'wo3 yao4 qu4 xue2 xiao4'),
  zoo: said('To the zoo, please!', 'Aku mau ke kebun binatang!', '我要去动物园！', 'wo3 yao4 qu4 dong4 wu4 yuan2'),
  market: said('To the market, please!', 'Aku mau ke pasar!', '我要去市场！', 'wo3 yao4 qu4 shi4 chang3'),
  mountain: said('To the mountain, please!', 'Aku mau ke gunung!', '我要去山上！', 'wo3 yao4 qu4 shan1 shang4'),
  home: said('Home, please!', 'Aku mau pulang!', '我要回家！', 'wo3 yao4 hui2 jia1'),
}

/** And getting off. */
export const THANKS: Record<Place, Said> = {
  beach: said(
    'The beach! Thank you!',
    'Sampai di pantai! Terima kasih!',
    '海滩到了！谢谢！',
    'hai3 tan1 dao4 le5 xie4 xie5',
  ),
  forest: said(
    'The forest! Thank you!',
    'Sampai di hutan! Terima kasih!',
    '森林到了！谢谢！',
    'sen1 lin2 dao4 le5 xie4 xie5',
  ),
  farm: said(
    'The farm! Thank you!',
    'Sampai di peternakan! Terima kasih!',
    '农场到了！谢谢！',
    'nong2 chang3 dao4 le5 xie4 xie5',
  ),
  school: said(
    'School! Thank you!',
    'Sampai di sekolah! Terima kasih!',
    '学校到了！谢谢！',
    'xue2 xiao4 dao4 le5 xie4 xie5',
  ),
  zoo: said(
    'The zoo! Thank you!',
    'Sampai di kebun binatang! Terima kasih!',
    '动物园到了！谢谢！',
    'dong4 wu4 yuan2 dao4 le5 xie4 xie5',
  ),
  market: said(
    'The market! Thank you!',
    'Sampai di pasar! Terima kasih!',
    '市场到了！谢谢！',
    'shi4 chang3 dao4 le5 xie4 xie5',
  ),
  mountain: said(
    'The mountain! Thank you!',
    'Sampai di gunung! Terima kasih!',
    '山上到了！谢谢！',
    'shan1 shang4 dao4 le5 xie4 xie5',
  ),
  home: said('Home! Thank you!', 'Sampai di rumah! Terima kasih!', '到家了！谢谢！', 'dao4 jia1 le5 xie4 xie5'),
}
/** Somebody who only came for the ride. */
export const FUN = said(
  'That was fun! Thank you!',
  'Seru sekali! Terima kasih!',
  '真好玩！谢谢！',
  'zhen1 hao3 wan2 xie4 xie5',
)

const ALL: readonly Said[] = [PLACE_NAMES, WISHES, THANKS].flatMap((list) => Object.values(list)).concat(FUN)

/** Every recording that is not English, with what it says. */
export const TRAIN_CLIPS = clipsOf(ALL)
/** What the animals say in English. What the star says is in words.ts. */
export const TRAIN_ENGLISH: readonly string[] = ALL.map(({ en }) => en)
