/**
 * Owl School: Teacher Owl hands out worksheets, and her finger is the pencil. Circle it, tick it, underline it, cross it
 * out, match, colour in: these words stand on every worksheet of the first year at school, and nobody explains them
 * there. What her drawing is, is worked out in `tracing/marks.ts`.
 */
import type { EmojiId } from '../data/emoji'
import { chooseRound, evenly, shakyFirst, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import type { Mark } from '../tracing/marks'

export const SHEET_TASKS = 5
export const SHEET_LEVELS = 10

/** A picture or a word on the page; `size` 1 is as big as there is room. */
export type Item = { pic?: EmojiId; text?: string; dots?: number; size?: number }
export type Order = { mark: Mark; at: number[] }

type Words = {
  key: string
  /** The first one with this mark is done together. */
  guide: string
  /** What is written at the top. */
  text: string
  /** What is said: the same, unless she reads it by herself. */
  say: string
  done: string
  show: string
}
export type Layout = 'grid' | 'row' | 'spelt' | 'lines'
export type MarkTask = Words & {
  kind: 'mark'
  layout: Layout
  items: Item[]
  /** A box beside each, for a tick. */
  boxes: boolean
  orders: Order[]
  /** She says herself when it is finished: `less` is said when something is missing. */
  finish: { less: string } | null
  /** So many of them, and it does not matter which. */
  many: number | null
}
export type Colour = 'red' | 'yellow' | 'blue' | 'green' | 'orange' | 'purple' | 'pink' | 'brown'
export const CRAYONS: Record<Colour, string> = {
  red: '#ee4b4b',
  yellow: '#ffcf33',
  blue: '#3f8fe8',
  green: '#4bb65a',
  orange: '#ff9334',
  purple: '#8e62e0',
  pink: '#ff86b6',
  brown: '#9a6238',
}
export const OUTLINES = ['star', 'heart', 'balloon', 'fish', 'house', 'hat', 'cup', 'boat'] as const
export type Outline = (typeof OUTLINES)[number]
export type ColourTask = Words & {
  kind: 'colour'
  row: boolean
  things: { what: Outline; size: number }[]
  crayons: Colour[]
  colour: Colour
  at: number[]
  finish: { less: string } | null
  many: number | null
}
export type MatchTask = Words & {
  kind: 'match'
  left: Item[]
  right: Item[]
  /** The one on the right that belongs to each on the left. */
  pairs: number[]
}
export type SheetTask = MarkTask | ColourTask | MatchTask

// ------------------------------------------------------------------ what is said

/** What each of these words means: for the hint, and when something else was drawn. */
export const MEANS: Record<Mark, string> = {
  circle: 'A circle goes all the way around it.',
  tick: 'A tick goes down a little, and then up.',
  cross: 'To cross it out, draw two lines through it.',
  line: 'Underline it: draw a line under it.',
}
/** What she drew, when it was something else. */
export const SEES: Record<Mark, string> = {
  circle: 'That is a circle.',
  tick: 'That is a tick.',
  cross: 'That is crossed out.',
  line: 'That is a line below it.',
}
const DONE: Record<Mark, string> = {
  circle: 'A circle all the way around.',
  tick: 'What a fine tick!',
  cross: 'It is crossed out.',
  line: 'A line right under it.',
}
export const SHEET_SAYS = {
  other: 'Look again. That is a different one.',
  both: 'Only one of them!',
  apart: 'Those two do not belong together.',
  crayon: 'That is a different colour.',
  more: 'There are more. Look again!',
  few: 'Not enough yet. Count again.',
  many: 'That is too many. Count again.',
  draw: 'Draw it with your finger.',
  read: 'Read it, and do it!',
  join: 'Draw a line from one to the other.',
  colour: 'Take the crayon, and colour it in.',
  all: 'Colour all of it in.',
  one: 'Now one more line, the other way.',
  ready: 'All done? Then tap the button.',
} as const
export const THANKS = 'All your sheets are done. Look, now they can fly!'

const SHORT: Record<Mark, (what: string) => string> = {
  circle: (what) => `Circle ${what}.`,
  tick: (what) => `Tick ${what}.`,
  cross: (what) => `Cross out ${what}.`,
  line: (what) => `Underline ${what}.`,
}

const marked = (key: string, text: string, items: Item[], orders: Order[], more: Partial<MarkTask> = {}): MarkTask => ({
  kind: 'mark',
  key,
  guide: `sheet-${orders[0].mark}`,
  text,
  say: text,
  done: DONE[orders[0].mark],
  show: MEANS[orders[0].mark],
  layout: 'grid',
  items,
  boxes: orders.some(({ mark }) => mark === 'tick'),
  orders,
  finish: null,
  many: null,
  ...more,
})

type Maker = (rng: Rng, weigh: Weigh) => SheetTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string, count = SHEET_TASKS) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), count, { again: true })
const pics = (ids: readonly EmojiId[]): Item[] => ids.map((pic) => ({ pic }))

