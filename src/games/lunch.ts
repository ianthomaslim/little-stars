/**
 * Lunch Box: the animals go to school, and each of them gets a box. Half of it is for fruit and vegetables, one corner
 * for what gives energy, and one for what helps to grow. She packs what she likes, as long as it goes there; later for
 * somebody who cannot eat nuts, from a note, or two boxes at once. In between: where food comes from, and washing hands.
 */
import {
  avoids,
  COLOURS,
  foodOf,
  FOOD_IDS,
  FROM,
  FROM_IDS,
  GROUPS,
  GROWS,
  GROWS_IDS,
  inGroup,
  MANY_OF,
  ORDER_IDS,
  ORDERS,
  PAIRS,
  PLACE_NAMES,
  PLACE_NO,
  PLACES,
  SOURCE_IDS,
  SOURCES,
  WISH_IDS,
  WISHES,
  type FoodId,
  type FromId,
  type Group,
  type GrowsId,
  type OrderId,
  type SourceId,
  type WishId,
} from '../data/lunch'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const LUNCH_TASKS = 5
export const LUNCH_LEVELS = 12
export const LUNCH_KINDS = [
  'half',
  'corners',
  'box',
  'missing',
  'treats',
  'from',
  'grows',
  'steps',
  'wish',
  'rainbow',
  'note',
  'two',
] as const
export type Kind = (typeof LUNCH_KINDS)[number]

/** What a place in the box is for. In a rainbow box it is only for fruit and vegetables. */
export type Place = Group
export const BOX: readonly Place[] = ['green', 'green', 'grain', 'grow']

type Base = {
  kind: Kind
  key: string
  guide: string
  text: string
  /** When it is done together. */
  show: string
  done: string
}
export type PackTask = Base & {
  kind: 'half' | 'corners' | 'box' | 'missing' | 'wish' | 'rainbow' | 'note' | 'two'
  /** What lies on the table. */
  foods: readonly FoodId[]
  places: readonly Place[]
  /** What is in the box already: one for each place, or nothing. */
  full: readonly (FoodId | null)[]
  /** These places stay empty: this time it is not about them. */
  shut: readonly number[]
  wish?: WishId
  /** To be read: this, and nothing else. */
  note?: readonly FoodId[]
  /** What the second box must not have in it, so that this one has to take it. */
  no?: readonly FoodId[]
}
export type TakeTask = Base & { kind: 'treats'; foods: readonly FoodId[]; right: readonly number[] }
export type MatchTask = Base & {
  kind: 'from' | 'grows'
  what: FromId | GrowsId
  choices: readonly string[]
  right: number
  why: readonly string[]
}
export type StepsTask = Base & {
  kind: 'steps'
  order: OrderId
  /** How the cards lie: `cards[2]` is the step that the third card shows. */
  cards: readonly number[]
}
export type LunchTask = PackTask | TakeTask | MatchTask | StepsTask
export const isPack = (task: LunchTask): task is PackTask => 'places' in task

// ------------------------------------------------------------------ what is said

export const LUNCH_SAYS = {
  greenFull: 'This half is full already.',
  cornerFull: 'This corner is full already.',
  notNoted: 'That is not on the note. Read it once more!',
  stays: 'This is good for every day. It stays in the box.',
  notYet: 'Not yet! Something else comes before that.',
  note: 'Read the note, and pack what is on it.',
} as const
export const LUNCH_THANKS = 'Everybody has a good lunch. Enjoy your meal!'
export const colourTaken = (colour: string): string => `There is something ${colour} in the box already.`
export const leftFor = (food: FoodId): string =>
  `Then the ${MANY_OF[food as keyof typeof MANY_OF]} would be in the second box!`
export const nameOf = (food: FoodId): string => {
  const { name } = foodOf(food)
  return `${name[0].toUpperCase()}${name.slice(1)}.`
}

const GROUP_ASKS: Record<Group, string> = {
  green: 'Fruit and vegetables keep you well. Look for one of them.',
  grain: 'Rice, bread and noodles give you energy. Look for one of them.',
  grow: 'Egg, fish, beans and tofu help you grow. Look for one of them.',
}

