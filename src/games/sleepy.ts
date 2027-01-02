/**
 * Sleepy Bear: the days of the week, the months, and how to read a calendar. Little Bear goes to bed and wakes up, and
 * every sleep is one day further: what day is it now, what day was it yesterday, how many more sleeps until the party?
 * Later there is the whole year, and a page of the calendar with all its numbers.
 */
import { DATE_WORDS, WEEK, YEAR, type Month, type WeekDay } from '../data/calendar'
import { emojiName, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'

export type Kind =
  'wake' | 'gap' | 'near' | 'plan' | 'sleeps' | 'after' | 'year' | 'month' | 'date' | 'column' | 'later'

/** What is on the cards, when there are any. */
export type Card = { day: WeekDay } | { month: Month } | { picture: EmojiId } | { number: number }

export type SleepyTask = {
  kind: Kind
  key: string
  /** The day it is, as a place in the week, or -1. */
  today: number
  /** The day it is about: the place in the week that is right, or that is missing. */
  goal: number
  /** What Little Bear does on each day, where that matters. */
  plans: (EmojiId | null)[]
  /** The cards to choose from, and which one is right. Without cards she taps a day, or a number of the calendar. */
  cards: Card[]
  answer: number
  /** year and month: the month it is about, and the one that is missing. */
  month: Month
  /** date, column and later: the page of the calendar, and the number it is about. */
  page: { starts: number; days: number } | null
  date: number
  guide: string
  text: string
  say: string
  right: string
}

export const LEVELS = 10
const JOBS = 5

/** What Little Bear does: as it is asked for, and as it is told. */
export const PLANS = {
  swim: ['go swimming', 'goes swimming'],
  ball: ['play football', 'plays football'],
  palette: ['paint a picture', 'paints a picture'],
  bicycle: ['ride a bicycle', 'rides a bicycle'],
  books: ['go to the library', 'goes to the library'],
  cake: ['bake a cake', 'bakes a cake'],
  drum: ['play the drum', 'plays the drum'],
  grandma: ['visit Grandma', 'visits Grandma'],
  tree: ['climb a tree', 'climbs a tree'],
  kite: ['fly a kite', 'flies a kite'],
} as const satisfies Partial<Record<EmojiId, readonly [string, string]>>
export type PlanId = keyof typeof PLANS
const PLAN_IDS = Object.keys(PLANS) as PlanId[]

/** What is coming, for which the sleeps are counted. */
const TREATS = { cake: 'party', beach: 'trip to the beach', carousel: 'fair', elephant: 'trip to the zoo' } as const
type Treat = keyof typeof TREATS

const sleepsSay = (n: number) => `${n} ${n === 1 ? 'sleep' : 'sleeps'}`
const the = (date: number) => `the ${DATE_WORDS[date - 1]}`

export const TELLS = {
  week: 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.',
  night: 'Good night, Little Bear!',
  lamp: 'Turn off the lamp.',
  end: 'Good night, Little Bear! Sleep tight.',
  count: "Let's count the sleeps.",
  nextDay: 'Now it is the next day. Tap this day.',
  yesterday: 'Yesterday is the day before today. Tap this one.',
  tomorrow: 'Tomorrow is the day after today. Tap this one.',
  look: 'Look along the week. Here it is!',
  column: 'Go straight up from the number, to the name of the day.',
  below: 'One week later is right below it.',
  dates: 'The numbers go along the row, and then on in the next one.',
  year: 'Say the months in order, and listen for the next one.',
} as const

/** Before the first sleep: nothing goes on without the lamp. */
export const bedtimeSay = (today: number): string => `Today is ${WEEK[today]}. Time for bed! Turn off the lamp.`

const notThat = (day: WeekDay) => `That is ${day}.`
const thatDate = (date: number) => (DATE_WORDS[date - 1] ? `That is ${the(date)}.` : 'That is too far.')
const notMonth = (month: Month) => `That is ${month}.`
export const planSay = (plan: PlanId, day: WeekDay) => `On ${day}, Little Bear ${PLANS[plan][1]}.`

const pageFor = (rng: Rng) => {
  const days = pick(rng, [30, 31])
  // Never more than five rows.
  return { days, starts: randInt(rng, 0, 35 - days) }
}
/** Which day of the week a date is. */
export const dayOf = (page: { starts: number }, date: number): number => (page.starts + date - 1) % 7

/** What each level asks. The last one asks in turn for the day above a date and for the date a week later. */
const KINDS: readonly Kind[] = ['wake', 'gap', 'near', 'plan', 'sleeps', 'after', 'year', 'month', 'date', 'column']

const keyFor = (kind: string, what: string | number) => `sleepy:${kind}-${what}`

export function makeSleepyRound(level: number, rng: Rng, weigh: Weigh = evenly): SleepyTask[] {
  const at = Math.min(Math.max(1, level), LEVELS)
  const base = (kind: Kind, guide: string = kind): Omit<SleepyTask, 'key' | 'text' | 'say' | 'right'> => ({
    kind,
    today: -1,
    goal: -1,
    plans: WEEK.map(() => null),
    cards: [],
    answer: -1,
    month: 'January',
    page: null,
    date: 0,
    guide: `sleepy:${guide}`,
  })
  /** Three cards: the right one, and two that are close to it. */
  const dayCards = (goal: number) => {
    const others = sample(
      rng,
      WEEK.filter((_, i) => i !== goal),
      2,
    )
    const cards = shuffle(rng, [WEEK[goal], ...others])
    return { cards: cards.map((day) => ({ day })), answer: cards.indexOf(WEEK[goal]) }
  }
  const monthCards = (month: Month) => {
    const i = YEAR.indexOf(month)
    const near = [-2, -1, 1, 2].map((step) => YEAR[(i + step + 12) % 12])
    const cards = shuffle(rng, [month, ...sample(rng, near, 2)])
    return { cards: cards.map((one) => ({ month: one })), answer: cards.indexOf(month) }
  }
  const places = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const daysFor = (kind: string, from: number, to: number) =>
    chooseRound(rng, places(from, to), (i) => weigh(keyFor(kind, WEEK[i])), JOBS)

  switch (KINDS[at - 1]) {
    case 'wake':
      return daysFor('wake', 0, 5).map((today) => ({
        ...base('wake'),
        key: keyFor('wake', WEEK[today]),
        today,
        goal: today + 1,
        text: 'What day is it now?',
        say: `Little Bear went to bed on ${WEEK[today]}. He had a good sleep. What day is it now?`,
        right: `Now it is ${WEEK[today + 1]}!`,
      }))
    case 'gap':
      return daysFor('gap', 1, 6).map((goal) => ({
        ...base('gap'),
        ...dayCards(goal),
        key: keyFor('gap', WEEK[goal]),
        goal,
        text: 'Which day is missing?',
        say: `One day is missing. Which day comes after ${WEEK[goal - 1]}?`,
        right: `${WEEK[goal - 1]}, ${WEEK[goal]}. That is right!`,
      }))
    case 'near':
      return daysFor('near', 1, 5).map((today, i) => {
        const back = i % 2 === 1
        const goal = today + (back ? -1 : 1)
        return {
          ...base('near', back ? 'yesterday' : 'tomorrow'),
          key: keyFor('near', WEEK[today]),
          today,
          goal,
          text: back ? 'What day was it yesterday?' : 'What day will it be tomorrow?',
          say: `Today is ${WEEK[today]}. ${back ? 'What day was it yesterday?' : 'What day will it be tomorrow?'}`,
          right: back ? `Yesterday it was ${WEEK[goal]}.` : `Tomorrow it will be ${WEEK[goal]}.`,
        }
      })
    case 'plan':
      return daysFor('plan', 0, 6).map((goal, i) => {
        const plans: PlanId[] = sample(rng, PLAN_IDS, WEEK.length)
        const plan = plans[goal]
        const shared = { key: keyFor('plan', WEEK[goal]), goal, plans, right: planSay(plan, WEEK[goal]) }
        if (i % 2 === 0)
          return {
            ...base('plan', 'plan-when'),
            ...shared,
            text: `On which day? ${emojiName(plan)}`,
            say: `When does Little Bear ${PLANS[plan][0]}? Tap the day.`,
          }
        const cards = shuffle(rng, [
          plan,
          ...sample(
            rng,
            plans.filter((one) => one !== plan),
            2,
          ),
        ])
        return {
          ...base('plan', 'plan-what'),
          ...shared,
          cards: cards.map((picture) => ({ picture })),
          answer: cards.indexOf(plan),
          text: `What does Little Bear do on ${WEEK[goal]}?`,
          say: `Look at the week. What does Little Bear do on ${WEEK[goal]}?`,
        }
      })
    case 'sleeps':
      return chooseRound(rng, [1, 2, 3, 4, 5], (n) => weigh(keyFor('sleeps', n)), JOBS).map((n) => {
        const today = randInt(rng, 0, 6 - n)
        const treat = pick(rng, Object.keys(TREATS) as Treat[])
        const near = [n + 1, n - 1, n + 2].filter((one) => one > 0)
        const cards = [n, ...sample(rng, near, 2)].sort((a, b) => a - b)
        return {
          ...base('sleeps'),
          key: keyFor('sleeps', n),
          today,
          goal: today + n,
          plans: WEEK.map((_, i) => (i === today + n ? treat : null)),
          cards: cards.map((number) => ({ number })),
          answer: cards.indexOf(n),
          text: 'How many more sleeps?',
          say: `Today is ${WEEK[today]}. The ${TREATS[treat]} is on ${WEEK[today + n]}. How many more sleeps?`,
          right: `${sleepsSay(n)}, and then it is ${WEEK[today + n]}!`,
        }
      })
    case 'after':
      return chooseRound(rng, [2, 3, 4, 5], (n) => weigh(keyFor('after', n)), JOBS).map((n) => {
        const today = randInt(rng, 0, 6 - n)
        const treat = pick(rng, Object.keys(TREATS) as Treat[])
        return {
          ...base('after'),
          key: keyFor('after', n),
          today,
          goal: today + n,
          plans: WEEK.map((_, i) => (i === today + n ? treat : null)),
          text: `${sleepsSay(n)} from ${WEEK[today]}`,
          say: `Today is ${WEEK[today]}. The ${TREATS[treat]} is in ${sleepsSay(n)}. Which day is that?`,
          right: `${sleepsSay(n)}, and then it is ${WEEK[today + n]}!`,
        }
      })
    case 'year':
      return chooseRound(rng, [...YEAR.slice(1)], (one) => weigh(keyFor('year', one)), JOBS).map((month) => ({
        ...base('year'),
        ...monthCards(month),
        key: keyFor('year', month),
        month,
        text: 'Which month is missing?',
        say: `One month is missing. Which month comes after ${YEAR[YEAR.indexOf(month) - 1]}?`,
        right: `${YEAR[YEAR.indexOf(month) - 1]}, ${month}. That is right!`,
      }))
    case 'month':
      return chooseRound(rng, [...YEAR.slice(1, 11)], (one) => weigh(keyFor('month', one)), JOBS).map((month, i) => {
        const back = i % 2 === 1
        const beside = YEAR[YEAR.indexOf(month) + (back ? 1 : -1)]
        const word = back ? 'before' : 'after'
        return {
          ...base('month', `month-${word}`),
          ...monthCards(month),
          key: keyFor('month', month),
          month,
          text: `Which month comes ${word} ${beside}?`,
          say: `Which month comes ${word} ${beside}?`,
          right: `${month} comes ${word} ${beside}.`,
        }
      })
    case 'date': {
      // The ones from thirteen are easily mixed up: thirteen and thirty, twelve and twenty.
      const sizes = { small: places(2, 12), teen: places(13, 19), big: places(20, 28) }
      const all = Object.keys(sizes) as (keyof typeof sizes)[]
      const left = { small: shuffle(rng, sizes.small), teen: shuffle(rng, sizes.teen), big: shuffle(rng, sizes.big) }
      const dates = chooseRound(rng, all, (size) => weigh(keyFor('date', size)), JOBS, { again: true }).map((size) =>
        left[size].shift()!,
      )
      const page = pageFor(rng)
      const treat = pick(rng, Object.keys(TREATS) as Treat[])
      return dates.map((date) => ({
        ...base('date'),
        key: keyFor('date', date < 13 ? 'small' : date < 20 ? 'teen' : 'big'),
        page,
        date,
        goal: date,
        plans: [treat],
        text: `The ${TREATS[treat]} is on ${the(date)}`,
        say: `The ${TREATS[treat]} is on ${the(date)}. Find that day on the calendar.`,
        right: `Yes, that is ${the(date)}!`,
      }))
    }
    default:
      return chooseRound(rng, ['column', 'later'] as const, (kind) => weigh(keyFor(kind, 7)), JOBS, {
        again: true,
      }).map((kind) => {
        const page = pageFor(rng)
        if (kind === 'later') {
          const date = randInt(rng, 2, 21)
          return {
            ...base('later'),
            key: keyFor('later', 7),
            page,
            date,
            goal: date + 7,
            text: `One week after ${the(date)}`,
            say: `This is ${the(date)}. Which day is one week later?`,
            right: `One week later is ${the(date + 7)}. It is a ${WEEK[dayOf(page, date)]} again.`,
          }
        }
        const date = randInt(rng, 8, 28)
        const goal = dayOf(page, date)
        return {
          ...base('column'),
          key: keyFor('column', 7),
          page,
          date,
          goal,
          text: `What day of the week is ${the(date)}?`,
          say: `What day of the week is ${the(date)}? Look at the top.`,
          right: `It is a ${WEEK[goal]}.`,
        }
      })
  }
}

/** What is said about something else than the right one. `at` is a card, a day of the week, or a number. */
export function wrongSay(task: SleepyTask, at: number): string {
  const card = task.cards[at]
  switch (task.kind) {
    case 'wake':
      return at === task.today ? 'That was before the sleep. Now it is the next day.' : notThat(WEEK[at])
    case 'near':
      return at === task.today
        ? 'That is today.'
        : `${notThat(WEEK[at])} ${task.goal < task.today ? 'Yesterday is the day before today.' : 'Tomorrow is the day after today.'}`
    case 'after':
      return `${notThat(WEEK[at])} ${TELLS.count}`
    case 'date':
      return thatDate(at)
    case 'later':
      return `${thatDate(at)} One week is seven days.`
    case 'column':
      return `${notThat(WEEK[at])} ${TELLS.column}`
  }
  if (!card) return notThat(WEEK[at])
  if ('day' in card) return `${notThat(card.day)} Listen to the days. ${WEEK.slice(0, task.goal).join(', ')}, and then?`
  if ('month' in card) return `${notMonth(card.month)} ${TELLS.year}`
  if ('number' in card) return `Not ${card.number}. ${TELLS.count}`
  return 'Look at the picture of that day.'
}

/** Every sentence of the game that does not come with a round. */
export const SLEEPY_SAYS: readonly string[] = [
  ...Object.values(TELLS),
  ...[...WEEK, ...YEAR, 1, 2, 3, 4, 5, 6].map((one) => `${one}.`),
]
