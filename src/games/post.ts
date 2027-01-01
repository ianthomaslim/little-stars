/**
 * Post Office: Twinkle brings the post on her bicycle. She reads where it goes, sticks the stamps on, mends letters
 * in which something is missing, and at the end she writes postcards of her own, and gets an answer.
 *
 * Here are the rules and the words. The neighbours, the riddles and the postcards are in src/data/post.ts.
 */
import {
  ALIKE,
  GIFTS,
  MENDS,
  nameOf,
  QUESTIONS,
  RIDDLES,
  sentenceOf,
  WHO,
  type Answer,
  type Gift,
  type Question,
  type Who,
} from '../data/post'
import { oneOf, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, pickWeighted, randInt, sample, shuffle, type Rng } from '../lib/random'

export const LEVELS = 10
const TASKS = 5

// ------------------------------------------------------------ the street

export const DOORS = ['red', 'blue', 'green', 'yellow', 'pink', 'purple'] as const
export type Door = (typeof DOORS)[number]
export const ROOFS = ['pointed', 'flat', 'round'] as const
export type Roof = (typeof ROOFS)[number]
/** What stands in front of a house. */
export const YARDS = ['tree', 'flowers', 'bench'] as const
export type Yard = (typeof YARDS)[number]

export type House = {
  who: Who
  door: Door
  roof: Roof
  /** How many windows there are over the door. With somebody looking out there is one big one. */
  windows: number
  yard: Yard | null
  /** The colour of the wall, which nobody asks about. */
  wall: number
  /** What belongs on the sign over the door: a name, a number, or nothing. */
  sign: string
  /** The sign has fallen off. */
  lost: boolean
  /** 'face': the neighbour looks out of the window. 'shut': the curtains are drawn. 'plain': ordinary windows. */
  front: 'face' | 'shut' | 'plain'
}

export type Place =
  | { clue: 'nth'; n: number; side: Side }
  | { clue: 'between'; a: number; b: number }
  | { clue: 'next'; to: number; side: Side }
export type Side = 'left' | 'right'

/** Something that can be said of a house: what its door is like, its roof, its windows, and what stands in front of it. */
export const FACTS = ['door', 'roof', 'windows', 'yard'] as const
export type Fact = (typeof FACTS)[number]

export type StreetKind = 'name' | 'face' | 'number' | 'looks' | 'place' | 'letter'

type Base = { key: string; guide: string; text: string; say: string; hint: string }

export type StreetTask = Base & {
  form: 'street'
  kind: StreetKind
  houses: House[]
  answer: number
  /** What is written on the envelope, line by line. */
  card: string[]
  /** What is in the parcel. A letter without a name has nothing in it. */
  gift: Gift | null
  right: string
  facts?: Fact[]
  place?: Place
}

export type StampTask = Base & {
  form: 'stamps'
  cost: number
  /** The stamps there are; there are plenty of each. */
  sheet: number[]
  /** So many, and no more. */
  only: number | null
  gift: Gift
  /** Who gets it. */
  to: Who
}

export type Mark = '.' | '?'
export type MendTask = Base & {
  form: 'mend'
  from: Who
  /** Drawn on the letter. */
  pic: EmojiId
  /** As it came: small letters throughout. */
  words: string[]
  /** As it should be. */
  mended: string[]
  /** The words that need a capital letter. */
  caps: number[]
  mark: Mark
}

export type WriteTask = Base & {
  form: 'write'
  to: Who
  question: Question
  answers: Answer[]
}

export type PostTask = StreetTask | StampTask | MendTask | WriteTask
export type PostForm = PostTask['form']

/** The form of every level, for whoever wants to know without making a round. */
export const FORMS: readonly PostForm[] = [
  'street',
  'street',
  'street',
  'street',
  'street',
  'street',
  'stamps',
  'street',
  'mend',
  'write',
]

/** More stamps than this do not fit on a parcel. */
export const ROOM = 8
/** With only two to use there is room for a few too many, so that she can find that out. */
export const roomFor = (only: number | null): number => (only === null ? ROOM : 4)

// ------------------------------------------------------------ words

const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth'] as const
const SHORT = ['1st', '2nd', '3rd', '4th', '5th'] as const
const other = (side: Side): Side => (side === 'left' ? 'right' : 'left')
const windows = (n: number) => (n === 1 ? '1 window' : `${n} windows`)

