/**
 * What goes into a lunch box. Half of it is for fruit and vegetables, a quarter for what gives energy (rice, bread,
 * noodles), and a quarter for what helps to grow (egg, fish, beans, tofu). Sweets are not bad: they are for now and then.
 */
import { emojiUrl, type EmojiId } from './emoji'

const own = import.meta.glob<string>('../assets/lunch/*.svg', { eager: true, query: '?url', import: 'default' })

export const GROUPS = ['green', 'grain', 'grow'] as const
export type Group = (typeof GROUPS)[number]
export const COLOURS = ['red', 'orange', 'yellow', 'green', 'purple'] as const
export type Colour = (typeof COLOURS)[number]
/** What somebody cannot eat, or does not. */
export type Avoid = 'nuts' | 'egg' | 'milk' | 'fish' | 'meat' | 'wheat'

type Food = {
  group: Group | 'treat'
  /** As it stands on a note: "an egg", "rice". */
  name: string
  /** What is said when it does not go there: what it is, in a whole sentence. */
  say: string
  /** The picture: one from the library, or `:name` from the folder of this game. */
  pic: EmojiId | `:${string}`
  colour?: Colour
  has?: Avoid
}
const fruit = (name: string, pic: Food['pic'], colour?: Colour, many?: boolean): Food => ({
  group: 'green',
  name,
  say: `${name[0].toUpperCase()}${name.slice(1)} ${many ? 'are' : 'is'} ${many ? 'fruit' : 'a fruit'}.`,
  pic,
  colour,
})
const vegetable = (name: string, pic: Food['pic'], colour: Colour): Food => ({
  ...fruit(name, pic, colour),
  say: `${name[0].toUpperCase()}${name.slice(1)} is a vegetable.`,
})
const energy = (name: string, pic: Food['pic'], has?: Avoid, many?: boolean): Food => ({
  group: 'grain',
  name,
  say: `${name[0].toUpperCase()}${name.slice(1)} ${many ? 'give' : 'gives'} you energy to run and play.`,
  pic,
  has,
})
const strong = (name: string, pic: Food['pic'], has?: Avoid, many?: boolean): Food => ({
  ...energy(name, pic, has),
  group: 'grow',
  say: `${name[0].toUpperCase()}${name.slice(1)} ${many ? 'help' : 'helps'} you grow.`,
})
const treat = (name: string, pic: Food['pic'], many?: boolean): Food => ({
  group: 'treat',
  name,
  say: `${name[0].toUpperCase()}${name.slice(1)} ${many ? 'are' : 'is'} only for now and then.`,
  pic,
})

