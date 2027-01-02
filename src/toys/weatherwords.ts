/** What is said about the weather she makes: what it is like, in three languages, and what there is to know about it. */
import { WEATHER_SAYS as KNOWN } from './dresswords'
import { clipsOf, said, type Said } from './tongues'
import type { Kind, Wish } from './weather'

/** Recorded for the wardrobe already: sun, rain, wind, night and cold. */
export const KIND_SAYS: Record<Kind, Said> = {
  sun: KNOWN.sun,
  hot: said('It is hot!', 'Panas sekali!', '好热啊！', 'hao3 re4 a5'),
  cold: KNOWN.snow,
  cloudy: said('It is cloudy!', 'Langitnya mendung!', '天阴了！', 'tian1 yin1 le5'),
  wind: KNOWN.wind,
  rain: KNOWN.rain,
  snow: said('It is snowing!', 'Salju turun!', '下雪了！', 'xia4 xue3 le5'),
  storm: said('Thunder and lightning!', 'Ada petir!', '打雷了！', 'da3 lei2 le5'),
  rainbow: said('Look, a rainbow!', 'Lihat, ada pelangi!', '看，彩虹！', 'kan4 cai3 hong2'),
  night: KNOWN.night,
}
export const MORNING = said('Good morning!', 'Selamat pagi!', '早上好！', 'zao3 shang5 hao3')

const SAID_NEW: readonly Said[] = [
  KIND_SAYS.hot,
  KIND_SAYS.cloudy,
  KIND_SAYS.snow,
  KIND_SAYS.storm,
  KIND_SAYS.rainbow,
  MORNING,
]
/** The recordings that are not English and that only this toy has. */
export const WEATHER_CLIPS = clipsOf(SAID_NEW)

export const WEATHER_TOY_SAYS = {
  how: 'You make the weather! Tap the cloud, and pull the sun.',
  cloud: 'There is a cloud. Tap it!',
  full: 'The sky is full of clouds. Call the wind!',
  joined: 'Two clouds make one big cloud.',
  storm: 'What a big, dark cloud! Tap it!',
  done: 'You did it!',
} as const

/** The first time something happens, there is something to know about it. All of it is true. */
export const FACTS = {
  rainbow: 'A rainbow needs rain and sun, both at the same time.',
  snow: 'When it is cold, the rain turns into snow.',
  frozen: 'The pond is frozen. Now the duck can slide!',
  storm: 'First comes the flash, and then the thunder.',
  grown: 'The sun warms the water. It goes up, and makes a cloud.',
  night: 'When the sun goes down, the owl wakes up.',
  wind: 'The wind turns the windmill.',
  bloomed: 'Rain and sun: that is what flowers like.',
  melted: 'It is warm, and the snow turns into water.',
  snowman: 'There is so much snow that it makes a snowman!',
} as const
export type Fact = keyof typeof FACTS

/** What Twinkle wishes for, and how it is done. */
export const WISH_SAYS: Record<Wish, string> = {
  rain: 'I would like some rain. Tap a cloud!',
  rainbow: 'I would like a rainbow! It needs rain and sun together.',
  snowman: 'I would like a snowman! Make it cold, and let it snow.',
  storm: 'I would like some thunder! Push two clouds together, and tap.',
  wind: 'I would like to fly the kite! Call the wind.',
  night: 'I would like to see the stars. Pull the sun down!',
  flowers: 'I would like some flowers! They need rain, and then sun.',
  ice: 'I would like to see the duck slide. Make it cold!',
  clear: 'I would like a blue sky. Where can the clouds go?',
}

/** Everything in English, for the recordings. */
export const WEATHER_ENGLISH: readonly string[] = [
  ...Object.values(KIND_SAYS).map(({ en }) => en),
  MORNING.en,
  ...Object.values(WEATHER_TOY_SAYS),
  ...Object.values(FACTS),
  ...Object.values(WISH_SAYS),
]
