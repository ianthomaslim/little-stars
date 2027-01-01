/**
 * Seesaw: who and what gets on, what she is asked about it, and how the plank
 * swings.
 *
 * The seesaw gives the answers itself. The heavier side goes down, and when
 * both sides are the same it is level. So nothing here says only "wrong": a
 * wrong bag gets on as well, and what the seesaw does with it is put into
 * words ("4 and 3 make 7. Too heavy!").
 */
import { emojiName, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'

const JOBS = 5

/** The left side of the seesaw, and the right one. */
export type Side = 0 | 1
export const across = (side: Side): Side => (side === 0 ? 1 : 0)

// ------------------------------------------------------------------ how the plank swings

/** The furthest it tips, in degrees. Then that side sits on the ground. */
export const GROUND = 16
/** From this many blocks of difference it goes all the way down. */
const SITS = 8

/**
 * Where it comes to rest, in degrees, with the right side down for more than
 * 0. A little for 1 block, further for more. With a big difference it would
 * go further still if the ground were not in the way: so it stays down.
 */
export function leanFor(left: number, right: number): number {
  const more = Math.abs(right - left)
  if (more === 0) return 0
  const lean = more >= SITS ? GROUND * 1.25 : 5.5 * Math.sqrt(more)
  return right > left ? lean : -lean
}

/** Something that moves: where it is, and how fast it goes. */
export type Moving = { at: number; speed: number }

const PULL = 34
const DRAG = 3.4
const BOUNCE = 0.34

/** Swings the plank on by a moment. Tells how hard it came down on the ground, or 0. */
export function swingOn(plank: Moving, goal: number, seconds: number): number {
  plank.speed += (PULL * (goal - plank.at) - DRAG * plank.speed) * seconds
  plank.at += plank.speed * seconds
  if (Math.abs(plank.at) <= GROUND) return 0
  plank.at = Math.sign(plank.at) * GROUND
  const hard = Math.abs(plank.speed)
  plank.speed *= -BOUNCE
  return hard
}

/** Nothing to be seen any more: it can stop. */
export function hasSettled(plank: Moving, goal: number): boolean {
  const rest = Math.max(-GROUND, Math.min(GROUND, goal))
  return Math.abs(plank.at - rest) < 0.06 && Math.abs(plank.speed) < 1.5
}

/** How far the chick can slide to either side, in hundredths of the plank. */
export const SLIDE = 13

/** The chick in the middle slides to the lower side, and goes back to the middle when it is level. */
export function slideOn(chick: Moving, lean: number, seconds: number): void {
  const home = Math.abs(lean) < 1.5 ? -14 * chick.at : 0
  chick.speed += (3.4 * lean + home - (home ? 5 : 1.5) * chick.speed) * seconds
  chick.at += chick.speed * seconds
  if (Math.abs(chick.at) <= SLIDE) return
  chick.at = Math.sign(chick.at) * SLIDE
  chick.speed *= -0.35
}

// ------------------------------------------------------------------ who and what gets on

/** Somebody or something on the seesaw: how heavy, in blocks, and how big it is drawn, in hundredths of the plank. */
export type Rider = { id: EmojiId; heft: number; size: number }

const rider = (id: EmojiId, heft: number, size: number): Rider => ({ id, heft, size })

/** The small ones, with what they weigh in blocks: about a kilogram each. */
const SMALL: Rider[] = [
  rider('hedgehog', 2, 16),
  rider('duck', 3, 17),
  rider('owl', 3, 17),
  rider('chicken', 3, 17),
  rider('rabbit', 4, 17),
  rider('cat', 5, 18),
  rider('penguin', 6, 20),
  rider('fox', 6, 19),
  rider('dog', 7, 20),
  rider('monkey', 8, 21),
  rider('koala', 9, 21),
]

const ANIMALS: Rider[] = [
  rider('mouse', 1, 14),
  rider('hamster', 1, 14),
  rider('frog', 1, 14),
  ...SMALL,
  rider('wolf', 16, 22),
  rider('pig', 20, 22),
  rider('panda', 22, 23),
  rider('tiger', 26, 24),
  rider('lion', 26, 24),
  rider('bear', 28, 25),
  rider('polarbear', 32, 25),
  rider('cow', 36, 25),
  rider('hippo', 45, 27),
  rider('elephant', 60, 28),
]

/** These have a voice when they are touched. The others only knock. */
const ALIVE = new Set<EmojiId>([...ANIMALS.map((one) => one.id), 'whale', 'fish', 'butterfly', 'teddy', 'snowman'])
export const hasVoice = (id: EmojiId): boolean => ALIVE.has(id)

/** Small and heavy against big and light. */
const SIZE_PAIRS: [heavy: EmojiId, light: EmojiId][] = [
  ['rock', 'balloon'],
  ['brick', 'balloon'],
  ['coconut', 'balloon'],
  ['potato', 'balloon'],
  ['apple', 'balloon'],
  ['orange', 'balloon'],
  ['rock', 'kite'],
  ['brick', 'kite'],
  ['hammer', 'kite'],
  ['coconut', 'kite'],
  ['rock', 'basket'],
  ['brick', 'basket'],
]

/** For guessing first: nobody can argue about these. In the order in which they are named, which gives nothing away. */
const GUESSES: { pair: [EmojiId, EmojiId]; heavy: Side }[] = [
  { pair: ['watermelon', 'strawberry'], heavy: 0 },
  { pair: ['bicycle', 'bus'], heavy: 1 },
  { pair: ['car', 'scooter'], heavy: 0 },
  { pair: ['apple', 'pumpkin'], heavy: 1 },
  { pair: ['book', 'leaf'], heavy: 0 },
  { pair: ['pencil', 'hammer'], heavy: 1 },
  { pair: ['chair', 'bed'], heavy: 1 },
  { pair: ['house', 'tent'], heavy: 0 },
  { pair: ['chicken', 'cow'], heavy: 1 },
  { pair: ['elephant', 'cat'], heavy: 0 },
  { pair: ['fish', 'whale'], heavy: 1 },
  { pair: ['tractor', 'motorbike'], heavy: 0 },
  { pair: ['balloon', 'teddy'], heavy: 1 },
  { pair: ['coconut', 'egg'], heavy: 0 },
  { pair: ['lemon', 'pineapple'], heavy: 1 },
  { pair: ['rock', 'feather'], heavy: 0 },
  { pair: ['candy', 'cake'], heavy: 1 },
  { pair: ['bucket', 'spoon'], heavy: 0 },
  { pair: ['snowflake', 'snowman'], heavy: 1 },
  { pair: ['tree', 'leaf'], heavy: 0 },
  { pair: ['hedgehog', 'lion'], heavy: 1 },
  { pair: ['hippo', 'duck'], heavy: 0 },
  { pair: ['ball', 'truck'], heavy: 1 },
  { pair: ['chair', 'cup'], heavy: 0 },
  { pair: ['feather', 'brick'], heavy: 1 },
  { pair: ['boot', 'butterfly'], heavy: 0 },
]

/** How the presents are wrapped: by pattern as well as by colour. */
export const WRAPS = ['stripy', 'spotty', 'starry'] as const
export type Wrap = (typeof WRAPS)[number]

/** Who jumps out of the presents, from the heaviest to the lightest. */
const HIDDEN: [EmojiId, EmojiId, EmojiId][] = [
  ['bear', 'cat', 'mouse'],
  ['elephant', 'dog', 'frog'],
  ['cow', 'fox', 'hamster'],
  ['lion', 'monkey', 'duck'],
  ['hippo', 'koala', 'hedgehog'],
  ['panda', 'penguin', 'mouse'],
  ['pig', 'rabbit', 'hamster'],
]

/** What can lie on a side or on the shelf. Everything of this kind has a number that is also its weight. */
export type Load = { as: 'apples' | 'bag' | 'weight' | 'blocks'; n: number } | { as: 'rider'; rider: Rider }

export const heftOf = (load: Load): number => (load.as === 'rider' ? load.rider.heft : load.n)
const heftOfAll = (loads: readonly Load[]): number => loads.reduce((sum, load) => sum + heftOf(load), 0)

// ------------------------------------------------------------------ what she is asked

type Words = {
  /** What it practises. */
  key: string
  /** The first one with this mark is done together. */
  guide: string
  /** Short, for the bubble. */
  text: string
  say: string
  /** The question once more, with a little help in it. */
  hint: string
}

/** Two get on, and she says which of them is heavier, or lighter. */
export type Duel = Words & {
  kind: 'duel'
  /** On the left, and on the right. */
  pair: [Rider, Rider]
  /** She says what she thinks before they get on. */
  guess: boolean
  /** Asked when both of them are on. */
  question: string
  right: Side
  done: string
  /** Why it is not the other one. */
  why: string
  show: string
}

/** Blocks on the other side, one at a time, until it is level. Then she says how many. */
export type Weighing = Words & {
  kind: 'blocks'
  who: Rider
  question: string
  choices: number[]
  done: string
  show: string
}

/** Something is missing on the right: one from the shelf makes it level, or two together. */
export type Balance = Words & {
  kind: 'balance'
  on: [Load[], Load[]]
  shelf: Load[]
  /** The places on the shelf of those that make it level. */
  right: number[]
  /** The number sentence on the board. `null` is what is missing. */
  sum: (number | '=' | '+' | null)[] | null
  /** The two compared on the board, in rows of blocks. */
  rows: [Rider, Rider] | null
  done: string
  show: string
}

/** Three presents and two weighings. */
export type Three = Words & {
  kind: 'three'
  /** From the heaviest to the lightest. */
  order: [Wrap, Wrap, Wrap]
  /** In the order in which they are weighed: who sits on the left, and who on the right. */
  weighings: [[Wrap, Wrap], [Wrap, Wrap]]
  /** How they lie on the blanket. */
  row: Wrap[]
  right: Wrap
  /** Who is in each present. */
  inside: Record<Wrap, EmojiId>
  done: string
  show: string
}

export type SeesawTask = Duel | Weighing | Balance | Three

// ------------------------------------------------------------------ words

/** Said in every round, whatever is on the seesaw. */
export const PUT_THEM_ON = 'Put them on the seesaw.'
export const FIND_OUT = "Let's find out!"
export const ONE_AT_A_TIME = 'Tap the blocks, one at a time.'
export const TAKE_ONE_OFF = 'Too many blocks. Take one off.'
export const COUNT_WITH_ME = 'Count with me.'
export const ONE_MORE = 'And one more.'
export const ALL_RIDE = 'Everybody rides the seesaw!'
export const GENERAL = [PUT_THEM_ON, FIND_OUT, ONE_AT_A_TIME, TAKE_ONE_OFF, COUNT_WITH_ME, ONE_MORE, ALL_RIDE]

const the = (id: EmojiId) => `the ${emojiName(id)}`
const The = (id: EmojiId) => `The ${emojiName(id)}`
const blocks = (n: number) => (n === 1 ? '1 block' : `${n} blocks`)
const make = (a: number, b: number) => `${a} and ${b} make ${a + b}.`
const same = (whole: number, a: number, b: number) => `${whole} is the same as ${a} and ${b}.`
const outweighs = (heavy: Wrap, light: Wrap) => `The ${heavy} present is heavier than the ${light} one.`

// ------------------------------------------------------------------ heavier and lighter

type Ask = 'heavier' | 'lighter'
const TELLS: Record<Ask, string> = { heavier: 'The heavier one goes down.', lighter: 'The lighter one goes up.' }
const LOOK: Record<Ask, string> = {
  heavier: 'Look, the heavier one goes down.',
  lighter: 'Look, the lighter one goes up.',
}

/** The heavier one of a pair sits on the left or on the right, about as often. */
function sidesFor(rng: Rng): Side[] {
  return shuffle(rng, [0, 0, 1, 1, randInt(rng, 0, 1)] as Side[])
}

const seated = (heavy: Rider, light: Rider, side: Side): [Rider, Rider] =>
  side === 0 ? [heavy, light] : [light, heavy]

/** Pairs of animals with nobody in them twice. The heavier one weighs so many times as much, and no more than that. */
function animalPairs(rng: Rng, count: number, least: number, most: number): [heavy: Rider, light: Rider][] {
  const all = ANIMALS.flatMap((heavy) =>
    ANIMALS.filter((light) => heavy.heft >= light.heft * least && heavy.heft <= light.heft * most).map(
      (light): [Rider, Rider] => [heavy, light],
    ),
  )
  const chosen: [Rider, Rider][] = []
  for (const pair of shuffle(rng, all)) {
    if (chosen.length === count) break
    if (!chosen.flat().some((one) => pair.includes(one))) chosen.push(pair)
  }
  return chosen
}

function animalDuel([heavy, light]: [Rider, Rider], ask: Ask, side: Side): Duel {
  const up = `${The(light.id)} goes up, so it is lighter.`
  const down = `${The(heavy.id)} goes down, so it is heavier.`
  const question = `Who is ${ask}?`
  return {
    kind: 'duel',
    key: `mass:${ask}`,
    guide: 'seesaw',
    text: question,
    say: PUT_THEM_ON,
    hint: `${TELLS[ask]} ${question}`,
    pair: seated(heavy, light, side),
    guess: false,
    question,
    right: ask === 'heavier' ? side : across(side),
    done: ask === 'heavier' ? `${The(heavy.id)} is heavier.` : `${The(light.id)} is lighter.`,
    why: ask === 'heavier' ? up : down,
    show: `${ask === 'heavier' ? down : up} Tap the ${ask} one.`,
  }
}

/** Big is not always heavy: the small one goes down. */
function sizeDuel([heavy, light]: [EmojiId, EmojiId], ask: Ask, side: Side): Duel {
  const small = `${The(heavy)} is small, but it is heavier.`
  const big = `${The(light)} is big, but it is lighter.`
  const question = `Which is ${ask}?`
  return {
    kind: 'duel',
    key: 'mass:size',
    guide: 'seesaw',
    text: question,
    say: PUT_THEM_ON,
    hint: `${TELLS[ask]} ${question}`,
    pair: seated(rider(heavy, 9, 15), rider(light, 0, 28), side),
    guess: false,
    question,
    right: ask === 'heavier' ? side : across(side),
    done: ask === 'heavier' ? small : big,
    why: ask === 'heavier' ? big : small,
    show: `${ask === 'heavier' ? small : big} Tap the ${ask} one.`,
  }
}

/** She says what she thinks, and the seesaw shows it. Both are drawn the same size, so that the picture does not tell. */
function guessDuel({ pair, heavy }: (typeof GUESSES)[number], ask: Ask): Duel {
  const right = ask === 'heavier' ? heavy : across(heavy)
  const asked = `Which is ${ask}, ${the(pair[0])} or ${the(pair[1])}?`
  return {
    kind: 'duel',
    key: ask === 'heavier' ? 'mass:guess' : 'mass:guesslight',
    guide: 'seesaw-guess',
    text: `Which is ${ask}?`,
    say: asked,
    hint: asked,
    pair: [rider(pair[0], heavy === 0 ? 10 : 1, 22), rider(pair[1], heavy === 1 ? 10 : 1, 22)],
    guess: true,
    question: `Which is ${ask}?`,
    right,
    done: `${The(pair[right])} is ${ask} than ${the(pair[across(right)])}.`,
    why: LOOK[ask],
    show: `${TELLS[ask]} Tap the ${ask} one.`,
  }
}

function heavierRound(rng: Rng): Duel[] {
  const sides = sidesFor(rng)
  // The clearest ones first.
  return animalPairs(rng, JOBS, 2, 99)
    .sort((a, b) => b[0].heft / b[1].heft - a[0].heft / a[1].heft)
    .map((pair, i) => animalDuel(pair, 'heavier', sides[i]))
}

function wordRound(rng: Rng, weigh: Weigh): Duel[] {
  const kinds = chooseRound(rng, ['heavier', 'lighter', 'size'] as const, (kind) => weigh(`mass:${kind}`), JOBS)
  const sides = sidesFor(rng)
  const animals = animalPairs(rng, JOBS, 1.4, 6)
  const sizes = apart(rng, SIZE_PAIRS, JOBS)
  const asks = shuffle(rng, ['heavier', 'lighter', 'heavier', 'lighter', 'heavier'] as Ask[])
  return kinds.map((kind, i) =>
    kind === 'size' ? sizeDuel(sizes[i], asks[i], sides[i]) : animalDuel(animals[i], kind, sides[i]),
  )
}

/** Some pairs from a list, with as few things as possible in two of them. */
function apart(rng: Rng, pairs: [EmojiId, EmojiId][], count: number): [EmojiId, EmojiId][] {
  const chosen: [EmojiId, EmojiId][] = []
  const rest = shuffle(rng, pairs)
  while (chosen.length < count) {
    const used = chosen.flat()
    const twice = (pair: [EmojiId, EmojiId]) => pair.filter((id) => used.includes(id)).length
    rest.sort((a, b) => twice(a) - twice(b))
    chosen.push(rest.shift()!)
  }
  return chosen
}

function guessRound(rng: Rng, weigh: Weigh): Duel[] {
  const kinds = chooseRound(rng, ['heavier', 'lighter'] as Ask[], (ask) => weigh(guessKey(ask)), JOBS)
  const chosen = apart(
    rng,
    GUESSES.map((guess) => guess.pair),
    JOBS,
  )
  return kinds.map((ask, i) =>
    guessDuel(
      GUESSES.find((guess) => guess.pair === chosen[i])!,
      ask,
    ),
  )
}

const guessKey = (ask: Ask) => (ask === 'heavier' ? 'mass:guess' : 'mass:guesslight')

// ------------------------------------------------------------------ weighing with blocks

/** A number and those next to it, in order. */
function around(rng: Rng, n: number, count: number, least: number, most: number): number[] {
  const from = randInt(rng, Math.max(least, n - count + 1), Math.min(n, most - count + 1))
  return Array.from({ length: count }, (_, i) => from + i)
}

function blocksRound(rng: Rng): Weighing[] {
  // The light ones first: fewer blocks.
  return sample(rng, SMALL, JOBS)
    .sort((a, b) => a.heft - b.heft)
    .map((who) => {
      const done = `${The(who.id)} is as heavy as ${blocks(who.heft)}.`
      return {
        kind: 'blocks',
        key: 'mass:blocks',
        guide: 'seesaw-blocks',
        text: `How heavy is ${the(who.id)}?`,
        say: `How heavy is ${the(who.id)}? Put blocks on the other side.`,
        hint: `How heavy is ${the(who.id)}? Put blocks on the other side.`,
        who,
        question: 'Now it is level. How many blocks?',
        choices: around(rng, who.heft, 3, 1, 10),
        done,
        show: `${done} Tap ${who.heft}.`,
      }
    })
}

export const wrongCountSay = (n: number): string => `Not ${n}. Count the blocks.`

// ------------------------------------------------------------------ both sides the same

/** What is wrong with these on the right side: too heavy or too light, and why. */
export function whySay(task: Balance, chosen: readonly number[]): string {
  const added = chosen.map((at) => heftOf(task.shelf[at]))
  const all = [...task.on[1].map(heftOf), ...added]
  const heavy = heftOfAll(task.on[0]) < all.reduce((a, b) => a + b, 0)
  if (task.rows) {
    const [more, less] = task.rows
    return heavy
      ? `Too many blocks. ${The(less.id)} goes down.`
      : `Not enough blocks. ${The(more.id)} is still heavier.`
  }
  return `${make(all[0], all[1])} ${heavy ? 'Too heavy!' : 'Too light!'}`
}

/** True when these from the shelf make it level. */
export function isLevel(task: Balance, chosen: readonly number[]): boolean {
  return heftOfAll(task.on[0]) === heftOfAll(task.on[1]) + heftOfAll(chosen.map((at) => task.shelf[at]))
}

/**
 * Which of those she has put on makes room for another one: the last one that
 * does not belong there, for that is the one she wants to change. If all of
 * them belong there, the last one.
 */
export function makesRoom(task: Balance, chosen: readonly number[]): number {
  const wrong = chosen.filter((at) => !task.right.includes(at))
  return (wrong.length > 0 ? wrong : chosen)[(wrong.length || chosen.length) - 1]
}

/** Which one of the shelf the hand shows next. */
export const tapSay = (load: Load): string =>
  load.as === 'bag' ? `Tap the bag with ${heftOf(load)}.` : `Tap ${heftOf(load)}.`

/** What fits, and the one to tap. Of two, the first may be on the seesaw already: then it is the other one. */
export const showSay = (task: Balance, at: number): string =>
  at === task.right[0] ? task.show : `${task.done} ${tapSay(task.shelf[at])}`

const weight = (n: number): Load => ({ as: 'weight', n })

/** The one that fits among its neighbours, in a mixed order: four numbers in a row, and it can be any of them. */
function shelfWith(rng: Rng, n: number, least: number, most: number, as: 'bag' | 'weight' | 'blocks') {
  const numbers = shuffle(rng, around(rng, n, 4, least, most))
  return { shelf: numbers.map((one): Load => ({ as, n: one })), right: [numbers.indexOf(n)] }
}

/** Every way to split a number into two, the first of them given. */
const splits = (whole: number): number[] => Array.from({ length: whole - 1 }, (_, i) => i + 1)

function bagRound(rng: Rng, weigh: Weigh): Balance[] {
  return chooseRound(rng, [4, 5, 6, 7, 8], (whole) => weigh(`level:${whole}`), JOBS).map((whole) => {
    // The bags hold 1 to 5.
    const given = pick(
      rng,
      splits(whole).filter((part) => whole - part <= 5),
    )
    const missing = whole - given
    return {
      kind: 'balance',
      key: `level:${whole}`,
      guide: 'seesaw-bags',
      text: 'Which bag makes it level?',
      say: `${whole} apples here, and ${given} there. Which bag makes it level?`,
      hint: `${given} and how many more make ${whole}?`,
      on: [[{ as: 'apples', n: whole }], [{ as: 'apples', n: given }]],
      ...shelfWith(rng, missing, 1, 5, 'bag'),
      sum: null,
      rows: null,
      done: same(whole, given, missing),
      show: `${same(whole, given, missing)} Tap the bag with ${missing}.`,
    }
  })
}

function weightRound(rng: Rng, weigh: Weigh): Balance[] {
  return chooseRound(rng, [5, 6, 7, 8, 9, 10], (whole) => weigh(`level:${whole}`), JOBS).map((whole) => {
    const given = pick(rng, splits(whole))
    const missing = whole - given
    return {
      kind: 'balance',
      key: `level:${whole}`,
      guide: 'seesaw-weights',
      text: 'Which weight is missing?',
      say: 'Both sides must be the same. Which weight is missing?',
      hint: `${given} and how many more make ${whole}?`,
      on: [[weight(whole)], [weight(given)]],
      ...shelfWith(rng, missing, 1, 9, 'weight'),
      sum: [whole, '=', given, '+', null],
      rows: null,
      done: same(whole, given, missing),
      show: `${same(whole, given, missing)} Tap ${missing}.`,
    }
  })
}

/** Two of the four make the number, and no other two do. */
function twoRound(rng: Rng, weigh: Weigh): Balance[] {
  return chooseRound(rng, [6, 7, 8, 9, 10], (whole) => weigh(`level:${whole}`), JOBS).map((whole) => {
    const less = pick(
      rng,
      splits(whole).filter((part) => part < whole - part),
    )
    const more = whole - less
    const others: number[] = []
    for (const n of shuffle(rng, splits(whole))) {
      if (others.length === 2) break
      if (![less, more, ...others].some((one) => one === n || one + n === whole)) others.push(n)
    }
    const numbers = shuffle(rng, [less, more, ...others])
    const right = [numbers.indexOf(less), numbers.indexOf(more)].sort((a, b) => a - b)
    const [first, second] = right.map((at) => numbers[at])
    return {
      kind: 'balance',
      key: `level:${whole}`,
      guide: 'seesaw-two',
      text: `Which 2 are as heavy as the ${whole}?`,
      say: `Which 2 weights are as heavy as the ${whole}?`,
      hint: `Find 2 weights that make ${whole}.`,
      on: [[weight(whole)], []],
      shelf: numbers.map(weight),
      right,
      sum: [whole, '=', null, '+', null],
      rows: null,
      done: same(whole, first, second),
      show: `${same(whole, first, second)} Tap ${first}.`,
    }
  })
}

/** Those that can be compared in blocks: the heavier one has up to 5 more. */
const COMPARED: [Rider, Rider][] = SMALL.flatMap((more) =>
  SMALL.filter((less) => more.heft > less.heft && more.heft - less.heft <= 5).map((less): [Rider, Rider] => [
    more,
    less,
  ]),
)

function moreRound(rng: Rng): Balance[] {
  const chosen: [Rider, Rider][] = []
  for (const pair of shuffle(rng, COMPARED)) {
    if (chosen.length === JOBS) break
    const alike = chosen.filter(
      ([more, less]) => more === pair[0] || more.heft - less.heft === pair[0].heft - pair[1].heft,
    )
    if (alike.length === 0) chosen.push(pair)
  }
  // Rarely the first ones leave too little to choose from: then somebody may come twice.
  for (const pair of shuffle(rng, COMPARED)) if (chosen.length < JOBS && !chosen.includes(pair)) chosen.push(pair)
  return chosen
    .sort((a, b) => a[0].heft - a[1].heft - (b[0].heft - b[1].heft))
    .map(([more, less]) => {
      const missing = more.heft - less.heft
      const question = `How many blocks heavier is ${the(more.id)}?`
      return {
        kind: 'balance',
        key: 'mass:more',
        guide: 'seesaw-more',
        text: question,
        say: `${The(more.id)} weighs ${blocks(more.heft)}. ${The(less.id)} weighs ${blocks(less.heft)}. ${question}`,
        hint: `${less.heft} and how many more make ${more.heft}?`,
        on: [[{ as: 'rider', rider: more }], [{ as: 'rider', rider: less }]],
        ...shelfWith(rng, missing, 1, 6, 'blocks'),
        sum: null,
        rows: [more, less],
        done: `${The(more.id)} is ${blocks(missing)} heavier than ${the(less.id)}.`,
        show: `${missing} more ${missing === 1 ? 'block makes' : 'blocks make'} it level. Tap ${missing}.`,
      }
    })
}

/** 5 + 3 = 6 + ?: with a different number on the right, so that it has to be worked out. */
const BOTH = [6, 7, 8, 9, 10].flatMap((whole) =>
  splits(whole).flatMap((a) =>
    splits(whole)
      .filter((given) => given !== a && given !== whole - a)
      .map((given) => ({ a, b: whole - a, given, missing: whole - given })),
  ),
)

function bothRound(rng: Rng): Balance[] {
  const chosen: typeof BOTH = []
  for (const one of shuffle(rng, BOTH)) {
    if (chosen.length === JOBS) break
    if (!chosen.some((other) => other.missing === one.missing || other.given === one.given)) chosen.push(one)
  }
  for (const one of shuffle(rng, BOTH)) if (chosen.length < JOBS && !chosen.includes(one)) chosen.push(one)
  return chosen
    .sort((x, y) => x.a + x.b - (y.a + y.b))
    .map(({ a, b, given, missing }) => ({
      kind: 'balance',
      key: 'level:both',
      guide: 'seesaw-both',
      text: 'Which weight is missing?',
      say: 'Both sides must be the same. Which weight is missing?',
      hint: `${make(a, b)} ${given} and how many more make ${a + b}?`,
      on: [[weight(a), weight(b)], [weight(given)]],
      ...shelfWith(rng, missing, 1, 9, 'weight'),
      sum: [a, '+', b, '=', given, '+', null],
      rows: null,
      done: `Both sides make ${a + b}.`,
      show: `${make(a, b)} ${make(given, missing)} Tap ${missing}.`,
    }))
}

// ------------------------------------------------------------------ three presents

const PLACES = ['heaviest', 'middle', 'lightest'] as const
const isIt = (wrap: Wrap, at: number) =>
  `The ${wrap} present is ${PLACES[at] === 'middle' ? 'in the middle' : `the ${PLACES[at]}`}.`

function threeRound(rng: Rng, weigh: Weigh): Three[] {
  const hidden = sample(rng, HIDDEN, JOBS)
  return chooseRound(rng, [0, 1, 2], (at) => weigh(`mass:${PLACES[at]}`), JOBS).map((at, i) => {
    const order = shuffle(rng, WRAPS) as [Wrap, Wrap, Wrap]
    const [heavy, middle, light] = order
    const weighings = shuffle(rng, [
      [heavy, middle],
      [middle, light],
    ]).map((pair) => shuffle(rng, pair)) as Three['weighings']
    const question = at === 1 ? 'Which present is in the middle?' : `Which present is the ${PLACES[at]}?`
    const [first, second] = weighings.map(([a, b]) => weighedSay({ order }, a, b))
    return {
      kind: 'three',
      key: `mass:${PLACES[at]}`,
      guide: 'seesaw-three',
      text: question,
      say: question,
      hint: question,
      order,
      weighings,
      row: shuffle(rng, WRAPS),
      right: order[at],
      inside: { [heavy]: hidden[i][0], [middle]: hidden[i][1], [light]: hidden[i][2] } as Three['inside'],
      done: isIt(order[at], at),
      show: `${first} ${second} ${isIt(order[at], at)}`,
    }
  })
}

/** What the seesaw says about two of the presents. */
export function weighedSay({ order }: Pick<Three, 'order'>, a: Wrap, b: Wrap): string {
  return order.indexOf(a) < order.indexOf(b) ? outweighs(a, b) : outweighs(b, a)
}

/** Which weighing shows that it is not this one, and the words for it. */
export function notThatPresent(task: Three, wrap: Wrap): { weighing: number; why: string } {
  const [heavy, middle] = task.order
  // The heaviest is on one picture only, and so is the lightest. The one in the middle is not what it was asked for
  // because of the picture with the one that was.
  const other = wrap === middle ? task.right : middle
  const weighing = task.weighings.findIndex((pair) => pair.includes(wrap) && pair.includes(other))
  if (task.right === middle) return { weighing, why: isIt(wrap, wrap === heavy ? 0 : 2) }
  return { weighing, why: weighedSay(task, ...task.weighings[weighing]) }
}

/** How heavy a present is, in blocks: enough of a difference to see it. */
export const presentHeft = ({ order }: Pick<Three, 'order'>, wrap: Wrap): number => [10, 6, 2][order.indexOf(wrap)]

// ------------------------------------------------------------------ a round

const ROUNDS: ((rng: Rng, weigh: Weigh) => SeesawTask[])[] = [
  heavierRound,
  wordRound,
  guessRound,
  blocksRound,
  bagRound,
  weightRound,
  twoRound,
  threeRound,
  moreRound,
  bothRound,
]
export const LEVELS = ROUNDS.length

/** Five little jobs of one level. */
export function makeSeesawRound(level: number, rng: Rng, weigh: Weigh = evenly): SeesawTask[] {
  return ROUNDS[Math.min(Math.max(level, 1), LEVELS) - 1](rng, weigh)
}

/** Who rides at the end: those of the round, or some others when there were only weights. Three on each side. */
export function castOf(round: readonly SeesawTask[], rng: Rng): Rider[] {
  const seen = round.flatMap((task) => {
    if (task.kind === 'duel') return task.pair
    if (task.kind === 'blocks') return [task.who]
    if (task.kind === 'three') return Object.values(task.inside).map((id) => ANIMALS.find((one) => one.id === id)!)
    return task.rows ?? []
  })
  const animals = ANIMALS.filter((one) => seen.some((other) => other.id === one.id))
  const others = shuffle(
    rng,
    ANIMALS.filter((one) => !animals.includes(one)),
  )
  return [...shuffle(rng, animals), ...others].slice(0, 6)
}

/** Every sentence a job can say. */
export function wordsOf(task: SeesawTask): string[] {
  const words = [task.say, task.hint, task.done, task.show]
  if (task.kind === 'duel') return [...words, task.question, task.why]
  if (task.kind === 'blocks')
    return [
      ...words,
      task.question,
      ...task.choices.filter((n) => n !== task.who.heft).map(wrongCountSay),
      ...Array.from({ length: task.who.heft }, (_, i) => String(i + 1)),
    ]
  if (task.kind === 'three')
    return [
      ...words,
      ...task.weighings.map(([a, b]) => weighedSay(task, a, b)),
      ...task.order.filter((wrap) => wrap !== task.right).map((wrap) => notThatPresent(task, wrap).why),
    ]
  const places = task.shelf.map((_, at) => at)
  const tries =
    task.right.length === 1
      ? places.map((at) => [at])
      : places.flatMap((a) => places.filter((b) => b !== a).map((b) => [a, b]))
  return [
    ...words,
    ...tries.filter((chosen) => !isLevel(task, chosen)).map((chosen) => whySay(task, chosen)),
    ...task.right.flatMap((at) => [showSay(task, at), tapSay(task.shelf[at])]),
  ]
}