// ------------------------------------------------------------------ level by level

const TO_CIRCLE = [
  'cat',
  'dog',
  'fish',
  'bird',
  'star',
  'car',
  'bus',
  'ball',
  'hat',
  'apple',
  'banana',
  'tree',
] as const
const TO_TICK = ['bus', 'sun', 'cake', 'key', 'pig', 'shoe'] as const
const TO_CROSS = ['hat', 'egg', 'frog', 'moon', 'bell', 'cup'] as const

/** One picture among four. */
const one = (rng: Rng, mark: Mark, what: EmojiId, others: readonly EmojiId[], text: string): MarkTask => {
  const all = shuffle(rng, [
    what,
    ...sample(
      rng,
      others.filter((id) => id !== what),
      3,
    ),
  ])
  return marked(`mark:${mark}-${what}`, text, pics(all), [{ mark, at: [all.indexOf(what)] }])
}

const circles: Maker = (rng, weigh) =>
  five(rng, TO_CIRCLE, weigh, (what) => `mark:circle-${what}`).map((what) =>
    one(rng, 'circle', what, TO_CIRCLE, `Circle the ${what}.`),
  )

const ticks: Maker = (rng, weigh) => {
  const all = [...TO_TICK, ...TO_CROSS]
  const things = { tick: shuffle(rng, TO_TICK), cross: shuffle(rng, TO_CROSS) }
  return five(rng, ['tick', 'cross'] as const, weigh, (mark) => `mark:${mark}-one`).map((mark, i) => {
    const what = things[mark][i]
    const text = mark === 'tick' ? `Put a tick next to the ${what}.` : `Cross out the ${what}.`
    return { ...one(rng, mark, what, all, text), key: `mark:${mark}-one` }
  })
}

const TO_UNDERLINE = ['duck', 'cup', 'ring', 'bee', 'bed'] as const
/** Words she can sound out, each among others that look a little like it. */
const LOOKS_LIKE: Record<string, readonly string[]> = {
  cat: ['cap', 'dog', 'sit'],
  dog: ['dig', 'bag', 'cat'],
  sun: ['run', 'sit', 'hen'],
  bus: ['bun', 'sad', 'pig'],
  hat: ['hot', 'mat', 'bed'],
  pig: ['pin', 'big', 'cup'],
}
const words = (rng: Rng, mark: Mark, word: string, near: readonly string[], text: string, key: string): MarkTask => {
  const all = shuffle(rng, [word, ...near])
  return marked(
    key,
    text,
    all.map((text) => ({ text })),
    [{ mark, at: [all.indexOf(word)] }],
  )
}
const lines: Maker = (rng, weigh) => {
  const pictures = shuffle(rng, TO_UNDERLINE)
  const keyOf = (what: string) => (what === 'picture' ? 'mark:line-one' : `mark:word-${what}`)
  const known = shuffle(rng, Object.keys(LOOKS_LIKE))
  const shaky = shakyFirst(known, (word) => weigh(keyOf(word)), 1)
  const some = [...shaky, ...known.filter((word) => !shaky.includes(word))].slice(0, 3)
  return five(rng, ['picture', ...some], weigh, keyOf).map((what, i) =>
    what === 'picture'
      ? { ...one(rng, 'line', pictures[i], TO_UNDERLINE, `Underline the ${pictures[i]}.`), key: keyOf(what) }
      : words(rng, 'line', what, LOOKS_LIKE[what], `Underline the word ${what}.`, keyOf(what)),
  )
}