export const FOODS = {
  apple: fruit('an apple', 'apple', 'red'),
  banana: fruit('a banana', 'banana', 'yellow'),
  grapes: fruit('grapes', 'grapes', 'purple', true),
  strawberry: fruit('a strawberry', 'strawberry', 'red'),
  watermelon: fruit('watermelon', 'watermelon'),
  orange: fruit('an orange', 'orange', 'orange'),
  pear: fruit('a pear', 'pear', 'green'),
  mango: fruit('a mango', 'mango'),
  kiwi: fruit('a kiwi', 'kiwi', 'green'),
  blueberries: fruit('blueberries', 'blueberries', 'purple', true),
  pineapple: fruit('pineapple', 'pineapple', 'yellow'),
  carrot: vegetable('a carrot', 'carrot', 'orange'),
  broccoli: vegetable('broccoli', 'broccoli', 'green'),
  tomato: vegetable('a tomato', 'tomato', 'red'),
  cucumber: vegetable('a cucumber', 'cucumber', 'green'),
  pepper: vegetable('a pepper', 'pepper', 'green'),
  leafy: vegetable('lettuce', ':leafy', 'green'),
  eggplant: vegetable('an eggplant', ':eggplant', 'purple'),
  rice: energy('rice', 'rice'),
  riceball: energy('a rice ball', ':riceball'),
  bread: energy('bread', 'bread', 'wheat'),
  bagel: energy('a bagel', ':bagel', 'wheat'),
  noodles: energy('noodles', 'noodles', 'wheat', true),
  spaghetti: energy('spaghetti', ':spaghetti', 'wheat'),
  sweetpotato: energy('a sweet potato', ':sweetpotato'),
  egg: strong('an egg', 'egg', 'egg'),
  fish: strong('fish', 'fish', 'fish'),
  shrimp: strong('a shrimp', 'shrimp', 'fish'),
  drumstick: strong('chicken', ':drumstick', 'meat'),
  beans: strong('beans', ':beans', undefined, true),
  nuts: strong('nuts', ':peanuts', 'nuts', true),
  cheese: strong('cheese', 'cheese', 'milk'),
  tofu: strong('tofu', ':tofu'),
  tempeh: strong('tempeh', ':tempeh'),
  candy: treat('a sweet', 'candy'),
  lollipop: treat('a lollipop', 'lollipop'),
  cake: treat('cake', 'cake'),
  cupcake: treat('a cupcake', 'cupcake'),
  doughnut: treat('a doughnut', 'doughnut'),
  cookie: treat('a cookie', 'cookie'),
  icecream: treat('ice cream', 'icecream'),
  chocolate: treat('chocolate', 'chocolate'),
  fries: treat('fries', ':fries', true),
  cola: treat('cola', ':cola'),
} satisfies Record<string, Food>
export type FoodId = keyof typeof FOODS
export const FOOD_IDS = Object.keys(FOODS) as FoodId[]
export const foodOf = (id: FoodId): Food => FOODS[id]
export const inGroup = (group: Food['group']): FoodId[] => FOOD_IDS.filter((id) => FOODS[id].group === group)

const urlOf = (pic: string): string =>
  pic.startsWith(':') ? own[`../assets/lunch/${pic.slice(1)}.svg`] : emojiUrl(pic as EmojiId)
/** Where the picture is. */
export const foodUrl = (id: FoodId): string => urlOf(foodOf(id).pic)

// ------------------------------------------------------------------ where it comes from

type Source = { name: string; pic: EmojiId | `:${string}`; /** What is said when it was the wrong one. */ say: string }
export const SOURCES = {
  cow: { name: 'a cow', pic: 'cow', say: 'A cow gives us milk.' },
  hen: { name: 'a hen', pic: 'chicken', say: 'A hen lays eggs.' },
  bee: { name: 'a bee', pic: 'bee', say: 'A bee makes honey.' },
  wheat: { name: 'wheat', pic: ':wheat', say: 'Wheat is for bread and noodles.' },
  potato: { name: 'a potato', pic: 'potato', say: 'A potato grows under the ground.' },
  apple: { name: 'an apple', pic: 'apple', say: 'An apple grows on a tree.' },
  corn: { name: 'corn', pic: 'corn', say: 'Corn grows in a field.' },
  milk: { name: 'milk', pic: 'milk', say: 'Milk comes from a cow.' },
  beans: { name: 'beans', pic: ':beans', say: 'Beans grow on a plant.' },
} satisfies Record<string, Source>
export type SourceId = keyof typeof SOURCES
export const SOURCE_IDS = Object.keys(SOURCES) as SourceId[]
export const sourceUrl = (id: SourceId): string => urlOf(SOURCES[id].pic)

