/**
 * Peekaboo: story sums. Animals hop into a hat, some hop out again, and
 * nobody can see how many are in there now. She works it out from the story,
 * taps the number, and they all jump out to be counted.
 *
 * What is practised is the story, not the sum: hearing whether things come or
 * go away, and which number is asked for. So every kind of story has a key of
 * its own ("story:less"), and the numbers follow the sums she finds hard.
 *
 * This file writes the stories; the screen acts them out.
 */
import { countPhrase, emojiName, emojiPlural, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, pickWeighted, sample, shuffle, type Rng } from '../lib/random'
import { range } from './numerals'

/**
 * more: some come. less: some go away. both: two kinds together.
 * came, went: how many came, or went, is what is asked.
 * morethan, fewerthan: one friend has more, or fewer, than another.
 * three: three kinds together. inout, outin: some come and then some go away,
 * or the other way about. firstin, firstout: how many there were before
 * anybody came, or went.
 */
export const STORY_KINDS = [
  'more',
  'less',
  'both',
  'came',
  'went',
  'morethan',
  'fewerthan',
  'three',
  'inout',
  'outin',
  'firstin',
  'firstout',
] as const
export type StoryKind = (typeof STORY_KINDS)[number]
export type Sign = '+' | '−'

export const storyKey = (kind: StoryKind): string => `story:${kind}`

/** One sentence, and what is seen while it is said. */
export type Beat = {
  say: string
  /** Who goes in or comes out, one after another. Without a number they hide in a cloud, because it is not told. */
  walk?: { who: EmojiId; many: number | null; way: 'in' | 'out' }
  /** The number on the sign from now on; null is a question mark, because it is not told. */
  sign?: number | null
}

/** One of those behind the lid. The ones that make up the answer are counted. */
export type Peek = { who: EmojiId; as: 'here' | 'new' | 'gone'; counted: boolean }

export type Story = {
  key: string
  kind: StoryKind
  /** The first story of this sort is worked out together. */
  guide: string
  place: Place
  /** For comparing: the two friends, the one whose things can be seen first. */
  friends?: [EmojiId, EmojiId]
  beats: Beat[]
  ask: string
  /** The number sentence; the number that is asked for is null. */
  sum: {
    left: number | null
    sign: Sign
    right: number | null
    /** What comes after that, in a story with three numbers. */
    then?: { sign: Sign; n: number }
    total: number | null
  }
  /** She says whether to add or to take away before she gives the number. */
  signed: boolean
  answer: number
  /** What is seen when the lid comes off: one group, or a row for each friend. */
  peek: Peek[][]
  /** Said when it is right. */
  done: string
  /** Said when she chose the wrong sign. */
  why: string
  /** Said as the lid is lifted for her: which ones to count, never how many. */
  look: string
}

export const STORIES = 5

// ------------------------------------------------------------------- places

type Verb = [one: string, many: string]

export type Place = {
  id: string
  picture: EmojiId
  guests: EmojiId[]
  verb: Verb
  /** "into the hat", "in", "out", "in the hat" */
  into: string
  more: string
  away: string
  at: string
  /** What the guests are together, where they can be mixed. */
  all?: string
  /** Somebody puts them in and eats them: they do not walk. */
  by?: EmojiId[]
}

const FRUIT: EmojiId[] = ['apple', 'banana', 'orange', 'pear', 'strawberry', 'lemon', 'peach']

