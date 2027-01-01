/**
 * Three presents and two weighings. A picture is taken of each weighing, and
 * from the two pictures she finds out which present is the heaviest, the
 * lightest, or in the middle. Then they are opened, and it was true: the
 * heaviest one had the bear in it.
 */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { leanFor, notThatPresent, presentHeft, weighedSay, type Side, type Three, type Wrap } from '../../games/seesaw'
import { useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob } from '../../lib/task'
import { FLY_MS, bobOf, spotOf, type Spot } from './flight'
import { NAP_MS, SEE_MS, jolt, sized, useLeaving, type JobOf } from './jobs'
import { PresentBox } from './Loads'
import { Piece } from './Piece'
import { Pointer, Scene } from './Scene'
import { Seesaw } from './Seesaw'
import { replay } from './sway'

const SIZE = sized(17)
type Kept<T> = Partial<Record<Wrap, T | null>>

export function ThreeJob({ task, sway, ...rest }: JobOf<Three>) {
  const { leaving, round } = useLeaving(rest, sway)
  /** The two that are being weighed, and where each of them came from. */
  const [pair, setPair] = useState<{ wrap: Wrap; from: Spot | null }[]>([])
  const [home, setHome] = useState<Kept<Spot>>({})
  /** How many pictures have been taken. */
  const [taken, setTaken] = useState(0)
  /** The picture that is being talked about. */
  const [lit, setLit] = useState<number | null>(null)
  const [shown, setShown] = useState(false)
  const [open, setOpen] = useState(false)
  const { asleep, dozing, sleep, wake } = useNap()
  const run = useRef({ turn: 0, started: false, weighed: false })
  const lying = useRef<Kept<HTMLElement>>({})
  const sitting = useRef<Kept<HTMLElement>>({})

  const {
    now,
    say,
    wait,
    rest: hush,
    later,
    alive,
    enjoy,
    slip,
    bar,
  } = useJob({ ...task, asked: () => void weighAndAsk() }, round, () => void together())

  useMount(() => sway.clear())

  async function weighAndAsk() {
    if (!(await weighAll())) return
    void say(task.say).then(wake)
    wait()
  }

  async function together() {
    const r = run.current
    if (!r.weighed) {
      if (now.current.firstTime && !r.started) {
        if (!(await weighAll())) return
      } else hurry()
    }
    void reveal()
  }

  /** Two of them get on, then the next two, and a picture is taken each time. False when it was cut short. */
  async function weighAll(): Promise<boolean> {
    const r = run.current
    const turn = ++r.turn
    /** Waits, and tells whether it is still going on after that. */
    const goesOn = async (...what: Promise<unknown>[]) => {
      await Promise.all(what)
      return alive() && r.turn === turn
    }
    const pause = (ms: number) => new Promise<void>((resolve) => later(resolve, ms))
    r.started = true
    hush()
    for (const [k, wraps] of task.weighings.entries()) {
      setPair(wraps.map((wrap) => ({ wrap, from: spotOf(lying.current[wrap]) })))
      sfx.hop(k * 2)
      if (!(await goesOn(pause(FLY_MS)))) return false
      wraps.forEach((wrap, side) => sway.load(side as Side, presentHeft(task, wrap)))
      if (!(await goesOn(pause(SEE_MS + 200)))) return false
      setTaken(k + 1)
      sfx.shutter()
      if (!(await goesOn(say(weighedSay(task, ...wraps), true), pause(1600)))) return false
      const spots = wraps.map((wrap) => [wrap, spotOf(sitting.current[wrap])])
      setHome(Object.fromEntries(spots) as Kept<Spot>)
      setPair([])
      sway.clear()
      if (!(await goesOn(pause(650)))) return false
    }
    r.weighed = true
    return true
  }

  /** No time to wait for that: both pictures at once. */
  function hurry() {
    run.current.turn++
    run.current.weighed = true
    setTaken(2)
    setPair([])
    sway.clear()
  }

  /** What each picture shows, and what follows from it. */
  async function reveal() {
    const turn = ++run.current.turn
    const over = () => !alive() || run.current.turn !== turn || now.current.busy
    sleep(Infinity)
    let heard = true
    for (let k = 0; k < 2 && heard; k++) {
      setLit(k)
      heard = await say(weighedSay(task, ...task.weighings[k]), true)
      if (over()) return
    }
    setLit(null)
    setShown(true)
    wake()
    if (heard) void say(task.done, true)
  }

  /** A photo says once more what it shows, when she asks it. */
  const askPhoto = (k: number, el: HTMLElement) => {
    const s = now.current
    unlockAudio()
    replay(el, 'played')
    if (s.busy || s.coaching || !run.current.weighed || dozing()) {
      sfx.knock()
      return
    }
    sfx.tap()
    setLit(k)
    void say(weighedSay(task, ...task.weighings[k]), true).then((heard) => {
      if (heard) setLit(null)
    })
    wait()
  }

  /** The question once more: then no photo is being talked about any longer. */
  const askAgain = () => {
    if (!now.current.busy && !now.current.coaching) setLit(null)
    bar.onReplay()
  }

  const choose = (wrap: Wrap, el: HTMLElement) => {
    const s = now.current
    const r = run.current
    if (s.busy || !r.weighed || dozing() || (s.coaching && wrap !== task.right)) {
      jolt(el, sway, null)
      return
    }
    r.turn++
    if (wrap === task.right) {
      setShown(false)
      setLit(null)
      setOpen(true)
      later(sfx.peekaboo, 250)
      enjoy(`${yes(Math.random)} ${task.done}`, 3800)
      return
    }
    const { weighing, why } = notThatPresent(task, wrap)
    setLit(weighing)
    replay(bobOf(el), 'no')
    sleep(NAP_MS)
    void slip(why).then(() => {
      if (!now.current.coaching) setLit(null)
    })
  }

  const seat = (side: Side) => {
    const one = pair[side]
    return (
      one && (
        <Piece
          key={one.wrap}
          label={`${one.wrap} present`}
          from={one.from}
          tipped={sway.tipped}
          style={SIZE}
          hold={(el) => {
            sitting.current[one.wrap] = el
          }}
          onTap={(el) => jolt(el, sway, side)}
        >
          <PresentBox wrap={one.wrap} />
        </Piece>
      )
    )
  }

  return (
    <Scene
      bar={{ ...bar, onReplay: askAgain }}
      text={task.text}
      look={`signed ${leaving ? 'leaving' : ''} ${open ? 'won' : ''}`}
    >
      <div className="seesaw-sign photos">
        {task.weighings.map((wraps, k) => (
          <button
            key={k}
            className={`seesaw-photo ${k < taken ? 'taken' : ''} ${lit === k ? 'lit' : ''}`}
            aria-label={`Photo ${k + 1}`}
            onClick={(e) => askPhoto(k, e.currentTarget)}
          >
            {k < taken && <Snapshot task={task} wraps={wraps} />}
          </button>
        ))}
      </div>
      <Seesaw sway={sway} seats={[seat(0), seat(1)]} glad={open} />
      <div className="seesaw-front seesaw-tray">
        <span className="seesaw-blanket" />
        <div className={`seesaw-shelf three ${asleep && !open ? 'asleep' : ''}`}>
          {task.row.map((wrap) => {
            const pointed = shown && wrap === task.right
            return (
              <span key={wrap} className="seesaw-spot present">
                {!pair.some((one) => one.wrap === wrap) && (
                  <Piece
                    label={`${wrap} present`}
                    from={home[wrap]}
                    className={pointed ? 'lit' : ''}
                    hold={(el) => {
                      lying.current[wrap] = el
                    }}
                    onTap={(el) => choose(wrap, el)}
                    over={pointed && <Pointer />}
                  >
                    <PresentBox wrap={wrap} inside={open ? task.inside[wrap] : null} />
                  </Piece>
                )}
              </span>
            )
          })}
        </div>
      </div>
    </Scene>
  )
}

/** A picture of a weighing: a small seesaw that stands still. */
function Snapshot({ task, wraps }: { task: Three; wraps: [Wrap, Wrap] }) {
  const [left, right] = wraps.map((wrap) => presentHeft(task, wrap))
  return (
    <span className="seesaw-snapshot">
      <span className="stand" />
      <span className="beam" style={{ transform: `rotate(${leanFor(left, right)}deg)` }}>
        {wraps.map((wrap) => (
          <PresentBox key={wrap} wrap={wrap} />
        ))}
      </span>
    </span>
  )
}