const EATS = [
  ['monkey', 'banana'],
  ['rabbit', 'carrot'],
  ['mouse', 'cheese'],
  ['dog', 'bone'],
  ['cat', 'fish'],
] as const satisfies readonly (readonly [EmojiId, EmojiId])[]
const RHYMES = [
  ['cat', 'hat'],
  ['bee', 'tree'],
  ['car', 'star'],
  ['moon', 'spoon'],
  ['mouse', 'house'],
  ['bear', 'pear'],
  ['cake', 'snake'],
] as const satisfies readonly (readonly [EmojiId, EmojiId])[]
const LETTERS = ['A', 'B', 'D', 'E', 'G', 'H', 'M', 'N', 'Q', 'R', 'T'] as const
const READS = ['cat', 'dog', 'sun', 'bus', 'hat', 'bed', 'pig', 'cup'] as const satisfies readonly EmojiId[]
export const SORTS = ['eats', 'letters', 'dots', 'words', 'rhymes'] as const
export type Sort = (typeof SORTS)[number]
const MATCH_TEXT: Record<Sort, string> = {
  eats: 'Match the animals with what they eat.',
  letters: 'Match the big letters with the small letters.',
  dots: 'Match the numbers with the dots.',
  words: 'Match the words with the pictures.',
  rhymes: 'Match the pictures that rhyme.',
}
function pairsOf(rng: Rng, sort: Sort): [Item, Item][] {
  switch (sort) {
    case 'eats':
      return sample(rng, EATS, 3).map(([a, b]) => [{ pic: a }, { pic: b }])
    case 'rhymes':
      return sample(rng, RHYMES, 3).map(([a, b]) => [{ pic: a }, { pic: b }])
    case 'letters':
      return sample(rng, LETTERS, 3).map((letter) => [{ text: letter }, { text: letter.toLowerCase() }])
    case 'dots':
      return sample(rng, [2, 3, 4, 5, 6], 3).map((n) => [{ text: String(n) }, { dots: n }])
    case 'words':
      return sample(rng, READS, 3).map((word) => [{ text: word }, { pic: word }])
  }
}
const matches: Maker = (rng, weigh) =>
  five(rng, SORTS, weigh, (sort) => `mark:match-${sort}`).map((sort): MatchTask => {
    const pairs = pairsOf(rng, sort)
    // Never all of them straight across.
    let order = shuffle(rng, [0, 1, 2])
    while (order.every((n, i) => n === i)) order = shuffle(rng, [0, 1, 2])
    return {
      kind: 'match',
      key: `mark:match-${sort}`,
      guide: 'sheet-match',
      text: MATCH_TEXT[sort],
      say: MATCH_TEXT[sort],
      done: 'All of them belong together.',
      show: SHEET_SAYS.join,
      left: pairs.map(([item]) => item),
      right: order.map((n) => pairs[n][1]),
      pairs: [0, 1, 2].map((n) => order.indexOf(n)),
    }
  })

// ------------------------------------------------------------------ colouring in

