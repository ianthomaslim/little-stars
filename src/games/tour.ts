/**
 * School Tour: a school that is cut open like a doll's house, and a new pupil who does not know the way yet. Which room
 * is it, by its name or by what one does there? What comes after lunch? What is above the library? She learns the words
 * of a school day, and to do two or three things in the order in which she hears them.
 */
import type { Who } from '../books/people'
import { emojiName, type EmojiId } from '../data/emoji'
import { numberWord } from '../data/letters'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const TOUR_TASKS = 5
export const TOUR_LEVELS = 10
export const ACROSS = 3
export const CELLS = 9

type Room = {
  /** As it is said, after "the", and as it stands on the door. */
  name: string
  sign: string
  /** What is heard when they are there. */
  there: string
  /** What one has there, on a plan for the day. */
  lesson?: string
  icon: EmojiId
}
export const ROOMS = {
  class: {
    name: 'classroom',
    sign: 'classroom',
    there: 'Good morning, everybody!',
    lesson: 'maths',
    icon: 'pencil',
  },
  library: {
    name: 'library',
    sign: 'library',
    there: 'Shh! Everybody is reading.',
    lesson: 'reading',
    icon: 'books',
  },
  canteen: {
    name: 'canteen',
    sign: 'canteen',
    there: 'Yummy! Lunch is ready.',
    lesson: 'lunch',
    icon: 'noodles',
  },
  toilet: { name: 'toilets', sign: 'toilets', there: 'And do not forget to wash your hands!', icon: 'bubbles' },
  art: {
    name: 'art room',
    sign: 'art room',
    there: 'Look at all the colours!',
    lesson: 'art',
    icon: 'palette',
  },
  music: {
    name: 'music room',
    sign: 'music room',
    there: 'Listen, what a nice song!',
    lesson: 'music',
    icon: 'guitar',
  },
  hall: {
    name: 'sports hall',
    sign: 'sports hall',
    there: 'Run, jump and climb!',
    lesson: 'sport',
    icon: 'basketball',
  },
  nurse: { name: "nurse's room", sign: 'nurse', there: 'A plaster, and it is all better.', icon: 'heart' },
  yard: {
    name: 'playground',
    sign: 'playground',
    there: 'Whee! Down the slide!',
    lesson: 'playtime',
    icon: 'slide',
  },
} as const satisfies Record<string, Room>
export type RoomId = keyof typeof ROOMS
export const ROOM_IDS = Object.keys(ROOMS) as RoomId[]
const the = (id: RoomId): string => `the ${ROOMS[id].name}`
export const lessonOf = (id: RoomId): string | null => {
  const room: Room = ROOMS[id]
  return room.lesson ?? null
}
const LESSONS = ROOM_IDS.filter((id) => lessonOf(id) !== null)

/** What the plan of the day looks like: pictures in a row, with the time under each, or words. */
export type Plan = { as: 'pictures' | 'times' | 'words'; rooms: RoomId[]; hours: number[]; now: number | null }

export type TourTask = {
  key: string
  guide: string
  text: string
  say: string
  show: string
  /** What is said about a room that is not the right one. Without it, the name of that room. */
  why: string | null
  done: string
  who: Who
  /** What is where: from the top left to the bottom right, three to a floor. */
  rooms: readonly RoomId[]
  /** Where the pupil is at the beginning. Most of them come in at the door. */
  from: number | null
  /** Where they have to go, one after the other. */
  stops: number[]
  plan: Plan | null
  /** Only the doors are to be seen, with a word on each. */
  closed: boolean
  /** What somebody has lost. */
  thing: EmojiId | null
}

export const TOUR_THANKS = 'Now everybody knows the way. Say cheese!'
export const thisIs = (id: RoomId): string => `${id === 'toilet' ? 'These are' : 'This is'} ${the(id)}.`

// ------------------------------------------------------------------ what somebody needs, and what was lost

