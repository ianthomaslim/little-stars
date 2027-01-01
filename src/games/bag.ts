/**
 * School Bag: getting ready for school. Twinkle says what goes in the bag
 * and she packs it: two things, three things, two pencils and one book,
 * everything but the ball, first this and then that. Later the list is there
 * to be read, and at last a timetable says what is needed on which day.
 *
 * What it practises is what a first day at school asks for: listening to the
 * end, keeping it in mind, and doing all of it.
 */
import { emojiName, emojiPlural, isOrAre, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export type BagKind = 'hear' | 'count' | 'not' | 'order' | 'read' | 'today' | 'tomorrow' | 'before'

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const
export type Day = (typeof DAYS)[number]
export type Timetable = Record<Day, EmojiId[]>

export type Bag = {
  kind: BagKind
  /** What it practises, so that it comes back while it is shaky. */
  key: string
  /** What goes in, one entry for each thing. In this order when the order matters. */
  list: EmojiId[]
  ordered: boolean
  /** What lies on the table. */
  table: EmojiId[]
  /** The words of the list to read, or null. */
  note: string[] | null
  /** The timetable, the same for the whole round, and the day it is. */
  days: Timetable | null
  day: Day | null
  text: string
  say: string
  /** Said with "show me", and after two wrong things. */
  hint: string
}

export const BAGS = 5

/** Things that go to school. */
export const SCHOOL: EmojiId[] = [
  'pencil',
  'pen',
  'book',
  'ruler',
  'notebook',
  'crayon',
  'scissors',
  'paintbrush',
  'lunchbox',
  'apple',
  'banana',
  'juice',
  'cap',
  'umbrella',
]
/** These look much the same in a picture: never both on one table. */
const ALIKE: readonly EmojiId[] = ['book', 'notebook']
/** And things that are more fun, but stay at home. */
export const HOME: EmojiId[] = ['ball', 'teddy', 'kite', 'robot', 'balloon', 'drum', 'crown', 'yoyo']
/** Things that come by the number, and are easy to tell apart. */
export const COUNTED: EmojiId[] = ['pencil', 'book', 'crayon', 'apple', 'banana', 'pen']
/** Short words, spelled as they sound. */
export const TO_READ: EmojiId[] = ['pen', 'cap', 'hat', 'egg', 'nut', 'key', 'jar', 'bus', 'cat', 'dog', 'pig', 'van']
/** What each lesson needs. */
export const LESSONS: EmojiId[][] = [
  ['goggles', 'swimsuit'],
  ['trainers', 'ball'],
  ['paintbrush', 'crayon'],
  ['flute', 'drum'],
  ['book', 'glasses'],
  ['ruler', 'scissors'],
]

export function bagLevel(level: number): { kind: BagKind; count: number; table: number } {
  switch (level) {
    case 1:
      return { kind: 'hear', count: 2, table: 4 }
    case 2:
      return { kind: 'hear', count: 3, table: 6 }
    case 3:
      return { kind: 'count', count: 2, table: 8 }
    case 4:
      return { kind: 'not', count: 3, table: 4 }
    case 5:
      return { kind: 'order', count: 3, table: 5 }
    case 6:
      return { kind: 'hear', count: 4, table: 8 }
    case 7:
      return { kind: 'read', count: 3, table: 6 }
    case 8:
      return { kind: 'today', count: 2, table: 8 }
    case 9:
      return { kind: 'before', count: 2, table: 5 }
    default:
      return { kind: 'tomorrow', count: 2, table: 8 }
  }
}

const the = (id: EmojiId) => `the ${emojiName(id)}`
const some = (count: number, id: EmojiId) => `${count} ${count === 1 ? emojiName(id) : emojiPlural(id)}`

/** "the pencil, the book and the cap" */
function listed(words: string[]): string {
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`
}

export function makeTimetable(rng: Rng): Timetable {
  const lessons = sample(rng, LESSONS, DAYS.length)
  return Object.fromEntries(DAYS.map((day, i) => [day, lessons[i]])) as Timetable
}

/** The day after, on a week that has only school days in it. */
export const dayAfter = (day: Day): Day => DAYS[DAYS.indexOf(day) + 1]

function makeBag(level: number, about: string, rng: Rng, used: Set<EmojiId>, days: Timetable): Bag {
  const { kind, count, table } = bagLevel(level)
  const fresh = (from: readonly EmojiId[], n: number, not: readonly EmojiId[] = []) => {
    const open = from.filter((id) => !not.includes(id))
    const left = open.filter((id) => !used.has(id))
    const got = sample(rng, left.length >= n ? left : open, n)
    got.forEach((id) => used.add(id))
    return got
  }
  const away = pick(rng, ALIKE)
  const school = SCHOOL.filter((id) => id !== away)
  const plain = { kind, key: `bag:${about}`, ordered: false, note: null, days: null, day: null }
  /** The things asked for among others that are not. */
  const among = (list: EmojiId[], from: readonly EmojiId[]) =>
    shuffle(rng, [
      ...list,
      ...sample(
        rng,
        from.filter((id) => !list.includes(id)),
        table - list.length,
      ),
    ])

  switch (kind) {
    case 'hear': {
      const list = fresh(school, count)
      const words = listed(list.map(the))
      return {
        ...plain,
        list,
        table: among(list, [...school, ...HOME]),
        text: `Listen, and pack ${count} things`,
        say: `Pack ${words}.`,
        hint: `We need ${words}.`,
      }
    }
    case 'count': {
      const [one, two] = fresh(COUNTED, 2)
      const [other] = fresh(COUNTED, 1, [one, two])
      const a = 2 + Math.floor(rng() * 2)
      const b = 1 + Math.floor(rng() * (a === 3 ? 2 : 3))
      const words = `${some(a, one)} and ${some(b, two)}`
      const lay = (id: EmojiId, n: number) => Array.from({ length: n }, () => id)
      return {
        ...plain,
        list: [...lay(one, a), ...lay(two, b)],
        table: shuffle(rng, [...lay(one, 3), ...lay(two, 3), ...lay(other, table - 6)]),
        text: 'Listen: how many of each?',
        say: `Pack ${words}.`,
        hint: `We need ${words}.`,
      }
    }
    case 'not': {
      const list = fresh(school, count)
      const [no] = fresh(HOME, 1)
      return {
        ...plain,
        list,
        table: shuffle(rng, [...list, no]),
        text: 'Pack everything, but not …',
        say: `Pack everything, but not ${the(no)}.`,
        hint: `${the(no).replace(/^t/, 'T')} ${isOrAre(no) === 'are' ? 'stay' : 'stays'} at home.`,
      }
    }
    case 'order': {
      const list = fresh(school, count)
      const words = `First ${the(list[0])}, then ${the(list[1])}, and last ${the(list[2])}`
      return {
        ...plain,
        list,
        ordered: true,
        table: among(list, school),
        text: 'Listen: what goes in first?',
        say: `${words}.`,
        hint: `${words}.`,
      }
    }
    case 'before': {
      const list = fresh(school, count)
      const words =
        about === 'before'
          ? `Before you pack ${the(list[1])}, pack ${the(list[0])}.`
          : `Pack ${the(list[1])} after ${the(list[0])}.`
      return {
        ...plain,
        list,
        ordered: true,
        table: among(list, school),
        text: `Listen: before or after?`,
        say: words,
        hint: `${words} So ${the(list[0])} ${isOrAre(list[0]) === 'are' ? 'go' : 'goes'} in first.`,
      }
    }
    case 'read': {
      const word = about as EmojiId
      const list = shuffle(rng, [word, ...fresh(TO_READ, count - 1, [word])])
      return {
        ...plain,
        key: `read:${word}`,
        list,
        table: among(list, TO_READ),
        note: list.map(emojiName),
        text: 'Read the list, and pack the bag',
        say: 'Read the list, and pack the bag.',
        hint: `The list says ${listed(list.map(emojiName))}.`,
      }
    }
    case 'today':
    case 'tomorrow': {
      const day = about as Day
      const need = kind === 'today' ? day : dayAfter(day)
      const list = days[need]
      return {
        ...plain,
        key: `week:${about}`,
        list,
        table: among(
          list,
          DAYS.flatMap((one) => days[one]),
        ),
        days,
        day,
        text: kind === 'today' ? `Today is ${day}` : `Today is ${day}. Pack for tomorrow!`,
        say:
          kind === 'today'
            ? `Today is ${day}. Look at the timetable, and pack the bag.`
            : `Today is ${day}. Pack the bag for tomorrow.`,
        hint:
          kind === 'today'
            ? `Find ${day}. We need ${listed(list.map(the))}.`
            : `After ${day} comes ${need}. We need ${listed(list.map(the))}.`,
      }
    }
  }
}

/** What the turns of a level are about. */
function topics(level: number): readonly string[] {
  const { kind, count } = bagLevel(level)
  if (kind === 'hear') return [String(count)]
  if (kind === 'before') return ['before', 'after']
  if (kind === 'read') return TO_READ
  if (kind === 'today') return DAYS
  if (kind === 'tomorrow') return DAYS.slice(0, -1)
  return [kind]
}

export function makeBagRound(level: number, rng: Rng, weigh: Weigh = evenly): Bag[] {
  const { kind } = bagLevel(level)
  const prefix = kind === 'read' ? 'read' : kind === 'today' || kind === 'tomorrow' ? 'week' : 'bag'
  const used = new Set<EmojiId>()
  const days = makeTimetable(rng)
  const asked = new Set<string>()
  return chooseRound(rng, topics(level), (one) => weigh(`${prefix}:${one}`), BAGS).map((about) => {
    let bag = makeBag(level, about, rng, used, days)
    // With so few things to count, the same ones could be asked for twice.
    for (let tries = 0; kind === 'count' && asked.has(bag.say) && tries < 20; tries++)
      bag = makeBag(level, about, rng, used, days)
    asked.add(bag.say)
    return bag
  })
}

/** The places on the table that are right to tap now, after those already packed. */
export function wanted(bag: Bag, packed: readonly number[]): number[] {
  const left = [...bag.list]
  for (const at of packed) left.splice(left.indexOf(bag.table[at]), 1)
  const now = bag.ordered ? left.slice(0, 1) : left
  return bag.table.flatMap((id, at) => (now.includes(id) && !packed.includes(at) ? [at] : []))
}

/** What is said about a thing that does not go in, or not yet. */
export function notThatSay(bag: Bag, packed: readonly number[], at: number): string {
  const id = bag.table[at]
  const inBag = packed.some((i) => bag.table[i] === id)
  if (bag.kind === 'count' && inBag) return `That is enough ${emojiPlural(id)}.`
  if (bag.ordered && bag.list.includes(id)) return `Not ${the(id)} yet.`
  if (bag.kind === 'not') return `Not ${the(id)}!`
  return `We do not need ${the(id)}.`
}

export const packedSay = (id: EmojiId): string => `${the(id).replace(/^t/, 'T')}.`