/** "a red door" */
export function factOf(house: House, fact: Fact): string {
  switch (fact) {
    case 'door':
      return `a ${house.door} door`
    case 'roof':
      return `a ${house.roof} roof`
    case 'windows':
      return windows(house.windows)
    case 'yard':
      return house.yard === null
        ? 'nothing in front'
        : house.yard === 'flowers'
          ? 'flowers in front'
          : `a ${house.yard} in front`
  }
}

/** "a red door, a flat roof, and 2 windows" */
const listed = (words: string[]) =>
  words.map((word, i) => (i > 0 && i === words.length - 1 ? `and ${word}` : word)).join(', ')

/** Where a house stands, counted from one side. */
const fromSide = (at: number, count: number, side: Side) => (side === 'left' ? at : count - 1 - at)

export const TELLS = {
  letter: 'The first letter is the same. Look at all the letters.',
  mark: {
    '.': 'It tells us something. It needs a full stop.',
    '?': 'It asks something. It needs a question mark.',
  },
  ends: 'How does it end? Does it tell, or does it ask?',
  found: 'Yes! That is a capital letter now.',
  more: 'There is one more. Can you find it?',
  sent: 'Off it goes!',
  many: 'Too many stamps. Take some off.',
  full: 'There is no more room. Take one off.',
  none: 'Stick a stamp on the parcel.',
  stop: 'The full stop comes at the end.',
  capital: 'It begins with the word that has a capital letter.',
  order: 'Nearly! Some words are not in their place yet.',
  choose: 'You can choose what you like.',
  write: 'Now write it.',
  post: 'There is post for you, too! Open it.',
  cards: 'These are your postcards. Tap one to hear it.',
  love: 'Thank you for all the post!',
} as const

const signSay = (house: House) =>
  /^\d/.test(house.sign) ? `This is number ${house.sign}.` : `This sign says ${house.sign}.`

/** Why it is not that house. */
export function whyNot(task: StreetTask, at: number): string {
  const house = task.houses[at]
  const wanted = task.houses[task.answer]
  switch (task.kind) {
    case 'name':
      return `${signSay(house)} We want ${wanted.sign}.`
    case 'number':
      return `${signSay(house)} We want number ${wanted.sign}.`
    case 'face':
      return `That is ${nameOf(house.who)}. Read the name again.`
    case 'letter':
      return `It was not ${nameOf(house.who)}. Listen to the letter.`
    case 'looks': {
      const wrong = (task.facts ?? []).find((fact) => factOf(house, fact) !== factOf(wanted, fact)) ?? 'door'
      return `This house has ${factOf(house, wrong)}. We want ${factOf(wanted, wrong)}.`
    }
    case 'place': {
      const place = task.place!
      if (place.clue === 'nth')
        return `This is the ${ORDINALS[fromSide(at, task.houses.length, place.side)]} house from the ${place.side}.`
      if (place.clue === 'between') return 'This house is not between them.'
      const near = Math.abs(at - place.to) === 1
      return near ? `This is on the ${other(place.side)}. We want the ${place.side}.` : 'That is not next door.'
    }
  }
}

/** What a clue picks out, step by step: after the first fact these are left, after the second only these. */
export function leftAfter(task: StreetTask, facts: number): number[] {
  const wanted = task.houses[task.answer]
  return task.houses.flatMap((house, at) =>
    (task.facts ?? []).slice(0, facts).every((fact) => factOf(house, fact) === factOf(wanted, fact)) ? [at] : [],
  )
}

/** What comes out of the parcel: "A trumpet!" */
export const giftSay = (gift: Gift): string => {
  const words = oneOf(gift)
  return `${words[0].toUpperCase()}${words.slice(1)}!`
}

/** "5, 2, 1. That makes 8." */
export const sumSay = (stamps: readonly number[]): string =>
  stamps.length === 0
    ? TELLS.none
    : `${stamps.join(', ')}. ${stamps.length === 1 ? 'That is' : 'That makes'} ${stamps.reduce((a, b) => a + b, 0)}.`

/** What is wrong with the stamps, or null when they are right. */
export function stampsWrong({ cost, only }: StampTask, stamps: readonly number[]): string | null {
  const sum = stamps.reduce((a, b) => a + b, 0)
  if (stamps.length === 0) return TELLS.none
  if (sum > MOST_SUM) return `${TELLS.many} It costs ${cost}.`
  if (sum !== cost) return `${sumSay(stamps)} It costs ${cost}.`
  if (only !== null && stamps.length !== only) return `That makes ${cost}. But use only ${only} stamps.`
  return null
}

