/**
 * The words of Word Mixer: words made of two words, one thing and many things, and what is done now and was done
 * yesterday.
 *
 * Every picture is either one of the library (src/assets/emoji) or belongs to this game (src/assets/mix): the free
 * emoji of scripts/mix-sources.json, and ten that are drawn for it, from the jelly to the bookworm.
 */
import { emojiUrl, type EmojiId } from './emoji'

const own = import.meta.glob<string>('../assets/mix/*.svg', { eager: true, query: '?url', import: 'default' })

/** A picture of the library, or one of its own: "+butter". */
export type Pic = EmojiId | `+${string}`
export const picUrl = (pic: Pic): string =>
  pic[0] === '+' ? own[`../assets/mix/${pic.slice(1)}.svg`] : emojiUrl(pic as EmojiId)

// ---------------------------------------------------------------- words made of two

/** What a part looks like, where its word is not the name of its picture. */
const PARTS = {
  apple: 'apple',
  bag: 'bag',
  ball: '+softball',
  basket: 'basket',
  bird: 'bird',
  boat: 'sailboat',
  book: 'book',
  bow: 'ribbon',
  bowl: '+bowl',
  box: 'box',
  boy: 'boy',
  brush: 'paintbrush',
  butter: '+butter',
  cake: 'cake',
  chair: 'chair',
  cow: 'cow',
  cup: 'cup',
  dog: 'dog',
  dragon: 'dragon',
  egg: 'egg',
  fish: 'fish',
  flower: 'tulip',
  fly: 'fly',
  foot: 'foot',
  glasses: 'glasses',
  hand: 'hand',
  horse: 'horse',
  house: 'house',
  jelly: '+jelly',
  lady: 'woman',
  light: 'bulb',
  man: 'man',
  melon: 'melon',
  nut: 'nut',
  pan: '+pan',
  pea: '+pea',
  pine: 'pinetree',
  pot: '+pot',
  rain: 'raincloud',
  shoe: 'shoe',
  snow: 'snowcloud',
  star: 'star',
  sun: 'sun',
  tea: 'cup',
  tool: '+tools',
  tooth: 'tooth',
  water: 'water',
  wheel: '+wheel',
  worm: 'worm',
} as const satisfies Record<string, Pic>
export type PartId = keyof typeof PARTS
export const partPic = (part: PartId): Pic => PARTS[part]

/** Two words, and what they become. The easy ones first: both parts are things she knows well. */
const MADE = {
  sunflower: ['sun', 'flower', 'sunflower'],
  snowman: ['snow', 'man', 'snowman'],
  cupcake: ['cup', 'cake', 'cupcake'],
  football: ['foot', 'ball', 'ball'],
  starfish: ['star', 'fish', '+starfish'],
  toothbrush: ['tooth', 'brush', '+toothbrush'],
  rainbow: ['rain', 'bow', 'rainbow'],
  birdhouse: ['bird', 'house', '+birdhouse'],
  fishbowl: ['fish', 'bowl', '+fishbowl'],
  cowboy: ['cow', 'boy', '+cowboy'],
  handbag: ['hand', 'bag', '+handbag'],
  butterfly: ['butter', 'fly', 'butterfly'],
  pineapple: ['pine', 'apple', 'pineapple'],
  watermelon: ['water', 'melon', 'watermelon'],
  pancake: ['pan', 'cake', 'pancakes'],
  teapot: ['tea', 'pot', '+teapot'],
  basketball: ['basket', 'ball', 'basketball'],
  ladybird: ['lady', 'bird', 'ladybug'],
  jellyfish: ['jelly', 'fish', 'jellyfish'],
  sunglasses: ['sun', 'glasses', 'sunglasses'],
  toolbox: ['tool', 'box', '+toolbox'],
  wheelchair: ['wheel', 'chair', '+wheelchair'],
  peanut: ['pea', 'nut', '+peanut'],
  eggcup: ['egg', 'cup', '+eggcup'],
  lighthouse: ['light', 'house', '+lighthouse'],
  horseshoe: ['horse', 'shoe', '+horseshoe'],
  dragonfly: ['dragon', 'fly', '+dragonfly'],
  bookworm: ['book', 'worm', '+bookworm'],
} as const satisfies Record<string, readonly [PartId, PartId, Pic]>
export type WordId = keyof typeof MADE
export const WORD_IDS = Object.keys(MADE) as WordId[]
/** Short and well known: for the first level. */
export const FIRST_WORDS = WORD_IDS.slice(0, 12)
/** Both parts are short enough to be read by somebody who begins to read. */
export const READ_WORDS: readonly WordId[] = [
  ...(['sunflower', 'snowman', 'cupcake', 'fishbowl', 'cowboy', 'handbag', 'pancake', 'eggcup'] as const),
  ...(['rainbow', 'starfish', 'peanut', 'teapot', 'football', 'toolbox'] as const),
]
export const partsOf = (word: WordId): readonly [PartId, PartId] => [MADE[word][0], MADE[word][1]]
export const wordPic = (word: WordId): Pic => MADE[word][2]
/** "a sunflower", "an eggcup", "sunglasses". */
export const withArticle = (word: string): string =>
  word.endsWith('glasses') ? word : `${/^[aeiou]/.test(word) ? 'an' : 'a'} ${word}`
