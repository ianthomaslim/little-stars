/**
 * The special days of the year. On such a day the start and the home screen are dressed up, Twinkle says the
 * greeting that goes with it, and there is a toy to celebrate with. The day after it is gone again: nothing
 * is missed by not being there.
 */
import { zhClip } from './chinese'
import { plain } from './kalimat'
import type { ToyId } from './toys'

export type FestiveId = 'newyear' | 'imlek' | 'lebaran' | 'kartini' | 'children' | 'merdeka' | 'christmas' | 'birthday'

export type Own = { tongue: 'id' | 'zh'; text: string; clip: string }
const inBahasa = (text: string): Own => ({ tongue: 'id', text, clip: `d-${plain(text)}` })

export type Festive = {
  id: FestiveId
  /** The greeting without a name: on the start screen, before anybody has said who is there. */
  title: string
  /** And as people here say it to each other, with its recording. */
  own: Own
  /** What there is to do today, on the button and spoken. */
  invite: string
  toy: ToyId
}

const DAYS: Record<FestiveId, Festive> = {
  newyear: {
    id: 'newyear',
    title: 'Happy New Year',
    own: inBahasa('Selamat tahun baru!'),
    invite: "Let's make fireworks!",
    toy: 'fireworks',
  },
  imlek: {
    id: 'imlek',
    title: 'Happy Chinese New Year',
    own: { tongue: 'zh', text: '新年快乐！', clip: zhClip('xin1nian2kuai4le4') },
    invite: "Let's make fireworks!",
    toy: 'fireworks',
  },
  lebaran: {
    id: 'lebaran',
    title: 'Happy Eid',
    own: inBahasa('Selamat Idul Fitri!'),
    invite: "Let's make fireworks!",
    toy: 'fireworks',
  },
  kartini: {
    id: 'kartini',
    title: 'Happy Kartini Day',
    own: inBahasa('Selamat Hari Kartini!'),
    invite: "Let's make fireworks!",
    toy: 'fireworks',
  },
  children: {
    id: 'children',
    title: "Happy Children's Day",
    own: inBahasa('Selamat Hari Anak!'),
    invite: "Let's make fireworks!",
    toy: 'fireworks',
  },
  merdeka: {
    id: 'merdeka',
    title: 'Happy Independence Day',
    own: inBahasa('Selamat Hari Kemerdekaan!'),
    invite: "Let's make fireworks!",
    toy: 'fireworks',
  },
  christmas: {
    id: 'christmas',
    title: 'Merry Christmas',
    own: inBahasa('Selamat Natal!'),
    invite: "Let's make fireworks!",
    toy: 'fireworks',
  },
  birthday: {
    id: 'birthday',
    title: 'Happy birthday',
    own: inBahasa('Selamat ulang tahun!'),
    invite: "Let's bake a cake!",
    toy: 'kitchen',
  },
}
export const FESTIVE = Object.values(DAYS)
/** The recordings that are not English, with what they say. */
export const FESTIVE_CLIPS = FESTIVE.map(({ own }) => own)

/** The same day every year: month, day, and the last day it is still celebrated. */
const FIXED: [FestiveId, month: number, first: number, last: number][] = [
  ['newyear', 1, 1, 2],
  ['kartini', 4, 21, 21],
  ['children', 7, 23, 23],
  ['merdeka', 8, 17, 17],
  ['christmas', 12, 24, 26],
]

/**
 * The days that follow the moon, by year: first and last day. Eid is fixed only shortly before, by looking at
 * the moon, and may be a day earlier or later: the days around it are taken along.
 */
const BY_MOON: Record<number, Partial<Record<FestiveId, [first: string, last: string]>>> = {
  2027: { imlek: ['02-05', '02-08'], lebaran: ['03-09', '03-12'] },
  2028: { imlek: ['01-25', '01-28'], lebaran: ['02-26', '02-29'] },
  2029: { imlek: ['02-12', '02-13'], lebaran: ['02-14', '02-17'] },
  2030: { imlek: ['02-02', '02-03'], lebaran: ['02-04', '02-07'] },
}

const two = (n: number) => String(n).padStart(2, '0')
/** "03-09": sorts as the calendar does. */
export const dayKey = (day: Date): string => `${two(day.getMonth() + 1)}-${two(day.getDate())}`

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** A month and a day as "03-09", or empty when there is no such day. 2028 is a leap year: the 29th of February is a day. */
export function birthdayKey(month: number, day: number): string {
  const date = new Date(2028, month - 1, day, 12)
  return month >= 1 && month <= 12 && date.getMonth() === month - 1 && date.getDate() === day ? dayKey(date) : ''
}

/** What was stored for a birthday, if it is one. */
export function readBirthday(raw: unknown): string {
  const parts = typeof raw === 'string' ? /^(\d\d)-(\d\d)$/.exec(raw) : null
  return parts ? birthdayKey(Number(parts[1]), Number(parts[2])) : ''
}

/** What there is to celebrate on this day, if anything. `birthday` is hers as "03-09", or empty when nobody typed it in. */
export function festiveOn(day: Date, birthday = ''): Festive | null {
  const today = dayKey(day)
  // A child born on the 29th of February has a birthday every year.
  const hers = birthday === '02-29' && new Date(day.getFullYear(), 1, 29).getMonth() !== 1 ? '02-28' : birthday
  if (hers && today === hers) return DAYS.birthday
  const moon = Object.entries(BY_MOON[day.getFullYear()] ?? {}) as [FestiveId, [string, string]][]
  const found = moon.find(([, [first, last]]) => first <= today && today <= last)
  if (found) return DAYS[found[0]]
  const fixed = FIXED.find(
    ([, month, first, last]) => day.getMonth() + 1 === month && first <= day.getDate() && day.getDate() <= last,
  )
  // The evening before the first of January belongs to it.
  if (today === '12-31' && day.getHours() >= 17) return DAYS.newyear
  return fixed ? DAYS[fixed[0]] : null
}

/** The year that has begun, or is about to: what the fireworks write in the sky. */
export const yearOf = (day: Date): number => day.getFullYear() + (dayKey(day) === '12-31' ? 1 : 0)