/** A way to pay for it: the biggest stamps first, or the two that do it. */
export function stampsFor({ cost, sheet, only }: StampTask): number[] {
  if (only === 2) {
    const first = sheet.find((a) => sheet.includes(cost - a))!
    return [first, cost - first]
  }
  const out: number[] = []
  let left = cost
  for (const stamp of [...sheet].sort((a, b) => b - a))
    while (stamp <= left) {
      out.push(stamp)
      left -= stamp
    }
  return out
}

/** What to do next with the stamps, from wherever she is. */
export type Step = { do: 'stick'; stamp: number } | { do: 'off'; at: number } | { do: 'post' }
export function nextStep(task: StampTask, stuck: readonly number[]): Step {
  if (stampsWrong(task, stuck) === null) return { do: 'post' }
  const off: Step = { do: 'off', at: stuck.length - 1 }
  const left = task.cost - stuck.reduce((a, b) => a + b, 0)
  if (task.only !== null) {
    if (stuck.length === 0) return { do: 'stick', stamp: stampsFor(task)[0] }
    return stuck.length < task.only && task.sheet.includes(left) ? { do: 'stick', stamp: left } : off
  }
  const rest = left > 0 ? stampsFor({ ...task, cost: left }) : []
  return rest.length > 0 && stuck.length + rest.length <= ROOM ? { do: 'stick', stamp: rest[0] } : off
}

/** Why a word needs a capital letter, or why it does not. */
export function capitalWhy(task: MendTask, at: number): string {
  if (!task.caps.includes(at)) return 'This word is right. Look at the first word, and at the names.'
  if (task.mended[at] === 'I') return 'When you write about yourself, I is a capital letter.'
  return at === 0 ? 'A sentence begins with a capital letter.' : 'A name begins with a capital letter.'
}

/** The pieces of her sentence: the words, and the full stop. */
export const piecesOf = (question: Question, answer: Answer): string[] => [
  ...sentenceOf(question, answer).slice(0, -1).split(' '),
  '.',
]

/** What to think of, when the pieces are not in order. */
export function orderWhy(laid: readonly string[], wanted: readonly string[]): string {
  const stop = laid.indexOf('.')
  if (stop >= 0 && stop < wanted.length - 1) return TELLS.stop
  return laid[0] === wanted[0] ? TELLS.order : TELLS.capital
}

// ------------------------------------------------------------ building a street

/** People for so many houses, the wanted one first. */
function neighbours(rng: Rng, wanted: Who, count: number, not: readonly Who[] = [], near: readonly Who[] = []): Who[] {
  const rest = WHO.filter((who) => who !== wanted && !not.includes(who) && !near.includes(who))
  return [wanted, ...near, ...sample(rng, rest, count - 1 - near.length)]
}

/** Houses that all look a little different, for people who are told apart by something else. */
function rowOf(rng: Rng, who: readonly Who[], signs: readonly string[], front: House['front']): House[] {
  const doors = shuffle(rng, DOORS)
  const walls = shuffle(rng, [0, 1, 2, 3, 4, 5])
  return who.map((one, at) => ({
    who: one,
    door: doors[at % doors.length],
    roof: pick(rng, ROOFS),
    windows: front === 'plain' ? randInt(rng, 1, 3) : 1,
    yard: rng() < 0.4 ? pick(rng, YARDS) : null,
    wall: walls[at % walls.length],
    sign: signs[at] ?? '',
    lost: false,
    front,
  }))
}

type Draft = Pick<StreetTask, 'kind' | 'key' | 'text' | 'say' | 'hint' | 'right' | 'houses' | 'answer' | 'card'> &
  Partial<Pick<StreetTask, 'facts' | 'place' | 'gift'>>

const street = (rng: Rng, draft: Draft): StreetTask => ({
  form: 'street',
  guide: `post:${draft.kind}`,
  gift: draft.kind === 'letter' ? null : pick(rng, GIFTS),
  ...draft,
})

// ------------------------------------------------------------ the ten levels

/** The easiest ones first, but a round never opens with something she finds hard. */
function easyFirst<T>(list: readonly T[], hardness: (item: T) => number, weight: (item: T) => number): T[] {
  const order = [...list].sort((a, b) => hardness(a) - hardness(b))
  const first = order.findIndex((item) => !isShaky(weight(item)))
  return first > 0 ? [order[first], ...order.filter((_, i) => i !== first)] : order
}

const letterSay = (who: Who) => `Look at the first letter. It is ${nameOf(who)[0]}.`

