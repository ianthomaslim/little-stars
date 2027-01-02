/**
 * Tick Tock: a clock whose hands she sets to the time asked for. This file
 * chooses the times and puts them into words; the screen is the clock.
 *
 * Times are minutes after 12 o'clock, from 0 to 719: a clock face does not
 * know morning from afternoon. Only where the sky is behind the clock do they
 * go round the whole day, from 0 (midnight) to 1439.
 */
import type { EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'

export type ClockTask = {
  /**
   * 'set': set the hands. 'day': set them to a time in the morning or the evening, with the sky to go by.
   * 'long': two clocks, and how long it is from the one to the other.
   */
  kind: 'set' | 'day' | 'long'
  /** The kind of time (half past, quarter to), so that it comes back while it is shaky. */
  key: string
  /** The time to set, or the time at which it ends. */
  target: number
  /** Where the hands are to begin with. */
  start: number
  /** How far one wind moves the hands, in minutes. */
  step: number
  /** A picture of what happens at that time. */
  scene: EmojiId
  text: string
  say: string
  /** The time in numbers ("7:30"), shown at the levels that read it that way. */
  digital: string | null
  /** Said when the clock is handed over showing another time, after what it says. */
  hint: string
  /** Said when it is right, after a cheer. */
  done: string
  /** Times are read out in numbers too: "4:35", not "25 to 5". */
  inNumbers?: boolean
  /** One hour later or before: the time it is counted from, shown as pale hands when help is wanted. */
  from?: number
}

/** Clocks in a round, and minutes in one turn of the face. */
export const CLOCKS = 5
export const FACE = 720
export const DAY = 1440

/** What happens, in words, and the hours at which it can: breakfast is not at 3, and bedtime is not at noon. */
type Scene = [EmojiId, string, number[]]
const ANY_HOUR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

const SCENES: Scene[] = [
  ['bed', 'Bedtime is at', [7, 8, 9]],
  ['bus', 'The bus comes at', [2, 3, 6, 7, 8, 9]],
  ['pancakes', 'Breakfast is at', [6, 7, 8]],
  ['book', 'Story time is at', [3, 4, 6, 7, 9, 10, 11]],
  ['ball', 'Play time is at', [2, 3, 4, 5, 8, 9, 10, 11]],
  ['sandwich', 'Lunch is at', [11, 12, 1]],
  ['cake', 'The party starts at', [1, 2, 3, 4, 5, 10, 11]],
  ['milk', 'Snack time is at', [3, 4, 9, 10]],
  ['train', 'The train leaves at', ANY_HOUR],
  ['teddy', 'Nap time is at', [12, 1, 2]],
  ['pizza', 'Dinner is at', [5, 6, 7]],
  ['slide', 'The park opens at', [6, 7, 8, 9, 10]],
  ['piano', 'Music is at', [1, 2, 3, 4, 5, 9, 10, 11]],
]

/** Some of these things, each at an hour that suits it and that no other has. Those with the fewest hours choose first. */
function timesOf(all: Scene[], count: number, rng: Rng): { hour: number; scene: Scene }[] {
  const taken = new Set<number>()
  const times = sample(rng, all, count)
    .sort(([, , a], [, , b]) => a.length - b.length)
    .map((scene) => {
      const hour = pick(
        rng,
        scene[2].filter((h) => !taken.has(h)),
      )
      taken.add(hour)
      return { hour, scene }
    })
  return shuffle(rng, times)
}

/** Brings any number of minutes onto the face. */
export const onFace = (minutes: number): number => ((Math.round(minutes) % FACE) + FACE) % FACE

const hourOf = (minutes: number): number => Math.floor(onFace(minutes) / 60) || 12

/** The time in words, as it is said: "7 o'clock", "half past 7", "quarter to 8", "20 past 7". */
export function timeWords(minutes: number): string {
  const hour = hourOf(minutes)
  const next = (hour % 12) + 1
  const m = onFace(minutes) % 60
  if (m === 0) return `${hour} o'clock`
  if (m === 15) return `quarter past ${hour}`
  if (m === 30) return `half past ${hour}`
  if (m === 45) return `quarter to ${next}`
  return m < 30 ? `${m} past ${hour}` : `${60 - m} to ${next}`
}

/** "7:05" */
export function digitalTime(minutes: number): string {
  return `${hourOf(minutes)}:${String(onFace(minutes) % 60).padStart(2, '0')}`
}

/** Brings any number of minutes into the day. */
export const onDay = (minutes: number): number => ((Math.round(minutes) % DAY) + DAY) % DAY

export const isMorning = (minutes: number): boolean => onDay(minutes) < DAY / 2

/** "a.m." from midnight to noon, "p.m." from noon to midnight. */
export const halfOfDay = (minutes: number): string => (isMorning(minutes) ? 'a.m.' : 'p.m.')

/** "7 o'clock in the morning". Noon and midnight have names of their own. */
export function dayWords(minutes: number): string {
  const hour = Math.floor(onDay(minutes) / 60)
  if (onDay(minutes) === 0) return '12 midnight'
  if (onDay(minutes) === DAY / 2) return '12 noon'
  const part =
    hour < 5 || hour >= 20
      ? 'at night'
      : hour < 12
        ? 'in the morning'
        : hour < 18
          ? 'in the afternoon'
          : 'in the evening'
  return `${timeWords(minutes)} ${part}`
}

/** The time a clock shows, the way this task says it. */
export function readOut(task: ClockTask, minutes: number): string {
  if (task.kind === 'day') return dayWords(minutes)
  return task.inNumbers ? digitalTime(minutes) : timeWords(minutes)
}

/** Which way to wind from here: 1 forwards, -1 back, or null when the clock is right. */
export function wayTo(task: ClockTask, at: number): 1 | -1 | null {
  const turn = task.kind === 'day' ? DAY : FACE
  const ahead = (((task.target - Math.round(at)) % turn) + turn) % turn
  return ahead === 0 ? null : ahead <= turn / 2 ? 1 : -1
}

/** The step of the hands and the minutes past the hour that are asked for, at the first three levels and the sixth. */
function clockLevel(level: number): { step: number; minutes: number[]; digital: boolean } {
  switch (level) {
    case 1:
      return { step: 60, minutes: [0], digital: false }
    case 2:
      return { step: 30, minutes: [30], digital: false }
    case 3:
      return { step: 15, minutes: [15, 45], digital: false }
    default:
      return { step: 5, minutes: [5, 10, 20, 25, 35, 40, 50, 55], digital: true }
  }
}

/** "clock:30" is half past, whatever the hour. */
const minutesKey = (minutes: number) => `clock:${minutes}`

function setTask(level: number, hour: number, minutes: number, scene: Scene, rng: Rng): ClockTask {
  const { step, digital } = clockLevel(level)
  const target = onFace(hour * 60 + minutes)
  const words = timeWords(target)
  return {
    kind: 'set',
    key: minutesKey(minutes),
    target,
    start: elsewhere(target, step, rng),
    step,
    scene: scene[0],
    text: `Set the clock to ${words}`,
    say: `${scene[1]} ${words}. Set the clock to ${words}.`,
    digital: digital ? digitalTime(target) : null,
    hint: `Set it to ${words}.`,
    done: `${words}.`,
  }
}

/** The hands begin somewhere else: at least two winds away, either way round. */
function elsewhere(target: number, step: number, rng: Rng): number {
  const away = randInt(rng, 2, Math.max(3, Math.min(8, 300 / step))) * (rng() < 0.5 ? -1 : 1)
  return onFace(target + away * step)
}

/** "It is 3 o'clock. Set the clock to one hour later", or before. */
type Shift = { way: 'later' | 'before'; gap: 30 | 60 }
const shiftKey = ({ way, gap }: Shift) => `${way}:${gap}`
const LATER: Shift[] = [
  { way: 'later', gap: 60 },
  { way: 'later', gap: 30 },
]
const BEFORE: Shift[] = [
  { way: 'before', gap: 60 },
  { way: 'before', gap: 30 },
]

function shiftTask(hour: number, shift: Shift, scene: Scene, rng: Rng): ClockTask {
  const start = onFace(hour * 60 + pick(rng, [0, 30]))
  const much = shift.gap === 60 ? 'one hour' : 'half an hour'
  const target = onFace(start + (shift.way === 'later' ? shift.gap : -shift.gap))
  return {
    kind: 'set',
    key: shiftKey(shift),
    target,
    start,
    step: 30,
    scene: scene[0],
    text: `It is ${timeWords(start)}. Make it ${much} ${shift.way}`,
    say: `It is ${timeWords(start)}. Set the clock to ${much} ${shift.way}.`,
    digital: null,
    hint: `Wind ${shift.way === 'later' ? 'on' : 'back'} ${much} from ${timeWords(start)}.`,
    done: `${timeWords(target)}.`,
    from: start,
  }
}

/** Any five minutes, read from the numbers alone: 4:35. */
const NUMBERS_READ = Array.from({ length: 11 }, (_, i) => (i + 1) * 5)

function numbersTask(hour: number, minutes: number, scene: Scene, rng: Rng): ClockTask {
  const target = onFace(hour * 60 + minutes)
  const time = digitalTime(target)
  return {
    kind: 'set',
    key: `digital:${minutes}`,
    target,
    start: elsewhere(target, 5, rng),
    step: 5,
    scene: scene[0],
    text: `Set the clock to ${time}`,
    say: `${scene[1]} ${time}. Set the clock to ${time}.`,
    digital: time,
    hint: `Count in fives up to ${minutes} for the long hand.`,
    done: `${time}.`,
    inNumbers: true,
  }
}

/** What happens in the first half of the day and in the second, and at which hours. */
const DAY_SCENES: Scene[] = [
  ['sun', 'The sun comes up at', [6]],
  ['pancakes', 'Breakfast is at', [7, 8]],
  ['bus', 'The bus comes at', [7, 8]],
  ['milk', 'Snack time is at', [10]],
  ['sandwich', 'Lunch is at', [13]],
  ['teddy', 'Nap time is at', [14]],
  ['slide', 'We go to the park at', [16, 17]],
  ['pizza', 'Dinner is at', [18, 19]],
  ['book', 'Story time is at', [19]],
  ['bed', 'Bedtime is at', [20, 21]],
]

/** The same hour comes twice a day: 7 o'clock in the morning, or in the evening? The sky behind the clock tells. */
function dayTask([scene, what, hours]: Scene, rng: Rng): ClockTask {
  const target = pick(rng, hours) * 60
  // From 7 to 9 hours off, the nearest way to bring the hands there ends in the wrong half of the day.
  const start = onDay(target + pick(rng, [4, 5, 7, 8, 9]) * (rng() < 0.5 ? -60 : 60))
  const words = dayWords(target)
  return {
    kind: 'day',
    key: isMorning(target) ? 'day:am' : 'day:pm',
    target,
    start,
    step: 60,
    scene,
    text: `${what} ${words}`,
    say: `${what} ${words}. Set the clock.`,
    digital: `${digitalTime(target)} ${halfOfDay(target)}`,
    hint: `We want ${words}.`,
    done: `${words}.`,
  }
}

/** How long something takes: the answers to choose from, in minutes. */
export const LONGS = [30, 60, 120]
export const LONG_WORDS: Record<number, string> = { 30: 'half an hour', 60: 'one hour', 120: 'two hours' }

const LASTING: Scene[] = [
  ['cake', 'The party', [1, 2, 3, 4, 5, 10, 11]],
  ['piano', 'Music time', [1, 2, 3, 4, 5, 9, 10, 11]],
  ['book', 'Story time', [3, 4, 6, 7, 9, 10, 11]],
  ['ball', 'Play time', [2, 3, 4, 5, 8, 9, 10, 11]],
  ['teddy', 'Nap time', [12, 1, 2]],
  ['train', 'The train ride', ANY_HOUR],
  ['tent', 'The show', [2, 3, 4, 5, 6, 7, 10, 11]],
]

function longTask(hour: number, gap: number, [scene, what]: Scene, rng: Rng): ClockTask {
  const start = onFace(hour * 60 + pick(rng, [0, 30]))
  const target = onFace(start + gap)
  return {
    kind: 'long',
    key: `long:${gap}`,
    target,
    start,
    step: 5,
    scene,
    text: `${what}: from ${timeWords(start)} to ${timeWords(target)}. How long is it?`,
    say: `${what} starts at ${timeWords(start)} and ends at ${timeWords(target)}. How long is it?`,
    digital: null,
    hint: 'Watch the long hand go round.',
    done: `From ${timeWords(start)} to ${timeWords(target)} is ${LONG_WORDS[gap]}.`,
  }
}

/**
 * The clocks of one round at this level: a different hour and a different
 * picture each time. A kind of time from an earlier level that is still shaky
 * can come back among them.
 */
export function makeClockRound(level: number, rng: Rng, weigh: Weigh = evenly, count = CLOCKS): ClockTask[] {
  const times = timesOf(level >= 9 ? LASTING : SCENES, count, rng)
  if (level === 4 || level === 5) {
    const shifts = level === 4 ? LATER : [...BEFORE, ...LATER]
    const chosen = chooseRound(rng, shifts, (shift) => weigh(shiftKey(shift)), count, { again: true })
    return times.map(({ hour, scene }, i) => shiftTask(hour, chosen[i], scene, rng))
  }
  if (level === 7) {
    const chosen = chooseRound(rng, NUMBERS_READ, (minutes) => weigh(`digital:${minutes}`), count, { again: true })
    return times.map(({ hour, scene }, i) => numbersTask(hour, chosen[i], scene, rng))
  }
  if (level === 8) {
    const halves = chooseRound(rng, ['day:am', 'day:pm'], weigh, count, { again: true })
    const parts = {
      'day:am': shuffle(
        rng,
        DAY_SCENES.filter(([, , at]) => at[0] < 12),
      ),
      'day:pm': shuffle(
        rng,
        DAY_SCENES.filter(([, , at]) => at[0] >= 12),
      ),
    }
    return halves.map((half) => dayTask(parts[half as keyof typeof parts].pop()!, rng))
  }
  if (level >= 9) {
    const gaps = chooseRound(rng, LONGS, (gap) => weigh(`long:${gap}`), count, { again: true })
    return times.map(({ hour, scene }, i) => longTask(hour, gaps[i], scene, rng))
  }
  const weight = (minutes: number) => weigh(minutesKey(minutes))
  const here = clockLevel(level).minutes
  const back = [1, 2, 3]
    .filter((before) => before < level)
    .map((before) => clockLevel(before).minutes)
    .flat()
    .filter((minutes) => isShaky(weight(minutes)))
  const minutes = chooseRound(rng, [...here, ...back], weight, count, { again: true })
  return times.map(({ hour, scene }, i) => setTask(level, hour, minutes[i], scene, rng))
}

/** Where a finger at this angle (degrees clockwise from 12) puts the hands, starting from `time`. */
export function draggedTo(time: number, degrees: number, step: number): number {
  if (step >= 60) {
    // The hour hand follows the finger to the nearest hour.
    const hour = Math.round(degrees / 30) % 12
    let delta = hour * 60 - onFace(time)
    if (delta >= FACE / 2) delta -= FACE
    if (delta < -FACE / 2) delta += FACE
    return time + delta
  }
  // The minute hand follows the finger; the hour hand goes with it, forwards or back past the 12.
  const minute = (Math.round(degrees / 6 / step) * step) % 60
  // The shorter way round; exactly half a turn goes forwards, as a clock does.
  const ahead = (((minute - (onFace(time) % 60)) % 60) + 60) % 60
  const delta = ahead > 30 ? ahead - 60 : ahead
  return time + delta
}

/** What is said when the clock is handed over showing the wrong time. */
export function wrongTimeSay(task: ClockTask, time: number): string {
  return `That says ${readOut(task, time)}. ${task.hint}`
}