export const PLACES: Place[] = [
  {
    id: 'hat',
    picture: 'hat',
    guests: ['rabbit', 'frog', 'mouse'],
    verb: ['hops', 'hop'],
    into: 'into the hat',
    more: 'in',
    away: 'out',
    at: 'in the hat',
    all: 'animals',
  },
  {
    id: 'house',
    picture: 'house',
    guests: ['cat', 'dog', 'hedgehog', 'mouse'],
    verb: ['runs', 'run'],
    into: 'into the house',
    more: 'in',
    away: 'out',
    at: 'in the house',
    all: 'animals',
  },
  {
    id: 'tent',
    picture: 'tent',
    guests: ['bear', 'fox', 'koala', 'tiger'],
    verb: ['goes', 'go'],
    into: 'into the tent',
    more: 'in',
    away: 'out',
    at: 'in the tent',
    all: 'animals',
  },
  {
    id: 'tree',
    picture: 'tree',
    guests: ['owl', 'parrot', 'bat'],
    verb: ['flies', 'fly'],
    into: 'into the tree',
    more: 'in',
    away: 'away',
    at: 'in the tree',
    all: 'animals',
  },
  {
    id: 'bus',
    picture: 'bus',
    guests: ['pig', 'cow', 'lion', 'panda'],
    verb: ['gets', 'get'],
    into: 'on the bus',
    more: 'on',
    away: 'off',
    at: 'on the bus',
    all: 'animals',
  },
  {
    id: 'castle',
    picture: 'castle',
    guests: ['dragon', 'princess', 'unicorn'],
    verb: ['walks', 'walk'],
    into: 'into the castle',
    more: 'in',
    away: 'out',
    at: 'in the castle',
  },
  {
    id: 'rocket',
    picture: 'rocket',
    guests: ['robot', 'monkey', 'hamster'],
    verb: ['climbs', 'climb'],
    into: 'into the rocket',
    more: 'in',
    away: 'out',
    at: 'in the rocket',
  },
  {
    id: 'ship',
    picture: 'ship',
    guests: ['penguin', 'polarbear', 'seal', 'sheep'],
    verb: ['gets', 'get'],
    into: 'on the ship',
    more: 'on',
    away: 'off',
    at: 'on the ship',
    all: 'animals',
  },
  {
    id: 'basket',
    picture: 'basket',
    guests: FRUIT,
    verb: ['', ''],
    into: 'in the basket',
    more: 'in',
    away: '',
    at: 'in the basket',
    all: 'pieces of fruit',
    by: ['bear', 'monkey', 'rabbit', 'elephant'],
  },
]

/** Who is compared with whom, and what they have. */
const PAIRS: [EmojiId, EmojiId][] = [
  ['cat', 'dog'],
  ['bear', 'rabbit'],
  ['panda', 'pig'],
  ['monkey', 'koala'],
  ['frog', 'mouse'],
  ['lion', 'tiger'],
]
const OWNED: EmojiId[] = [...FRUIT, 'cookie', 'cupcake', 'ball', 'balloon', 'carrot']

const goes = (place: Place, n: number) => place.verb[n === 1 ? 0 : 1]
/** "2 more rabbits" */
const moreOf = (n: number, who: EmojiId) => `${n} more ${n === 1 ? emojiName(who) : emojiPlural(who)}`
const thereAre = (n: number, who: EmojiId, at: string) =>
  `There ${n === 1 ? 'is' : 'are'} ${countPhrase(n, who)} ${at}.`

/** The sentences a place needs, whether its guests walk or are put in by somebody. */
function telling(place: Place, who: EmojiId, by: EmojiId | undefined) {
  if (by) {
    const name = `The ${emojiName(by)}`
    return {
      enter: (n: number) => `${name} puts ${countPhrase(n, who)} ${place.into}.`,
      more: (n: number) => `Then ${name.toLowerCase()} puts ${moreOf(n, who)} in.`,
      less: (n: number) => `Then ${name.toLowerCase()} eats ${countPhrase(n, who)}.`,
      someMore: `Then ${name.toLowerCase()} puts some more in.`,
      someLess: `Then ${name.toLowerCase()} eats some.`,
      came: `How many more ${emojiPlural(who)} did ${name.toLowerCase()} put in?`,
      went: `How many ${emojiPlural(who)} did ${name.toLowerCase()} eat?`,
    }
  }
  return {
    enter: (n: number) => `${countPhrase(n, who)} ${goes(place, n)} ${place.into}.`,
    more: (n: number) => `Then ${moreOf(n, who)} ${goes(place, n)} ${place.more}.`,
    less: (n: number) => `Then ${countPhrase(n, who)} ${goes(place, n)} ${place.away}.`,
    someMore: `Then some more ${emojiPlural(who)} ${place.verb[1]} ${place.more}.`,
    someLess: `Then some ${emojiPlural(who)} ${place.verb[1]} ${place.away}.`,
    came: `How many more ${emojiPlural(who)} came?`,
    went: `How many ${emojiPlural(who)} went away?`,
  }
}

// ------------------------------------------------------------------- levels

