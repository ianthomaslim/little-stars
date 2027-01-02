/**
 * Tick Tock: a big clock and a time to set it to. She winds the hands with
 * the two arrows, or pulls a hand round with her finger, and taps the green
 * button when the clock shows the time. Only then is it looked at: the clock
 * never stops her at the right time.
 *
 * On one level there is a sky behind the clock, where the sun and the moon
 * go by: 7 o'clock comes twice a day. On the last there are two clocks, and
 * the question is how long it is from the one to the other.
 *
 * When it is right a cuckoo comes out from behind it, and calls as often as
 * the hour says: five times at 5 o'clock, and once at any time in between.
 *
 * A clock that is not right is read out ("That says 9 o'clock") and can be
 * put right. After two tries, or with "show me", they do it together.
 */
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import {
  DAY,
  LONGS,
  LONG_WORDS,
  draggedTo,
  halfOfDay,
  makeClockRound,
  onDay,
  onFace,
  readOut,
  timeWords,
  wayTo,
  wrongTimeSay,
  type ClockTask,
} from '../games/clock'
import { yes } from '../games/phrases'
import { useAlive, useLater } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useNap } from '../lib/talk'
import { useJob, useJobs, type JobProps, type Say } from '../lib/task'
import { holdOn } from '../lib/hold'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** Each kind of clock is done together the first time. */
function guideOf(task: ClockTask): string {
  if (task.kind !== 'set') return `clock-${task.kind}`
  if (task.inNumbers) return 'clock-numbers'
  return task.key.startsWith('before') ? 'clock-before' : 'clock'
}

const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1)
const TICKS = Array.from({ length: 60 }, (_, i) => i)
const spot = (degrees: number, radius: number) => ({
  x: 100 + radius * Math.sin((degrees * Math.PI) / 180),
  y: 100 - radius * Math.cos((degrees * Math.PI) / 180),
})

export function ClockGame({ onFinish, onHome }: Props) {
  const [round] = useState<ClockTask[]>(() => makeClockRound(getState().games.clock.level, Math.random, itemWeight))
  const jobs = useJobs(round.length, onHome, onFinish)
  const task = round[jobs.index]
  const Clock = task.kind === 'long' ? HowLong : SetClock
  return <Clock key={jobs.index} task={task} {...jobs} />
}

type ClockProps = JobProps & { task: ClockTask }

/** The part of a turn the long hand has gone through, from one time to another, as a slice of the face. */
function Slice({ from, to }: { from: number; to: number }) {
  const turn = to - from
  if (turn <= 0) return null
  const whole = Math.floor(turn / 60)
  const rest = turn % 60
  const a = spot(from * 6, 78)
  const b = spot(to * 6, 78)
  return (
    <g className="clock-slice">
      {Array.from({ length: whole }, (_, i) => (
        <circle key={i} cx={100} cy={100} r={78} />
      ))}
      {rest > 0 && <path d={`M100 100L${a.x} ${a.y}A78 78 0 ${rest > 30 ? 1 : 0} 1 ${b.x} ${b.y}Z`} />}
    </g>
  )
}

type FaceProps = {
  time: number
  label: string
  className?: string
  /** The numbers for the long hand, 5 to 60, stand round the clock: always leaves room for them. */
  minutes?: 'room' | 'shown'
  /** Pale hands: where it began. */
  from?: number
  /** Behind the hands, and in front of them. */
  children?: ReactNode
  front?: ReactNode
  onPointerDown?: (event: PointerEvent<SVGSVGElement>) => void
  onPointerMove?: (event: PointerEvent<SVGSVGElement>) => void
  onPointerUp?: () => void
}

