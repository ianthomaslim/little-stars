/**
 * Seesaw: whatever gets on makes it tip, and that is the answer. The heavier
 * side goes down, and when both sides are the same it is level.
 *
 * She puts two animals on and sees who is heavier. She guesses first and
 * looks then. She weighs the cat with blocks, and finds the bag of apples or
 * the weight that is missing. A wrong one gets on as well: the seesaw shows
 * what is wrong with it, and the voice puts it into words.
 *
 * Whatever is on the seesaw, and much of the park, can also be touched just
 * for fun, at any time. Each kind of job is in a file of its own, in
 * src/components/seesaw.
 */
import { useRef, useState } from 'react'
import { BalanceJob } from '../components/seesaw/BalanceJob'
import { DuelJob } from '../components/seesaw/DuelJob'
import { FLY_MS } from '../components/seesaw/flight'
import { sized, tickle } from '../components/seesaw/jobs'
import { Critter } from '../components/seesaw/Loads'
import { Piece } from '../components/seesaw/Piece'
import { Scene } from '../components/seesaw/Scene'
import { Seesaw } from '../components/seesaw/Seesaw'
import { Sway } from '../components/seesaw/sway'
import { ThreeJob } from '../components/seesaw/ThreeJob'
import { WeighJob } from '../components/seesaw/WeighJob'
import { emojiName } from '../data/emoji'
import { ALL_RIDE, castOf, makeSeesawRound, type Rider, type Side } from '../games/seesaw'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/seesaw.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function SeesawGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeSeesawRound(getState().games.seesaw.level, Math.random, itemWeight))
  const [cast] = useState(() => castOf(round, Math.random))
  /** One seesaw for the whole round: it goes on swinging from one job to the next. */
  const [sway] = useState(() => new Sway())
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) {
    return (
      <Finale
        cast={cast}
        sway={sway}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  }
  const task = round[jobs.index]
  if (task.kind === 'duel') return <DuelJob key={jobs.index} task={task} sway={sway} {...jobs} />
  if (task.kind === 'blocks') return <WeighJob key={jobs.index} task={task} sway={sway} {...jobs} />
  if (task.kind === 'three') return <ThreeJob key={jobs.index} task={task} sway={sway} {...jobs} />
  return <BalanceJob key={jobs.index} task={task} sway={sway} {...jobs} />
}

/** They get on one after the other, this far apart. */
const NEXT_ONE_MS = 230
const RIDE_MS = 3400

type FinaleProps = { cast: Rider[]; sway: Sway; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

/** The end of the round: everybody gets on once more, three to a side, and rides. */
function Finale({ cast, sway, marks, onHome, onDone }: FinaleProps) {
  const [on, setOn] = useState(0)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  /** The sentence that was started last. */
  const last = useRef<Promise<boolean> | null>(null)

  const tell = () => {
    last.current = say(ALL_RIDE, true)
  }

  /** She may have asked to hear it once more: that is heard to its end as well. */
  async function end() {
    let heard
    do {
      heard = last.current
      await heard
    } while (heard !== last.current)
    if (alive()) onDone()
  }

  useMount(() => {
    sway.clear()
    tell()
    const getOn = (i: number) => {
      setOn(i + 1)
      sfx.hop(i * 2)
      later(() => sway.load((i % 2) as Side, 4), FLY_MS)
    }
    cast.forEach((_, i) => later(() => getOn(i), 250 + i * NEXT_ONE_MS))
    const all = 500 + cast.length * NEXT_ONE_MS + FLY_MS
    later(() => sway.ride(RIDE_MS), all)
    later(() => void end(), all + RIDE_MS + 100)
  })

  const again = () => {
    unlockAudio()
    tell()
  }

  const seat = (side: Side) =>
    cast.map(
      (rider, i) =>
        i % 2 === side &&
        i < on && (
          <Piece
            key={rider.id}
            label={emojiName(rider.id)}
            className="dropping"
            style={sized(11.5)}
            onTap={(el) => tickle(el, rider, sway, side)}
          >
            <Critter id={rider.id} />
          </Piece>
        ),
    )

  return (
    <Scene bar={{ marks, onHome, talking, caption, onReplay: again }} text={ALL_RIDE} look="pair finale">
      <Seesaw sway={sway} seats={[seat(0), seat(1)]} glad />
    </Scene>
  )
}
