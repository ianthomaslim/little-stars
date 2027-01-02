/**
 * One question about the days. Most of them have something to do with sleeping: she turns off the lamp, it is night,
 * and then it is one day later. She taps a day of the week, a number on the calendar, or one of three cards.
 */
import { useRef, useState } from 'react'
import { DAY_COLORS, MONTH_PICTURES, WEEK } from '../../data/calendar'
import { emojiName, emojiUrl, type EmojiId } from '../../data/emoji'
import { bedtimeSay, TELLS, wrongSay, type Card, type SleepyTask } from '../../games/sleepy'
import { useAlive } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { BearRoom } from './BearRoom'
import { MonthPage, WeekRow, YearGrid } from './Calendars'

/** A whole night, when Little Bear is put to bed, and a short one when sleeps are counted. */
const NIGHT_MS = 2300
const NAP_MS = 750

type Props = JobProps & { task: SleepyTask }

const cardName = (card: Card) =>
  'day' in card
    ? card.day
    : 'month' in card
      ? card.month
      : 'number' in card
        ? String(card.number)
        : emojiName(card.picture)

export function SleepyJob({ task, ...round }: Props) {
  const { kind, today, goal, plans, cards, answer, month, page, date } = task
  /** Little Bear has to be put to bed first. */
  const bedtime = kind === 'wake'
  /** Sleeps can be counted with the lamp. */
  const counts = kind === 'sleeps' || kind === 'after'
  const [night, setNight] = useState(false)
  const [toBed, setToBed] = useState(bedtime)
  const [slept, setSlept] = useState(0)
  const [solved, setSolved] = useState(false)
  const [awake, setAwake] = useState(false)
  const [read, setRead] = useState(-1)
  const [shaken, setShaken] = useState<{ at: string; n: number }>({ at: '', n: 0 })
  const alive = useAlive()
  const s = useRef({ night: false, slept: 0, over: false, toBed: bedtime, reading: 0, showing: 0 })

  const shake = (at: string) => setShaken(({ n }) => ({ at, n: n + 1 }))
  const shakes = (at: string) => (shaken.at === at ? 'shake' : '')

  const dark = (on: boolean) => {
    s.current.night = on
    setNight(on)
  }

  /** The names on the cards are read to her, one after the other: nobody has to read "Wednesday" yet. */
  async function readOut(say: Say) {
    const turn = ++s.current.reading
    setAwake(true)
    if (!cards.some((card) => 'day' in card || 'month' in card)) return
    for (let i = 0; i < cards.length; i++) {
      if (!alive() || s.current.over || turn !== s.current.reading) return
      setRead(i)
      const heard = await say(`${cardName(cards[i])}?`)
      if (!heard) break
    }
    if (alive() && turn === s.current.reading) setRead(-1)
  }

  const job = useJob(
    {
      key: task.key,
      // Without the lamp nothing goes on.
      say: bedtime ? bedtimeSay(today) : task.say,
      guide: task.guide,
      asked: (say) => void readOut(say),
      always: !bedtime,
    },
    round,
    (say) => void together(say),
  )

  /** Done together: the hand shows it, and the words say how it is found. */
  async function together(say: Say) {
    const now = s.current
    const show = ++now.showing
    now.reading++
    setRead(-1)
    setAwake(true)
    light()
    if (now.toBed) return void say(TELLS.lamp, true)
    if (kind === 'wake') return void say(TELLS.nextDay, true)
    if (kind === 'near') return void say(goal < today ? TELLS.yesterday : TELLS.tomorrow, true)
    if (kind === 'gap') return void say(TELLS.week, true)
    if (kind === 'plan') return void say(TELLS.look, true)
    if (kind === 'column') return void say(TELLS.column, true)
    if (kind === 'later') return void say(TELLS.below, true)
    if (kind === 'date') return void say(TELLS.dates, true)
    if (!counts) return void say(TELLS.year, true)
    now.slept = 0
    setSlept(0)
    await say(TELLS.count, true)
    for (let n = 1; n <= goal - today; n++) {
      if (!alive() || now.over || show !== now.showing) return
      now.slept = n
      setSlept(n)
      sfx.chime(n)
      await say(`${n}.`, true)
    }
  }

  const done = () => {
    const now = s.current
    now.over = true
    now.reading++
    now.showing++
    setRead(-1)
    dark(false)
    if (counts) setSlept(goal - today)
    if (kind === 'wake') setSlept(1)
    setSolved(true)
    job.enjoy(task.right, 2900)
  }

  /** She may put the lamp out just for fun. It is never in the way: with the next thing she does it is light again. */
  const light = () => {
    if (s.current.night && !s.current.toBed && !counts) dark(false)
  }

  const ready = () => {
    unlockAudio()
    light()
    return awake && !s.current.over && !s.current.night && !s.current.toBed
  }
  const answers = (right: boolean, name: string, at: number) => {
    if (right) return done()
    shake(name)
    if (job.now.current.coaching) return sfx.tap()
    s.current.reading++
    setRead(-1)
    void job.slip(wrongSay(task, at))
  }

  const lamp = () => {
    unlockAudio()
    const now = s.current
    if (now.over) return
    sfx.tap()
    if (now.toBed) {
      if (now.night) return
      dark(true)
      job.rest()
      void job.say(TELLS.night, true)
      sfx.hum(2, 1.6, 0.5)
      job.later(() => {
        now.toBed = false
        setToBed(false)
        now.slept = 0
        dark(false)
        job.goOn(task.say, true)
        setAwake(true)
        void job.say(task.say, true)
        job.wait()
      }, NIGHT_MS)
      return
    }
    if (!counts) return dark(!now.night)
    if (now.night || job.now.current.coaching) return
    // One sleep further, and after the last day of the week it begins again with today.
    now.showing++
    dark(true)
    job.wait()
    job.later(() => {
      if (now.over) return
      dark(false)
      now.slept = today + now.slept >= WEEK.length - 1 ? 0 : now.slept + 1
      setSlept(now.slept)
      if (now.slept > 0) sfx.chime(now.slept)
    }, NAP_MS)
  }

  /** The days are there to be tapped, or only to be heard. */
  const choosesDay =
    kind === 'wake' || kind === 'near' || kind === 'after' || kind === 'column' || task.guide === 'sleepy:plan-when'
  const day = (at: number) => {
    // It is still today: first the lamp.
    if (s.current.toBed && awake && !s.current.night && !job.now.current.coaching) {
      unlockAudio()
      sfx.tap()
      void job.say(TELLS.lamp, true)
      return job.wait()
    }
    if (!ready()) return
    if (choosesDay) return answers(at === goal, `day-${at}`, at)
    if (kind !== 'gap' || at !== goal) void job.say(`${WEEK[at]}.`, true)
  }
  const number = (at: number) => {
    if (!ready()) return
    if (kind === 'column') return sfx.tap()
    if (kind === 'later' && at === date) return sfx.tap()
    answers(at === goal, `date-${at}`, at)
  }
  const card = (at: number) => {
    if (!ready()) return
    answers(at === answer, `card-${at}`, at)
  }

  const coached = job.coaching && !solved
  const pointsAtLamp = coached && toBed && !night
  const treat = counts ? (plans[goal] ?? null) : kind === 'date' ? plans[0] : null
  return (
    <div className="screen sleepy">
      <TopBar {...job.bar} prompt={toBed ? 'Time for bed!' : task.text} />
      <main className={`sleepy-body is-${kind} ${cards.length > 0 ? 'with-cards' : ''} ${solved ? 'solved' : ''}`}>
        <BearRoom night={night} onLamp={lamp} glad={solved} dream={treat as EmojiId | null}>
          {pointsAtLamp && <Hand className="sleepy-pointer" />}
        </BearRoom>
        {page ? (
          <MonthPage
            page={page}
            marked={kind === 'date' ? 0 : date}
            right={solved ? (kind === 'column' ? { column: goal } : { date: goal }) : {}}
            columns={kind === 'column'}
            treat={treat as EmojiId | null}
            pointed={coached ? goal : -1}
            shaken={shaken.at}
            turn={shaken.n}
            onDate={number}
            onColumn={day}
          />
        ) : kind === 'year' || kind === 'month' ? (
          <YearGrid
            missing={kind === 'year' ? month : null}
            right={solved}
            onMonth={(one) => ready() && (kind === 'month' || one !== month) && void job.say(`${one}.`, true)}
          />
        ) : (
          <WeekRow
            today={today}
            slept={slept}
            plans={kind === 'after' && !solved ? plans.map(() => null) : plans}
            missing={kind === 'gap' && !solved ? goal : -1}
            right={solved ? goal : -1}
            pointed={coached && choosesDay && !toBed ? goal : -1}
            shaken={shaken.at}
            turn={shaken.n}
            onDay={day}
          />
        )}
        {cards.length > 0 && (
          <section className={`sleepy-cards ${awake ? '' : 'asleep'}`}>
            {cards.map((one, i) => (
              <button
                key={shaken.at === `card-${i}` ? `${i}-${shaken.n}` : i}
                className={`sleepy-card ${'number' in one ? 'number' : ''} ${shakes(`card-${i}`)} ${read === i ? 'read' : ''} ${solved && i === answer ? 'right' : ''}`}
                style={'day' in one ? { background: DAY_COLORS[one.day] } : undefined}
                onClick={() => card(i)}
                aria-label={cardName(one)}
              >
                {'picture' in one ? (
                  <img src={emojiUrl(one.picture)} alt="" draggable={false} />
                ) : 'month' in one ? (
                  <>
                    <img src={emojiUrl(MONTH_PICTURES[one.month])} alt="" draggable={false} />
                    <span>{one.month}</span>
                  </>
                ) : (
                  <span>{cardName(one)}</span>
                )}
                {coached && i === answer && <Hand className="sleepy-pointer" />}
              </button>
            ))}
          </section>
        )}
      </main>
    </div>
  )
}