// ------------------------------------------------------------------ packing

/** What is in the box now: one for each place. */
export type Packed = readonly (FoodId | null)[]
/** Where it goes. If it cannot go there: `full` is no mistake, `why` is one. */
export type Put = { place: number } | { full: string } | { why: string }

export function put(task: PackTask, packed: Packed, food: FoodId): Put {
  const { group, colour, say } = foodOf(food)
  if (task.note && !task.note.includes(food)) return { why: LUNCH_SAYS.notNoted }
  if (group === 'treat') return { why: say }
  if (task.wish && avoids(task.wish, food)) return { why: WISHES[task.wish].why }
  if (task.kind === 'rainbow' && packed.some((one) => one && foodOf(one).colour === colour))
    return { why: colourTaken(colour!) }
  const open = task.places.flatMap((place, i) => (place === group && !task.shut.includes(i) ? [i] : []))
  if (open.length === 0) return { why: say }
  const free = open.filter((i) => packed[i] === null)
  if (free.length === 0) {
    // Where only one thing is missing, what it is not about is a mistake. Where she fills the whole box, it is not.
    if (task.kind === 'missing') return { why: say }
    return { full: group === 'green' ? LUNCH_SAYS.greenFull : LUNCH_SAYS.cornerFull }
  }
  const must = (task.no ?? []).filter((one) => foodOf(one).group === group && !packed.includes(one))
  if (!must.includes(food) && free.length <= must.length) return { why: leftFor(must[0]) }
  return { place: free[0] }
}
/** Nothing is missing any more. */
export const isFull = ({ shut }: PackTask, packed: Packed): boolean =>
  packed.every((one, i) => one !== null || shut.includes(i))
/** What can go in next: where the hand points. */
export const nextFood = (task: PackTask, packed: Packed): number =>
  task.foods.findIndex((food) => !packed.includes(food) && 'place' in put(task, packed, food))

// ------------------------------------------------------------------ level by level

type Maker = (rng: Rng, weigh: Weigh) => LunchTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), LUNCH_TASKS, { again: true })
const some = (rng: Rng, pool: readonly FoodId[], many: number, without: readonly FoodId[] = []): FoodId[] =>
  sample(
    rng,
    pool.filter((id) => !without.includes(id)),
    many,
  )
const NOTHING: Packed = [null, null, null, null]
const [GREEN, GRAIN, GROW, TREAT] = (['green', 'grain', 'grow', 'treat'] as const).map(inGroup)

const half: Maker = (rng, weigh) =>
  five(rng, GREEN, weigh, (id) => `lunch:half-${id}`).map((id) => ({
    kind: 'half',
    key: `lunch:half-${id}`,
    guide: 'lunch-half',
    text: 'Half of the box is for fruit and vegetables. Pack two!',
    show: GROUP_ASKS.green,
    done: 'Fruit and vegetables keep you well.',
    foods: shuffle(rng, [
      id,
      ...some(rng, GREEN, 2, [id]),
      ...some(rng, GRAIN, 1),
      ...some(rng, GROW, 1),
      ...some(rng, TREAT, 1),
    ]),
    places: BOX,
    full: NOTHING,
    shut: [2, 3],
  }))

const corners: Maker = (rng, weigh) =>
  five(rng, [...GRAIN, ...GROW], weigh, (id) => `lunch:corners-${id}`).map((id) => {
    const grain = foodOf(id).group === 'grain'
    return {
      kind: 'corners',
      key: `lunch:corners-${id}`,
      guide: 'lunch-corners',
      text: 'Pack something for energy, and something that helps you grow.',
      show: `${GROUP_ASKS.grain.split('.')[0]}. ${GROUP_ASKS.grow.split('.')[0]}.`,
      done: 'Now there is energy to run, and something to grow big and strong.',
      foods: shuffle(rng, [
        id,
        ...some(rng, GRAIN, grain ? 1 : 2, [id]),
        ...some(rng, GROW, grain ? 2 : 1, [id]),
        ...some(rng, GREEN, 1),
        ...some(rng, TREAT, 1),
      ]),
      places: BOX,
      full: NOTHING,
      shut: [0, 1],
    }
  })