/** Those with a neighbour whose name begins alike, and who that is. */
const closeTo = (who: Who): Who[] => (ALIKE.find((pair) => pair.includes(who)) ?? []).filter((one) => one !== who)

/**
 * The name on the envelope, and the same name over a door (`name`), or the people themselves at their windows (`face`).
 * At the end somebody lives there too whose name begins with the same letter.
 */
function nameRound(rng: Rng, weigh: Weigh, kind: 'name' | 'face'): StreetTask[] {
  const key = (who: Who) => `post:${kind === 'name' ? 'name' : 'read'}-${who}`
  const chosen = chooseRound(rng, shuffle(rng, WHO), (who) => weigh(key(who)), TASKS)
  const order = easyFirst(
    chosen,
    (who) => closeTo(who).length,
    (who) => weigh(key(who)),
  )
  return order.map((who, i) => {
    const close = i >= 3 ? closeTo(who) : []
    const not = close.length ? [] : closeTo(who)
    const people = shuffle(rng, neighbours(rng, who, i < 2 ? 3 : 4, not, close))
    return street(rng, {
      kind,
      key: key(who),
      text: kind === 'name' ? 'Find the same name' : 'Who is this for?',
      say:
        kind === 'name'
          ? 'Look at the name on the parcel. Find the door with the same name.'
          : 'Read the name on the parcel. Who is this for?',
      hint: close.length ? TELLS.letter : letterSay(who),
      right: `Yes, it says ${nameOf(who)}.`,
      houses: rowOf(rng, people, kind === 'name' ? people.map(nameOf) : [], kind === 'name' ? 'plain' : 'face'),
      answer: people.indexOf(who),
      card: [nameOf(who)],
    })
  })
}

/** House numbers that go on by the same step, and some of the signs have fallen off. */
type Street = { step: number; from: number }
const TO_TEN: readonly Street[] = Array.from({ length: 6 }, (_, i) => ({ step: 1, from: i + 1 }))
const IN_STEPS: readonly Street[] = [
  ...[2, 4, 6, 8, 10, 12].map((from) => ({ step: 2, from })),
  ...[1, 3, 5, 7, 9, 11].map((from) => ({ step: 2, from })),
  ...[9, 11, 13, 14, 15, 16].map((from) => ({ step: 1, from })),
  ...[10, 20, 30, 40].map((from) => ({ step: 10, from })),
  ...[5, 10, 15, 20].map((from) => ({ step: 5, from })),
  ...[10, 14, 20].map((from) => ({ step: -1, from })),
]
const HOUSES = 5
/** The numbers over the doors. */
const walk = (step: number, from: number) => Array.from({ length: HOUSES }, (_, at) => from + at * step)

function numberRound(rng: Rng, weigh: Weigh, steps: boolean): StreetTask[] {
  const keyOf = ({ step, from }: Street) =>
    steps ? `post:step-${step === 2 ? (from % 2 ? 'odd' : 'even') : step}` : `post:number-${from}`
  const streets = steps ? IN_STEPS : TO_TEN
  const kinds = [...new Set(streets.map(keyOf))]
  const chosen = chooseRound(rng, shuffle(rng, kinds), weigh, TASKS)
  return chosen.map((key, i) => {
    const { step, from } = pick(
      rng,
      streets.filter((one) => keyOf(one) === key),
    )
    const signs = walk(step, from).map(String)
    // The first number is always there, and so is its neighbour when they go up in steps: that is how she can tell.
    const first = steps ? 2 : 1
    const answer = randInt(rng, first, HOUSES - 1)
    const gone = new Set([
      answer,
      ...sample(
        rng,
        Array.from({ length: HOUSES - first }, (_, at) => at + first).filter((at) => at !== answer),
        i < 2 && !steps ? 0 : i < 3 ? 1 : 2,
      ),
    ])
    const houses = rowOf(rng, sample(rng, WHO, HOUSES), signs, 'plain').map((house, at) => ({
      ...house,
      lost: gone.has(at),
    }))
    return street(rng, {
      kind: 'number',
      key,
      text: `Which house is number ${signs[answer]}?`,
      say: `This goes to number ${signs[answer]}. Which house is that?`,
      hint: `Count along the street. ${signs.slice(0, answer + 1).join(', ')}.`,
      right: `Yes! This is number ${signs[answer]}.`,
      houses,
      answer,
      card: [`Number ${signs[answer]}`],
    })
  })
}