/** Always the same pupil with the same wish, and what the picture in the bubble is. */
export const NEEDS: readonly { at: RoomId; who: Who; text: string }[] = [
  { at: 'class', who: 'rabbit', text: 'The rabbit has a maths lesson.' },
  { at: 'class', who: 'bear', text: 'The bear wants to learn to write.' },
  { at: 'library', who: 'fox', text: 'The fox is looking for a story about dragons.' },
  { at: 'library', who: 'panda', text: 'The panda wants to borrow a book.' },
  { at: 'canteen', who: 'pig', text: 'The pig is so hungry!' },
  { at: 'canteen', who: 'tiger', text: 'The tiger wants a bowl of noodles.' },
  { at: 'toilet', who: 'mouse', text: 'The mouse needs a wee.' },
  { at: 'toilet', who: 'monkey', text: 'The monkey wants to wash its hands.' },
  { at: 'art', who: 'cat', text: 'The cat wants to paint a picture.' },
  { at: 'art', who: 'frog', text: 'The frog wants to make a pot out of clay.' },
  { at: 'music', who: 'dog', text: 'The dog wants to play the drums.' },
  { at: 'music', who: 'cow', text: 'The cow wants to sing a song.' },
  { at: 'hall', who: 'monkey', text: 'The monkey wants to climb up a rope.' },
  { at: 'hall', who: 'bear', text: 'It is raining, and the bear wants to play with a ball.' },
  { at: 'nurse', who: 'cat', text: 'The cat has hurt its knee.' },
  { at: 'nurse', who: 'pig', text: 'The pig has a tummy ache.' },
  { at: 'yard', who: 'frog', text: 'The frog wants to go down the slide.' },
  { at: 'yard', who: 'rabbit', text: 'The rabbit wants to go on the swing.' },
]
export const LOST = {
  class: ['ruler', 'pencil', 'notebook'],
  library: ['book'],
  canteen: ['spoon', 'lunchbox'],
  art: ['paintbrush', 'palette'],
  music: ['drum', 'trumpet', 'violin'],
  hall: ['basketball', 'trainers'],
} as const satisfies Partial<Record<RoomId, readonly EmojiId[]>>
type LostAt = keyof typeof LOST

// ------------------------------------------------------------------ level by level

type Maker = (rng: Rng, weigh: Weigh) => TourTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), TOUR_TASKS, { again: true })

/** Another school every time. The playground is always outside, at the bottom. */
const school = (rng: Rng): RoomId[] => [
  ...shuffle(
    rng,
    ROOM_IDS.filter((id) => id !== 'yard'),
  ),
  'yard',
]
const PUPILS = [
  'rabbit',
  'fox',
  'mouse',
  'pig',
  'bear',
  'dog',
  'cat',
  'frog',
  'cow',
  'monkey',
  'tiger',
  'panda',
] as const
type Own = Pick<TourTask, 'key' | 'guide' | 'text' | 'show' | 'rooms' | 'stops'> & Partial<TourTask>
const task = (who: Who, own: Own): TourTask => ({
  say: own.text,
  why: null,
  done: ROOMS[own.rooms[own.stops[own.stops.length - 1]]].there,
  who,
  from: null,
  plan: null,
  closed: false,
  thing: null,
  ...own,
})
/** A round: one school, and five pupils who are not the same. */
const round = <T>(
  rng: Rng,
  chosen: readonly T[],
  make: (one: T, rooms: RoomId[], who: Who) => TourTask,
): TourTask[] => {
  const rooms = school(rng)
  const pupils = sample(rng, PUPILS, chosen.length)
  return chosen.map((one, i) => make(one, rooms, pupils[i]))
}

const names: Maker = (rng, weigh) =>
  round(
    rng,
    five(rng, ROOM_IDS, weigh, (id) => `tour:at-${id}`),
    (id, rooms, who) =>
      task(who, {
        key: `tour:at-${id}`,
        guide: 'tour-at',
        text: `Let's go to ${the(id)}!`,
        show: 'Tap a room, and we walk there.',
        rooms,
        stops: [rooms.indexOf(id)],
      }),
  )

