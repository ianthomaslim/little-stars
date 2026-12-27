/**
 * Tick Tock: a clock whose hands she sets to the time asked for. This file
 * chooses the times and puts them into words; the screen is the clock.
 *
 * Times are minutes after 12 o'clock, from 0 to 719: a clock face does not
 * know morning from afternoon.
 */
import type { EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, type Rng } from '../lib/random'

export type ClockTask = {
  /** The kind of time (half past, quarter to), so that it comes back while it is shaky. */
  key: string
  /** The time to set. */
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
}

/** Clocks in a round, and minutes in one turn of the face. */
export const CLOCKS = 5
export const FACE = 720

const SCENES: [EmojiId, string][] = [
  ['bed', 'Bedtime is at'],
  ['bus', 'The bus comes at'],
  ['pancakes', 'Breakfast is at'],
  ['book', 'Story time is at'],
  ['ball', 'Play time is at'],
  ['sandwich', 'Lunch is at'],
  ['cake', 'The party starts at'],
  ['milk', 'Snack time is at'],
  ['train', 'The train leaves at'],
  ['teddy', 'Nap time is at'],
  ['pizza', 'Dinner is at'],
  ['slide', 'The park opens at'],
  ['piano', 'Music is at'],
]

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

/** The step of the hands and the minutes past the hour that are asked for, at each level. */
function clockLevel(level: number): { step: number; minutes: number[]; digital: boolean } {
  switch (level) {
    case 1:
      return { step: 60, minutes: [0], digital: false }
    case 2:
      return { step: 30, minutes: [30], digital: false }
    case 3:
      return { step: 15, minutes: [15, 45], digital: false }
    case 4:
      return { step: 5, minutes: [5, 10, 20, 25, 35, 40, 50, 55], digital: true }
    default:
      return { step: 30, minutes: [0, 30], digital: false }
  }
}

/** "clock:30" is half past, whatever the hour. */
const minutesKey = (minutes: number) => `clock:${minutes}`
const laterKey = (gap: number) => `later:${gap}`

function setTask(level: number, hour: number, minutes: number, scene: [EmojiId, string], rng: Rng): ClockTask {
  const { step, digital } = clockLevel(level)
  const target = onFace(hour * 60 + minutes)
  // The hands begin somewhere else: at least two winds away, either way round.
  const away = randInt(rng, 2, Math.max(3, Math.min(8, 300 / step))) * (rng() < 0.5 ? -1 : 1)
  const words = timeWords(target)
  return {
    key: minutesKey(minutes),
    target,
    start: onFace(target + away * step),
    step,
    scene: scene[0],
    text: `Set the clock to ${words}`,
    say: `${scene[1]} ${words}. Set the clock to ${words}.`,
    digital: digital ? digitalTime(target) : null,
  }
}

/** "It is 3 o'clock. Make it one hour later." */
function laterTask(hour: number, gap: number, scene: [EmojiId, string], rng: Rng): ClockTask {
  const start = onFace(hour * 60 + pick(rng, [0, 30]))
  const much = gap === 60 ? 'one hour' : 'half an hour'
  return {
    key: laterKey(gap),
    target: onFace(start + gap),
    start,
    step: 30,
    scene: scene[0],
    text: `It is ${timeWords(start)}. Make it ${much} later`,
    say: `It is ${timeWords(start)}. Set the clock to ${much} later.`,
    digital: null,
  }
}

/**
 * The clocks of one round at this level: a different hour and a different
 * picture each time. A kind of time from an earlier level that is still shaky
 * can come back among them.
 */
export function makeClockRound(level: number, rng: Rng, weigh: Weigh = evenly, count = CLOCKS): ClockTask[] {
  const hours = sample(
    rng,
    Array.from({ length: 12 }, (_, i) => i + 1),
    count,
  )
  const scenes = sample(rng, SCENES, count)
  if (level >= 5) {
    const gaps = chooseRound(rng, [60, 30], (gap) => weigh(laterKey(gap)), count, { again: true })
    return hours.map((hour, i) => laterTask(hour, gaps[i], scenes[i], rng))
  }
  const weight = (minutes: number) => weigh(minutesKey(minutes))
  const here = clockLevel(level).minutes
  const back = Array.from({ length: level - 1 }, (_, i) => clockLevel(i + 1).minutes)
    .flat()
    .filter((minutes) => isShaky(weight(minutes)))
  const minutes = chooseRound(rng, [...here, ...back], weight, count, { again: true })
  return hours.map((hour, i) => setTask(level, hour, minutes[i], scenes[i], rng))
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
  return `That says ${timeWords(time)}. Set it to ${timeWords(task.target)}.`
}