type Range = [least: number, most: number]
type Level = {
  kinds: StoryKind[]
  /** The largest number in a story, and the smallest that the largest may be. */
  total: Range
  /** How many come or go. */
  part: Range
  /** She chooses + or − herself, and the first number is only told. */
  signed: boolean
  /** Only sums that go past ten: 8 and 5, 13 take away 5. */
  past?: boolean
}

export function peekabooLevel(level: number): Level {
  switch (level) {
    case 1:
      return { kinds: ['more'], total: [2, 5], part: [1, 3], signed: false }
    case 2:
      return { kinds: ['less'], total: [3, 5], part: [1, 4], signed: false }
    case 3:
      return { kinds: ['more', 'less'], total: [5, 10], part: [1, 4], signed: false }
    case 4:
      return { kinds: ['both', 'more', 'less'], total: [5, 10], part: [2, 5], signed: false }
    case 5:
      return { kinds: ['more', 'less', 'both'], total: [6, 10], part: [2, 5], signed: true }
    case 6:
      return { kinds: ['came', 'went', 'more', 'less'], total: [5, 10], part: [2, 5], signed: false }
    case 7:
      return { kinds: ['morethan', 'fewerthan'], total: [4, 10], part: [1, 4], signed: true }
    case 8:
      return {
        kinds: ['more', 'less', 'both', 'came', 'went', 'morethan', 'fewerthan'],
        total: [11, 20],
        part: [2, 9],
        signed: true,
      }
    case 9:
      return { kinds: ['three'], total: [6, 14], part: [1, 6], signed: false }
    case 10:
      return { kinds: ['inout', 'outin'], total: [4, 10], part: [1, 4], signed: false }
    case 11:
      return { kinds: ['firstin', 'firstout', 'came', 'went'], total: [5, 10], part: [2, 5], signed: false }
    default:
      return {
        kinds: ['less', 'went', 'more', 'both', 'firstin'],
        total: [11, 18],
        part: [2, 9],
        signed: true,
        past: true,
      }
  }
}

/** The number pad goes this far. */
export const padFor = (level: number): number => (level < 8 || level === 10 || level === 11 ? 10 : 20)

const ADDING: StoryKind[] = ['more', 'both', 'came', 'morethan', 'firstin']
const adds = (kind: StoryKind) => ADDING.includes(kind)

/** The sum inside a story, by the name the other games know it by. */
function factKey(kind: StoryKind, whole: number, part: number): string {
  const rest = whole - part
  return adds(kind) ? `add:${Math.min(part, rest)}+${Math.max(part, rest)}` : `take:${whole}-${part}`
}

/** The whole and the part that comes or goes. Sums she finds hard are favoured, and none is told twice. */
function numbersFor(rng: Rng, kind: StoryKind, level: Level, weigh: Weigh, used: Set<string>): [number, number] {
  // Friends compare up to ten: two longer rows would be too small to count.
  const [least, most] = kind === 'morethan' || kind === 'fewerthan' ? [4, 10] : level.total
  const pairs = range(least, most).flatMap((whole) =>
    range(level.part[0], Math.min(level.part[1], whole - 1))
      // Both groups walk in, so neither may be too long to watch.
      .filter((part) => kind !== 'both' || (whole - part >= 2 && whole - part <= 10))
      .filter((part) => !level.past || whole - part < 10)
      // "There are some bats": nobody says that of one bat.
      .filter((part) => kind !== 'firstin' || whole - part >= 2)
      .map((part): [number, number] => [whole, part]),
  )
  const fresh = pairs.filter(([whole, part]) => !used.has(factKey(kind, whole, part)))
  const pair = pickWeighted(rng, fresh.length > 0 ? fresh : pairs, ([whole, part]) => {
    const weight = weigh(factKey(kind, whole, part))
    return isShaky(weight) ? weight : 1
  })
  used.add(factKey(kind, ...pair))
  return pair
}

// ------------------------------------------------------------------ stories

const some = (n: number, who: EmojiId, as: Peek['as'] = 'here', counted = true): Peek[] =>
  Array.from({ length: n }, () => ({ who, as, counted }))