const needs: Maker = (rng, weigh) =>
  round(
    rng,
    five(rng, ROOM_IDS, weigh, (id) => `tour:need-${id}`),
    (id, rooms) => {
      const { who, text } = pick(
        rng,
        NEEDS.filter(({ at }) => at === id),
      )
      return task(who, {
        key: `tour:need-${id}`,
        guide: 'tour-need',
        text: `${text} Where do we go?`,
        show: `We go to ${the(id)}.`,
        rooms,
        stops: [rooms.indexOf(id)],
      })
    },
  )

const lost: Maker = (rng, weigh) =>
  round(
    rng,
    five(rng, Object.keys(LOST) as LostAt[], weigh, (id) => `tour:lost-${id}`),
    (id, rooms, who) => {
      const thing = pick<EmojiId>(rng, LOST[id])
      const text =
        thing === 'palette'
          ? 'Somebody has lost some paints. Where do they belong?'
          : thing === 'book'
            ? 'Somebody has found a library book. Where does it belong?'
            : `Somebody has lost a ${emojiName(thing)}. Where does it belong?`
      return task(who, {
        key: `tour:lost-${id}`,
        guide: 'tour-lost',
        text,
        show: `We go to ${the(id)}.`,
        rooms,
        stops: [rooms.indexOf(id)],
        thing,
      })
    },
  )

/** Two or three rooms in the order in which she hears them. */
export const WAYS: readonly RoomId[][] = [
  ['library', 'canteen'],
  ['art', 'toilet'],
  ['class', 'yard'],
  ['toilet', 'canteen'],
  ['music', 'library'],
  ['hall', 'toilet'],
  ['canteen', 'yard'],
  ['nurse', 'class'],
  ['yard', 'art'],
  ['class', 'music'],
  ['class', 'canteen', 'yard'],
  ['library', 'music', 'hall'],
  ['art', 'toilet', 'canteen'],
  ['yard', 'nurse', 'class'],
  ['hall', 'canteen', 'library'],
  ['music', 'class', 'art'],
]
const wayText = ([a, b, c]: readonly RoomId[]): string =>
  c ? `First ${the(a)}, then ${the(b)}, and last ${the(c)}.` : `First ${the(a)}, then ${the(b)}.`
const ways: Maker = (rng, weigh) => {
  const pools = {
    2: shuffle(
      rng,
      WAYS.filter((way) => way.length === 2),
    ),
    3: shuffle(
      rng,
      WAYS.filter((way) => way.length === 3),
    ),
  }
  return round(
    rng,
    five(rng, [2, 3] as const, weigh, (n) => `tour:then-${n}`),
    (n, rooms, who) => {
      const way = pools[n].pop()!
      return task(who, {
        key: `tour:then-${n}`,
        guide: 'tour-then',
        text: wayText(way),
        show: `First we go to ${the(way[0])}.`,
        rooms,
        stops: way.map((id) => rooms.indexOf(id)),
      })
    },
  )
}

const ORDER = ['after', 'before', 'first', 'last'] as const
const plans: Maker = (rng, weigh) =>
  round(
    rng,
    five(rng, ORDER, weigh, (what) => `tour:${what}`),
    (what, rooms, who) => {
      const day = sample(rng, LESSONS, 4)
      const at = what === 'first' ? 0 : what === 'last' ? 3 : pick(rng, what === 'after' ? [1, 2, 3] : [0, 1, 2])
      const text =
        what === 'first' || what === 'last'
          ? `Look at the plan. What comes ${what}?`
          : `Look at the plan. What comes ${what} ${lessonOf(day[what === 'after' ? at - 1 : at + 1])}?`
      return task(who, {
        key: `tour:${what}`,
        guide: 'tour-plan',
        text,
        show: 'We read the plan from left to right, like a book.',
        rooms,
        stops: [rooms.indexOf(day[at])],
        plan: { as: 'pictures', rooms: day, hours: [], now: null },
      })
    },
  )