const FACT_PAIRS: readonly [Fact, Fact][] = [
  ['door', 'windows'],
  ['door', 'yard'],
  ['door', 'roof'],
  ['roof', 'windows'],
  ['windows', 'yard'],
  ['roof', 'yard'],
]

/** No name and no number: what the house looks like. Every other house is like it in one thing, but not in all. */
function looksRound(rng: Rng, weigh: Weigh): StreetTask[] {
  const pairs = chooseRound(rng, shuffle(rng, FACT_PAIRS), ([a, b]) => weigh(`post:looks-${a}-${b}`), TASKS)
  return pairs.map((pair, i) => {
    const facts: Fact[] = i < 3 ? [...pair] : FACTS.filter((fact) => pair.includes(fact) || fact === extraOf(pair))
    const people = sample(rng, WHO, 5)
    const wanted: House = {
      ...rowOf(rng, [people[0]], [], 'plain')[0],
      yard: pick(rng, YARDS),
      windows: randInt(rng, 1, 3),
    }
    /** Another house: this one thing is not as it should be, and the rest may be. */
    const unlike = (house: House, fact: Fact): House => {
      switch (fact) {
        case 'door':
          return {
            ...house,
            door: pick(
              rng,
              DOORS.filter((door) => door !== wanted.door),
            ),
          }
        case 'roof':
          return {
            ...house,
            roof: pick(
              rng,
              ROOFS.filter((roof) => roof !== wanted.roof),
            ),
          }
        case 'windows':
          return {
            ...house,
            windows: pick(
              rng,
              [1, 2, 3].filter((n) => n !== wanted.windows),
            ),
          }
        case 'yard':
          return {
            ...house,
            yard: pick(
              rng,
              [...YARDS, null].filter((yard) => yard !== wanted.yard),
            ),
          }
      }
    }
    const others = people.slice(1).map((who, n) => {
      // By turns it is the first fact that does not fit, and the next one.
      let house = unlike({ ...wanted, who }, facts[n % facts.length])
      // What nobody asks about is as it likes.
      for (const fact of FACTS) if (!facts.includes(fact) && rng() < 0.7) house = unlike(house, fact)
      // One of them fits in nothing at all.
      if (n === 3) for (const fact of facts) house = unlike(house, fact)
      return house
    })
    const walls = shuffle(rng, [0, 1, 2, 3, 4, 5])
    const houses = shuffle(rng, [wanted, ...others]).map((house, at) => ({ ...house, wall: walls[at] }))
    const words = facts.map((fact) => factOf(wanted, fact))
    return street(rng, {
      kind: 'looks',
      key: `post:looks-${pair[0]}-${pair[1]}`,
      text: 'Which house is it?',
      say: `The house has ${listed(words)}.`,
      hint: `First look for ${words[0]}. Then look for ${words[1]}.`,
      right: `Yes! The house has ${listed(words)}.`,
      houses,
      answer: houses.findIndex(({ who }) => who === wanted.who),
      card: words.map((word) => word.replace(/^a | in front$/g, '').replace(/ in front$/, '')),
      facts,
    })
  })
}
/** The third thing to look for, where two are not enough any more. */
const extraOf = (pair: readonly Fact[]): Fact => FACTS.find((fact) => !pair.includes(fact))!