const PLAIN: readonly [Outline, Colour][] = [
  ['star', 'yellow'],
  ['heart', 'red'],
  ['balloon', 'blue'],
  ['fish', 'orange'],
  ['house', 'pink'],
  ['hat', 'purple'],
  ['cup', 'green'],
  ['boat', 'brown'],
]
const SIZED: readonly [size: 'big' | 'small', what: Outline, colour: Colour][] = [
  ['big', 'fish', 'blue'],
  ['small', 'star', 'red'],
  ['big', 'heart', 'pink'],
  ['small', 'hat', 'green'],
]
const COUNTED: readonly [many: number, name: string, what: Outline, colour: Colour][] = [
  [2, 'two', 'balloon', 'green'],
  [3, 'three', 'star', 'yellow'],
  [4, 'four', 'heart', 'red'],
]
const plural: Record<Outline, string> = {
  star: 'stars',
  heart: 'hearts',
  balloon: 'balloons',
  fish: 'fish',
  house: 'houses',
  hat: 'hats',
  cup: 'cups',
  boat: 'boats',
}
const coloured = (
  rng: Rng,
  key: string,
  text: string,
  colour: Colour,
  things: ColourTask['things'],
  at: number[],
  more: Partial<ColourTask> = {},
): ColourTask => ({
  kind: 'colour',
  key,
  guide: 'sheet-colour',
  text,
  say: text,
  done: 'What a bright colour!',
  show: SHEET_SAYS.colour,
  row: false,
  things,
  crayons: shuffle(rng, [
    colour,
    ...sample(
      rng,
      (Object.keys(CRAYONS) as Colour[]).filter((c) => c !== colour),
      3,
    ),
  ]),
  colour,
  at,
  finish: null,
  many: null,
  ...more,
})
const plain = (
  rng: Rng,
  [what, colour]: readonly [Outline, Colour],
  text = `Colour the ${what} ${colour}.`,
): ColourTask => {
  const all = shuffle(rng, [
    what,
    ...sample(
      rng,
      OUTLINES.filter((other) => other !== what),
      3,
    ),
  ])
  return coloured(
    rng,
    'mark:colour-one',
    text,
    colour,
    all.map((what) => ({ what, size: 1 })),
    [all.indexOf(what)],
  )
}
const sized = (rng: Rng, [size, what, colour]: (typeof SIZED)[number]): ColourTask => {
  const other = pick(
    rng,
    OUTLINES.filter((id) => id !== what),
  )
  const things = shuffle(rng, [
    { what, size: 1 },
    { what, size: 0.58 },
    { what: other, size: 1 },
    { what: other, size: 0.58 },
  ])
  const at = things.findIndex((thing) => thing.what === what && (thing.size === 1) === (size === 'big'))
  return coloured(rng, `mark:colour-${size}`, `Colour the ${size} ${what} ${colour}.`, colour, things, [at])
}
const counted = (rng: Rng, [many, name, what, colour]: (typeof COUNTED)[number]): ColourTask => {
  const things = Array.from({ length: 6 }, () => ({ what, size: 1 }))
  return coloured(
    rng,
    'mark:colour-count',
    `Colour ${name} ${plural[what]} ${colour}.`,
    colour,
    things,
    [0, 1, 2, 3, 4, 5],
    {
      many,
      finish: { less: SHEET_SAYS.few },
      done: 'That is just enough.',
    },
  )
}
const COLOURING = ['one', 'big', 'small', 'count'] as const
const colours: Maker = (rng, weigh) => {
  const things = shuffle(rng, PLAIN)
  return five(rng, COLOURING, weigh, (kind) => `mark:colour-${kind}`).map((kind, i) =>
    kind === 'one'
      ? plain(rng, things[i])
      : kind === 'count'
        ? counted(rng, pick(rng, COUNTED))
        : sized(
            rng,
            pick(
              rng,
              SIZED.filter(([size]) => size === kind),
            ),
          ),
  )
}

// ------------------------------------------------------------------ with a little more to think about

type Ready = (rng: Rng) => SheetTask
const three = (pic: EmojiId): Item[] => [
  { pic, size: 1 },
  { pic, size: 0.72 },
  { pic, size: 0.46 },
]
const bySize = (rng: Rng, mark: Mark, pic: EmojiId, size: number, word: string): MarkTask => {
  const items = shuffle(rng, three(pic))
  return marked(`mark:${mark}-size`, SHORT[mark](`the ${word} ${pic}`), items, [
    { mark, at: [items.findIndex((item) => item.size === size)] },
  ])
}
/** One of them is meant, and it is told by what it is or can do. */
const told = (rng: Rng, mark: Mark, what: string, right: readonly EmojiId[], others: readonly EmojiId[]): MarkTask => {
  const target = pick(rng, right)
  const all = shuffle(rng, [target, ...sample(rng, others, 3)])
  return marked(`mark:${mark}-told`, SHORT[mark](what), pics(all), [{ mark, at: [all.indexOf(target)] }])
}
const written = (rng: Rng, mark: Mark, what: string, right: string, others: readonly string[]): MarkTask =>
  words(rng, mark, right, sample(rng, others, 3), SHORT[mark](what), `mark:${mark}-told`)
const placed = (rng: Rng, what: Outline, colour: Colour, at: number, name: string): ColourTask =>
  coloured(
    rng,
    'mark:colour-place',
    `Colour the ${name} ${what} ${colour}.`,
    colour,
    [0, 1, 2].map(() => ({ what, size: 1 })),
    [at],
    { row: true },
  )
