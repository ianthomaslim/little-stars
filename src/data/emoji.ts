/**
 * The picture library. Each picture has a spoken name, and belongs to groups
 * used by the sorting and counting games.
 *
 * Art: Microsoft Fluent Emoji (MIT licence). To add a picture, add it to
 * scripts/emoji-sources.json, run `npm run emoji`, then name it here.
 */

const urls = import.meta.glob<string>('../assets/emoji/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

const urlById: Record<string, string> = {}
for (const [path, url] of Object.entries(urls)) {
  const id = path.slice(path.lastIndexOf('/') + 1, -'.svg'.length)
  urlById[id] = url
}

/**
 * `as` marks what English does not count one by one: 'many' for things that
 * are always spoken of in the plural ("these are socks"), 'some' for stuff
 * that takes no "a" ("this is milk").
 */
type Entry = { name: string; plural?: string; as?: 'many' | 'some' }

/** id → spoken name. Plurals are only listed where adding "s" would be wrong. */
const ENTRIES = {
  // animals
  dog: { name: 'dog' },
  cat: { name: 'cat' },
  rabbit: { name: 'rabbit' },
  bear: { name: 'bear' },
  panda: { name: 'panda' },
  koala: { name: 'koala' },
  tiger: { name: 'tiger' },
  lion: { name: 'lion' },
  cow: { name: 'cow' },
  pig: { name: 'pig' },
  frog: { name: 'frog' },
  monkey: { name: 'monkey' },
  horse: { name: 'horse' },
  sheep: { name: 'sheep', plural: 'sheep' },
  goat: { name: 'goat' },
  fox: { name: 'fox', plural: 'foxes' },
  wolf: { name: 'wolf', plural: 'wolves' },
  mouse: { name: 'mouse', plural: 'mice' },
  hamster: { name: 'hamster' },
  hedgehog: { name: 'hedgehog' },
  elephant: { name: 'elephant' },
  giraffe: { name: 'giraffe' },
  zebra: { name: 'zebra' },
  kangaroo: { name: 'kangaroo' },
  otter: { name: 'otter' },
  unicorn: { name: 'unicorn' },
  dinosaur: { name: 'dinosaur' },
  snake: { name: 'snake' },
  turtle: { name: 'turtle' },
  snail: { name: 'snail' },
  deer: { name: 'deer', plural: 'deer' },
  polarbear: { name: 'polar bear' },
  hippo: { name: 'hippo' },
  rhino: { name: 'rhino' },
  crocodile: { name: 'crocodile' },
  camel: { name: 'camel' },
  squirrel: { name: 'squirrel' },
  bat: { name: 'bat' },
  dragon: { name: 'dragon' },
  // birds
  chicken: { name: 'chicken' },
  chick: { name: 'chick' },
  penguin: { name: 'penguin' },
  bird: { name: 'bird' },
  duck: { name: 'duck' },
  owl: { name: 'owl' },
  parrot: { name: 'parrot' },
  flamingo: { name: 'flamingo' },
  swan: { name: 'swan' },
  peacock: { name: 'peacock' },
  // minibeasts
  butterfly: { name: 'butterfly', plural: 'butterflies' },
  bee: { name: 'bee' },
  ladybug: { name: 'ladybird' },
  ant: { name: 'ant' },
  spider: { name: 'spider' },
  worm: { name: 'worm' },
  caterpillar: { name: 'caterpillar' },
  insect: { name: 'insect' },
  // sea animals
  fish: { name: 'fish', plural: 'fish' },
  octopus: { name: 'octopus', plural: 'octopuses' },
  whale: { name: 'whale' },
  dolphin: { name: 'dolphin' },
  crab: { name: 'crab' },
  shark: { name: 'shark' },
  jellyfish: { name: 'jellyfish', plural: 'jellyfish' },
  seal: { name: 'seal' },
  // fruit
  apple: { name: 'apple' },
  banana: { name: 'banana' },
  grapes: { name: 'grapes', plural: 'grapes', as: 'many' },
  strawberry: { name: 'strawberry', plural: 'strawberries' },
  watermelon: { name: 'watermelon' },
  orange: { name: 'orange' },
  lemon: { name: 'lemon' },
  pear: { name: 'pear' },
  cherries: { name: 'cherries', plural: 'cherries', as: 'many' },
  peach: { name: 'peach', plural: 'peaches' },
  pineapple: { name: 'pineapple' },
  mango: { name: 'mango', plural: 'mangoes' },
  kiwi: { name: 'kiwi' },
  coconut: { name: 'coconut' },
  blueberries: { name: 'blueberries', plural: 'blueberries', as: 'many' },
  melon: { name: 'melon' },
  // vegetables
  carrot: { name: 'carrot' },
  corn: { name: 'corn', plural: 'corn', as: 'some' },
  broccoli: { name: 'broccoli', plural: 'broccoli', as: 'some' },
  tomato: { name: 'tomato', plural: 'tomatoes' },
  mushroom: { name: 'mushroom' },
  onion: { name: 'onion' },
  potato: { name: 'potato', plural: 'potatoes' },
  cucumber: { name: 'cucumber' },
  pepper: { name: 'pepper' },
  // food and treats
  egg: { name: 'egg' },
  bread: { name: 'bread', plural: 'bread', as: 'some' },
  cheese: { name: 'cheese', plural: 'cheese', as: 'some' },
  cookie: { name: 'cookie' },
  cupcake: { name: 'cupcake' },
  doughnut: { name: 'doughnut' },
  icecream: { name: 'ice cream' },
  cake: { name: 'cake' },
  pie: { name: 'pie' },
  rice: { name: 'rice', as: 'some' },
  pizza: { name: 'pizza' },
  lollipop: { name: 'lollipop' },
  candy: { name: 'sweet' },
  honey: { name: 'honey', plural: 'honey', as: 'some' },
  milk: { name: 'milk', plural: 'milk', as: 'some' },
  juice: { name: 'juice', plural: 'juice', as: 'some' },
  nut: { name: 'nut' },
  pancakes: { name: 'pancakes', plural: 'pancakes', as: 'many' },
  burger: { name: 'burger' },
  popcorn: { name: 'popcorn', plural: 'popcorn', as: 'some' },
  sandwich: { name: 'sandwich', plural: 'sandwiches' },
  chocolate: { name: 'chocolate', plural: 'chocolate', as: 'some' },
  // things that go
  car: { name: 'car' },
  bus: { name: 'bus', plural: 'buses' },
  taxi: { name: 'taxi' },
  fireengine: { name: 'fire engine' },
  policecar: { name: 'police car' },
  ambulance: { name: 'ambulance' },
  tractor: { name: 'tractor' },
  bicycle: { name: 'bicycle' },
  airplane: { name: 'aeroplane' },
  rocket: { name: 'rocket' },
  helicopter: { name: 'helicopter' },
  sailboat: { name: 'boat' },
  ship: { name: 'ship' },
  train: { name: 'train' },
  truck: { name: 'truck' },
  van: { name: 'van' },
  scooter: { name: 'scooter' },
  motorbike: { name: 'motorbike' },
  canoe: { name: 'canoe' },
  sled: { name: 'sledge' },
  skateboard: { name: 'skateboard' },
  // toys and music
  ball: { name: 'ball' },
  basketball: { name: 'basketball' },
  balloon: { name: 'balloon' },
  teddy: { name: 'teddy bear' },
  kite: { name: 'kite' },
  yoyo: { name: 'yo-yo' },
  drum: { name: 'drum' },
  guitar: { name: 'guitar' },
  violin: { name: 'violin' },
  trumpet: { name: 'trumpet' },
  robot: { name: 'robot' },
  puzzle: { name: 'puzzle' },
  dice: { name: 'dice', plural: 'dice' },
  saxophone: { name: 'saxophone' },
  piano: { name: 'piano' },
  slide: { name: 'slide' },
  // clothes
  hat: { name: 'hat' },
  cap: { name: 'cap' },
  sock: { name: 'socks', plural: 'socks', as: 'many' },
  shoe: { name: 'shoe' },
  glove: { name: 'gloves', plural: 'gloves', as: 'many' },
  jeans: { name: 'jeans', plural: 'jeans', as: 'many' },
  shirt: { name: 'shirt' },
  dress: { name: 'dress', plural: 'dresses' },
  coat: { name: 'coat' },
  scarf: { name: 'scarf', plural: 'scarves' },
  crown: { name: 'crown' },
  boot: { name: 'boot' },
  shorts: { name: 'shorts', plural: 'shorts', as: 'many' },
  sunglasses: { name: 'sunglasses', plural: 'sunglasses', as: 'many' },
  glasses: { name: 'glasses', plural: 'glasses', as: 'many' },
  ribbon: { name: 'bow' },
  iceskate: { name: 'ice skate' },
  // plants and sky
  tree: { name: 'tree' },
  sunflower: { name: 'flower' },
  tulip: { name: 'tulip' },
  rose: { name: 'rose' },
  blossom: { name: 'blossom' },
  cactus: { name: 'cactus', plural: 'cactuses' },
  leaf: { name: 'leaf', plural: 'leaves' },
  sun: { name: 'sun' },
  moon: { name: 'moon' },
  star: { name: 'star' },
  cloud: { name: 'cloud' },
  rainbow: { name: 'rainbow' },
  snowflake: { name: 'snowflake' },
  fire: { name: 'fire' },
  water: { name: 'water', plural: 'water', as: 'some' },
  volcano: { name: 'volcano', plural: 'volcanoes' },
  palm: { name: 'palm tree' },
  pinetree: { name: 'pine tree' },
  mountain: { name: 'mountain' },
  snowcloud: { name: 'snow cloud' },
  raincloud: { name: 'rain cloud' },
  lightning: { name: 'lightning', plural: 'lightning', as: 'some' },
  web: { name: 'spider web' },
  // everyday things
  umbrella: { name: 'umbrella' },
  key: { name: 'key' },
  bell: { name: 'bell' },
  book: { name: 'book' },
  pencil: { name: 'pencil' },
  pen: { name: 'pen' },
  ruler: { name: 'ruler' },
  notebook: { name: 'notebook' },
  paintbrush: { name: 'paintbrush', plural: 'paintbrushes' },
  lunchbox: { name: 'lunch box', plural: 'lunch boxes' },
  goggles: { name: 'goggles', plural: 'goggles', as: 'many' },
  swimsuit: { name: 'swimsuit' },
  trainers: { name: 'running shoe' },
  flute: { name: 'flute' },
  scissors: { name: 'scissors', plural: 'scissors', as: 'many' },
  clock: { name: 'clock' },
  bulb: { name: 'light' },
  house: { name: 'house' },
  gift: { name: 'present' },
  heart: { name: 'heart' },
  ring: { name: 'ring' },
  yarn: { name: 'yarn', plural: 'yarn', as: 'some' },
  window: { name: 'window' },
  watch: { name: 'watch', plural: 'watches' },
  nest: { name: 'nest' },
  question: { name: 'question mark' },
  ice: { name: 'ice', plural: 'ice', as: 'some' },
  jar: { name: 'jar' },
  tooth: { name: 'tooth', plural: 'teeth' },
  nose: { name: 'nose' },
  mouth: { name: 'mouth' },
  hand: { name: 'hand' },
  person: { name: 'person', plural: 'people' },
  boy: { name: 'boy' },
  girl: { name: 'girl' },
  man: { name: 'man', plural: 'men' },
  woman: { name: 'woman', plural: 'women' },
  grandpa: { name: 'grandpa' },
  grandma: { name: 'grandma' },
  baby: { name: 'baby', plural: 'babies' },
  door: { name: 'door' },
  ladder: { name: 'ladder' },
  candle: { name: 'candle' },
  bed: { name: 'bed' },
  bucket: { name: 'bucket' },
  basket: { name: 'basket' },
  broom: { name: 'broom' },
  hammer: { name: 'hammer' },
  pumpkin: { name: 'pumpkin' },
  spoon: { name: 'spoon' },
  mirror: { name: 'mirror' },
  shield: { name: 'shield' },
  lantern: { name: 'lantern' },
  crystalball: { name: 'crystal ball' },
  // people from stories
  superhero: { name: 'superhero', plural: 'superheroes' },
  ninja: { name: 'ninja' },
  princess: { name: 'princess', plural: 'princesses' },
  fairy: { name: 'fairy', plural: 'fairies' },
  mermaid: { name: 'mermaid' },
  // rewards and decorations
  trophy: { name: 'trophy', plural: 'trophies' },
  medal: { name: 'medal' },
  party: { name: 'party popper' },
  sparkles: { name: 'sparkles', plural: 'sparkles', as: 'many' },
  glowstar: { name: 'shining star' },
  wand: { name: 'magic wand' },
  gem: { name: 'gem' },
  coin: { name: 'coin' },
  locked: { name: 'lock' },
  gear: { name: 'settings', as: 'many' },
  speaker: { name: 'speaker' },
  zzz: { name: 'sleep', as: 'some' },
  brain: { name: 'brain' },
  painting: { name: 'picture' },
  palette: { name: 'paints', plural: 'paints', as: 'many' },
  crayon: { name: 'crayon' },
  balance: { name: 'scales', plural: 'scales', as: 'many' },
  magnifier: { name: 'magnifying glass', plural: 'magnifying glasses' },
  books: { name: 'books', plural: 'books', as: 'many' },
  castle: { name: 'castle' },
  tent: { name: 'tent' },
  ferriswheel: { name: 'big wheel' },
  carousel: { name: 'carousel' },
  snowman: { name: 'snowman', plural: 'snowmen' },
  shell: { name: 'shell' },
  planet: { name: 'planet' },
  shootingstar: { name: 'shooting star' },
  bubbles: { name: 'bubbles', plural: 'bubbles', as: 'many' },
  // for the reading games: things with short names, what people do, school, and places
  flag: { name: 'flag' },
  plug: { name: 'plug' },
  brick: { name: 'brick' },
  plant: { name: 'plant' },
  skunk: { name: 'skunk' },
  squid: { name: 'squid' },
  shrimp: { name: 'shrimp' },
  fly: { name: 'fly', plural: 'flies' },
  leg: { name: 'leg' },
  foot: { name: 'foot', plural: 'feet' },
  ear: { name: 'ear' },
  eye: { name: 'eye' },
  eyes: { name: 'eyes', plural: 'eyes', as: 'many' },
  teacher: { name: 'teacher' },
  king: { name: 'king' },
  clown: { name: 'clown' },
  smile: { name: 'smile' },
  crying: { name: 'crying', plural: 'crying', as: 'some' },
  run: { name: 'run' },
  walk: { name: 'walk' },
  swim: { name: 'swim' },
  clap: { name: 'clap' },
  asleep: { name: 'sleeping', plural: 'sleeping', as: 'some' },
  biking: { name: 'riding a bike', plural: 'riding a bike', as: 'some' },
  rowing: { name: 'rowing', plural: 'rowing', as: 'some' },
  singer: { name: 'singer' },
  dancer: { name: 'dancer' },
  artist: { name: 'artist' },
  cook: { name: 'cook' },
  writing: { name: 'writing', plural: 'writing', as: 'some' },
  school: { name: 'school' },
  bag: { name: 'bag' },
  chair: { name: 'chair' },
  box: { name: 'box', plural: 'boxes' },
  bin: { name: 'bin' },
  cup: { name: 'cup' },
  fan: { name: 'fan' },
  bone: { name: 'bone' },
  wing: { name: 'wing' },
  globe: { name: 'globe' },
  wave: { name: 'wave' },
  rock: { name: 'rock' },
  feather: { name: 'feather' },
  sky: { name: 'sky', plural: 'skies' },
  beach: { name: 'beach', plural: 'beaches' },
  island: { name: 'island' },
  buffalo: { name: 'buffalo', plural: 'buffaloes' },
  chili: { name: 'chilli', plural: 'chillies' },
  noodles: { name: 'noodles', plural: 'noodles', as: 'many' },
  soup: { name: 'soup', plural: 'soup', as: 'some' },
  // from head to tail, for the farm and the sleigh of Sing Along
  wholecow: { name: 'cow' },
  wholepig: { name: 'pig' },
  wholehorse: { name: 'horse' },
} satisfies Record<string, Entry>

export type EmojiId = keyof typeof ENTRIES

export const EMOJI_IDS = Object.keys(ENTRIES) as EmojiId[]

export function emojiUrl(id: EmojiId): string {
  return urlById[id] ?? ''
}

export function emojiName(id: EmojiId): string {
  return ENTRIES[id].name
}

export function emojiPlural(id: EmojiId): string {
  const entry: Entry = ENTRIES[id]
  return entry.plural ?? `${entry.name}s`
}

/** "an apple", "a dog", "a unicorn": for speaking a single thing. */
export function withArticle(noun: string): string {
  // Going by the sound, not the letter: "unicorn" starts like "you".
  return `${/^(?!uni)[aeiou]/i.test(noun) ? 'an' : 'a'} ${noun}`
}

/** A picture's name as it is said on its own: "a dog", "socks", "milk". */
export function oneOf(id: EmojiId): string {
  const entry: Entry = ENTRIES[id]
  return entry.as ? entry.name : withArticle(entry.name)
}

/** "is" or "are", to go with a picture's name: "the dog is", "the socks are". */
export function isOrAre(id: EmojiId): 'is' | 'are' {
  const entry: Entry = ENTRIES[id]
  return entry.as === 'many' ? 'are' : 'is'
}

/** "This is a dog", "These are socks", "This is milk". */
export function thisIs(id: EmojiId): string {
  return `${isOrAre(id) === 'are' ? 'These are' : 'This is'} ${oneOf(id)}`
}

/** "1 apple", "3 apples". */
export function countPhrase(count: number, id: EmojiId): string {
  return `${count} ${count === 1 ? emojiName(id) : emojiPlural(id)}`
}

// ------------------------------------------------------------------ groups

export type CategoryId =
  | 'animals'
  | 'birds'
  | 'minibeasts'
  | 'sea'
  | 'fruit'
  | 'vegetables'
  | 'treats'
  | 'vehicles'
  | 'toys'
  | 'instruments'
  | 'clothes'
  | 'plants'
  | 'sky'
  | 'snow'

export type Category = {
  id: CategoryId
  /** Fits "The others are all ___." */
  noun: string
  /** Broad family: two categories from different families are easy to tell apart. */
  family: 'living' | 'food' | 'things' | 'nature'
  items: EmojiId[]
}

export const CATEGORIES: Category[] = [
  {
    id: 'animals',
    noun: 'animals',
    family: 'living',
    items: [
      'dog',
      'cat',
      'rabbit',
      'bear',
      'panda',
      'koala',
      'tiger',
      'lion',
      'cow',
      'pig',
      'monkey',
      'horse',
      'sheep',
      'fox',
      'elephant',
      'giraffe',
      'zebra',
      'kangaroo',
      'deer',
      'polarbear',
      'hippo',
      'rhino',
      'crocodile',
      'camel',
      'squirrel',
    ],
  },
  {
    id: 'birds',
    noun: 'birds',
    family: 'living',
    items: ['chicken', 'chick', 'penguin', 'bird', 'duck', 'owl', 'parrot', 'flamingo', 'swan', 'peacock'],
  },
  {
    id: 'minibeasts',
    noun: 'minibeasts',
    family: 'living',
    items: ['butterfly', 'bee', 'ladybug', 'ant', 'spider', 'snail', 'worm', 'caterpillar'],
  },
  {
    id: 'sea',
    noun: 'sea animals',
    family: 'living',
    items: ['fish', 'octopus', 'whale', 'dolphin', 'crab', 'shark', 'jellyfish', 'seal'],
  },
  {
    id: 'fruit',
    noun: 'fruit',
    family: 'food',
    items: [
      'apple',
      'banana',
      'grapes',
      'strawberry',
      'watermelon',
      'orange',
      'lemon',
      'pear',
      'cherries',
      'peach',
      'pineapple',
      'mango',
      'kiwi',
      'coconut',
      'blueberries',
      'melon',
    ],
  },
  {
    id: 'vegetables',
    noun: 'vegetables',
    family: 'food',
    items: ['carrot', 'corn', 'broccoli', 'mushroom', 'onion', 'potato', 'cucumber', 'pepper'],
  },
  {
    id: 'treats',
    noun: 'treats',
    family: 'food',
    items: [
      'cookie',
      'cupcake',
      'doughnut',
      'icecream',
      'cake',
      'lollipop',
      'candy',
      'popcorn',
      'chocolate',
      'pancakes',
    ],
  },
  {
    id: 'vehicles',
    noun: 'things that go',
    family: 'things',
    items: [
      'car',
      'bus',
      'taxi',
      'fireengine',
      'policecar',
      'ambulance',
      'tractor',
      'bicycle',
      'airplane',
      'rocket',
      'helicopter',
      'sailboat',
      'ship',
      'train',
      'truck',
      'van',
      'scooter',
      'motorbike',
      'canoe',
    ],
  },
  {
    id: 'toys',
    noun: 'toys',
    family: 'things',
    items: ['ball', 'balloon', 'teddy', 'kite', 'yoyo', 'robot', 'puzzle', 'dice'],
  },
  {
    id: 'instruments',
    noun: 'instruments',
    family: 'things',
    items: ['drum', 'guitar', 'violin', 'trumpet', 'saxophone', 'piano'],
  },
  {
    id: 'clothes',
    noun: 'clothes',
    family: 'things',
    items: ['hat', 'cap', 'sock', 'shoe', 'glove', 'jeans', 'shirt', 'dress', 'coat', 'scarf', 'boot', 'shorts'],
  },
  {
    id: 'plants',
    noun: 'plants',
    family: 'nature',
    items: ['tree', 'sunflower', 'tulip', 'rose', 'blossom', 'cactus', 'leaf', 'palm', 'pinetree'],
  },
  {
    id: 'sky',
    noun: 'things in the sky',
    family: 'nature',
    items: ['sun', 'moon', 'star', 'cloud', 'rainbow', 'lightning'],
  },
  {
    id: 'snow',
    noun: 'things you find in the snow',
    family: 'nature',
    items: ['snowflake', 'snowman', 'iceskate', 'sled'],
  },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>

/** Pairs that are close enough to need real thought. */
export const NEAR_CATEGORY_PAIRS: [CategoryId, CategoryId][] = [
  ['animals', 'sea'],
  ['animals', 'birds'],
  ['birds', 'minibeasts'],
  ['sea', 'birds'],
  ['fruit', 'vegetables'],
  ['fruit', 'treats'],
  ['vegetables', 'treats'],
  ['toys', 'instruments'],
  ['vehicles', 'toys'],
  ['clothes', 'toys'],
  ['plants', 'sky'],
]

const itemsOf = (...ids: CategoryId[]): EmojiId[] => ids.flatMap((id) => CATEGORY_BY_ID[id].items)

/**
 * What nobody should call the odd one beside three of a kind, because it could be counted among them: a penguin is an
 * animal too, broccoli is a plant, and a kite is in the sky as well.
 */
export const COULD_BE_ONE: Partial<Record<CategoryId, EmojiId[]>> = {
  animals: [...itemsOf('birds', 'minibeasts', 'sea'), 'teddy', 'snowman'],
  sea: ['penguin', 'duck', 'swan', 'flamingo', 'hippo', 'crocodile', 'polarbear'],
  vegetables: ['leaf', 'cactus'],
  fruit: ['cucumber', 'pepper'],
  vehicles: ['kite', 'balloon', 'ball', 'robot', 'sled', 'iceskate', 'horse', 'camel', 'elephant'],
  toys: ['scooter', 'bicycle', 'car', 'train', 'sled', 'snowman', 'iceskate'],
  clothes: ['iceskate'],
  plants: itemsOf('fruit', 'vegetables'),
  sky: [...itemsOf('birds'), 'butterfly', 'bee', 'ladybug', 'airplane', 'rocket', 'helicopter', 'kite', 'balloon'],
  snow: [...itemsOf('clothes'), 'penguin', 'polarbear', 'seal', 'deer', 'fox', 'rabbit', 'bear'],
}

/** Pictures that look alike enough to make "spot the different one" a challenge. */
export const LOOKALIKES: EmojiId[][] = [
  ['apple', 'tomato', 'peach', 'orange'],
  ['lemon', 'pear', 'mango', 'banana'],
  ['dog', 'bear', 'hamster', 'monkey'],
  ['cat', 'fox', 'tiger', 'lion'],
  ['car', 'taxi', 'policecar', 'van'],
  ['bus', 'truck', 'ambulance', 'fireengine'],
  ['fish', 'dolphin', 'whale', 'shark'],
  ['sunflower', 'tulip', 'rose', 'blossom'],
  ['cookie', 'doughnut', 'cupcake', 'cake'],
  ['ball', 'basketball', 'balloon', 'yoyo'],
  ['chick', 'duck', 'bird', 'chicken'],
  ['sun', 'star', 'moon', 'glowstar'],
  ['hat', 'cap', 'crown', 'shoe'],
  ['mouse', 'rabbit', 'koala', 'panda'],
  ['horse', 'deer', 'camel', 'giraffe'],
  ['hippo', 'rhino', 'elephant', 'pig'],
  ['duck', 'swan', 'flamingo', 'peacock'],
  ['bear', 'polarbear', 'panda', 'koala'],
  ['princess', 'fairy', 'mermaid', 'superhero'],
  ['boot', 'shoe', 'iceskate', 'sock'],
  ['tree', 'pinetree', 'palm', 'cactus'],
  ['pancakes', 'burger', 'sandwich', 'cake'],
  ['glasses', 'sunglasses', 'magnifier'],
  ['snowflake', 'web', 'sparkles'],
]

/** Simple, friendly things for counting and patterns: one clear object each. */
export const COUNTABLES: EmojiId[] = [
  'apple',
  'banana',
  'star',
  'dog',
  'cat',
  'car',
  'ball',
  'duck',
  'frog',
  'bee',
  'cookie',
  'balloon',
  'sunflower',
  'fish',
  'heart',
  'egg',
  'carrot',
  'pear',
  'lemon',
  'rocket',
  'bird',
  'turtle',
  'cupcake',
  'ladybug',
  'butterfly',
  'strawberry',
  'tree',
  'kite',
  'drum',
  'key',
  'bell',
  'rabbit',
  'pig',
  'orange',
  'spider',
  'snowflake',
  'snowman',
  'crown',
  'dragon',
  'shield',
  'bat',
  'candle',
  'spoon',
  'pumpkin',
  'coconut',
  'boot',
]