/** First, second, third, from the left or the right; between; next door. */
const PLACES = ['nth-left', 'nth-right', 'between', 'next-left', 'next-right'] as const
function placeRound(rng: Rng, weigh: Weigh): StreetTask[] {
  const kinds = chooseRound(rng, shuffle(rng, PLACES), (kind) => weigh(`post:place-${kind}`), TASKS)
  // Counting from the left is the easiest one, and it comes first.
  const order = easyFirst(
    kinds,
    (kind) => (kind === 'nth-left' ? 0 : 1),
    (kind) => weigh(`post:place-${kind}`),
  )
  return order.map((kind) => {
    const houses = rowOf(rng, sample(rng, WHO, HOUSES), [], 'shut')
    const side: Side = kind.endsWith('left') ? 'left' : 'right'
    const draft = (place: Place, answer: number, say: string, hint: string, card: string[], faces: number[]) =>
      street(rng, {
        kind: 'place',
        key: `post:place-${kind}`,
        text: 'Which house is it?',
        say,
        hint,
        right: 'Yes, this is the house!',
        houses: houses.map((house, at) => (faces.includes(at) ? { ...house, front: 'face' } : house)),
        answer,
        card,
        place,
      })
    if (kind === 'between') {
      const answer = randInt(rng, 1, HOUSES - 2)
      const [a, b] = [answer - 1, answer + 1].map((at) => nameOf(houses[at].who))
      return draft(
        { clue: 'between', a: answer - 1, b: answer + 1 },
        answer,
        `Look for ${a}, and look for ${b}. It goes to the house between them.`,
        'Put one finger on each of them. Which house is in the middle?',
        ['between', `${a} and ${b}`],
        [answer - 1, answer + 1],
      )
    }
    if (kind === 'next-left' || kind === 'next-right') {
      const to = randInt(rng, 1, HOUSES - 2)
      const answer = side === 'left' ? to - 1 : to + 1
      const name = nameOf(houses[to].who)
      return draft(
        { clue: 'next', to, side },
        answer,
        `Look for ${name}. It goes next door, on the ${side}.`,
        `The arrow points to the ${side}.`,
        [`${side} of`, name],
        [to],
      )
    }
    const n = randInt(rng, 1, 3)
    return draft(
      { clue: 'nth', n, side },
      side === 'left' ? n : HOUSES - 1 - n,
      `It goes to the ${ORDINALS[n]} house from the ${side}.`,
      `Start on the ${side}, and count. 1, 2, 3.`,
      [`${SHORT[n]} house`, `from the ${side}`],
      sample(rng, [0, 1, 2, 3, 4], 2),
    )
  })
}

/** No name on the letter: what is written in it tells who it was. */
function letterRound(rng: Rng, weigh: Weigh): StreetTask[] {
  return chooseRound(rng, shuffle(rng, WHO), (who) => weigh(`post:riddle-${who}`), TASKS).map((who, i) => {
    const people = shuffle(rng, neighbours(rng, who, i < 2 ? 3 : 4, RIDDLES[who].not))
    return street(rng, {
      kind: 'letter',
      key: `post:riddle-${who}`,
      text: 'Who wrote this letter?',
      say: 'This letter has no name! Read it, or tap a line to hear it. Who wrote it?',
      hint: 'I will read it to you.',
      right: `Yes, it was ${nameOf(who)}!`,
      houses: rowOf(rng, people, [], 'face'),
      answer: people.indexOf(who),
      card: [...RIDDLES[who].lines],
    })
  })
}

/** Stamps that make just so much. */
type Parcel = { cost: number; only: number | null; sheet: number[] }
const PARCELS: readonly Parcel[] = [
  ...[3, 4, 6, 7, 8, 9].map((cost) => ({ cost, only: null, sheet: [1, 2, 5] })),
  ...[11, 12, 13, 15].map((cost) => ({ cost, only: null, sheet: [1, 2, 5, 10] })),
  ...[6, 7, 8, 9, 10].map((cost) => ({ cost, only: 2, sheet: [1, 2, 3, 4, 5, 6] })),
]
const parcelKey = ({ cost, only }: Parcel) => `post:stamps-${only ? 'two-' : ''}${cost}`

function stampRound(rng: Rng, weigh: Weigh): StampTask[] {
  const some = (wanted: (parcel: Parcel) => boolean, count: number) =>
    chooseRound(rng, shuffle(rng, PARCELS.filter(wanted)), (parcel) => weigh(parcelKey(parcel)), count)
  const gifts = sample(rng, GIFTS, TASKS)
  const people = sample(rng, WHO, TASKS)
  const parcels = [
    ...some(({ cost, only }) => only === null && cost < 10, 2),
    ...some(({ only }) => only !== null, 2),
    ...some(({ cost }) => cost > 10, 1),
  ]
  return parcels.map((parcel, i) => ({
    form: 'stamps',
    key: parcelKey(parcel),
    guide: parcel.only ? 'post:stamps-two' : 'post:stamps',
    text: parcel.only ? `2 stamps that make ${parcel.cost}` : `Stamps that make ${parcel.cost}`,
    say: parcel.only
      ? `This parcel costs ${parcel.cost}. Use only 2 stamps.`
      : `This parcel costs ${parcel.cost}. Stick on stamps that make ${parcel.cost}.`,
    hint: parcel.only ? 'Take a big one first. How many more?' : 'Begin with the biggest stamp that fits.',
    gift: gifts[i],
    to: people[i],
    ...parcel,
  }))
}

/** What a sentence practises most: the one thing in it that is not in every sentence. */
function mendKey(text: string): string {
  const words = text.slice(0, -1).split(' ')
  if (words.slice(1).some((word) => /^[A-Z]/.test(word) && word !== 'I')) return 'name'
  if (words.includes('I')) return 'i'
  return text.endsWith('?') ? 'question' : 'stop'
}

