/**
 * One thing that Twinkle says, and she does it: touching what was meant, in the right order, or putting it where it
 * belongs. In the party game there are a few calls one after the other, and for some of them nothing must be done.
 */
import { useRef, useState, type CSSProperties } from 'react'
import {
  PLACE_IDS,
  PLACES,
  TELLS,
  thatSay,
  thereSay,
  whySay,
  type Item,
  type Place,
  type SaysTask,
} from '../../games/says'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Hand } from '../Hand'
import { Mascot } from '../Mascot'
import { TopBar } from '../TopBar'
import { spot } from './places'
import { RoomArt, ThingArt, WindowArt } from './SaysArt'

/** When nothing is to be done: how long she has to wait for it to count. */
const PATIENCE_MS = 3200
/** Between two calls of the party game. */
const BREATH_MS = 650

type Props = JobProps & { task: SaysTask }

const nameOf = ({ size, colour, thing }: Item) => `${size === 'middle' ? '' : `${size} `}${colour} ${thing}`

export function SaysJob({ task, ...round }: Props) {
  const { kind, items, calls, outside } = task
  const puts = kind === 'put'
  const party = kind === 'says'
  const inRoom = puts || kind === 'where'
  /** Which call it is. */
  const [turn, setTurn] = useState(0)
  /** What has been touched for this call. */
  const [touched, setTouched] = useState<number[]>([])
  const [held, setHeld] = useState<number | null>(null)
  const [placed, setPlaced] = useState(false)
  const [solved, setSolved] = useState(false)
  /** The toys sleep until the whole sentence has been heard. */
  const [awake, setAwake] = useState(false)
  /** The hand waits for the words. */
  const [shown, setShown] = useState(false)
  const [shaken, setShaken] = useState<{ at: string; n: number }>({ at: '', n: 0 })
  const s = useRef({ turn: 0, done: 0, held: null as number | null, over: false, show: 0, waits: 0 })

  const shake = (at: string) => setShaken(({ n }) => ({ at, n: n + 1 }))
  const key = (at: string) => (shaken.at === at ? `${at}-${shaken.n}` : at)
  const shakes = (at: string) => (shaken.at === at ? 'shake' : '')
  const call = () => calls[s.current.turn]

  const clear = () => {
    s.current.done = 0
    s.current.held = null
    setTouched([])
    setHeld(null)
  }

  const job = useJob(
    { key: task.key, say: calls[0].say, guide: task.guide, always: true, asked: () => heard() },
    round,
    (say) => void together(say),
  )

  /** The whole sentence has been heard. */
  function heard() {
    if (s.current.over) return
    setAwake(true)
    if (!call().go) patience()
  }

  /** Nothing is to be done, and that is not easy. */
  function patience() {
    const mine = ++s.current.waits
    job.rest()
    job.later(() => {
      if (s.current.over || mine !== s.current.waits || call().go) return
      setAwake(false)
      sfx.bell(3)
      // Also when the words were cut short by the speaker: it goes on.
      void job.say(TELLS.waited, true).then(() => mine === s.current.waits && next())
    }, PATIENCE_MS)
  }

  /** The next call, or the end of it. */
  function next() {
    const now = s.current
    if (now.over) return
    if (now.turn + 1 === calls.length) return finish()
    now.turn++
    now.show++
    now.waits++
    setTurn(now.turn)
    setAwake(false)
    clear()
    job.goOn(call().say, true)
    job.wait()
    const mine = now.turn
    job.later(() => {
      if (mine !== s.current.turn || job.now.current.coaching) return
      void job.say(call().say).then((current) => current && mine === s.current.turn && heard())
    }, BREATH_MS)
  }

  async function together(say: Say) {
    const now = s.current
    const show = ++now.show
    now.waits++
    setAwake(true)
    setShown(false)
    now.held = null
    setHeld(null)
    const first = job.now.current.firstTime && now.turn === 0
    if (!first) await say(call().say, true)
    if (now.over || show !== now.show) return
    // The first time it is explained; and a call that is a trap is explained whenever it is done together.
    if (party && (first || !call().go)) await say(TELLS.rule, true)
    else if (first) await say(task.hint, true)
    if (now.over || show !== now.show) return
    if (!call().go) return patience()
    setShown(true)
    if (first) void say(call().say, true)
  }

  const finish = () => {
    const now = s.current
    now.over = true
    now.show++
    setSolved(true)
    setAwake(true)
    job.enjoy(task.right, 1900)
  }

  const ready = () => {
    unlockAudio()
    return awake && !s.current.over
  }

  /** It was not that: she hears why, and then the sentence once more. */
  const no = (at: string, why: string) => {
    shake(at)
    if (job.now.current.coaching) return sfx.tap()
    const { turn: mine } = s.current
    void job.slip(why).then((current) => {
      if (!current || s.current.over || mine !== s.current.turn || job.now.current.coaching) return
      void job.say(call().say, true)
    })
  }

  const touch = (at: number) => {
    if (!ready()) return
    const now = s.current
    const { taps, go } = call()
    if (!go) {
      shake(`item-${at}`)
      if (job.now.current.coaching) return sfx.tap()
      now.waits++
      setAwake(false)
      const mine = now.turn
      void job.slip(TELLS.trick).then((current) => {
        if (current && mine === s.current.turn && !job.now.current.coaching) next()
      })
      return
    }
    if (puts) {
      if (job.now.current.coaching && at !== taps[0]) return sfx.tap()
      now.held = now.held === at ? null : at
      setHeld(now.held)
      sfx.pop()
      return job.wait()
    }
    if (taps.slice(0, now.done).includes(at)) return sfx.tap()
    if (at !== taps[now.done]) return no(`item-${at}`, whySay(task, at, now.done))
    now.done++
    setTouched(taps.slice(0, now.done))
    sfx.chime(now.done)
    if (now.done < taps.length) return job.wait()
    if (!party) return finish()
    setAwake(false)
    job.rest()
    job.later(next, 300)
  }

  const drop = (place: Place) => {
    if (!ready() || !puts) return
    const now = s.current
    const { taps, to } = call()
    if (now.held === null) return sfx.tap()
    if (now.held === taps[0] && place === to) {
      setPlaced(true)
      sfx.chime(3)
      return finish()
    }
    const wrong = now.held === taps[0] ? thereSay(place) : thatSay(items[now.held], kind)
    if (!job.now.current.coaching) {
      now.held = null
      setHeld(null)
    }
    no(`place-${place}`, `${wrong} ${task.hint}`)
  }

  // ------------------------------------------------------------ the picture

  const { taps, to, go } = calls[turn]
  const pointing = job.coaching && shown && !solved && go
  const pointed = !pointing || (puts && held !== null) ? -1 : taps[touched.length]
  const toy = (at: number, where = '') => {
    const one = items[at]
    const order = touched.indexOf(at)
    return (
      <button
        key={key(`item-${at}`)}
        className={`says-toy is-${one.size} ${where} ${order >= 0 ? 'touched' : ''} ${held === at ? 'held' : ''} ${solved && (order >= 0 || (puts && at === taps[0])) ? 'happy' : ''} ${shakes(`item-${at}`)}`}
        style={one.at ? (spot(one.at) as CSSProperties) : undefined}
        onClick={() => touch(at)}
        aria-label={nameOf(one)}
      >
        <ThingArt {...one} />
        {order >= 0 && taps.length > 1 && <b className="says-order">{order + 1}</b>}
        {pointed === at && <Hand className="says-pointer" />}
      </button>
    )
  }

  return (
    <div className="screen says">
      <TopBar {...job.bar} prompt={calls[turn].text} />
      <main className={`says-play ${inRoom ? 'in-room' : 'on-rug'} is-${kind} ${awake ? '' : 'asleep'}`}>
        {inRoom ? (
          <section className="says-space">
            <div className="says-room">
              <RoomArt />
              {items.map((one, at) => one.at && toy(at, 'there'))}
              {puts &&
                PLACE_IDS.map((place) =>
                  placed && place === to ? (
                    <span key={place} className="says-toy there happy put" style={spot(place) as CSSProperties}>
                      <ThingArt {...items[taps[0]]} />
                    </span>
                  ) : (
                    <button
                      key={key(`place-${place}`)}
                      className={`says-place ${held !== null && !solved ? 'open' : ''} ${shakes(`place-${place}`)}`}
                      style={spot(place) as CSSProperties}
                      onClick={() => drop(place)}
                      aria-label={PLACES[place]}
                    />
                  ),
                )}
              <RoomArt front />
              {puts && pointing && held !== null && (
                <span className="says-there" style={spot(to!) as CSSProperties}>
                  <Hand className="says-pointer" />
                </span>
              )}
            </div>
          </section>
        ) : (
          <section className="says-wall">
            <WindowArt outside={outside} />
            <span className={`says-twinkle ${job.bar.talking ? 'talks' : ''}`}>
              <Mascot mood={solved ? 'cheer' : job.mood === 'no' ? 'think' : 'happy'} />
              {party && (
                <span className="says-calls" aria-hidden="true">
                  {calls.map((_, i) => (
                    <i key={i} className={i < turn || solved ? 'had' : i === turn ? 'now' : ''} />
                  ))}
                </span>
              )}
            </span>
          </section>
        )}
        {(!inRoom || puts) && (
          <section className="says-rug" style={{ '--n': items.length } as CSSProperties}>
            {items.map((_, at) =>
              puts && placed && at === taps[0] ? <span key={at} className="says-toy" /> : toy(at),
            )}
          </section>
        )}
      </main>
    </div>
  )
}