function Face({ time, label, className, minutes, from, children, front, ...pointer }: FaceProps) {
  const hand = (kind: 'hour' | 'minute', at: number, ghost = false) => (
    <g
      className={`clock-hand ${kind} ${ghost ? 'ghost' : ''}`}
      style={{ transform: `rotate(${at * (kind === 'hour' ? 0.5 : 6)}deg)` }}
    >
      {kind === 'hour' ? <line x1={100} y1={108} x2={100} y2={56} /> : <line x1={100} y1={110} x2={100} y2={15} />}
    </g>
  )
  return (
    <svg
      className={`clock-face ${className ?? ''}`}
      viewBox={minutes ? '-17 -17 234 234' : '0 0 200 200'}
      role="img"
      aria-label={label}
      {...pointer}
      onPointerCancel={pointer.onPointerUp}
    >
      <circle cx={100} cy={100} r={95} className="clock-rim" />
      {TICKS.map((i) => {
        const a = spot(i * 6, 88)
        const b = spot(i * 6, i % 5 === 0 ? 80 : 84)
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={i % 5 === 0 ? 'tick big' : 'tick'} />
      })}
      {children}
      {minutes === 'shown' &&
        NUMBERS.map((n) => {
          const at = spot(n * 30, 108)
          return (
            <text key={n} x={at.x} y={at.y} className="clock-minutes" textAnchor="middle" dominantBaseline="central">
              {n * 5}
            </text>
          )
        })}
      {from !== undefined && hand('hour', from, true)}
      {from !== undefined && hand('minute', from, true)}
      {hand('hour', time)}
      {hand('minute', time)}
      {/* In front of the hands: the long hand points at a number, and must not hide it. */}
      {NUMBERS.map((n) => {
        const at = spot(n * 30, 67)
        return (
          <text key={n} x={at.x} y={at.y} className="clock-number" textAnchor="middle" dominantBaseline="central">
            {n}
          </text>
        )
      })}
      {front}
      <circle cx={100} cy={100} r={6.5} className="clock-pin" />
    </svg>
  )
}

/** Where the sun or the moon stands: up behind the clock from one side to the other in half a day. */
function skySpot(minutes: number, rises: number): CSSProperties {
  const up = onDay(minutes - rises) / (DAY / 2)
  const angle = Math.PI * up
  return { left: `${50 - 44 * Math.cos(angle)}%`, top: `${52 - 44 * Math.sin(angle)}%` }
}

function Sky({ time }: { time: number }) {
  const hour = Math.floor(onDay(time) / 60)
  const part = hour < 5 || hour >= 20 ? 'night' : hour < 7 ? 'dawn' : hour < 18 ? 'day' : 'dusk'
  return (
    <div className={`clock-sky ${part}`} aria-hidden="true">
      <i />
      <img src={emojiUrl('sun')} alt="" style={skySpot(time, DAY / 4)} draggable={false} />
      <img src={emojiUrl('moon')} alt="" style={skySpot(time, (3 * DAY) / 4)} draggable={false} />
    </div>
  )
}

/** How often the cuckoo calls at this time: the hour, or once when the hour is not full. */
const callsAt = (time: number): number => (onFace(time) % 60 === 0 ? onFace(time) / 60 || 12 : 1)
/** From one call to the next: twelve of them are quicker, or she would wait too long. */
const callMs = (calls: number): number => Math.max(215, Math.min(380, 2600 / calls))
/** The cuckoo comes out first. */
const OUT_MS = 350