const box: Maker = (rng, weigh) =>
  five(rng, [...GREEN, ...GRAIN, ...GROW], weigh, (id) => `lunch:box-${id}`).map((id) => {
    const { group } = foodOf(id)
    const of = (pool: readonly FoodId[], many: number) =>
      foodOf(pool[0]).group === group ? [id, ...some(rng, pool, many - 1, [id])] : some(rng, pool, many)
    return {
      kind: 'box',
      key: `lunch:box-${id}`,
      guide: 'lunch-box',
      text: 'Pack the whole box. Every place needs something!',
      show: 'Two from the garden, one for energy, and one that helps you grow.',
      done: 'What a good lunch box!',
      foods: shuffle(rng, [...of(GREEN, 3), ...of(GRAIN, 2), ...of(GROW, 2), ...some(rng, TREAT, 1)]),
      places: BOX,
      full: NOTHING,
      shut: [],
    }
  })

const missing: Maker = (rng, weigh) =>
  five(rng, GROUPS, weigh, (group) => `lunch:missing-${group}`).map((group) => {
    const gap = group === 'green' ? pick(rng, [0, 1]) : BOX.indexOf(group)
    const inside = [...some(rng, GREEN, 2), ...some(rng, GRAIN, 1), ...some(rng, GROW, 1)]
    return {
      kind: 'missing',
      key: `lunch:missing-${group}`,
      guide: 'lunch-missing',
      text: 'Something is still missing in this box. What does it need?',
      show: GROUP_ASKS[group],
      done: 'Now nothing is missing any more.',
      foods: shuffle(
        rng,
        [GREEN, GRAIN, GROW, TREAT].flatMap((pool) => some(rng, pool, 1, inside)),
      ),
      places: BOX,
      full: inside.map((food, i) => (i === gap ? null : food)),
      shut: [],
    }
  })

const treats: Maker = (rng, weigh) =>
  five(rng, TREAT, weigh, (id) => `lunch:treats-${id}`).map((id) => {
    const sweet = [id, ...some(rng, TREAT, 1, [id])]
    const foods = shuffle(rng, [...sweet, ...some(rng, GREEN, 2), ...some(rng, GRAIN, 1), ...some(rng, GROW, 1)])
    return {
      kind: 'treats',
      key: `lunch:treats-${id}`,
      guide: 'lunch-treats',
      text: 'Two things in here are only for now and then. Take them out!',
      show: 'Sweets, cake and cola are for now and then, and not for every day.',
      done: 'This box is good for every day. And now and then, a treat is fine!',
      foods,
      right: foods.flatMap((food, i) => (sweet.includes(food) ? [i] : [])),
    }
  })

const from: Maker = (rng, weigh) =>
  five(rng, FROM_IDS, weigh, (id) => `lunch:from-${id}`).map((id) => {
    const { from, ask, done } = FROM[id]
    const choices = shuffle<SourceId>(rng, [
      from,
      ...sample(
        rng,
        // Milk comes from a cow, and cheese from milk: no cow beside the milk, for that would be right as well.
        SOURCE_IDS.filter((one) => one !== from && !(from === 'milk' && one === 'cow')),
        2,
      ),
    ])
    return {
      kind: 'from',
      key: `lunch:from-${id}`,
      guide: 'lunch-from',
      text: ask,
      show: done,
      done,
      what: id,
      choices,
      right: choices.indexOf(from),
      why: choices.map((one) => SOURCES[one].say),
    }
  })

export const growsSay = (id: GrowsId): string => {
  const { many, on } = GROWS[id]
  const where = PLACE_NAMES[on]
  return `${many[0].toUpperCase()}${many.slice(1)} grow ${where[0].toLowerCase()}${where.slice(1)}`
}
const grows: Maker = (rng, weigh) =>
  five(rng, GROWS_IDS, weigh, (id) => `lunch:grows-${id}`).map((id) => ({
    kind: 'grows',
    key: `lunch:grows-${id}`,
    guide: 'lunch-grows',
    text: `Where do ${GROWS[id].many} grow?`,
    show: growsSay(id),
    done: growsSay(id),
    what: id,
    choices: PLACES,
    right: PLACES.indexOf(GROWS[id].on),
    why: PLACES.map((place) => PLACE_NO[place]),
  }))