const PLACES = ['above', 'below', 'next', 'between'] as const
/** One room is asked for, and the others say where it is. */
const placed = (rng: Rng, rooms: readonly RoomId[], what: (typeof PLACES)[number]): { text: string; to: number } => {
  const row = pick(rng, [0, 1, 2])
  const col = pick(rng, [0, 1, 2])
  const cell = (r: number, c: number) => r * ACROSS + c
  if (what === 'above' || what === 'below') {
    const r = what === 'above' ? pick(rng, [0, 1]) : pick(rng, [1, 2])
    const other = cell(what === 'above' ? r + 1 : r - 1, col)
    return { text: `Which room is just ${what} ${the(rooms[other])}?`, to: cell(r, col) }
  }
  // At the end of a floor there is only one room next to it: the one in the middle.
  if (what === 'next')
    return { text: `Which room is next to ${the(rooms[cell(row, pick(rng, [0, 2]))])}?`, to: cell(row, 1) }
  const sides = [rooms[cell(row, 0)], rooms[cell(row, 2)]].sort((a, b) => ROOM_IDS.indexOf(a) - ROOM_IDS.indexOf(b))
  return { text: `Which room is between ${the(sides[0])} and ${the(sides[1])}?`, to: cell(row, 1) }
}
const places: Maker = (rng, weigh) => {
  const asked = new Set<string>()
  return round(
    rng,
    five(rng, PLACES, weigh, (what) => `tour:${what}`),
    (what, rooms, who) => {
      let one = placed(rng, rooms, what)
      for (let n = 0; asked.has(one.text) && n < 30; n++) one = placed(rng, rooms, what)
      asked.add(one.text)
      return task(who, {
        key: `tour:${what}`,
        guide: 'tour-place',
        text: one.text,
        show: {
          above: 'Just above means one floor up.',
          below: 'Just below means one floor down.',
          next: 'Next to it means right beside it.',
          between: 'Between means in the middle of the two.',
        }[what],
        rooms,
        stops: [one.to],
      })
    },
  )
}

type Step = readonly [down: number, right: number]
/** Ways to go, from where the pupil stands. */
export const TURNS: Record<
  'up' | 'down' | 'left' | 'right' | 'turn',
  readonly { text: string; steps: readonly Step[] }[]
> = {
  up: [
    { text: 'Go up one floor.', steps: [[-1, 0]] },
    { text: 'Go up two floors.', steps: [[-2, 0]] },
  ],
  down: [
    { text: 'Go down one floor.', steps: [[1, 0]] },
    { text: 'Go down two floors.', steps: [[2, 0]] },
  ],
  left: [
    { text: 'Go one room to the left.', steps: [[0, -1]] },
    { text: 'Go two rooms to the left.', steps: [[0, -2]] },
  ],
  right: [
    { text: 'Go one room to the right.', steps: [[0, 1]] },
    { text: 'Go two rooms to the right.', steps: [[0, 2]] },
  ],
  turn: [
    {
      text: 'Go up one floor. Then go one room to the left.',
      steps: [
        [-1, 0],
        [0, -1],
      ],
    },
    {
      text: 'Go up one floor. Then go one room to the right.',
      steps: [
        [-1, 0],
        [0, 1],
      ],
    },
    {
      text: 'Go down one floor. Then go one room to the left.',
      steps: [
        [1, 0],
        [0, -1],
      ],
    },
    {
      text: 'Go down one floor. Then go one room to the right.',
      steps: [
        [1, 0],
        [0, 1],
      ],
    },
  ],
}
type Turn = keyof typeof TURNS
const turns: Maker = (rng, weigh) =>
  round(
    rng,
    five(rng, Object.keys(TURNS) as Turn[], weigh, (turn) => `tour:go-${turn}`),
    (turn, rooms, who) => {
      const { text, steps } = pick(rng, TURNS[turn])
      const down = steps.reduce((n, [d]) => n + d, 0)
      const right = steps.reduce((n, [, r]) => n + r, 0)
      const fits = (n: number, by: number) => n + by >= 0 && n + by < ACROSS
      const row = pick(
        rng,
        [0, 1, 2].filter((r) => fits(r, down)),
      )
      const col = pick(
        rng,
        [0, 1, 2].filter((c) => fits(c, right)),
      )
      return task(who, {
        key: `tour:go-${turn}`,
        guide: 'tour-go',
        text,
        show: 'We begin where our friend is.',
        why: text,
        rooms,
        from: row * ACROSS + col,
        stops: [(row + down) * ACROSS + col + right],
      })
    },
  )

