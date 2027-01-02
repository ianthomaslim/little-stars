/** What is said to the pet and about it. The words she calls to it are there in three languages. */
import { CALLS } from './dancewords'
import { WEATHER_SAYS as KNOWN } from './dresswords'
import type { Food, Name, Trick, Wish } from './pet'
import { NAMES } from './pet'
import type { Extra, Pet } from './petlook'
import { clipsOf, said, type Said } from './tongues'
import { MORNING } from './weatherwords'

export const PET_NAMES: Record<Pet, Said> = {
  puppy: said('A puppy!', 'Anak anjing!', '小狗！', 'xiao3/2gou3'),
  kitten: said('A kitten!', 'Anak kucing!', '小猫！', 'xiao3mao1'),
  bunny: said('A bunny!', 'Kelinci!', '小兔子！', 'xiao3tu4zi5'),
}

/** Recorded for the dance already: jump, turn around and hands up. */
export const TRICK_SAYS: Record<Trick, Said> = {
  sit: said('Sit!', 'Duduk!', '坐下！', 'zuo4xia4'),
  down: said('Lie down!', 'Berbaring!', '趴下！', 'pa1xia4'),
  roll: said('Roll over!', 'Berguling!', '打个滚！', 'da3 ge5 gun3'),
  jump: CALLS.jump,
  spin: CALLS.turn,
  paw: said('Shake hands!', 'Salaman!', '握握手！', 'wo4wo4 shou3'),
  speak: said('Say hello!', 'Bilang halo!', '打招呼！', 'da3 zhao1hu5'),
  up: CALLS.up,
}

export const FOOD_SAYS: Record<Food, Said> = {
  biscuits: said('Crunchy biscuits!', 'Biskuit renyah!', '脆脆的饼干！', 'cui4cui4 de5 bing3gan1'),
  fish: said('Fish!', 'Ikan!', '鱼！', 'yu2'),
  carrot: said('A carrot!', 'Wortel!', '胡萝卜！', 'hu2luo2bo5'),
  leaves: said('Green leaves!', 'Daun hijau!', '绿叶子！', 'lv4 ye4zi5'),
  apple: said('An apple!', 'Apel!', '苹果！', 'ping2guo3'),
  water: said('Water!', 'Air minum!', '水！', 'shui3'),
  milk: said('Milk!', 'Susu!', '牛奶！', 'niu2nai3'),
  chocolate: said('Chocolate!', 'Cokelat!', '巧克力！', 'qiao3ke4li4'),
}

export const COUNTS: readonly Said[] = [
  said('One!', 'Satu!', '一！', 'yi1'),
  said('Two!', 'Dua!', '二！', 'er4'),
  said('Three!', 'Tiga!', '三！', 'san1'),
  said('Four!', 'Empat!', '四！', 'si4'),
  said('Five!', 'Lima!', '五！', 'wu3'),
  said('Six!', 'Enam!', '六！', 'liu4'),
  said('Seven!', 'Tujuh!', '七！', 'qi1'),
  said('Eight!', 'Delapan!', '八！', 'ba1'),
  said('Nine!', 'Sembilan!', '九！', 'jiu3'),
  said('Ten!', 'Sepuluh!', '十！', 'shi2'),
]

export const PET_SAYS = {
  good: said('Good job!', 'Hebat!', '真棒！', 'zhen1 bang4'),
  yum: said('Yummy!', 'Enak sekali!', '真好吃！', 'zhen1 hao3chi1'),
  dirty: said('You are all muddy!', 'Kotor sekali!', '好脏啊！', 'hao3 zang1 a5'),
  clean: said('All clean!', 'Sudah bersih!', '洗干净了！', 'xi3 gan1jing4 le5'),
  soap: said('Soap!', 'Sabun!', '肥皂！', 'fei2zao4'),
  shower: said('Rinse!', 'Bilas!', '冲一冲！', 'chong1 yi5 chong1'),
  towel: said('A towel!', 'Handuk!', '毛巾！', 'mao2jin1'),
  love: said('I love you!', 'Aku sayang kamu!', '我爱你！', 'wo3 ai4 ni3'),
  night: KNOWN.night,
  morning: MORNING,
} as const satisfies Record<string, Said>

