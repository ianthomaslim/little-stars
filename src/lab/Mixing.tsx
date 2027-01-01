/**
 * Mixing paints. Two glasses are poured into the big flask, the colours whirl
 * round each other, and there is a new one, with something of that colour
 * popping out of the neck. First she says what it will become. Later she
 * finds the two that make it.
 */
import { useRef, useState } from 'react'
import { emojiUrl } from '../data/emoji'
import type { Mixed, Paint } from '../data/lab'
import { mixed, mixFact, NEWS, type MakeTask, type MixTask } from '../games/lab'
import { yes } from '../games/phrases'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle, useNap } from '../lib/talk'
import { useJob, type JobProps } from '../lib/task'
import { LOOKS } from './colours'
import { noises } from './noises'
import { Blot, Paintpot } from './Paint'
import { Poke } from './Poke'
import { Room } from './Room'
import { Tray } from './Tray'
import type { Later } from './tries'
import { FLIGHT_MS, useFlights } from './useFlights'
import { useTrial } from './useTrial'

/** Pouring, whirling, and out comes something of that colour. */
const MIXING_MS = 3100

/** What is heard while two glasses are poured together. */
function mixNoises(later: Later) {
  later(() => noises.pour(0.9), 420)
  later(noises.whirl, 1450)
  later(sfx.pop, 2450)
}

type BigFlaskProps = {
  a?: Paint
  b?: Paint
  made: Mixed | null
  /** Being poured, or all done and to be looked at. */
  phase: 'empty' | 'mixing' | 'done'
  glad: boolean
}

const INSIDE = 'M92 14h56v74l70 118q14 34 -22 34H44q-36 0 -22 -34L92 88z'

/** The two glasses beside the neck tip over into it, and the flask fills. */
function BigFlask({ a, b, made, phase, glad }: BigFlaskProps) {
  const going = phase !== 'empty'
  return (
    <>
      <span className={`lab-big ${phase}`}>
        <Poke label="Flask" sound={() => noises.glass(440)}>
          <svg viewBox="0 0 240 250" aria-hidden="true" focusable="false">
            <defs>
              <clipPath id="lab-inside">
                <path d={INSIDE} />
              </clipPath>
              <clipPath id="lab-below">
                <path d="M0 128h240v122H0z" />
              </clipPath>
            </defs>
            <path d={INSIDE} fill="#f2fbff" opacity={0.85} />
            <g clipPath="url(#lab-inside)">
              {going && a && b && made && (
                <>
                  <g className="lab-level">
                    <path d="M0 128h122q-14 30 0 62t0 60H0z" fill={LOOKS[a].main} />
                    <path d="M120 128h122v122H120q14 -28 0 -60t0 -62z" fill={LOOKS[b].main} />
                  </g>
                  <g clipPath="url(#lab-below)">
                    <g className="lab-whirl">
                      {[0, 1, 2, 3, 4, 5].map((n) => (
                        <path
                          key={n}
                          d="M120 190q30 -60 110 -70q40 60 20 120q-60 -60 -130 -50z"
                          transform={`rotate(${n * 60} 120 190)`}
                          fill={LOOKS[n % 2 ? a : b].main}
                        />
                      ))}
                    </g>
                  </g>
                  <g className="lab-mixed">
                    <path d="M0 126h240v124H0z" fill={LOOKS[made].main} />
                    <path d="M0 126q30 -9 60 0t60 0 60 0 60 0v12H0z" fill={LOOKS[made].light} />
                  </g>
                </>
              )}
            </g>
            <path d={INSIDE} fill="none" stroke="#a3c2d2" strokeWidth={5} strokeLinejoin="round" />
            <rect x={82} y={6} width={76} height={13} rx={6.5} fill="#d5e9f2" stroke="#a3c2d2" strokeWidth={2.4} />
            <path d="M104 30v52M60 160l-20 34" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.85} />
            <path d="M148 176h22M156 196h26M164 216h26" stroke="#a3c2d2" strokeWidth={3.4} strokeLinecap="round" />
          </svg>
        </Poke>
        {going && made && (
          <span className={`lab-popper ${glad ? 'glad' : ''}`}>
            <img src={emojiUrl(LOOKS[made].picture)} alt="" draggable={false} />
          </span>
        )}
      </span>
      {phase === 'mixing' && a && b && (
        <>
          <i className="lab-stream left" style={{ background: LOOKS[a].main }} />
          <i className="lab-stream right" style={{ background: LOOKS[b].main }} />
        </>
      )}
    </>
  )
}