function compare(rng: Rng, kind: 'morethan' | 'fewerthan', whole: number, part: number, signed: boolean): Story {
  const [first, second] = shuffle(rng, pick(rng, PAIRS))
  const thing = pick(rng, OWNED)
  const more = kind === 'morethan'
  const has = more ? whole - part : whole
  const answer = more ? whole : whole - part
  const word = more ? 'more' : 'fewer'
  const things = part === 1 ? emojiName(thing) : emojiPlural(thing)
  return {
    key: storyKey(kind),
    kind,
    guide: guideOf(kind),
    place: PLACES.find((place) => place.id === 'basket')!,
    friends: [first, second],
    beats: [
      { say: `The ${emojiName(first)} has ${countPhrase(has, thing)}.`, sign: has },
      { say: `The ${emojiName(second)} has ${part} ${word} ${things} than the ${emojiName(first)}.` },
    ],
    ask: `How many ${emojiPlural(thing)} does the ${emojiName(second)} have?`,
    sum: { left: has, sign: more ? '+' : '−', right: part, total: null },
    signed,
    answer,
    peek: more
      ? [some(has, thing, 'here', false), [...some(has, thing), ...some(part, thing, 'new')]]
      : [some(has, thing, 'here', false), [...some(answer, thing), ...some(part, thing, 'gone', false)]],
    done: `${part} ${word} than ${has} is ${answer}.`,
    why: more
      ? `The ${emojiName(second)} has more than the ${emojiName(first)}. So we add.`
      : `The ${emojiName(second)} has fewer than the ${emojiName(first)}. So we take away.`,
    look: `Count what the ${emojiName(second)} has.`,
  }
}

/** Three kinds of guests, one after another: how many altogether? */
function threeKinds(rng: Rng, place: Place, level: Level, used: Set<string>): Story {
  const sizes = range(...level.part)
  const fits = sizes
    .flatMap((a) => sizes.flatMap((b) => sizes.map((c) => [a, b, c])))
    .filter((parts) => {
      const whole = parts[0] + parts[1] + parts[2]
      return whole >= level.total[0] && whole <= level.total[1] && parts.some((n) => n > 2)
    })
  const fresh = fits.filter((parts) => !used.has([...parts].sort().join('+')))
  const parts = pick(rng, fresh.length > 0 ? fresh : fits)
  used.add([...parts].sort().join('+'))
  const [a, b, c] = parts
  const guests = sample(rng, place.guests, 3)
  const by = place.by && pick(rng, place.by)
  const whole = a + b + c
  return {
    key: storyKey('three'),
    kind: 'three',
    guide: guideOf('three'),
    place,
    signed: false,
    beats: parts.map((n, i) => {
      const enter = telling(place, guests[i], by).enter(n)
      const say =
        i === 0
          ? enter
          : by
            ? enter.replace('The', 'And the')
            : `And ${countPhrase(n, guests[i])} ${goes(place, n)} ${place.into} too.`
      return { say, walk: { who: guests[i], many: n, way: 'in' } }
    }),
    ask: `How many ${place.all} are ${place.at} altogether?`,
    sum: { left: a, sign: '+', right: b, then: { sign: '+', n: c }, total: null },
    answer: whole,
    peek: [[...some(a, guests[0]), ...some(b, guests[1], 'new'), ...some(c, guests[2])]],
    done: `${a} and ${b} and ${c} make ${whole} altogether.`,
    why: '',
    look: 'Count them all.',
  }
}

