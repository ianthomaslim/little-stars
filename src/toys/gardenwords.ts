/** What can be heard in the garden in the other two languages. The recordings are made from this list. */
import { clipsOf, said, type Said } from './tongues'
import { ANIMAL_NAMES, GARDEN_SAYS, GIFT_SAYS, HOUSE_SAYS, READY_SAYS, SEED_NAMES } from './words'

const ALL: readonly Said[] = [
  said(SEED_NAMES.sunflower, 'Bunga matahari!', '向日葵！', 'xiang4 ri4 kui2'),
  said(SEED_NAMES.tulip, 'Bunga tulip!', '郁金香！', 'yu4 jin1 xiang1'),
  said(SEED_NAMES.rose, 'Bunga mawar!', '玫瑰花！', 'mei2 gui5 hua1'),
  said(SEED_NAMES.strawberry, 'Stroberi!', '草莓！', 'cao3 mei2'),
  said(SEED_NAMES.carrot, 'Wortel!', '胡萝卜！', 'hu2 luo2 bo5'),
  said(SEED_NAMES.tomato, 'Tomat!', '西红柿！', 'xi1 hong2 shi4'),
  said(SEED_NAMES.corn, 'Jagung!', '玉米！', 'yu4 mi3'),
  said(SEED_NAMES.pumpkin, 'Labu!', '南瓜！', 'nan2 gua1'),
  said(SEED_NAMES.apple, 'Apel!', '苹果！', 'ping2 guo3'),
  said(SEED_NAMES.magic, 'Biji ajaib!', '神奇的种子！', 'shen2 qi2 de5 zhong3 zi5'),
  said(GARDEN_SAYS.sprout, 'Tunas kecil!', '发芽了！', 'fa1 ya2 le5'),
  said(GARDEN_SAYS.leaves, 'Sudah ada daunnya!', '长叶子了！', 'zhang3 ye4 zi5 le5'),
  said(READY_SAYS.sunflower, 'Bunga mataharinya mekar!', '向日葵开花了！', 'xiang4 ri4 kui2 kai1 hua1 le5'),
  said(READY_SAYS.tulip, 'Bunga tulipnya mekar!', '郁金香开花了！', 'yu4 jin1 xiang1 kai1 hua1 le5'),
  said(READY_SAYS.rose, 'Bunga mawarnya mekar!', '玫瑰开花了！', 'mei2 gui5 kai1 hua1 le5'),
  said(READY_SAYS.strawberry, 'Stroberinya matang!', '草莓熟了！', 'cao3 mei2 shu2 le5'),
  said(READY_SAYS.carrot, 'Wortelnya sudah besar!', '胡萝卜长大了！', 'hu2 luo2 bo5 zhang3 da4 le5'),
  said(READY_SAYS.tomato, 'Tomatnya matang!', '西红柿熟了！', 'xi1 hong2 shi4 shu2 le5'),
  said(READY_SAYS.corn, 'Jagungnya matang!', '玉米熟了！', 'yu4 mi3 shu2 le5'),
  said(READY_SAYS.pumpkin, 'Labunya matang!', '南瓜熟了！', 'nan2 gua1 shu2 le5'),
  said(READY_SAYS.apple, 'Apelnya matang!', '苹果熟了！', 'ping2 guo3 shu2 le5'),
  said(GIFT_SAYS.rainbow, 'Bunga pelangi!', '彩虹花！', 'cai3 hong2 hua1'),
  said(GIFT_SAYS.lollipop, 'Permen lolipop!', '棒棒糖！', 'bang4 bang4 tang2'),
  said(GIFT_SAYS.star, 'Bintang kecil!', '小星星！', 'xiao3 xing1 xing5'),
  said(GIFT_SAYS.heart, 'Bunga hati!', '爱心花！', 'ai4 xin1 hua1'),
  said(GIFT_SAYS.balloon, 'Balon!', '气球！', 'qi4 qiu2'),
  said(ANIMAL_NAMES.butterfly, 'Kupu-kupu!', '蝴蝶！', 'hu2 die2'),
  said(ANIMAL_NAMES.bee, 'Lebah!', '蜜蜂！', 'mi4 feng1'),
  said(ANIMAL_NAMES.ladybird, 'Kepik!', '瓢虫！', 'piao2 chong2'),
  said(ANIMAL_NAMES.snail, 'Siput!', '蜗牛！', 'wo1 niu2'),
  said(ANIMAL_NAMES.rabbit, 'Kelinci!', '兔子！', 'tu4 zi5'),
  said(ANIMAL_NAMES.bird, 'Burung!', '小鸟！', 'xiao2 niao3'),
  said(ANIMAL_NAMES.hedgehog, 'Landak!', '刺猬！', 'ci4 wei5'),
  said(GARDEN_SAYS.worm, 'Cacing!', '蚯蚓！', 'qiu1 yin3'),
  said(GARDEN_SAYS.flies, 'Kunang-kunang!', '萤火虫！', 'ying2 huo3 chong2'),
  said(GARDEN_SAYS.rainbow, 'Pelangi!', '彩虹！', 'cai3 hong2'),
  said(GARDEN_SAYS.night, 'Selamat malam, kebunku!', '花园，晚安！', 'hua1 yuan2 wan3 an1'),
  said(GARDEN_SAYS.day, 'Selamat pagi, kebunku!', '花园，早上好！', 'hua1 yuan2 zao3 shang5 hao3'),
  said(GARDEN_SAYS.asleep, 'Bunganya sedang tidur.', '花都睡着了。', 'hua1 dou1 shui4 zhao2 le5'),
  said(GARDEN_SAYS.ask, 'Itu untukku?', '是给我的吗？', 'shi4 gei2 wo3 de5 ma5'),
  said(GARDEN_SAYS.rabbit, 'Terima kasih, kata kelinci!', '兔子说谢谢！', 'tu4 zi5 shuo1 xie4 xie5'),
  said(HOUSE_SAYS.thanks, 'Terima kasih!', '谢谢！', 'xie4 xie5'),
  said(HOUSE_SAYS.yum, 'Enak! Terima kasih!', '真好吃，谢谢！', 'zhen1 hao3 chi1 xie4 xie5'),
]

/** What an English sentence is in the other languages. What is not here Twinkle says in English: how the garden works. */
export const GARDEN_WORDS: ReadonlyMap<string, Said> = new Map(ALL.map((words) => [words.en, words]))
export const GARDEN_CLIPS = clipsOf(ALL)