type From = { from: SourceId; pic: EmojiId | `:${string}`; ask: string; done: string }
export const FROM = {
  milk: { from: 'cow', pic: 'milk', ask: 'Where does milk come from?', done: 'Milk comes from a cow.' },
  egg: { from: 'hen', pic: 'egg', ask: 'Where does an egg come from?', done: 'A hen has laid the egg.' },
  honey: { from: 'bee', pic: 'honey', ask: 'Who makes honey?', done: 'Bees make honey from flowers.' },
  bread: { from: 'wheat', pic: 'bread', ask: 'What is bread made from?', done: 'Bread is made from wheat.' },
  spaghetti: {
    from: 'wheat',
    pic: ':spaghetti',
    ask: 'What is spaghetti made from?',
    done: 'Spaghetti is made from wheat, just like bread.',
  },
  fries: { from: 'potato', pic: ':fries', ask: 'What are fries made from?', done: 'Fries are made from potatoes.' },
  juice: {
    from: 'apple',
    pic: 'juice',
    ask: 'What is this juice made from?',
    done: 'Apple juice is made from apples.',
  },
  popcorn: {
    from: 'corn',
    pic: 'popcorn',
    ask: 'What is popcorn made from?',
    done: 'Popcorn is made from corn. It goes pop when it gets hot!',
  },
  cheese: { from: 'milk', pic: 'cheese', ask: 'What is cheese made from?', done: 'Cheese is made from milk.' },
  tofu: { from: 'beans', pic: ':tofu', ask: 'What is tofu made from?', done: 'Tofu is made from beans.' },
} satisfies Record<string, From>
export type FromId = keyof typeof FROM
export const FROM_IDS = Object.keys(FROM) as FromId[]
export const fromUrl = (id: FromId): string => urlOf(FROM[id].pic)

export const PLACES = ['tree', 'plant', 'ground'] as const
export type GrowPlace = (typeof PLACES)[number]
export const PLACE_NAMES: Record<GrowPlace, string> = {
  tree: 'On a tree.',
  plant: 'On a small plant.',
  ground: 'Under the ground.',
}
export const PLACE_NO: Record<GrowPlace, string> = {
  tree: 'No, they do not grow on a tree.',
  plant: 'No, they do not grow on a small plant.',
  ground: 'No, they do not grow under the ground.',
}
type Grows = { on: GrowPlace; pic: EmojiId | `:${string}`; many: string }
export const GROWS = {
  apple: { on: 'tree', pic: 'apple', many: 'apples' },
  orange: { on: 'tree', pic: 'orange', many: 'oranges' },
  mango: { on: 'tree', pic: 'mango', many: 'mangoes' },
  pear: { on: 'tree', pic: 'pear', many: 'pears' },
  coconut: { on: 'tree', pic: 'coconut', many: 'coconuts' },
  cherries: { on: 'tree', pic: 'cherries', many: 'cherries' },
  carrot: { on: 'ground', pic: 'carrot', many: 'carrots' },
  potato: { on: 'ground', pic: 'potato', many: 'potatoes' },
  onion: { on: 'ground', pic: 'onion', many: 'onions' },
  sweetpotato: { on: 'ground', pic: ':sweetpotato', many: 'sweet potatoes' },
  nuts: { on: 'ground', pic: ':peanuts', many: 'peanuts' },
  tomato: { on: 'plant', pic: 'tomato', many: 'tomatoes' },
  strawberry: { on: 'plant', pic: 'strawberry', many: 'strawberries' },
  cucumber: { on: 'plant', pic: 'cucumber', many: 'cucumbers' },
  pepper: { on: 'plant', pic: 'pepper', many: 'peppers' },
  eggplant: { on: 'plant', pic: ':eggplant', many: 'eggplants' },
  beans: { on: 'plant', pic: ':beans', many: 'beans' },
} satisfies Record<string, Grows>
export type GrowsId = keyof typeof GROWS
export const GROWS_IDS = Object.keys(GROWS) as GrowsId[]
export const growsUrl = (id: GrowsId): string => urlOf(GROWS[id].pic)

// ------------------------------------------------------------------ what comes first