/** Letters in which the big letters and the mark at the end are missing. */
function mendRound(rng: Rng, weigh: Weigh): MendTask[] {
  const kinds = ['stop', 'question', 'i', 'name']
  // One of each, and once more what she finds hardest.
  const more = pickWeighted(rng, kinds, (kind) => weigh(`post:mend-${kind}`))
  const order = easyFirst(
    [...kinds, more],
    (kind) => kinds.indexOf(kind),
    (kind) => weigh(`post:mend-${kind}`),
  )
  const used = new Set<string>()
  return order.map((kind, i) => {
    const { text, pic } = pick(
      rng,
      MENDS.filter((one) => mendKey(one.text) === kind && !used.has(one.text)),
    )
    used.add(text)
    const mended = text.slice(0, -1).split(' ')
    const mark = text.slice(-1) as Mark
    return {
      form: 'mend',
      key: `post:mend-${kind}`,
      guide: 'post:mend',
      text: 'Tap the word that needs a capital letter',
      say: i === 0 ? 'The big letters are missing. Tap the word that needs one.' : 'Which word needs a capital letter?',
      hint: 'Look at the first word, and at the names.',
      from: pick(
        rng,
        WHO.filter((who) => !mended.includes(nameOf(who)) && who !== pic),
      ),
      pic,
      words: mended.map((word) => word.toLowerCase()),
      mended,
      caps: mended.flatMap((word, at) => (/^[A-Z]/.test(word) ? [at] : [])),
      mark,
    }
  })
}

/** Postcards: a question from somebody in the street, and she writes what she thinks. */
function writeRound(rng: Rng, weigh: Weigh): WriteTask[] {
  const chosen = chooseRound(rng, shuffle(rng, QUESTIONS), ({ id }) => weigh(`post:write-${id}`), TASKS)
  const people = sample(rng, WHO, TASKS)
  const order = easyFirst(
    chosen,
    (question) => QUESTIONS.indexOf(question),
    ({ id }) => weigh(`post:write-${id}`),
  )
  return order.map((question, i) => ({
    form: 'write',
    key: `post:write-${question.id}`,
    guide: 'post:write',
    text: question.ask,
    say: `${nameOf(people[i])} wrote to you. ${question.ask}`,
    hint: TELLS.choose,
    to: people[i],
    question,
    answers: sample(rng, question.answers, 4),
  }))
}

export function makePostRound(level: number, rng: Rng, weigh: Weigh = evenly): PostTask[] {
  switch (level) {
    case 1:
      return nameRound(rng, weigh, 'name')
    case 2:
      return numberRound(rng, weigh, false)
    case 3:
      return nameRound(rng, weigh, 'face')
    case 4:
      return looksRound(rng, weigh)
    case 5:
      return numberRound(rng, weigh, true)
    case 6:
      return placeRound(rng, weigh)
    case 7:
      return stampRound(rng, weigh)
    case 8:
      return letterRound(rng, weigh)
    case 9:
      return mendRound(rng, weigh)
    default:
      return writeRound(rng, weigh)
  }
}

// ------------------------------------------------------------ for the recordings, and for a parent

/** Everything that can be said about a task. */
export function saidOf(task: PostTask): string[] {
  const all = [task.say, task.hint]
  switch (task.form) {
    case 'street':
      return [
        ...all,
        task.right,
        ...task.houses.flatMap((_, at) => (at === task.answer ? [] : [whyNot(task, at)])),
        ...(task.gift ? [giftSay(task.gift)] : []),
        ...(task.kind === 'letter' ? task.card : []),
      ]
    case 'stamps':
      return [...all, giftSay(task.gift), ...task.sheet.map((stamp) => sumSay([stamp])), ...sums(task)]
    case 'mend':
      return [
        ...all,
        `${nameOf(task.from)} wrote this.`,
        `${task.mended.join(' ')}${task.mark}`,
        ...task.words.map((_, at) => capitalWhy(task, at)),
      ]
    case 'write':
      return [...all, ...task.answers.map((answer) => sentenceOf(task.question, answer)), task.question.reply]
  }
}

/**
 * Everything the game can say that is put together from names, numbers and clues, whatever the round: each name, each
 * number and each clue once in every sentence it can be in.
 */
