/** The days of the week and the months, each day with a colour of its own and each month with a picture. */
import type { EmojiId } from './emoji'

export const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
export type WeekDay = (typeof WEEK)[number]

export const DAY_COLORS: Record<WeekDay, string> = {
  Monday: '#ff8787',
  Tuesday: '#ffa94d',
  Wednesday: '#ffd43b',
  Thursday: '#8ce99a',
  Friday: '#66d9e8',
  Saturday: '#91a7ff',
  Sunday: '#e599f7',
}

export const YEAR = [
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
] as const
export type Month = (typeof YEAR)[number]

/** Something to remember it by. The rain falls when it falls in Jakarta. */
export const MONTH_PICTURES: Record<Month, EmojiId> = {
  January: 'umbrella',
  February: 'heart',
  March: 'butterfly',
  April: 'rainbow',
  May: 'tulip',
  June: 'beach',
  July: 'kite',
  August: 'flag',
  September: 'mango',
  October: 'pumpkin',
  November: 'raincloud',
  December: 'pinetree',
}

/** "the fourteenth": for the days of a month. */
export const DATE_WORDS = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
  'ninth',
  'tenth',
  'eleventh',
  'twelfth',
  'thirteenth',
  'fourteenth',
  'fifteenth',
  'sixteenth',
  'seventeenth',
  'eighteenth',
  'nineteenth',
  'twentieth',
  'twenty-first',
  'twenty-second',
  'twenty-third',
  'twenty-fourth',
  'twenty-fifth',
  'twenty-sixth',
  'twenty-seventh',
  'twenty-eighth',
] as const