const SAID_NEW: readonly Said[] = [
  ...Object.values(PET_NAMES),
  TRICK_SAYS.sit,
  TRICK_SAYS.down,
  TRICK_SAYS.roll,
  TRICK_SAYS.paw,
  TRICK_SAYS.speak,
  ...Object.values(FOOD_SAYS),
  ...COUNTS,
  ...Object.entries(PET_SAYS).flatMap(([id, words]) => (id === 'night' || id === 'morning' ? [] : [words])),
]
/** The recordings that are not English and that only this toy has. */
export const PET_CLIPS = clipsOf(SAID_NEW)

export const PET_TOY_SAYS = {
  choose: 'Who would you like to look after?',
  colour: 'Which colour?',
  name: 'What is its name?',
  wear: 'What shall it wear?',
  garden: 'Throw the ball!',
  tricks: 'What shall it do?',
  kitchen: 'What does it like to eat?',
  bath: 'First the soap, then the water, then the towel.',
  bed: 'It is tired. Turn off the light!',
  sleeps: 'Shh! It is asleep.',
  rinse: 'Wash off the soap first.',
  dry: 'It is dry already.',
  fluffy: 'So soft and fluffy!',
  full: 'Its tummy is full. Thank you!',
  show: 'And now, the big show!',
  bravo: 'Bravo!',
  done: 'You did it!',
  ten: 'Ten! What a good catcher!',
} as const

export const helloTo = (name: Name): string => `Hello, ${name}!`

/** There is something to know, when it does not want to eat something. All of it is true. */
export function noThanks(pet: Pet, food: Food): string {
  if (food === 'chocolate') return 'No chocolate for pets! It makes them ill.'
  if (food === 'milk') return 'Milk can give it a tummy ache. Water is better.'
  if (pet === 'bunny') return food === 'fish' ? 'A bunny eats only plants.' : 'Those are for puppies and kittens.'
  if (pet === 'kitten') return 'A cat eats meat and fish. It does not eat that.'
  return 'Green leaves are for bunnies.'
}

/** The first time something happens with it. */
export const PET_FACTS = {
  shake: 'After a bath it shakes, and the water flies off.',
  sleep: {
    puppy: 'A puppy sleeps most of the day. It grows while it sleeps.',
    kitten: 'A kitten sleeps most of the day. It grows while it sleeps.',
    bunny: 'A bunny sleeps in the day, and wakes up in the evening.',
  },
  purr: 'A cat purrs when it feels good.',
  wag: 'A dog wags its tail when it is happy.',
  hop: 'A happy bunny hops high in the air.',
} as const

export const WISH_SAYS: Record<Wish, string> = {
  fetch: 'Throw the ball three times. Will it bring it back?',
  mud: 'Throw the ball into the puddle. Splash!',
  bath: 'It is all muddy. Time for a bath!',
  feed: 'It is hungry. Find two things that it likes!',
  roll: 'Can it roll over?',
  paw: 'Can it shake hands?',
  speak: 'Can it say hello?',
  show: 'Teach it some tricks, and make a big show!',
  sleep: 'It is tired. Take it to bed!',
  stroke: 'Stroke it. It likes that so much!',
}

export const EXTRA_NAMES: Record<Extra, string> = {
  none: 'Nothing',
  collar: 'A collar with a bell',
  bow: 'A bow',
  scarf: 'A scarf',
  crown: 'A crown',
  glasses: 'Glasses',
  flowers: 'Flowers',
  party: 'A party hat',
}

/** Everything in English, for the recordings. */
export const PET_ENGLISH: readonly string[] = [
  ...new Set([
    ...Object.values(PET_NAMES).map(({ en }) => en),
    ...Object.values(TRICK_SAYS).map(({ en }) => en),
    ...Object.values(FOOD_SAYS).map(({ en }) => en),
    ...COUNTS.map(({ en }) => en),
    ...Object.values(PET_SAYS).map(({ en }) => en),
    ...Object.values(PET_TOY_SAYS),
    ...NAMES.map(helloTo),
    noThanks('puppy', 'chocolate'),
    noThanks('puppy', 'milk'),
    noThanks('puppy', 'leaves'),
    noThanks('kitten', 'carrot'),
    noThanks('bunny', 'fish'),
    noThanks('bunny', 'biscuits'),
    PET_FACTS.shake,
    ...Object.values(PET_FACTS.sleep),
    PET_FACTS.purr,
    PET_FACTS.wag,
    PET_FACTS.hop,
    ...Object.values(WISH_SAYS),
  ]),
]