/** Setting the hands. */
function SetClock({ task, ...round }: ClockProps) {
  /** Minutes on the clock. It is not kept to one turn of the face, so the hands never spin back the long way. */
  const [time, setTime] = useState(task.start)
  const [pulling, setPulling] = useState(false)
  /** After a wrong try there is more to see: the minutes round the clock, or where the hands began. */
  const [helped, setHelped] = useState(false)
  const at = useRef({ time: task.start, pulling: false })
  const calls = callsAt(task.target)
  const longRight = task.target % 60 > 0 && task.target % 60 < 30

  const keep = (next: number) => {
    at.current.time = next
    setTime(next)
  }

  const { now, mood, coaching, say, wait, rest, later, enjoy, slip, bar } = useJob(
    { ...task, guide: guideOf(task) },
    round,
    (say) => {
      setHelped(true)
      at.current.pulling = false
      setPulling(false)
      const goal = readOut(task, task.target)
      if (wayTo(task, at.current.time) === null) {
        void say(`${goal}. Now tap the green button.`, true)
        return
      }
      if (task.kind === 'day') {
        void say("Let's set it together. Watch the sky, and tap the arrow the hand shows.", true)
        return
      }
      const look = task.inNumbers ? 'The long hand counts in fives.' : 'The short hand shows the hour.'
      void say(`Let's set it together. ${look} Tap the arrow the hand shows, up to ${goal}.`, true)
    },
  )

  const wind = (by: 1 | -1) => {
    const s = now.current
    if (s.busy) return
    unlockAudio()
    if (s.coaching && wayTo(task, at.current.time) !== by) return
    keep(at.current.time + by * task.step)
    sfx.tap()
    if (s.coaching) {
      // Winding together, every stop on the way is read out.
      const words = readOut(task, at.current.time)
      if (wayTo(task, at.current.time) === null) void say(`${words}. Now tap the green button.`, true)
      else void speak(words)
      return
    }
    wait()
  }

  /** The angle of a touch on the face, in degrees clockwise from the 12. */
  const angle = (event: PointerEvent<SVGSVGElement>): number => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - (box.left + box.width / 2)
    const y = event.clientY - (box.top + box.height / 2)
    return ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360
  }

  const pull = (event: PointerEvent<SVGSVGElement>) => {
    if (now.current.busy || now.current.coaching) return
    const next = draggedTo(at.current.time, angle(event), task.step)
    if (next === at.current.time) return
    keep(next)
    sfx.tap()
  }

  const grab = (event: PointerEvent<SVGSVGElement>) => {
    if (now.current.busy || now.current.coaching) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    at.current.pulling = true
    setPulling(true)
    rest()
    pull(event)
  }

  const letGo = () => {
    if (!at.current.pulling) return
    at.current.pulling = false
    setPulling(false)
    if (!now.current.busy && !now.current.coaching) wait()
  }

  const check = () => {
    const s = now.current
    if (s.busy) return
    unlockAudio()
    if (s.coaching && wayTo(task, at.current.time) !== null) return
    if (wayTo(task, at.current.time) === null) {
      later(() => sfx.cuckoo(calls, callMs(calls)), OUT_MS)
      enjoy(`${yes(Math.random)} ${task.done}`, Math.max(2200, OUT_MS + calls * callMs(calls) + 500))
      return
    }
    setHelped(true)
    void slip(wrongTimeSay(task, at.current.time))
  }

  const pointed = coaching ? wayTo(task, time) : null
  const pointDone = coaching && pointed === null
  const day = task.kind === 'day'

  return (
    <div className="screen clock">
      <TopBar prompt={task.text} {...bar} />
      <main className="clock-body">
        <div className={`clock-stage ${day ? 'day' : ''}`}>
          {day && <Sky time={time} />}
          {mood === 'happy' && (
            <span className={`clock-cuckoo ${longRight ? 'left' : ''}`} aria-hidden="true">
              <img
                src={emojiUrl('bird')}
                alt=""
                style={{
                  animationDuration: `${callMs(calls)}ms`,
                  animationDelay: `${OUT_MS}ms`,
                  animationIterationCount: calls,
                }}
                draggable={false}
              />
            </span>
          )}
          <Face
            className={`${mood} ${pulling ? 'pulling' : ''}`}
            time={time}
            label={`The clock says ${readOut(task, time)}`}
            minutes={task.inNumbers ? (helped ? 'shown' : 'room') : undefined}
            from={helped ? task.from : undefined}
            onPointerDown={grab}
            onPointerMove={(event) => at.current.pulling && pull(event)}
            onPointerUp={letGo}
            front={
              day && (
                <text x={100} y={136} className="clock-half" textAnchor="middle" dominantBaseline="central">
                  {halfOfDay(time)}
                </text>
              )
            }
          />
        </div>
        <div className="clock-side">
          <button className="clock-scene" onClick={bar.onReplay} aria-label={task.text}>
            <img className={mood === 'happy' ? 'glad' : ''} src={emojiUrl(task.scene)} alt="" draggable={false} />
            {task.digital && (
              <b className={day ? 'of-day' : ''}>
                {task.digital.split(' ').map((part) => (
                  <span key={part}>{part}</span>
                ))}
              </b>
            )}
          </button>
          <div className="clock-controls">
            <button className="clock-wind" onClick={() => wind(-1)} aria-label="Wind back">
              <Icon name="rewind" />
              {pointed === -1 && <Hand className="feed-hand" />}
            </button>
            <button className={`feed-give ${pointDone ? 'pointed' : ''}`} onClick={check} aria-label="The clock is set">
              <Icon name="check" />
              {pointDone && <Hand className="feed-hand" />}
            </button>
            <button className="clock-wind" onClick={() => wind(1)} aria-label="Wind forwards">
              <Icon name="replay" />
              {pointed === 1 && <Hand className="feed-hand" />}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

/** How far the hands go at a time while she watches, in minutes, and how often. */
const SWEEP_STEP = 5
const SWEEP_MS = 130

const capital = (words: string) => words[0].toUpperCase() + words.slice(1)

/** A clock for the start and a clock for the end: how long is it? */
function HowLong({ task, ...round }: ClockProps) {
  const gap = onFace(task.target - task.start)
  /** The first clock runs on to the end while she watches. */
  const [time, setTime] = useState(task.start)
  /** The answer being read out, or the one the hand points at. */
  const [read, setRead] = useState<number | null>(null)
  const [shown, setShown] = useState(false)
  const [shaken, setShaken] = useState<{ gap: number; k: number } | null>(null)
  const { asleep, dozing, sleep, wake } = useNap()
  const later = useLater()
  const alive = useAlive()
  /** Counts what is being shown, so that a new showing stops the one before. */
  const showing = useRef(0)

  /** The hands go from the start to the end, and the way the long hand has gone is coloured in. */
  const run = (then: () => void) => {
    const mine = ++showing.current
    setTime(task.start)
    const go = (step: () => void, ms: number) => later(() => showing.current === mine && step(), ms)
    const on = (at: number) => {
      setTime(at)
      if (at - task.start < gap) go(() => on(at + SWEEP_STEP), SWEEP_MS)
      else go(then, 1500)
    }
    go(() => on(task.start + SWEEP_STEP), 600)
  }

  /** Each answer in turn, for a child who cannot read them. */
  const readOutAnswers = (say: Say) => {
    if (!voiceOn()) {
      wake()
      return
    }
    const mine = ++showing.current
    const next = (i: number) => {
      if (showing.current !== mine) return
      if (i === LONGS.length) {
        setRead(null)
        wake()
        return
      }
      setRead(LONGS[i])
      void say(`${i === LONGS.length - 1 ? 'or ' : ''}${LONG_WORDS[LONGS[i]]}?`).then(() => alive() && next(i + 1))
    }
    next(0)
  }

  const { now, mood, enjoy, slip, bar } = useJob(
    { ...task, guide: guideOf(task), asked: readOutAnswers },
    round,
    (say) => {
      sleep(Infinity)
      setRead(null)
      setShown(false)
      const told = say('Watch the long hand. Half way round is half an hour, and all the way round is one hour.', true)
      run(() => {
        const mine = showing.current
        // The hands may be there before the sentence is over: it is heard to the end.
        void told.then(() => {
          if (!alive() || showing.current !== mine) return
          setShown(true)
          wake()
          void say(`That is ${LONG_WORDS[gap]}. Tap ${LONG_WORDS[gap]}.`, true)
        })
      })
    },
  )

  const replay = () => {
    if (read !== null && !now.current.busy) {
      // The answers are being read out: that stops, or the next one would cut the question short.
      showing.current++
      setRead(null)
      wake()
    }
    bar.onReplay()
  }

  const choose = (answer: number) => {
    const s = now.current
    if (s.busy || dozing()) return
    unlockAudio()
    if (answer === gap) {
      showing.current++
      setShown(false)
      setTime(task.start + gap)
      enjoy(`${yes(Math.random)} ${task.done}`)
      return
    }
    if (s.coaching) return
    setShaken({ gap: answer, k: Date.now() })
    sleep(3000)
    run(() => setTime(task.start))
    void slip(`Not ${LONG_WORDS[answer]}. ${task.hint}`)
  }

  return (
    <div className="screen clock">
      <TopBar prompt={task.text} {...bar} onReplay={replay} />
      <main className="clock-body long">
        <div className="clock-pair">
          <div className="clock-small">
            <Face
              className={mood}
              time={time}
              label={time === task.start ? `It starts at ${timeWords(task.start)}` : `Now it is ${timeWords(time)}`}
            >
              <Slice from={task.start} to={time} />
            </Face>
          </div>
          <span className="clock-between">
            <img className={mood === 'happy' ? 'glad' : ''} src={emojiUrl(task.scene)} alt="" draggable={false} />
            <Icon name="next" />
          </span>
          <div className="clock-small">
            <Face className={mood} time={task.start + gap} label={`It ends at ${timeWords(task.target)}`} />
          </div>
        </div>
        <div className={`clock-longs ${asleep && read === null ? 'asleep' : ''} ${mood === 'happy' ? 'solved' : ''}`}>
          {LONGS.map((long) => (
            <button
              key={shaken?.gap === long ? `${long}-${shaken.k}` : long}
              className={`clock-long ${shaken?.gap === long ? 'shake' : ''} ${read === long || (shown && long === gap) ? 'lit' : ''} ${mood === 'happy' && long === gap ? 'right' : ''}`}
              onClick={() => choose(long)}
            >
              <span className="clock-pies">
                {(long === 120 ? [60, 60] : [long]).map((part, i) => (
                  <svg key={i} viewBox="0 0 200 200" aria-hidden="true">
                    <circle cx={100} cy={100} r={92} className="pie-rim" />
                    <Slice from={0} to={part} />
                  </svg>
                ))}
              </span>
              <b>{capital(LONG_WORDS[long])}</b>
              {shown && long === gap && <Hand className="words-hand" />}
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