const MIXED: Record<Mark | 'colour', readonly Ready[]> = {
  circle: [
    (rng) => bySize(rng, 'circle', 'fish', 0.46, 'smallest'),
    (rng) => bySize(rng, 'circle', 'ball', 1, 'biggest'),
  ],
  tick: [
    (rng) =>
      told(
        rng,
        'tick',
        'the animal that can fly',
        ['bird', 'bee', 'butterfly'],
        ['cow', 'pig', 'dog', 'rabbit', 'fish'],
      ),
    (rng) =>
      told(
        rng,
        'tick',
        'the animal that lives in the sea',
        ['whale', 'octopus', 'dolphin'],
        ['cow', 'lion', 'bee', 'rabbit'],
      ),
  ],
  cross: [
    (rng) =>
      told(
        rng,
        'cross',
        'the one that is not an animal',
        ['car', 'cup', 'chair'],
        ['cow', 'lion', 'bee', 'rabbit', 'frog'],
      ),
    (rng) =>
      told(
        rng,
        'cross',
        'the one that you cannot eat',
        ['shoe', 'key', 'umbrella'],
        ['apple', 'bread', 'cheese', 'carrot', 'banana'],
      ),
  ],
  line: [
    (rng) => written(rng, 'line', 'the longest word', 'elephant', ['cat', 'dog', 'sun', 'hat']),
    (rng) => written(rng, 'line', 'the number seven', '7', ['1', '4', '9', '2']),
    (rng) => written(rng, 'line', 'the number twelve', '12', ['20', '21', '2', '10']),
  ],
  colour: [
    (rng) => placed(rng, 'balloon', 'red', 1, 'middle'),
    (rng) => placed(rng, 'star', 'blue', 2, 'last'),
    (rng) => placed(rng, 'boat', 'green', 0, 'first'),
  ],
}
const MIXED_KEYS: Record<keyof typeof MIXED, string> = {
  circle: 'mark:circle-size',
  tick: 'mark:tick-told',
  cross: 'mark:cross-told',
  line: 'mark:line-told',
  colour: 'mark:colour-place',
}
const mixed: Maker = (rng, weigh) =>
  five(rng, Object.keys(MIXED) as (keyof typeof MIXED)[], weigh, (mark) => MIXED_KEYS[mark]).map((mark) =>
    pick(rng, MIXED[mark])(rng),
  )

type Group = { id: string; mark: Mark; text: string; yes: readonly EmojiId[]; no: readonly EmojiId[] }
const GROUPS: readonly Group[] = [
  {
    id: 'animals',
    mark: 'circle',
    text: 'Circle every animal.',
    yes: ['cat', 'dog', 'fish', 'bird', 'cow', 'frog', 'horse', 'duck'],
    no: ['car', 'hat', 'cup', 'tree', 'ball', 'key'],
  },
  {
    id: 'food',
    mark: 'tick',
    text: 'Tick everything that you can eat.',
    yes: ['apple', 'banana', 'bread', 'cheese', 'carrot', 'cake', 'pizza'],
    no: ['shoe', 'car', 'key', 'ball', 'book', 'umbrella'],
  },
  {
    id: 'flying',
    mark: 'cross',
    text: 'Cross out everything that can fly.',
    yes: ['bird', 'bee', 'butterfly', 'airplane', 'helicopter'],
    no: ['car', 'fish', 'cow', 'tree', 'shoe', 'bus'],
  },
  {
    id: 'wheels',
    mark: 'line',
    text: 'Underline everything that has wheels.',
    yes: ['car', 'bus', 'bicycle', 'truck', 'tractor'],
    no: ['cat', 'tree', 'hat', 'fish', 'cup', 'apple'],
  },
  {
    id: 'clothes',
    mark: 'circle',
    text: 'Circle everything that you can wear.',
    yes: ['hat', 'shoe', 'dress', 'scarf', 'sock'],
    no: ['car', 'fish', 'apple', 'cup', 'tree', 'ball'],
  },
]
const every: Maker = (rng, weigh) =>
  five(rng, GROUPS, weigh, ({ id }) => `mark:every-${id}`).map(({ id, mark, text, yes, no }): MarkTask => {
    const many = pick(rng, [2, 3, 3, 4])
    const right = sample(rng, yes, many)
    const all = shuffle(rng, [...right, ...sample(rng, no, 6 - many)])
    return marked(`mark:every-${id}`, text, pics(all), [{ mark, at: right.map((id) => all.indexOf(id)) }], {
      guide: 'sheet-every',
      done: 'You found them all.',
      finish: { less: SHEET_SAYS.more },
    })
  })

