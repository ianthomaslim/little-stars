/**
 * Light and shadow, in the dark. A toy stands in front of a torch, and its
 * shadow falls on a sheet. First she finds out whose shadow it is. Then the
 * torch is moved: close to the toy the shadow is big, and far away it is small.
 */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { emojiName, emojiUrl } from '../data/emoji'
import type { ShadowId } from '../data/lab'
import { PLACES, type FitTask, type ShadowTask, type TorchTask } from '../games/lab'
import { yes } from '../games/phrases'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle, useNap } from '../lib/talk'
import { useJob, type JobProps } from '../lib/task'
import { noises } from './noises'
import { Poke } from './Poke'
import { Room } from './Room'
import { Tray } from './Tray'
import { FLIGHT_MS, useFlights } from './useFlights'
import { useTrial } from './useTrial'
import { holdOn } from '../lib/hold'

/** How wide the shadow is with the torch at each of its places, from far away to close by. */
const SHADOW = [80, 102, 126, 150, 174]
/** Where the lens of the torch is then. */
const LENS = [82, 101, 120, 139, 158]
/** Whose shadow is it? That one is asked with the torch in the middle, and a big shadow. */
const ASKED = 166

const Animal = ({ id }: { id: ShadowId }) => <img src={emojiUrl(id)} alt="" draggable={false} />

function Torch() {
  return (
    <svg viewBox="0 0 90 96" aria-hidden="true" focusable="false">
      <path d="M36 52L20 92M42 52l16 40M39 50v18" stroke="#8d97a8" strokeWidth={6} strokeLinecap="round" />
      <path d="M4 22q0 -4 4 -4h42v28H8q-4 0 -4 -4z" fill="#ff8a3d" />
      <path d="M4 34h46v12H8q-4 0 -4 -4z" fill="#dd6618" />
      <path d="M50 18l24 -12q4 -2 4 3v46q0 5 -4 3L50 46z" fill="#ffc23a" />
      <path d="M50 34h28v21q0 5 -4 3L50 46z" fill="#e39f12" />
      <rect x={76} y={5} width={8} height={54} rx={4} fill="#fff7cf" />
      <rect x={22} y={13} width={14} height={7} rx={3} fill="#dd6618" />
      <path d="M10 25h32" stroke="#ffc79f" strokeWidth={4} strokeLinecap="round" />
    </svg>
  )
}

type StageProps = {
  /** Who stands in the light, if anybody. */
  animal: ShadowId | null
  /** The shadow that is asked about, drawn pale on the sheet. */
  asked?: ShadowId
  /** Where the torch is, 0 to 4. */
  place: number
  on: boolean
  size: number
  /** A dotted line to be filled. */
  frame?: number
  glad: boolean
  /** She moves it herself. */
  move?: { onPointerDown: Drag; onPointerMove: Drag; onPointerUp: Drag; onPointerCancel: Drag }
}
type Drag = (e: PointerEvent<HTMLElement>) => void

function Stage({ animal, asked, place, on, size, frame, glad, move }: StageProps) {
  const style = { '--lens': LENS[place], '--shadow': size } as CSSProperties
  return (
    <div className={`lab-stage lab-shadow-set ${on ? 'lit-up' : ''} ${glad ? 'glad' : ''}`} style={style}>
      <span className="lab-night-window">
        <img src={emojiUrl('moon')} alt="" draggable={false} />
        <i />
        <i />
        <i />
      </span>
      <div className="lab-sheet">
        <svg viewBox="0 0 200 24" aria-hidden="true" focusable="false">
          <path d="M-300 7Q100 13 230 5" stroke="#c9b48a" strokeWidth={3} fill="none" />
          <path d="M22 2v17M178 2v17" stroke="#ff8a3d" strokeWidth={8} strokeLinecap="round" />
        </svg>
      </div>
      {on && <div className="lab-cone" />}
      {asked && (
        <span className="lab-shade asked">
          <Animal id={asked} />
        </span>
      )}
      {on && animal && (
        <span key={animal} className="lab-shade cast">
          <Animal id={animal} />
        </span>
      )}
      {frame !== undefined && (
        <span className="lab-frame" style={{ '--shadow': frame } as CSSProperties}>
          {animal && <Animal id={animal} />}
        </span>
      )}
      <svg className="lab-stand" viewBox="0 0 110 22" aria-hidden="true" focusable="false">
        <ellipse cx={55} cy={12} rx={52} ry={8} fill="#5b4a8c" />
        <ellipse cx={55} cy={9} rx={52} ry={8} fill="#8f7be0" />
      </svg>
      <i className="lab-drop toy" data-drop="toy" />
      {animal && (
        <span key={`toy-${animal}`} className="lab-toy">
          <Animal id={animal} />
        </span>
      )}
      {/* A handle for the finger. The buttons on the tray do the same. */}
      <span className={`lab-torch ${move ? 'movable' : ''}`} {...move}>
        {move ? (
          <Torch />
        ) : (
          <Poke label="Torch" sound={noises.click}>
            <Torch />
          </Poke>
        )}
      </span>
    </div>
  )
}