export function everythingSaid(): string[] {
  const names = WHO.map(nameOf)
  const numbers = [...new Set([...TO_TEN, ...IN_STEPS].flatMap(({ step, from }) => walk(step, from)))]
  const facts = [
    ...DOORS.map((door) => `a ${door} door`),
    ...ROOFS.map((roof) => `a ${roof} roof`),
    ...[1, 2, 3].map(windows),
    ...YARDS.map((yard) => factOf({ yard } as House, 'yard')),
  ]
  return [
    ...names.flatMap((name) => [
      `This sign says ${name}. We want ${name}.`,
      `Yes, it says ${name}.`,
      `That is ${name}. Read the name again.`,
      `It was not ${name}. Listen to the letter.`,
      `Yes, it was ${name}!`,
      `${name} wrote this.`,
      `${name} wrote to you.`,
      `Look for ${name}, and look for ${name}. It goes to the house between them.`,
      `Look for ${name}. It goes next door, on the left.`,
    ]),
    ...WHO.flatMap((who) => [letterSay(who), ...RIDDLES[who].lines]),
    ...numbers.flatMap((n) => [
      `This goes to number ${n}. Which house is that?`,
      `This is number ${n}. We want number ${n}.`,
      `${n}, ${n}.`,
    ]),
    ...facts.flatMap((fact) => [
      `The house has ${fact}, ${fact}, and ${fact}.`,
      `This house has ${fact}. We want ${fact}.`,
      `First look for ${fact}. Then look for ${fact}.`,
    ]),
    'This house has nothing in front.',
    ...ORDINALS.flatMap((nth) =>
      (['left', 'right'] as const).flatMap((side) => [
        `It goes to the ${nth} house from the ${side}.`,
        `This is the ${nth} house from the ${side}.`,
      ]),
    ),
    ...(['left', 'right'] as const).flatMap((side) => [
      `It goes next door, on the ${side}.`,
      `The arrow points to the ${side}.`,
      `Start on the ${side}, and count. 1, 2, 3.`,
      `This is on the ${side}. We want the ${side}.`,
    ]),
    'This house is not between them.',
    'That is not next door.',
    ...GIFTS.map(giftSay),
    ...MENDS.map(({ text }) => text),
    ...QUESTIONS.flatMap((question) => [
      question.ask,
      question.reply,
      ...question.answers.map((answer) => sentenceOf(question, answer)),
    ]),
  ]
}

/** What comes of any stamps she may have stuck on: every sum there can be, and what it costs. */
function sums(task: StampTask): string[] {
  const biggest = Math.max(...task.sheet)
  const out = [`It costs ${task.cost}.`, `That makes ${task.cost}. But use only 2 stamps.`]
  for (let sum = 1; sum <= Math.min(ROOM * biggest, MOST_SUM); sum++) out.push(`That makes ${sum}.`)
  return [...out, `${task.sheet.join(', ')}.`]
}
/** More than this is only said to be too much. */
export const MOST_SUM = 30

/** In words a parent can read. */
export function postLabel(value: string): string {
  const [kind, ...rest] = value.split('-')
  const what = rest.join('-')
  const who = what in RIDDLES ? nameOf(what as Who) : what
  switch (kind) {
    case 'name':
      return `Post Office: finding the name ${who}`
    case 'read':
      return `Post Office: reading the name ${who}`
    case 'number':
      return `Post Office: house numbers from ${what} to ${Number(what) + HOUSES - 1}`
    case 'step':
      return `Post Office: ${{ even: 'even house numbers', odd: 'odd house numbers', '1': 'house numbers to 20', '5': 'counting in fives', '10': 'counting in tens', '-1': 'counting backwards' }[what] ?? what}`
    case 'looks':
      return `Post Office: two clues about a house, ${rest.join(' and ')}`
    case 'place':
      return `Post Office: ${{ 'nth-left': 'second, third, from the left', 'nth-right': 'second, third, from the right', between: 'between', 'next-left': 'next door on the left', 'next-right': 'next door on the right' }[what] ?? what}`
    case 'stamps':
      return rest[0] === 'two'
        ? `Post Office: two stamps that make ${rest[1]}`
        : `Post Office: stamps that make ${what}`
    case 'riddle':
      return `Post Office: reading who wrote (${who})`
    case 'mend':
      return `Post Office: ${{ stop: 'capital letter and full stop', question: 'the question mark', i: 'I is a capital letter', name: 'names have a capital letter' }[what] ?? what}`
    default:
      return `Post Office: writing ${QUESTIONS.find(({ id }) => id === what)?.about ?? what}`
  }
}