/** Words that the parts make as well, but that are not in this game: a card for one of them would be refused wrongly. */
const REAL_TOO = new Set(
  `ballboy birdbox birddog birdman boathouse boatman bookbag bowman butterball buttercup butterfish butternut cakebox
  chairman cowbird cowhand cowman dogbowl dogfish doghouse eggbox fishcake fishpot flowerpot flywheel footlight footman
  handball handbasket handbook handbrush horsebox horsefly horseman houseboat housefly lightbox rainwater shoebox
  shoebrush snowball snowbird snowshoe starlight sunbird sunfish sunlight teabag teacake teacup tealight waterbird
  watershoe waterwheel wheelhouse`.split(/\s+/),
)
/** Whether two parts make a word in either order, of this game or not. */
export const makeWord = (a: PartId, b: PartId): boolean =>
  [`${a}${b}`, `${b}${a}`].some((word) => word in MADE || REAL_TOO.has(word))
/** Whether two parts, in this order, are a word of this game. */
export const wordFrom = (a: PartId, b: PartId): WordId | null =>
  WORD_IDS.find((word) => MADE[word][0] === a && MADE[word][1] === b) ?? null

// ---------------------------------------------------------------- one and many

export type Many = { one: string; many: string; pic: Pic }
const some = (list: Record<string, readonly [many: string, pic: Pic]>): Many[] =>
  Object.entries(list).map(([one, [many, pic]]) => ({ one, many, pic }))

/** Only an s is added. */
export const WITH_S = some({
  cat: ['cats', 'cat'],
  dog: ['dogs', 'dog'],
  hat: ['hats', 'hat'],
  duck: ['ducks', 'duck'],
  frog: ['frogs', 'frog'],
  star: ['stars', 'star'],
  book: ['books', 'book'],
  bee: ['bees', 'bee'],
  cup: ['cups', 'cup'],
  key: ['keys', 'key'],
  egg: ['eggs', 'egg'],
  sock: ['socks', 'sock'],
})
/** The word gets one more beat, which is written es. */
export const WITH_ES = some({
  bus: ['buses', 'bus'],
  fox: ['foxes', 'fox'],
  box: ['boxes', 'box'],
  dress: ['dresses', 'dress'],
  peach: ['peaches', 'peach'],
  watch: ['watches', 'watch'],
  brush: ['brushes', 'paintbrush'],
  torch: ['torches', '+torch'],
})
/** The word itself changes, or does not change at all. The third word only looks like it. */
export const ODD: readonly (Many & { trap: string })[] = [
  { one: 'mouse', many: 'mice', pic: 'mouse', trap: 'nice' },
  { one: 'foot', many: 'feet', pic: 'foot', trap: 'feed' },
  { one: 'tooth', many: 'teeth', pic: 'tooth', trap: 'tree' },
  { one: 'man', many: 'men', pic: 'man', trap: 'hen' },
  { one: 'woman', many: 'women', pic: 'woman', trap: 'wagon' },
  { one: 'sheep', many: 'sheep', pic: 'sheep', trap: 'ship' },
  { one: 'fish', many: 'fish', pic: 'fish', trap: 'dish' },
  { one: 'leaf', many: 'leaves', pic: 'leaf', trap: 'left' },
  { one: 'person', many: 'people', pic: 'person', trap: 'purple' },
]

// ---------------------------------------------------------------- now and yesterday

export type Doing = { verb: string; now: string; past: string; who: 'He' | 'She'; pic: EmojiId }
const doing = (who: 'He' | 'She', pic: EmojiId, verb: string, now: string, past: string): Doing => ({
  ...{ verb, now, past, who, pic },
})
/** Yesterday has an ed at its end. */
export const WITH_ED: readonly Doing[] = [
  doing('He', 'walk', 'walk', 'walking', 'walked'),
  doing('She', 'clap', 'clap', 'clapping', 'clapped'),
  doing('She', 'dancer', 'dance', 'dancing', 'danced'),
  doing('She', 'artist', 'paint', 'painting', 'painted'),
  doing('She', 'cook', 'cook', 'cooking', 'cooked'),
  doing('He', 'crying', 'cry', 'crying', 'cried'),
  doing('She', 'smile', 'smile', 'smiling', 'smiled'),
]
/** And these have a word of their own for it. */
export const WITHOUT_ED: readonly Doing[] = [
  doing('He', 'run', 'run', 'running', 'ran'),
  doing('She', 'swim', 'swim', 'swimming', 'swam'),
  doing('He', 'asleep', 'sleep', 'sleeping', 'slept'),
  doing('She', 'singer', 'sing', 'singing', 'sang'),
  doing('She', 'writing', 'write', 'writing', 'wrote'),
  doing('He', 'biking', 'ride', 'riding', 'rode'),
]