/** Some come and then some go away, or the other way about. */
function twoSteps(rng: Rng, kind: 'inout' | 'outin', place: Place, level: Level, used: Set<string>): Story {
  const steps = range(...level.part)
  const fits = range(2, 8)
    .flatMap((n) => steps.flatMap((come) => steps.map((go) => ({ n, come, go }))))
    .filter(({ n, come, go }) => {
      const most = kind === 'inout' ? n + come : n
      const left = n + come - go
      // As many come as go, and the answer would be the number she heard first.
      return come !== go && left >= 1 && left <= 10 && most >= level.total[0] && most <= level.total[1] && n - go >= 1
    })
  const fresh = fits.filter(({ n }) => !used.has(`from:${n}`))
  const { n, come, go } = pick(rng, fresh.length > 0 ? fresh : fits)
  used.add(`from:${n}`)
  const who = pick(rng, place.guests)
  const by = place.by && pick(rng, place.by)
  const words = telling(place, who, by)
  const inside = kind === 'inout' ? n + come : n - go
  const answer = n + come - go
  const comes: Beat = { say: words.more(come), walk: { who, many: come, way: 'in' } }
  const leaves: Beat = { say: words.less(go), walk: { who, many: go, way: 'out' } }
  return {
    key: storyKey(kind),
    kind,
    guide: guideOf(kind),
    place,
    signed: false,
    beats: [{ say: thereAre(n, who, place.at), sign: n }, ...(kind === 'inout' ? [comes, leaves] : [leaves, comes])],
    ask: `How many ${emojiPlural(who)} are ${place.at} now?`,
    sum:
      kind === 'inout'
        ? { left: n, sign: '+', right: come, then: { sign: '−', n: go }, total: null }
        : { left: n, sign: '−', right: go, then: { sign: '+', n: come }, total: null },
    answer,
    peek: [[...some(n - go, who), ...some(come, who, 'new'), ...some(go, who, 'gone', false)]],
    done:
      kind === 'inout'
        ? `${n} and ${come} make ${inside}. Take away ${go}, and ${answer} ${answer === 1 ? 'is' : 'are'} left.`
        : `${n} take away ${go} leaves ${inside}. ${inside} and ${come} make ${answer}.`,
    why: '',
    look: 'Count the ones that are in there now.',
  }
}

const GUIDES: Partial<Record<StoryKind, string>> = {
  three: 'peekaboo-three',
  inout: 'peekaboo-steps',
  outin: 'peekaboo-steps',
  firstin: 'peekaboo-first',
  firstout: 'peekaboo-first',
}
const guideOf = (kind: StoryKind): string => GUIDES[kind] ?? 'peekaboo'

type OnePart = Exclude<StoryKind, 'three' | 'inout' | 'outin'>