const steps: Maker = (rng, weigh) =>
  five(rng, ORDER_IDS, weigh, (id) => `lunch:steps-${id}`).map((id) => {
    let cards = shuffle(rng, [0, 1, 2, 3])
    // Never in the right order from the beginning.
    while (cards.every((step, i) => step === i)) cards = shuffle(rng, cards)
    return {
      kind: 'steps',
      key: `lunch:steps-${id}`,
      guide: 'lunch-steps',
      text: ORDERS[id].text,
      show: 'Tap the pictures, one after the other.',
      done: ORDERS[id].done,
      order: id,
      cards,
    }
  })

const wish: Maker = (rng, weigh) =>
  five(rng, WISH_IDS, weigh, (id) => `lunch:wish-${id}`).map((id) => {
    const fine = (pool: readonly FoodId[]) => pool.filter((food) => !avoids(id, food))
    const bad = some(
      rng,
      FOOD_IDS.filter((food) => avoids(id, food)),
      2,
    )
    const grain = bad.filter((food) => foodOf(food).group === 'grain').length
    const foods = shuffle(rng, [
      ...bad,
      ...some(rng, GREEN, 3),
      ...some(rng, fine(GRAIN), grain ? 1 : 2),
      ...some(rng, fine(GROW), grain ? 2 : 1),
    ])
    return {
      kind: 'wish',
      key: `lunch:wish-${id}`,
      guide: 'lunch-wish',
      text: WISHES[id].say,
      show: 'Look for something else that goes there.',
      done: 'Thank you for looking after me!',
      foods,
      places: BOX,
      full: NOTHING,
      shut: [],
      wish: id,
    }
  })

const rainbow: Maker = (rng, weigh) =>
  five(rng, COLOURS, weigh, (colour) => `lunch:rainbow-${colour}`).map((colour) => {
    const of = (one: string) => GREEN.filter((id) => foodOf(id).colour === one)
    // Four colours or all five, and three of them twice. With less than that it would be no question.
    const others = shuffle(
      rng,
      COLOURS.filter((one) => one !== colour),
    )
    const first = [colour, ...others].map((one) => pick(rng, of(one)))
    const second = [colour, ...others.slice(0, 2)].flatMap((one) => some(rng, of(one), 1, first))
    return {
      kind: 'rainbow',
      key: `lunch:rainbow-${colour}`,
      guide: 'lunch-rainbow',
      text: 'Pack a rainbow: four fruits or vegetables, each a different colour!',
      show: 'Look for a colour that is not in the box yet.',
      done: 'A rainbow to eat! Every colour is good for you in its own way.',
      foods: shuffle(rng, [...first, ...second]),
      places: ['green', 'green', 'green', 'green'],
      full: NOTHING,
      shut: [],
    }
  })

/** What she can read by herself: short, or as it sounds. */
export const TO_READ: readonly FoodId[] = [
  'apple',
  'banana',
  'grapes',
  'pear',
  'mango',
  'kiwi',
  'carrot',
  'tomato',
  'pepper',
  'rice',
  'bread',
  'bun',
  'noodles',
  'egg',
  'fish',
  'shrimp',
  'beans',
  'nuts',
  'cheese',
  'tofu',
]
const note: Maker = (rng, weigh) =>
  five(rng, TO_READ, weigh, (id) => `lunch:note-${id}`).map((id) => {
    const of = (group: Group, many: number, without: readonly FoodId[] = []) =>
      some(
        rng,
        TO_READ.filter((one) => foodOf(one).group === group),
        many,
        without,
      )
    const { group } = foodOf(id)
    const noted = shuffle(rng, [
      id,
      ...of('green', group === 'green' ? 1 : 2, [id]),
      ...(group === 'grain' ? [] : of('grain', 1)),
      ...(group === 'grow' ? [] : of('grow', 1)),
    ])
    return {
      kind: 'note',
      key: `lunch:note-${id}`,
      guide: 'lunch-note',
      text: LUNCH_SAYS.note,
      show: 'Read one line after the other.',
      done: 'You can read a note, and everything is in the box!',
      foods: shuffle(rng, [...noted, ...of('green', 2, noted), ...of('grain', 1, noted), ...of('grow', 1, noted)]),
      places: BOX,
      full: NOTHING,
      shut: [],
      note: noted,
    }
  })

