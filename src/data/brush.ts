/**
 * What comes to life in Magic Brush: which characters each level brings, and what each of them turns into when it is
 * written. Words come from `chinese.ts`, which has a recording for every one of them.
 */
import type { EmojiId } from './emoji'

/** How it moves when it comes to life, and again when it is touched. */
export type Move = 'swim' | 'fly' | 'hop' | 'drive' | 'grow' | 'rise' | 'fall' | 'sway' | 'shine' | 'roll' | 'open'

/** Where in the painting it lives: in the sky, on the hills or in the pond. */
export type Band = 'sky' | 'land' | 'water'

export type Noise =
  | 'splash'
  | 'quack'
  | 'hop'
  | 'flutter'
  | 'cheep'
  | 'ding'
  | 'toot'
  | 'squeak'
  | 'giggle'
  | 'baa'
  | 'trot'
  | 'honk'
  | 'zoom'
  | 'whoosh'
  | 'rumble'
  | 'crackle'
  | 'knock'
  | 'boing'
  | 'chime'
  | 'rain'

export type Life = {
  picture: EmojiId
  /** That many of them. */
  count?: number
  /** Not simply the picture: a door that opens, a field, the grass. */
  art?: 'gate' | 'field' | 'grass'
  /** A mouth or a hand cannot live in a landscape by itself: it flies there as a kite. */
  kite?: true
  /** 1 is ordinary. */
  size?: number
  band: Band
  move: Move
  noise: Noise
  /** Said as it comes to life. */
  say: string
}

type Row = [picture: EmojiId, band: Band, move: Move, noise: Noise, say: string, more?: Partial<Life>]

const lives = (rows: Record<string, Row>): Record<string, Life> =>
  Object.fromEntries(
    Object.entries(rows).map(([hanzi, [picture, band, move, noise, say, more]]) => [
      hanzi,
      { picture, band, move, noise, say, ...more },
    ]),
  )

/** What each character becomes. */
export const LIVES: Record<string, Life> = lives({
  一: ['duck', 'water', 'swim', 'quack', 'One duck swims on the pond.'],
  二: ['rabbit', 'land', 'hop', 'boing', 'Two rabbits hop over the hill.', { count: 2 }],
  三: ['butterfly', 'sky', 'fly', 'flutter', 'Three butterflies dance in the air.', { count: 3 }],
  十: ['bird', 'sky', 'fly', 'cheep', 'Ten birds fly over the mountains.', { count: 10 }],
  八: ['bee', 'sky', 'fly', 'flutter', 'Eight busy bees buzz by.', { count: 8 }],

  人: ['person', 'land', 'hop', 'trot', 'A person! Somebody comes to see your painting.'],
  大: ['elephant', 'land', 'grow', 'toot', 'Big! Here comes a big elephant.', { size: 1.5 }],
  小: ['mouse', 'land', 'hop', 'squeak', 'Small! Here comes a small mouse.', { size: 0.62 }],
  口: ['mouth', 'sky', 'sway', 'giggle', 'A mouth! It laughs and laughs.', { kite: true }],
  七: ['ladybug', 'land', 'hop', 'hop', 'Seven ladybirds go for a walk.', { count: 7 }],

  日: ['sun', 'sky', 'shine', 'chime', 'The sun comes up.', { size: 1.2 }],
  月: ['moon', 'sky', 'shine', 'chime', 'The moon comes out.', { size: 1.1 }],
  山: ['mountain', 'land', 'grow', 'rumble', 'A mountain grows, up and up.', { size: 1.5 }],
  木: ['tree', 'land', 'grow', 'rumble', 'A tree grows tall and green.', { size: 1.3 }],
  门: ['door', 'land', 'open', 'knock', 'The door opens. Look who is there!', { art: 'gate', size: 1.2 }],

  水: ['wave', 'water', 'sway', 'splash', 'Splash! The water is cool.', { size: 1.1 }],
  火: ['fire', 'land', 'sway', 'crackle', 'The fire is nice and warm.'],
  上: ['balloon', 'sky', 'rise', 'whoosh', 'Up, up, up goes the balloon.'],
  下: ['apple', 'land', 'fall', 'boing', 'Down falls the apple. Bump!', { size: 0.8 }],
  六: ['fish', 'water', 'swim', 'splash', 'Six little fish swim by.', { count: 6 }],

  九: ['star', 'sky', 'shine', 'chime', 'Nine stars begin to shine.', { count: 9 }],
  马: ['horse', 'land', 'hop', 'trot', 'The horse gallops over the hills.'],
  飞: ['airplane', 'sky', 'fly', 'zoom', 'The aeroplane flies high above.'],
  五: ['frog', 'water', 'hop', 'boing', 'Five frogs jump into the pond.', { count: 5 }],
  云: ['cloud', 'sky', 'drive', 'whoosh', 'A soft white cloud floats by.', { size: 1.1 }],
  牛: ['cow', 'land', 'sway', 'trot', 'The cow comes to eat the green grass.'],
  手: ['hand', 'sky', 'sway', 'giggle', 'A hand! It waves to you.', { kite: true }],
  心: ['heart', 'sky', 'shine', 'chime', 'A heart, full of love.', { kite: true }],
  天: ['rainbow', 'sky', 'rise', 'chime', 'There is a rainbow in the sky.', { size: 1.3 }],
  车: ['car', 'land', 'drive', 'honk', 'Beep, beep! Here comes the car.'],

  书: ['book', 'sky', 'fly', 'flutter', 'The book flaps its pages and flies.'],
  牙: ['tooth', 'sky', 'shine', 'ding', 'A tooth, clean and white.', { kite: true }],
  四: ['snail', 'land', 'drive', 'hop', 'Four snails come along slowly.', { count: 4 }],
  白: ['swan', 'water', 'swim', 'splash', 'White! A white swan swims by.'],
  目: ['eye', 'sky', 'sway', 'ding', 'An eye! It looks all around.', { kite: true }],
  田: ['rice', 'land', 'grow', 'rumble', 'The field is green. Rice grows there.', { art: 'field', size: 1.2 }],
  石: ['rock', 'land', 'roll', 'rumble', 'The stone rolls down the hill.', { size: 0.9 }],
  鸟: ['bird', 'sky', 'fly', 'cheep', 'The bird flies up and sings.'],
  羊: ['sheep', 'land', 'hop', 'baa', 'The woolly sheep skips along.'],
  耳: ['ear', 'sky', 'sway', 'ding', 'An ear! It hears every sound.', { kite: true }],

  灯: ['lantern', 'sky', 'shine', 'chime', 'The light goes on. How pretty!'],
  伞: ['umbrella', 'sky', 'fall', 'whoosh', 'The umbrella opens and floats down.'],
  妈: ['woman', 'land', 'sway', 'giggle', 'It is Mum! She is so proud of you.'],
  花: ['tulip', 'land', 'grow', 'chime', 'The flower opens in the sun.'],
  走: ['walk', 'land', 'drive', 'trot', 'Off for a walk, step by step.'],
  雨: ['raincloud', 'sky', 'sway', 'rain', 'Pitter, patter, here comes the rain.'],
  鱼: ['fish', 'water', 'swim', 'splash', 'Splash! The fish swims away.'],
  爸: ['man', 'land', 'sway', 'giggle', 'It is Dad! He is so proud of you.'],
  果: ['apple', 'land', 'fall', 'boing', 'The fruit is ripe and sweet.'],
  草: ['plant', 'land', 'sway', 'whoosh', 'The grass dances in the wind.', { art: 'grass' }],
})