/** Whose shadow is this? */
export function Shadow({ task, ...round }: { task: ShadowTask } & JobProps) {
  const { animals, right, facts } = task
  const room = useRef<HTMLDivElement>(null)
  const flights = useFlights(room)
  const [toy, setToy] = useState<number | null>(null)
  const [on, setOn] = useState(false)

  const trying = useTrial(
    {
      task,
      guide: 'lab-shadow',
      right,
      fact: (at) => facts[at],
      way: FLIGHT_MS,
      takes: () => 1700,
      onWay: () => {
        setOn(false)
        setToy(null)
      },
      onTest: (at) => {
        setToy(at)
        trying.later(() => {
          setOn(true)
          noises.click()
        }, 260)
      },
      joy: 3000,
    },
    round,
  )

  return (
    <Room
      text={task.text}
      trying={trying}
      room={room}
      set="shadow"
      lightsOut
      choices={3}
      tray={
        <>
          <Tray
            choices={animals.map((id) => ({ label: emojiName(id), art: <Animal id={id} />, size: 1.1 }))}
            trying={trying}
            gone={(at) => toy === at || (trying.trial?.phase === 'way' && trying.trial.at === at)}
            onSend={(at, from) => flights.send('toy', <Animal id={animals[at]} />, from)}
          />
          {flights.flying}
        </>
      }
    >
      <Stage
        animal={toy === null ? null : animals[toy]}
        asked={animals[right]}
        place={2}
        on={on}
        size={ASKED}
        glad={trying.solved}
      />
    </Room>
  )
}

/** The sheet in small, with a big shadow or a small one. */
function Answer({ animal, big }: { animal: ShadowId; big: boolean }) {
  return (
    <span className={`lab-mini-sheet ${big ? 'big' : 'small'}`}>
      <Animal id={animal} />
    </span>
  )
}

/** The torch moves: will the shadow get bigger or smaller? */
export function TorchMoves({ task, ...round }: { task: TorchTask } & JobProps) {
  const { animal, closer, fact } = task
  const room = useRef<HTMLDivElement>(null)
  const [place, setPlace] = useState(2)

  const trying = useTrial(
    {
      task,
      guide: 'lab-torch',
      right: closer ? 0 : 1,
      fact: () => fact,
      takes: () => 2300,
      onTest: () => {
        noises.crane()
        trying.later(() => setPlace(closer ? PLACES - 1 : 0), 250)
        trying.later(() => noises.day(closer), 900)
      },
      shows: true,
    },
    round,
  )

  return (
    <Room
      text={task.text}
      trying={trying}
      room={room}
      set="shadow"
      lightsOut
      choices={2}
      tray={
        <Tray
          choices={[
            { label: 'Bigger', art: <Answer animal={animal} big />, size: 1.16 },
            { label: 'Smaller', art: <Answer animal={animal} big={false} />, size: 1.16 },
          ]}
          trying={trying}
          gone={() => false}
        />
      }
    >
      <Stage animal={animal} place={place} on size={SHADOW[place]} glad={trying.solved} />
    </Room>
  )
}

