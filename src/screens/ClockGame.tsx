/**
 * Tick Tock: a big clock and a time to set it to. She winds the hands with
 * the two arrows, or pulls a hand round with her finger, and taps the green
 * button when the clock shows the time. Only then is it looked at: the clock
 * never stops her at the right time.
 *
 * A clock that is not right is read out ("That says 9 o'clock") and can be
 * put right. After two tries, or with "show me", they wind it together.
 */
import { useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { FACE, draggedTo, makeClockRound, onFace, timeWords, wrongTimeSay, type ClockTask } from '../games/clock'
import { yes } from '../games/phrases'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const GUIDE = 'clock'
/** With nothing done: the time again, then winding together. */
const IDLE_MS = [13000, 15000]
/** This many clocks handed over wrong in a round, and it was guessing: no stars for that. */
const WILD = 6
/** The first time, if the opening words were cut short: how soon the hand comes anyway. */
const FIRST_SHOW_MS = 5000

const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1)
const TICKS = Array.from({ length: 60 }, (_, i) => i)
const spot = (degrees: number, radius: number) => ({
  x: 100 + radius * Math.sin((degrees * Math.PI) / 180),
  y: 100 - radius * Math.cos((degrees * Math.PI) / 180),
})

export function ClockGame({ onFinish, onHome }: Props) {
  const [round] = useState<ClockTask[]>(() => makeClockRound(getState().games.clock.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  /** Minutes on the clock. It is not kept to one turn of the face, so the hands never spin back the long way. */
  const [time, setTime] = useState(round[0].start)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [mood, setMood] = useState<'wait' | 'happy' | 'no'>('wait')
  /** Winding together: a hand shows the arrow to tap, and nothing else answers. */
  const [coaching, setCoaching] = useState(false)
  const [pulling, setPulling] = useState(false)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    time: round[0].start,
    marks: round.map(() => null) as (boolean | null)[],
    clean: true,
    firstTime: false,
    coaching: false,
    pulling: false,
    /** The right time is being cheered, or the next clock is on its way. */
    busy: false,
    done: false,
    tries: 0,
    wrong: 0,
  })

  const keep = (next: number) => {
    now.current.time = next
    setTime(next)
  }
  const task = () => round[now.current.index]

  /** Which way to wind from here: 1 forwards, -1 back, or null when the clock is right. */
  const way = (of: ClockTask, at: number): 1 | -1 | null => {
    const ahead = onFace(of.target - at)
    return ahead === 0 ? null : ahead <= FACE / 2 ? 1 : -1
  }

  const wait = (stage = 0, ms = IDLE_MS[Math.min(stage, IDLE_MS.length - 1)]) => {
    watch(() => {
      const s = now.current
      if (s.done || s.busy || s.coaching || s.pulling) return
      if (stage >= 1) {
        coach()
        return
      }
      void say(task().say)
      wait(stage + 1)
    }, ms)
  }

  /** Winds with her: a hand shows the arrow to tap, each time is read out, then the button. */
  function coach() {
    const s = now.current
    if (s.done || s.busy) return
    rest()
    if (!s.firstTime) s.clean = false
    s.coaching = true
    setCoaching(true)
    setMood('wait')
    if (way(task(), s.time) === null) {
      void say(`${timeWords(task().target)}. Now tap the green button.`, true)
    } else {
      void say(
        `Let's set it together. The short hand shows the hour. Tap the arrow the hand shows, up to ${timeWords(task().target)}.`,
        true,
      )
    }
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.tries = 0
    s.busy = false
    s.coaching = false
    setIndex(i)
    setCoaching(false)
    setMood('wait')
    keep(round[i].start)
    void say(round[i].say).then((current) => {
      if (s.done || !s.firstTime || s.index !== i || s.coaching) return
      if (current) coach()
      // The opening words were cut short (the speaker was tapped): it is still shown, a little later.
      else wait(1, FIRST_SHOW_MS)
    })
    if (!s.firstTime) wait()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
    start(0)
  })

  const finish = () => {
    const s = now.current
    s.done = true
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  const cheer = () => {
    const s = now.current
    s.busy = true
    rest()
    s.coaching = false
    setCoaching(false)
    setMood('happy')
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(round[s.index].key, !s.clean)
    }
    sfx.correct()
    buzz()
    const pause = new Promise<void>((resolve) => later(resolve, 2200))
    void Promise.all([say(`${yes(Math.random)} ${timeWords(task().target)}.`, true), pause]).then(() => {
      if (s.done) return
      later(() => {
        if (s.index + 1 < round.length) start(s.index + 1)
        else finish()
      }, 500)
    })
  }

  const wind = (by: 1 | -1) => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (s.coaching && way(task(), s.time) !== by) return
    keep(s.time + by * task().step)
    sfx.tap()
    if (s.coaching) {
      // Winding together, every stop on the way is read out.
      if (way(task(), s.time) === null) void say(`${timeWords(s.time)}. Now tap the green button.`, true)
      else void speak(timeWords(s.time))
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
    const s = now.current
    if (s.done || s.busy || s.coaching) return
    const next = draggedTo(s.time, angle(event), task().step)
    if (next === s.time) return
    keep(next)
    sfx.tap()
  }

  const grab = (event: PointerEvent<SVGSVGElement>) => {
    const s = now.current
    if (s.done || s.busy || s.coaching) return
    unlockAudio()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    s.pulling = true
    setPulling(true)
    rest()
    pull(event)
  }

  const letGo = () => {
    const s = now.current
    if (!s.pulling) return
    s.pulling = false
    setPulling(false)
    if (!s.done && !s.busy && !s.coaching) wait()
  }

  const check = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (s.coaching && way(task(), s.time) !== null) return
    if (way(task(), s.time) === null) {
      cheer()
      return
    }
    if (!s.firstTime) s.clean = false
    s.tries++
    s.wrong++
    setMood('no')
    sfx.wrong()
    later(() => {
      if (!now.current.busy) setMood('wait')
    }, 1600)
    const stuck = s.tries >= 2
    void say(wrongTimeSay(task(), s.time), true).then((current) => {
      if (current && stuck && !now.current.busy) coach()
    })
    if (!stuck) wait()
  }

  const replay = () => {
    if (now.current.done || now.current.busy) return
    unlockAudio()
    void say(task().say)
  }

  const showMe = () => {
    unlockAudio()
    coach()
  }

  const current = round[index]
  const pointed = coaching ? way(current, time) : null
  const pointDone = coaching && pointed === null

  return (
    <div className="screen clock">
      <TopBar
        onHome={onHome}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className="clock-body">
        <div className="clock-stage">
          <svg
            className={`clock-face ${mood} ${pulling ? 'pulling' : ''}`}
            viewBox="0 0 200 200"
            role="img"
            aria-label={`The clock says ${timeWords(time)}`}
            onPointerDown={grab}
            onPointerMove={(event) => now.current.pulling && pull(event)}
            onPointerUp={letGo}
            onPointerCancel={letGo}
          >
            <circle cx={100} cy={100} r={95} className="clock-rim" />
            {TICKS.map((i) => {
              const a = spot(i * 6, 88)
              const b = spot(i * 6, i % 5 === 0 ? 80 : 84)
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={i % 5 === 0 ? 'tick big' : 'tick'} />
            })}
            {NUMBERS.map((n) => {
              const at = spot(n * 30, 67)
              return (
                <text key={n} x={at.x} y={at.y} className="clock-number" textAnchor="middle" dominantBaseline="central">
                  {n}
                </text>
              )
            })}
            <g className="clock-hand hour" style={{ transform: `rotate(${time * 0.5}deg)` }}>
              <line x1={100} y1={108} x2={100} y2={56} />
            </g>
            <g className="clock-hand minute" style={{ transform: `rotate(${time * 6}deg)` }}>
              <line x1={100} y1={110} x2={100} y2={24} />
            </g>
            <circle cx={100} cy={100} r={6.5} className="clock-pin" />
          </svg>
        </div>
        <div className="clock-side">
          <button className="clock-scene" onClick={replay} aria-label={current.text}>
            <img
              key={index}
              className={mood === 'happy' ? 'glad' : ''}
              src={emojiUrl(current.scene)}
              alt=""
              draggable={false}
            />
            {current.digital && <b>{current.digital}</b>}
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