/** Red and yellow: what will they become? */
export function Mix({ task, ...round }: { task: MixTask } & JobProps) {
  const { pour, choices, right, fact } = task
  const [a, b] = pour
  const room = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'empty' | 'mixing' | 'done'>('empty')

  const trying = useTrial(
    {
      task,
      guide: 'lab-mix',
      right,
      fact: () => fact,
      takes: () => MIXING_MS,
      onTest: () => {
        setPhase('mixing')
        mixNoises(trying.later)
        trying.later(() => setPhase('done'), MIXING_MS)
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
      set="mix"
      choices={3}
      tray={
        <Tray
          choices={choices.map((colour) => ({ label: colour, art: <Blot colour={colour} />, size: 1.18 }))}
          trying={trying}
          gone={() => false}
        />
      }
    >
      <div className="lab-stage lab-mix-set">
        <span className={`lab-pot left ${phase === 'mixing' ? 'pours' : ''} ${phase === 'done' ? 'used' : ''}`}>
          <Poke label={a} sound={() => noises.glass(740)}>
            <Paintpot paint={a} />
          </Poke>
        </span>
        <span className={`lab-pot right ${phase === 'mixing' ? 'pours' : ''} ${phase === 'done' ? 'used' : ''}`}>
          <Poke label={b} sound={() => noises.glass(660)}>
            <Paintpot paint={b} />
          </Poke>
        </span>
        <BigFlask a={a} b={b} made={mixed(a, b)} phase={phase} glad={trying.solved} />
      </div>
    </Room>
  )
}

/** With the hand showing and nothing done: when the hint is said again. */
const HINT_AGAIN = 14000
/** So long she can look at what has come of the wrong two, before they are cleared away. */
const LOOK_MS = 1500

/** Let's make green: which two glasses? */
export function Make({ task, ...round }: { task: MakeTask } & JobProps) {
  const { wanted, pair, glasses } = task
  const room = useRef<HTMLDivElement>(null)
  const flights = useFlights(room)
  const nap = useNap()
  const nudge = useIdle()
  /** The glasses beside the flask. One that has been chosen can be put back. */
  const [chosen, setChosen] = useState<readonly number[]>([])
  /** Those that have arrived there. */
  const [there, setThere] = useState<readonly number[]>([])
  const [phase, setPhase] = useState<'empty' | 'mixing' | 'done'>('empty')
  const [solved, setSolved] = useState(false)
  const now = useRef({ chosen: [] as readonly number[], running: false })
  const isWanted = (at: number) => pair.includes(glasses[at])

  const hint = (say: (text: string, shown?: boolean) => Promise<boolean>, more = 2) => {
    void say(task.hint, true)
    if (more > 0) nudge.watch(() => hint(say, more - 1), HINT_AGAIN)
  }
  const job = useJob({ key: task.key, say: task.say, guide: 'lab-make', asked: () => nap.wake() }, round, (say) => {
    // The one that does not belong goes back, and the hand shows the others.
    place(now.current.chosen.filter(isWanted))
    nap.wake()
    hint(say)
  })

  function place(next: readonly number[]) {
    now.current.chosen = next
    setChosen(next)
    setThere((list) => list.filter((at) => next.includes(at)))
  }

  const pour = () => {
    const [a, b] = now.current.chosen.map((at) => glasses[at])
    now.current.running = true
    nap.sleep(Infinity)
    job.rest()
    nudge.rest()
    job.later(() => {
      setPhase('mixing')
      mixNoises(job.later)
    }, FLIGHT_MS + 250)
    job.later(
      () => {
        setPhase('done')
        if (mixed(a, b) === wanted) {
          setSolved(true)
          job.enjoy(`${yes(Math.random)} ${mixFact(a, b)}`)
          return
        }
        const told = job.slip(`${NEWS} ${mixFact(a, b)}`)
        const clear = () => {
          now.current.running = false
          setPhase('empty')
          place(now.current.chosen.filter(isWanted))
          if (!job.now.current.busy) nap.wake()
        }
        void Promise.all([told, new Promise<void>((resolve) => job.later(resolve, LOOK_MS))]).then(
          () => job.alive() && clear(),
        )
      },
      FLIGHT_MS + 250 + MIXING_MS,
    )
  }

  const can = (at: number) => {
    const { busy, coaching } = job.now.current
    if (busy || now.current.running || nap.dozing() || now.current.chosen.includes(at)) return false
    return !coaching || isWanted(at)
  }
  const pick = (at: number) => {
    unlockAudio()
    if (!can(at)) {
      sfx.tap()
      return false
    }
    now.current.chosen = [...now.current.chosen, at]
    setChosen(now.current.chosen)
    if (!job.now.current.coaching) job.wait()
    job.later(() => {
      if (now.current.chosen.includes(at)) setThere((list) => [...list, at])
    }, FLIGHT_MS)
    if (now.current.chosen.length === 2) pour()
    return true
  }
  /** Tapped beside the flask it goes back to the tray. */
  const putBack = (at: number) => {
    unlockAudio()
    sfx.flip()
    if (now.current.running || job.now.current.busy) return
    place(now.current.chosen.filter((other) => other !== at))
  }

  const [a, b] = chosen.map((at) => glasses[at])
  const lit = job.coaching ? glasses.findIndex((_, at) => isWanted(at) && !chosen.includes(at)) : null
  const trial = chosen.length === 2 && phase !== 'done' ? { at: 0, phase: 'test' as const } : null

  return (
    <Room
      text={task.text}
      trying={{
        bar: {
          ...job.bar,
          onShowMe: () => (now.current.running ? sfx.tap() : job.bar.onShowMe()),
        },
        mood: job.mood,
        trial,
        asleep: nap.asleep,
      }}
      room={room}
      set="make"
      choices={glasses.length}
      tray={
        <>
          <Tray
            choices={glasses.map((paint) => ({ label: paint, art: <Paintpot paint={paint} />, size: 1.12 }))}
            trying={{
              can,
              pick,
              asleep: nap.asleep && phase === 'empty' && !solved,
              lit: lit === -1 ? null : lit,
              tried: [],
              solved,
            }}
            gone={(at) => chosen.includes(at)}
            onSend={(at, from) =>
              flights.send(`spot-${now.current.chosen.indexOf(at)}`, <Paintpot paint={glasses[at]} />, from)
            }
            className="pots"
          />
          {flights.flying}
        </>
      }
    >
      <div className="lab-stage lab-mix-set">
        {[0, 1].map((spot) => {
          const at = chosen[spot]
          const here = at !== undefined && there.includes(at)
          const state = phase === 'mixing' ? 'pours' : phase === 'done' ? 'used' : ''
          return (
            <span key={spot}>
              <i className={`lab-spot ${spot === 0 ? 'left' : 'right'}`} data-drop={`spot-${spot}`} />
              {here && (
                <button
                  key={at}
                  className={`lab-pot ${spot === 0 ? 'left' : 'right'} ${state}`}
                  onClick={() => putBack(at)}
                  aria-label={`${glasses[at]}, back to the tray`}
                >
                  <Paintpot paint={glasses[at]} />
                </button>
              )}
            </span>
          )
        })}
        <span className={`lab-wanted ${solved ? 'glad' : ''}`}>
          <Blot colour={wanted} />
        </span>
        <BigFlask a={a} b={b} made={a && b ? mixed(a, b) : null} phase={phase} glad={solved} />
      </div>
    </Room>
  )
}