function tell(rng: Rng, kind: OnePart, place: Place, whole: number, part: number, signed: boolean): Story {
  if (kind === 'morethan' || kind === 'fewerthan') return compare(rng, kind, whole, part, signed)
  const [who, other] = sample(rng, place.guests, 2)
  const by = place.by && pick(rng, place.by)
  const words = telling(place, who, by)
  const rest = whole - part
  const unknown = kind === 'came' || kind === 'went' || kind === 'firstin' || kind === 'firstout'
  const base = { key: storyKey(kind), kind, guide: guideOf(kind), place, signed: signed && !unknown }
  /** The first number: acted out on the early levels, only told on the later ones. */
  const opening = (n: number): Beat =>
    signed || unknown
      ? { say: thereAre(n, who, place.at), sign: n }
      : { say: words.enter(n), walk: { who, many: n, way: 'in' } }
  const plural = emojiPlural(who)
  switch (kind) {
    case 'more':
      return {
        ...base,
        beats: [opening(rest), { say: words.more(part), walk: { who, many: part, way: 'in' } }],
        ask: `How many ${plural} are ${place.at} now?`,
        sum: { left: rest, sign: '+', right: part, total: null },
        answer: whole,
        peek: [[...some(rest, who), ...some(part, who, 'new')]],
        done: `${rest} and ${part} make ${whole}.`,
        why: `More ${by ? 'go' : `${plural} ${place.verb[1]}`} ${place.more}. So we add.`,
        look: 'Count them all.',
      }
    case 'less':
      return {
        ...base,
        beats: [opening(whole), { say: words.less(part), walk: { who, many: part, way: 'out' } }],
        ask: `How many ${plural} are left ${place.at}?`,
        sum: { left: whole, sign: '−', right: part, total: null },
        answer: rest,
        peek: [[...some(rest, who), ...some(part, who, 'gone', false)]],
        done: `${whole} take away ${part} leaves ${rest}.`,
        why: by
          ? `The ${emojiName(by)} eats some. So we take away.`
          : `Some ${plural} ${place.verb[1]} ${place.away}. So we take away.`,
        look: 'Count the ones that are left.',
      }
    case 'both':
      return {
        ...base,
        beats: by
          ? [
              { say: words.enter(rest), walk: { who, many: rest, way: 'in' } },
              {
                say: telling(place, other, by).enter(part).replace('The', 'And the'),
                walk: { who: other, many: part, way: 'in' },
              },
            ]
          : [
              { say: words.enter(rest), walk: { who, many: rest, way: 'in' } },
              {
                say: `And ${countPhrase(part, other)} ${goes(place, part)} ${place.into} too.`,
                walk: { who: other, many: part, way: 'in' },
              },
            ],
        ask: `How many ${place.all} are ${place.at} altogether?`,
        sum: { left: rest, sign: '+', right: part, total: null },
        answer: whole,
        peek: [[...some(rest, who), ...some(part, other, 'new')]],
        done: `${rest} and ${part} make ${whole} altogether.`,
        why: 'We want to know how many altogether. So we add.',
        look: 'Count them all.',
      }
    case 'came':
      return {
        ...base,
        beats: [
          opening(rest),
          { say: words.someMore, walk: { who, many: null, way: 'in' } },
          { say: `Now there are ${whole}.`, sign: whole },
        ],
        ask: words.came,
        sum: { left: rest, sign: '+', right: null, total: whole },
        answer: part,
        peek: [[...some(rest, who, 'here', false), ...some(part, who, 'new')]],
        done: `${rest} and ${part} make ${whole}.`,
        why: '',
        look: 'Count the new ones.',
      }
    case 'went':
      return {
        ...base,
        beats: [
          opening(whole),
          { say: words.someLess, walk: { who, many: null, way: 'out' } },
          { say: `Now there ${rest === 1 ? 'is' : 'are'} ${rest}.`, sign: rest },
        ],
        ask: words.went,
        sum: { left: whole, sign: '−', right: null, total: rest },
        answer: part,
        peek: [[...some(rest, who, 'here', false), ...some(part, who, 'gone')]],
        done: `${whole} take away ${part} leaves ${rest}.`,
        why: '',
        look: by ? 'Count the ones that were eaten.' : 'Count the ones that went away.',
      }
    case 'firstin':
      return {
        ...base,
        beats: [
          { say: `There are some ${plural} ${place.at}.`, sign: null },
          { say: words.more(part), walk: { who, many: part, way: 'in' } },
          { say: `Now there are ${whole}.`, sign: whole },
        ],
        ask: `How many ${plural} were ${place.at} at first?`,
        sum: { left: null, sign: '+', right: part, total: whole },
        answer: rest,
        peek: [[...some(rest, who), ...some(part, who, 'new', false)]],
        done: `${rest} and ${part} make ${whole}.`,
        why: '',
        look: 'Count the ones that were there first.',
      }
    case 'firstout':
      return {
        ...base,
        beats: [
          { say: `There are some ${plural} ${place.at}.`, sign: null },
          { say: words.less(part), walk: { who, many: part, way: 'out' } },
          { say: `Now there ${rest === 1 ? 'is' : 'are'} ${rest}.`, sign: rest },
        ],
        ask: `How many ${plural} were ${place.at} at first?`,
        sum: { left: null, sign: '−', right: part, total: rest },
        answer: whole,
        peek: [[...some(rest, who), ...some(part, who, 'gone')]],
        done: `${whole} take away ${part} leaves ${rest}.`,
        why: '',
        look: by ? 'Count them all, with the ones that were eaten.' : 'Count them all, with the ones that went away.',
      }
  }
}

/** The stories of one round: each in another place while there are enough. */
export function makeStories(level: number, rng: Rng, weigh: Weigh = evenly, count = STORIES): Story[] {
  const rules = peekabooLevel(level)
  const kinds = chooseRound(rng, rules.kinds, (kind) => weigh(storyKey(kind)), count, { again: true })
  const used = new Set<string>()
  let places = shuffle(rng, PLACES)
  return kinds.map((kind) => {
    const fits = (place: Place) => (kind !== 'both' && kind !== 'three') || place.all !== undefined
    const place = places.find(fits) ?? PLACES.find(fits)!
    places = places.filter((other) => other !== place)
    if (kind === 'three') return threeKinds(rng, place, rules, used)
    if (kind === 'inout' || kind === 'outin') return twoSteps(rng, kind, place, rules, used)
    const [whole, part] = numbersFor(rng, kind, rules, weigh, used)
    return tell(rng, kind, place, whole, part, rules.signed)
  })
}