const TWO: readonly [Mark, EmojiId, Mark, EmojiId][] = [
  ['circle', 'cat', 'cross', 'dog'],
  ['tick', 'sun', 'cross', 'moon'],
  ['circle', 'bus', 'line', 'car'],
  ['line', 'ball', 'tick', 'hat'],
  ['cross', 'banana', 'circle', 'apple'],
  ['tick', 'fish', 'circle', 'bird'],
  ['cross', 'shoe', 'tick', 'dress'],
  ['line', 'cake', 'cross', 'egg'],
  ['circle', 'pig', 'tick', 'cow'],
]
const low = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1)
const both: Maker = (rng, weigh) =>
  five(rng, TWO, weigh, ([a, , b]) => `mark:${a}-and-${b}`).map(([a, first, b, second]) => {
    const others = TWO.flatMap(([, x, , y]) => [x, y]).filter((id) => id !== first && id !== second)
    const all = shuffle(rng, [first, second, ...sample(rng, others, 2)])
    const text = `${SHORT[a](`the ${first}`).slice(0, -1)} and ${low(SHORT[b](`the ${second}`))}`
    return marked(
      `mark:${a}-and-${b}`,
      text,
      pics(all),
      [
        { mark: a, at: [all.indexOf(first)] },
        { mark: b, at: [all.indexOf(second)] },
      ],
      { guide: 'sheet-both', done: 'You did both!' },
    )
  })

const NTH = ['first', 'second', 'third'] as const
type Nth = (typeof NTH)[number] | 'last'
type Line = { mark: Mark; nth: Nth; of: 'letter' | 'animal' | 'word' }
const LINES: readonly Line[] = [
  { mark: 'circle', nth: 'first', of: 'letter' },
  { mark: 'line', nth: 'last', of: 'letter' },
  { mark: 'cross', nth: 'second', of: 'letter' },
  { mark: 'circle', nth: 'second', of: 'animal' },
  { mark: 'cross', nth: 'last', of: 'animal' },
  { mark: 'tick', nth: 'third', of: 'animal' },
  { mark: 'line', nth: 'first', of: 'word' },
  { mark: 'circle', nth: 'last', of: 'word' },
  { mark: 'cross', nth: 'second', of: 'word' },
]
const FOUR = ['ship', 'frog', 'milk', 'nest', 'jump', 'duck'] as const
const ROWS: readonly EmojiId[] = ['cat', 'dog', 'cow', 'pig', 'frog', 'duck', 'lion', 'bear', 'bee', 'fish']
const SENTENCES = ['The cat is big', 'I can see you', 'We like the sun', 'He has a hat'] as const
const nths: Maker = (rng, weigh) => {
  const key = ({ mark, nth, of }: Line) => `mark:${mark}-${nth}-${of}`
  return five(rng, LINES, weigh, key).map((line) => {
    const { mark, nth, of } = line
    const items: Item[] =
      of === 'letter'
        ? [...pick(rng, FOUR)].map((text) => ({ text }))
        : of === 'word'
          ? pick(rng, SENTENCES)
              .split(' ')
              .map((text) => ({ text }))
          : pics(sample(rng, ROWS, 4))
    const at = nth === 'last' ? items.length - 1 : NTH.indexOf(nth)
    return marked(key(line), SHORT[mark](`the ${nth} ${of}`), items, [{ mark, at: [at] }], {
      layout: of === 'letter' ? 'spelt' : of === 'word' ? 'lines' : 'row',
      guide: 'sheet-nth',
      show: 'Count from the left.',
    })
  })
}