/** The torch and which way it goes. */
function Push({ closer }: { closer: boolean }) {
  return (
    <svg viewBox="0 0 110 65" aria-hidden="true" focusable="false">
      <g transform={closer ? 'translate(0 1) scale(.66)' : 'translate(50 1) scale(.66)'}>
        <Torch />
      </g>
      <path
        d={closer ? 'M69 27h29M86 13l14 14 -14 14' : 'M41 27H12M24 13L10 27l14 14'}
        fill="none"
        stroke="#1f9d6b"
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** With the hand showing and nothing done: when the hint is said again. */
const HINT_AGAIN = 14000
/** So long the torch has to stand still at the right place. */
const STILL_MS = 750
/** This many steps the wrong way, and she hears which way it is. */
const LOST = 3
/** Two taps this close together are one: somebody who always taps twice would jump over the right place for ever. */
const TWICE_MS = 250

/** Now she moves the torch herself, until the shadow fills the dotted line. */
export function Fit({ task, ...round }: { task: FitTask } & JobProps) {
  const { animal, from, to, fact } = task
  const room = useRef<HTMLDivElement>(null)
  const nap = useNap()
  const nudge = useIdle()
  const [place, setPlace] = useState(from)
  const [solved, setSolved] = useState(false)
  const now = useRef({ place: from, away: 0, turn: 0 })
  const drag = useRef<{ pointer: number; x: number; place: number; step: number } | null>(null)
  const stepped = useRef(0)

  const hint = (say: (text: string, shown?: boolean) => Promise<boolean>, more = 2) => {
    void say(task.hint, true)
    if (more > 0) nudge.watch(() => hint(say, more - 1), HINT_AGAIN)
  }
  const job = useJob({ key: task.key, say: task.say, guide: 'lab-fit', asked: () => nap.wake() }, round, (say) => {
    nap.wake()
    hint(say)
  })

  /** It has come to rest there. Is it the place? */
  const rests = () => {
    const turn = ++now.current.turn
    if (now.current.place !== to) return
    job.later(() => {
      if (now.current.turn !== turn || job.now.current.busy) return
      nap.sleep(Infinity)
      nudge.rest()
      setSolved(true)
      job.enjoy(`${yes(Math.random)} ${fact}`)
    }, STILL_MS)
  }
  const moveTo = (next: number): boolean => {
    const s = now.current
    const at = Math.min(Math.max(next, 0), PLACES - 1)
    if (at === s.place) return false
    const wrongWay = Math.abs(at - to) > Math.abs(s.place - to)
    noises.day(at > s.place)
    s.place = at
    setPlace(at)
    if (!job.now.current.coaching) job.wait()
    s.away = wrongWay ? s.away + 1 : 0
    if (s.away >= LOST) {
      s.away = 0
      void job.slip(task.hint)
    }
    return true
  }
  const can = () => !job.now.current.busy && !nap.dozing()

  const pick = (at: number) => {
    unlockAudio()
    if (Date.now() - stepped.current < TWICE_MS) return true
    if (!can() || !moveTo(now.current.place + (at === 0 ? 1 : -1))) {
      sfx.tap()
      return false
    }
    stepped.current = Date.now()
    rests()
    return true
  }
  const move = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      unlockAudio()
      if (drag.current) return
      if (!can()) {
        sfx.tap()
        return
      }
      const width = e.currentTarget.parentElement!.getBoundingClientRect().width
      drag.current = {
        pointer: e.pointerId,
        x: e.clientX,
        place: now.current.place,
        step: ((LENS[1] - LENS[0]) / 460) * width,
      }
      holdOn(e.currentTarget, e.pointerId)
      now.current.turn++
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current
      if (!d || d.pointer !== e.pointerId || !can()) return
      moveTo(d.place + Math.round((e.clientX - d.x) / d.step))
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      if (drag.current?.pointer !== e.pointerId) return
      drag.current = null
      rests()
    },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => {
      if (drag.current?.pointer !== e.pointerId) return
      drag.current = null
      rests()
    },
  }
  const lit = job.coaching && place !== to ? (to > place ? 0 : 1) : null

  return (
    <Room
      text={task.text}
      trying={{ bar: job.bar, mood: job.mood, trial: null, asleep: nap.asleep }}
      room={room}
      set="shadow"
      lightsOut
      choices={2}
      tray={
        <Tray
          choices={[
            { label: 'Closer', art: <Push closer /> },
            { label: 'Farther away', art: <Push closer={false} /> },
          ]}
          trying={{ can, pick, asleep: nap.asleep && !solved, lit, tried: [], solved }}
          gone={() => false}
          className="wide"
        />
      }
    >
      <Stage animal={animal} place={place} on size={SHADOW[place]} frame={SHADOW[to]} glad={solved} move={move} />
    </Room>
  )
}
