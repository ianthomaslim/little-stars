/** The week with its seven days, the year with its twelve months, and one page of the calendar with its numbers. */
import type { CSSProperties } from 'react'
import { DATE_WORDS, DAY_COLORS, MONTH_PICTURES, WEEK, YEAR, type Month } from '../../data/calendar'
import { emojiName, emojiUrl, type EmojiId } from '../../data/emoji'
import { Hand } from '../Hand'

type WeekProps = {
  today: number
  /** So many sleeps are counted from today on. */
  slept: number
  plans: readonly (EmojiId | null)[]
  /** The day that is missing until it is found. */
  missing: number
  right: number
  pointed: number
  shaken: string
  /** Counts the shakes: a day that is shaken twice is shaken afresh. */
  turn: number
  onDay: (at: number) => void
}

/** Little Bear's face, where he is now. */
const Face = () => (
  <svg className="sleepy-face" viewBox="0 0 40 40" aria-hidden="true">
    <g fill="#a06a3c">
      <circle cx={9} cy={10} r={6} />
      <circle cx={31} cy={10} r={6} />
      <circle cx={20} cy={21} r={15} />
    </g>
    <ellipse cx={20} cy={26} rx={8} ry={6} fill="#e3b587" />
    <ellipse cx={20} cy={23} rx={3} ry={2.2} fill="#4a2c17" />
    <circle cx={14} cy={18} r={2} fill="#4a2c17" />
    <circle cx={26} cy={18} r={2} fill="#4a2c17" />
  </svg>
)
const Moon = () => (
  <svg className="sleepy-moon" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx={20} cy={20} r={19} fill="#25306b" />
    <path d="M23 7a14 14 0 1 0 10 20A12 12 0 0 1 23 7z" fill="#ffe08a" />
  </svg>
)

export function WeekRow({ today, slept, plans, missing, right, pointed, shaken, turn, onDay }: WeekProps) {
  return (
    <section className="sleepy-week">
      {WEEK.map((day, i) => {
        const gone = i === missing
        const here = today >= 0 && i === today + slept
        const shakes = shaken === `day-${i}`
        return (
          <button
            key={shakes ? `${day}-${turn}` : day}
            className={`sleepy-day ${gone ? 'missing' : ''} ${i === right ? 'right' : ''} ${here ? 'here' : ''} ${shakes ? 'shake' : ''}`}
            style={{ '--day': DAY_COLORS[day] } as CSSProperties}
            onClick={() => onDay(i)}
            aria-label={gone ? 'Missing day' : day}
          >
            <span className="sleepy-name">{gone ? '?' : day}</span>
            <span className="sleepy-what">
              {today >= 0 && i > today && i <= today + slept && <Moon />}
              {here && <Face />}
              {plans[i] && <img src={emojiUrl(plans[i])} alt={emojiName(plans[i])} draggable={false} />}
            </span>
            {pointed === i && <Hand className="sleepy-pointer" />}
          </button>
        )
      })}
    </section>
  )
}

type YearProps = { missing: Month | null; right: boolean; onMonth: (month: Month) => void }

export function YearGrid({ missing, right, onMonth }: YearProps) {
  return (
    <section className="sleepy-year">
      {YEAR.map((month) => {
        const gone = month === missing
        return (
          <button
            key={month}
            className={`sleepy-month ${gone && !right ? 'missing' : ''} ${gone && right ? 'right' : ''}`}
            onClick={() => onMonth(month)}
            aria-label={gone && !right ? 'Missing month' : month}
          >
            {gone && !right ? (
              <span className="sleepy-name">?</span>
            ) : (
              <>
                <img src={emojiUrl(MONTH_PICTURES[month])} alt="" draggable={false} />
                <span className="sleepy-name">{month}</span>
              </>
            )}
          </button>
        )
      })}
    </section>
  )
}

type PageProps = {
  page: { starts: number; days: number }
  /** The number that is talked about. */
  marked: number
  /** What she has found: a number, or a day of the week. */
  right: { date?: number; column?: number }
  /** She taps the names of the days, and not the numbers. */
  columns: boolean
  treat: EmojiId | null
  pointed: number
  shaken: string
  turn: number
  onDate: (date: number) => void
  onColumn: (at: number) => void
}

export function MonthPage({ page, marked, right, columns, treat, pointed, shaken, turn, onDate, onColumn }: PageProps) {
  const lit = (at: number) => (right.column === at ? 'right' : '')
  return (
    <section className={`sleepy-page ${columns ? 'columns' : ''}`}>
      {WEEK.map((day, i) => (
        <button
          key={shaken === `day-${i}` ? `${day}-${turn}` : day}
          className={`sleepy-head ${lit(i)} ${shaken === `day-${i}` ? 'shake' : ''}`}
          style={{ '--day': DAY_COLORS[day] } as CSSProperties}
          onClick={() => onColumn(i)}
          aria-label={day}
        >
          <span className="sleepy-short">{day.slice(0, 3)}</span>
          <span className="sleepy-long">{day}</span>
          {columns && pointed === i && <Hand className="sleepy-pointer" />}
        </button>
      ))}
      {Array.from({ length: page.days }, (_, i) => {
        const date = i + 1
        const shakes = shaken === `date-${date}`
        return (
          <button
            key={shakes ? `${date}-${turn}` : date}
            className={`sleepy-date ${date === marked ? 'marked' : ''} ${right.date === date ? 'right' : ''} ${lit((page.starts + i) % 7)} ${shakes ? 'shake' : ''}`}
            style={date === 1 ? { gridColumnStart: page.starts + 1 } : undefined}
            onClick={() => onDate(date)}
            aria-label={`The ${DATE_WORDS[i] ?? date}`}
          >
            {right.date === date && treat ? <img src={emojiUrl(treat)} alt="" draggable={false} /> : date}
            {!columns && pointed === date && <Hand className="sleepy-pointer" />}
          </button>
        )
      })}
    </section>
  )
}