/** Nobody reads it out: what stands at the top is for her. */
const alone = (task: SheetTask, key: string): SheetTask => ({ ...task, key: `mark:read-${key}`, say: SHEET_SAYS.read })
const twoSizes = (rng: Rng, mark: Mark, size: 'big' | 'small', pic: EmojiId, other: EmojiId): MarkTask => {
  const items = shuffle(rng, [
    { pic, size: 1 },
    { pic, size: 0.52 },
    { pic: other, size: 1 },
    { pic: other, size: 0.52 },
  ])
  const at = items.findIndex((item) => item.pic === pic && (item.size === 1) === (size === 'big'))
  return marked('', SHORT[mark](`the ${size} ${pic}`), items, [{ mark, at: [at] }])
}
const some = (mark: Mark, many: number, name: string, pic: EmojiId): MarkTask =>
  marked('', SHORT[mark](name), pics(Array.from({ length: 6 }, () => pic)), [{ mark, at: [0, 1, 2, 3, 4, 5] }], {
    finish: { less: SHEET_SAYS.few },
    many,
    done: 'That is just enough.',
  })
const READ: Record<string, Ready> = {
  bigdog: (rng) => twoSizes(rng, 'circle', 'big', 'dog', 'cat'),
  smallpig: (rng) => twoSizes(rng, 'tick', 'small', 'pig', 'cow'),
  bighat: (rng) => twoSizes(rng, 'cross', 'big', 'hat', 'cup'),
  ship: (rng) => words(rng, 'line', 'ship', ['shop', 'chip', 'fish'], 'Underline the word ship.', ''),
  jump: (rng) => words(rng, 'circle', 'jump', ['just', 'lump', 'pump'], 'Circle the word jump.', ''),
  redfish: (rng) => plain(rng, ['fish', 'red']),
  bluestar: (rng) => sized(rng, ['big', 'star', 'blue']),
  twocats: () => some('circle', 2, 'two cats', 'cat'),
  threeeggs: () => some('cross', 3, 'three eggs', 'egg'),
}
const READ_IDS = Object.keys(READ)
const reading: Maker = (rng, weigh) =>
  five(rng, READ_IDS, weigh, (id) => `mark:read-${id}`).map((id) => alone(READ[id](rng), id))

const LEVELS: readonly Maker[] = [circles, ticks, lines, matches, colours, mixed, every, both, nths, reading]
export const makeSheetRound = (level: number, rng: Rng, weigh: Weigh = evenly): SheetTask[] =>
  LEVELS[Math.min(SHEET_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** What can be said in a round, apart from the cheers. */
export const wordsOf = (task: SheetTask): string[] => [
  task.text,
  task.say,
  task.done,
  task.show,
  ...(task.kind === 'mark' ? [...Object.values(SEES), ...task.orders.map(({ mark }) => MEANS[mark])] : []),
  ...(task.kind !== 'match' && task.finish ? [task.finish.less] : []),
  ...Object.values(SHEET_SAYS),
]

/** For the grown-up's list. */
export function sheetLabel(value: string): string | null {
  const [mark, ...more] = value.split('-')
  const what = more.join(' ')
  const names: Record<string, string> = {
    circle: 'Circling',
    tick: 'Ticking',
    cross: 'Crossing out',
    line: 'Underlining',
    colour: 'Colouring',
  }
  if (mark === 'match') return SORTS.includes(what as Sort) ? MATCH_TEXT[what as Sort].slice(0, -1) : null
  if (mark === 'word') return `Underlining the word “${what}”`
  if (mark === 'read') return what in READ ? `Reading and doing: ${READ[what](() => 0.5).text}` : null
  if (mark === 'every') return GROUPS.find(({ id }) => id === what)?.text.slice(0, -1) ?? null
  if (!(mark in names) || !what) return null
  if (what === 'size' || what === 'big' || what === 'small') return `${names[mark]} the big or the small one`
  if (what === 'one') return mark === 'tick' ? 'Putting a tick next to it' : `${names[mark]} the right one`
  if (what === 'told') return `${names[mark]} what is described in a sentence`
  if (what === 'count') return `${names[mark]} just so many`
  if (what === 'place') return `${names[mark]} the first, middle or last one`
  if (more[0] === 'and')
    return `Two things on one page: ${names[mark].toLowerCase()} and ${names[more[1]]?.toLowerCase()}`
  return `${names[mark]} the ${what}`
}