export const pairSays = ([a, b]: (typeof PAIRS)[number]): string =>
  `Share it out! The second box is for somebody who does not eat ${MANY_OF[a]} or ${MANY_OF[b]}.`
const two: Maker = (rng, weigh) =>
  five(rng, PAIRS, weigh, ([a]) => `lunch:two-${a}`).map((pair) => {
    const [a, b] = pair
    return {
      kind: 'two',
      key: `lunch:two-${a}`,
      guide: 'lunch-two',
      text: pairSays(pair),
      show: `So the ${MANY_OF[a]} and the ${MANY_OF[b]} go into this box.`,
      done: 'Two good boxes, and everybody likes what is in them!',
      foods: shuffle(rng, [a, b, ...some(rng, GREEN, 3, [b]), ...some(rng, GRAIN, 2), ...some(rng, GROW, 1, [a])]),
      places: BOX,
      full: NOTHING,
      shut: [],
      no: pair,
    }
  })

const LEVELS: readonly Maker[] = [half, corners, box, missing, treats, from, grows, steps, wish, rainbow, note, two]
export const makeLunchRound = (level: number, rng: Rng, weigh: Weigh = evenly): LunchTask[] =>
  LEVELS[Math.min(LUNCH_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** What can be said in a task, apart from the cheers. */
export function lunchWordsOf(task: LunchTask): string[] {
  const all = [task.text, task.show, task.done]
  switch (task.kind) {
    case 'from':
    case 'grows':
      return [...all, ...task.why]
    case 'steps':
      return [...all, ...ORDERS[task.order].steps, LUNCH_SAYS.notYet]
    case 'treats':
      return [...all, LUNCH_SAYS.stays, ...task.foods.map(nameOf)]
    default:
      return [
        ...all,
        ...task.foods.flatMap((food) => [nameOf(food), foodOf(food).say]),
        LUNCH_SAYS.greenFull,
        LUNCH_SAYS.cornerFull,
        ...(task.note ? [LUNCH_SAYS.notNoted] : []),
        ...(task.wish ? [WISHES[task.wish].why] : []),
        ...(task.kind === 'rainbow' ? COLOURS.map(colourTaken) : []),
        ...(task.no ? task.no.map(leftFor) : []),
      ]
  }
}

/** For the grown-up's list. */
export function lunchLabel(value: string): string | null {
  const at = value.indexOf('-')
  const [what, id] = [value.slice(0, at), value.slice(at + 1)]
  const food = id in Object.fromEntries(FOOD_IDS.map((one) => [one, 1])) ? foodOf(id as FoodId).name : null
  switch (what) {
    case 'half':
      return food && `Is it a fruit or a vegetable: ${food}`
    case 'corners':
    case 'box':
      return food && `What it is good for: ${food}`
    case 'missing':
      return `What is missing: ${{ green: 'fruit and vegetables', grain: 'something for energy', grow: 'something that helps you grow' }[id] ?? id}`
    case 'treats':
      return food && `Only for now and then: ${food}`
    case 'from':
      return id in FROM ? `What it is made from: ${id}` : null
    case 'grows':
      return id in GROWS ? `Where do ${GROWS[id as GrowsId].many} grow?` : null
    case 'steps':
      return id in ORDERS
        ? `What comes first: ${{ hands: 'washing hands', teeth: 'brushing teeth', sandwich: 'making a sandwich', soup: 'from the garden to the soup', juice: 'making juice' }[id]}`
        : null
    case 'wish':
      return id in WISHES ? 'Packing for somebody who cannot eat everything' : null
    case 'rainbow':
      return `Fruit and vegetables in many colours: ${id}`
    case 'note':
      return food && `Reading "${food}"`
    case 'two':
      return 'Two boxes at once, with something one of them does not eat'
    default:
      return null
  }
}