/** Two characters that make a word, and what that becomes. */
export const WORD_LIVES: Record<string, Life> = lives({
  大鱼: ['fish', 'water', 'swim', 'splash', 'What a big, big fish!', { size: 1.7 }],
  小鸟: ['bird', 'sky', 'fly', 'cheep', 'A small bird sings for you.', { size: 0.65 }],
  大牛: ['cow', 'land', 'sway', 'rumble', 'What a big, strong cow!', { size: 1.5 }],
  小马: ['horse', 'land', 'hop', 'trot', 'A small horse trots along.', { size: 0.7 }],
  小羊: ['sheep', 'land', 'hop', 'baa', 'A small sheep jumps for joy.', { size: 0.65 }],
  火车: ['train', 'land', 'drive', 'toot', 'Fire and car: that is a train!', { size: 1.2 }],
  火山: ['volcano', 'land', 'grow', 'rumble', 'Fire and mountain: that is a volcano!', { size: 1.4 }],
  水牛: ['buffalo', 'water', 'swim', 'splash', 'Water and cow: that is a water buffalo!', { size: 1.1 }],
  水果: ['grapes', 'land', 'fall', 'boing', 'Water and fruit: that is fruit to eat!'],
  山羊: ['goat', 'land', 'hop', 'baa', 'Mountain and sheep: that is a goat!'],
  木马: ['carousel', 'land', 'sway', 'chime', 'Wood and horse: a wooden horse to ride!', { size: 1.1 }],
  下雨: ['raincloud', 'sky', 'sway', 'rain', 'Down and rain: it is raining!', { size: 1.2 }],
})

/** The characters that a level brings. Those of one level are written with about as many strokes. */
export const BRUSH_SETS: string[] = [
  '一二三十八',
  '人大小口七',
  '日月山木门',
  '水火上下六',
  '九马飞五云牛手心天车',
  '书牙四白目田石鸟羊耳',
  '灯伞妈花走雨鱼爸果草',
]