export const ORDERS = {
  hands: {
    text: 'Wash your hands before you eat! What comes first, and what comes next?',
    steps: ['Make them wet.', 'Soap! Rub, rub, rub.', 'Wash the soap off.', 'And dry them.'],
    done: 'Clean hands! Now we can eat.',
  },
  teeth: {
    text: 'Brush your teeth after breakfast! What comes first, and what comes next?',
    steps: ['Put some toothpaste on the brush.', 'Brush, brush, brush!', 'Rinse with water.', 'What a shiny smile!'],
    done: 'Brush them in the morning and in the evening.',
  },
  sandwich: {
    text: 'Let us make a sandwich! What comes first, and what comes next?',
    steps: ['A slice of bread.', 'Cheese on the bread.', 'Tomato on the cheese.', 'And bread on top.'],
    done: 'The sandwich is ready!',
  },
  soup: {
    text: 'From the garden to the table! What comes first, and what comes next?',
    steps: ['The carrot grows.', 'Pull it out!', 'Wash it and cut it.', 'And cook the soup.'],
    done: 'Carrot soup from the garden. Yum!',
  },
  juice: {
    text: 'Let us make orange juice! What comes first, and what comes next?',
    steps: ['Take an orange.', 'Cut it in half.', 'Squeeze it.', 'And pour it into a glass.'],
    done: 'Fresh orange juice. Cheers!',
  },
} satisfies Record<string, { text: string; steps: readonly [string, string, string, string]; done: string }>
export type OrderId = keyof typeof ORDERS
export const ORDER_IDS = Object.keys(ORDERS) as OrderId[]

// ------------------------------------------------------------------ what somebody does not eat

type Wish = { no: readonly Avoid[]; say: string; why: string }
export const WISHES = {
  nuts: { no: ['nuts'], say: 'Nuts make me ill. Please pack a box without nuts!', why: 'Oh no, nuts make me ill!' },
  egg: { no: ['egg'], say: 'Eggs make me ill. Please pack a box without egg!', why: 'Oh no, eggs make me ill!' },
  milk: {
    no: ['milk'],
    say: 'Milk makes me ill, and cheese too. Please pack something else!',
    why: 'Oh no, cheese is made from milk. It makes me ill!',
  },
  fish: {
    no: ['fish'],
    say: 'I do not like fish and shrimps. Please pack something else!',
    why: 'Sorry, I do not like fish and shrimps.',
  },
  meat: {
    no: ['meat', 'fish'],
    say: 'I do not eat meat or fish. Please pack something else that helps me grow!',
    why: 'Sorry, I do not eat meat or fish.',
  },
  wheat: {
    no: ['wheat'],
    say: 'Bread and noodles make my tummy hurt. Please pack something else!',
    why: 'Oh no, that is made from wheat. My tummy would hurt!',
  },
} satisfies Record<string, Wish>
export type WishId = keyof typeof WISHES
export const WISH_IDS = Object.keys(WISHES) as WishId[]
export const avoids = (wish: WishId, food: FoodId): boolean => {
  const { has } = foodOf(food)
  return has !== undefined && (WISHES[wish].no as readonly Avoid[]).includes(has)
}

/** For two boxes at once: the second one is for somebody who does not eat these two. */
export const PAIRS = [
  ['fish', 'tomato'],
  ['egg', 'kiwi'],
  ['nuts', 'strawberry'],
  ['cheese', 'carrot'],
  ['drumstick', 'cucumber'],
  ['shrimp', 'banana'],
] as const satisfies readonly (readonly [FoodId, FoodId])[]
/** "No fish and no tomatoes." */
export const MANY_OF: Record<(typeof PAIRS)[number][number], string> = {
  fish: 'fish',
  tomato: 'tomatoes',
  egg: 'egg',
  kiwi: 'kiwis',
  nuts: 'nuts',
  strawberry: 'strawberries',
  cheese: 'cheese',
  carrot: 'carrots',
  drumstick: 'chicken',
  cucumber: 'cucumbers',
  shrimp: 'shrimps',
  banana: 'bananas',
}
