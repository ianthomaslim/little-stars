/**
 * One job in the garden. Moles come up, each with a sign, and she gives the
 * right one a boop on the nose: then it laughs, turns a somersault and
 * throws something for her basket out of its hole. A wrong one shakes its
 * head and reads out what is on its sign.
 */
import { useRef, useState } from 'react'
import { HILLS, HILLS_BY_FENCE, firstUp, nextTurn, whySay, withUp, type Hole, type MoleTask } from '../../games/moles'
import { useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { TopBar } from '../TopBar'
import { Basket, type Harvest } from './Basket'
import { Garden } from './Garden'
import { Hill } from './Hill'
import { replay, spotOf, type Spot } from './play'

/** They come up one after the other, this far apart. */
const NEXT_ONE_MS = 240
/** Between two jobs everybody goes down. */
const LEAVE_MS = 420
/** Where they go up and down by themselves, there is a change this often: each is up for three of these. */
const TURN_MS = 2300
/** As long as it has only begun to come up she cannot have seen what it holds: the tap was for the hill. */
const TOO_SOON_MS = 320
/** ...and when it has only just gone down, she still meant it. */
const JUST_GONE_MS = 380
/** So long nobody comes up where she has tapped. */
const KEEP_OFF_MS = 2600
/** The answers sleep until she has heard why it was wrong, but never longer than this. */
const LONGEST_NAP_MS = 5000
/** The somersault is over, and something comes flying out of the hole. */
const THROW_MS = 950

type Props = JobProps & { task: MoleTask; harvest: Harvest; onHarvest: (from: Spot | null) => void }

export function MoleJob({ task, harvest, onHarvest, ...round }: Props) {
  const places = task.fence ? HILLS_BY_FENCE : HILLS
  const [holes, setHoles] = useState<Hole[]>(() => Array.from({ length: places }, () => null))
  /** The hill of the mole that had it right, and of the one that is reading out a wrong one. */
  const [winner, setWinner] = useState<number | null>(null)
  const [reading, setReading] = useState<number | null>(null)
  /** The hills where the others look on while one of them turns its somersault. */
  const [watching, setWatching] = useState<number[]>([])
  const nap = useNap()
  const later = useLater()
  const garden = useRef({
    holes,
    /** When somebody last came up or went down there. */
    moved: [] as number[],
    touched: { hill: -1, at: -Infinity },
    /** All of them have come up that are there from the beginning. */
    arrived: false,
    /** The question has been asked to its end. */
    asked: false,
    /** One of them is talking: the others stay where they are. */
    still: false,
  })

  const put = (next: Hole[]) => {
    const now = garden.current
    for (let hill = 0; hill < places; hill++) {
      if (!now.holes[hill]?.up !== !next[hill]?.up) now.moved[hill] = performance.now()
    }
    now.holes = next
    setHoles(next)
  }
  const allDown = (but = -1) => put(garden.current.holes.map((hole, hill) => hole && { ...hole, up: hill === but }))

  /** The hill she has just tapped, if that was a moment ago. */
  const justTouched = () => {
    const { hill, at } = garden.current.touched
    return performance.now() - at < KEEP_OFF_MS ? hill : null
  }

  const coach = (say: Say) => {
    const now = garden.current
    const there = now.arrived ? now.holes : firstUp(task, places)
    now.arrived = true
    nap.wake()
    setReading(null)
    put(withUp(there, task.answer, justTouched(), Math.random))
    void say(task.show, true)
  }

  const turn = () => {
    const s = job.now.current
    if (s.busy) return
    if (!s.coaching && !garden.current.still) {
      put(nextTurn(garden.current.holes, task.signs.length, justTouched(), Math.random))
      sfx.burrow(1)
    }
    later(turn, TURN_MS)
  }

  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      asked: () => {
        garden.current.asked = true
        // She chooses when all of them have come up, also when the voice is off and nothing takes time.
        if (garden.current.arrived) nap.wake()
        if (task.lively) later(turn, TURN_MS)
      },
    },
    {
      ...round,
      onNext: () => {
        allDown()
        setWatching([])
        sfx.duck()
        later(round.onNext, LEAVE_MS)
      },
    },
    coach,
  )

  useMount(() => {
    const first = firstUp(task, places)
    const count = first.filter(Boolean).length
    first.forEach((hole, hill) => {
      if (!hole) return
      later(
        () => {
          const now = garden.current
          if (now.arrived) return
          put(now.holes.map((was, i) => (i === hill ? hole : was)))
          sfx.burrow(hole.turn * 2)
          if (hole.turn < count - 1) return
          now.arrived = true
          if (now.asked) nap.wake()
        },
        260 + hole.turn * NEXT_ONE_MS,
      )
    })
  })

  const found = (hill: number, el: HTMLElement) => {
    const now = garden.current
    now.arrived = true
    setWatching(now.holes.flatMap((hole, i) => (hole?.up && i !== hill ? [i] : [])))
    allDown(hill)
    setReading(null)
    setWinner(hill)
    sfx.boop()
    later(() => sfx.chuckle(hill), 320)
    later(() => onHarvest(spotOf(el.querySelector('.moles-pit'))), THROW_MS)
    job.enjoy(task.right, 2900)
  }

  const notThat = (hill: number, mole: number) => {
    const now = garden.current
    put(now.holes.map((hole, i) => (i === hill && hole ? { ...hole, up: true } : hole)))
    now.still = true
    nap.sleep(LONGEST_NAP_MS)
    setReading(hill)
    sfx.boop()
    const stuck = job.now.current.tries + 1 >= 2
    void job.slip(whySay(task, task.signs[mole])).then((heard) => {
      if (!job.alive()) return
      now.still = false
      setReading((was) => (was === hill ? null : was))
      const s = job.now.current
      if (s.busy || s.coaching || stuck) return
      nap.sleep(250)
      // What was it again? Reading is asked for in the words she has just heard.
      if (heard && task.kind !== 'read') void job.say(s.ask)
    })
  }

  /** True when there was a mole to tap. */
  const tap = (hill: number, el: HTMLElement): boolean => {
    const s = job.now.current
    const now = garden.current
    const hole = now.holes[hill]
    const since = performance.now() - (now.moved[hill] ?? -Infinity)
    now.touched = { hill, at: performance.now() }
    if (!hole || (hole.up ? since < TOO_SOON_MS : since > JUST_GONE_MS)) return false
    if (s.busy || (s.coaching ? hole.mole !== task.answer : nap.dozing())) {
      // Not now, or not this one: it only wriggles.
      sfx.hop(hill)
      replay(el, 'tickled')
    } else if (hole.mole === task.answer) found(hill, el)
    else notThat(hill, hole.mole)
    return true
  }

  /** The sentence is read to her when she asks for it. That is help, where reading it is what she has to do. */
  const readOut = () => {
    if (task.kind !== 'read') return job.bar.onReplay()
    if (job.now.current.busy) return
    unlockAudio()
    job.helped()
    void job.say(task.show, true)
  }

  const [before, after] = task.fence ?? []
  return (
    <div className="screen moles">
      <TopBar {...job.bar} prompt={task.text} />
      <div className="moles-body">
        <div className={`moles-stage ${task.fence ? 'fenced' : 'open'} ${task.kind}`}>
          <Garden>
            {task.fence && (
              <button className="moles-line" onClick={readOut} aria-label="Hear the sentence">
                <span>
                  {before}
                  {after !== undefined && (
                    // Empty, there is still something in it, so that it stands on the same line as the words.
                    <span className={`moles-gap ${winner !== null ? 'filled' : ''}`}>
                      {winner !== null ? task.word : '\u200b'}
                    </span>
                  )}
                  {after}
                </span>
              </button>
            )}
          </Garden>
          <Basket {...harvest} />
          {holes.map((hole, hill) => (
            <Hill
              key={hill}
              at={hill}
              up={hole?.up ?? false}
              sign={hole ? task.signs[hole.mole] : null}
              hat={hole ? task.hats[hole.mole] : 'none'}
              picture={task.kind === 'read'}
              doing={winner === hill ? 'glad' : reading === hill ? 'no' : watching.includes(hill) ? 'watching' : ''}
              hand={job.coaching && !!hole?.up && hole.mole === task.answer}
              ready={!nap.asleep && winner === null}
              onTap={tap}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