const signs: Maker = (rng, weigh) =>
  round(
    rng,
    five(rng, ROOM_IDS, weigh, (id) => `tour:sign-${id}`),
    (id, rooms, who) =>
      task(who, {
        key: `tour:sign-${id}`,
        guide: 'tour-sign',
        text: `All the doors are shut. Which one says: ${ROOMS[id].sign}?`,
        show: 'Look at the first letter of each word.',
        rooms,
        stops: [rooms.indexOf(id)],
        closed: true,
      }),
  )

const HOURS = [8, 9, 10, 11, 12, 1, 2] as const
const times: Maker = (rng, weigh) =>
  round(
    rng,
    five(rng, HOURS, weigh, (hour) => `tour:clock-${hour}`),
    (hour, rooms, who) => {
      const at = HOURS.indexOf(hour)
      // Four hours that follow on each other, and the one on the clock is among them.
      const begin = pick(
        rng,
        [0, 1, 2, 3].filter((first) => first <= at && at < first + 4),
      )
      const day = sample(rng, LESSONS, 4)
      return task(who, {
        key: `tour:clock-${hour}`,
        guide: 'tour-clock',
        text: 'Look at the clock and at the plan. Where do we go now?',
        show: `It is ${numberWord(hour)} o'clock.`,
        why: `It is ${numberWord(hour)} o'clock.`,
        rooms,
        stops: [rooms.indexOf(day[at - begin])],
        plan: { as: 'times', rooms: day, hours: HOURS.slice(begin, begin + 4), now: hour },
      })
    },
  )

/** Nobody reads it out: three words, and a way through the whole school. */
const day: Maker = (rng, weigh) =>
  round(
    rng,
    five(rng, [3], weigh, () => 'tour:day'),
    (many, rooms, who) => {
      const way = sample(rng, ROOM_IDS, many)
      return task(who, {
        key: 'tour:day',
        guide: 'tour-day',
        text: 'Read the plan, and go to all three rooms.',
        show: 'The first word is the first room.',
        why: 'Read the plan once more.',
        rooms,
        stops: way.map((id) => rooms.indexOf(id)),
        plan: { as: 'words', rooms: way, hours: [], now: null },
      })
    },
  )

const LEVELS: readonly Maker[] = [names, needs, lost, ways, plans, places, turns, signs, times, day]
export const makeTourRound = (level: number, rng: Rng, weigh: Weigh = evenly): TourTask[] =>
  LEVELS[Math.min(TOUR_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** What can be said in a task, apart from the cheers. */
export const tourWordsOf = (one: TourTask): string[] => [
  one.text,
  one.say,
  one.show,
  one.done,
  ...(one.why ? [one.why] : ROOM_IDS.map(thisIs)),
  ...one.stops.slice(0, -1).map((at) => ROOMS[one.rooms[at]].there),
]

/** For the grown-up's list. */
export function tourLabel(value: string): string | null {
  const [what, id] = value.split('-')
  const room = id in ROOMS ? ROOMS[id as RoomId].name : id
  switch (what) {
    case 'at':
      return `Rooms of a school: ${room}`
    case 'need':
      return `What one does where: ${room}`
    case 'lost':
      return `Where things belong: ${room}`
    case 'then':
      return `Doing ${numberWord(Number(id))} things in the order they are said`
    case 'after':
    case 'before':
    case 'first':
    case 'last':
      return `A plan for the day: ${what}`
    case 'above':
    case 'below':
    case 'between':
      return `Where a room is: ${what}`
    case 'next':
      return 'Where a room is: next to'
    case 'go':
      return id === 'turn' ? 'Following directions: two in a row' : `Following directions: ${id}`
    case 'sign':
      return `Reading the word on a door: ${room}`
    case 'clock':
      return `Reading the clock and a plan: ${id} o'clock`
    case 'day':
      return 'Reading a plan of three words, and following it'
    default:
      return null
  }
}
