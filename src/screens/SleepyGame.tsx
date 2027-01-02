/**
 * Sleepy Bear: five questions about the days, the months and the calendar. At the end everybody is tired, and the
 * stars outside the window ring when they are tapped.
 */
import { useRef, useState } from 'react'
import { BearRoom } from '../components/sleepy/BearRoom'
import { SleepyJob } from '../components/sleepy/SleepyJob'
import { TopBar } from '../components/TopBar'
import { makeSleepyRound, TELLS } from '../games/sleepy'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/sleepy.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function SleepyGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeSleepyRound(getState().games.sleepy.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (!result) return <SleepyJob key={jobs.index} task={round[jobs.index]} {...jobs} />
  return <GoodNight marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
}

/** Where the stars hang, in parts of a hundred. */
const STARS = [
  [14, 20],
  [32, 9],
  [50, 19],
  [68, 8],
  [86, 21],
] as const
/** Time for the stars. */
const NIGHT_MS = 6500
const DARK_MS = 900

type NightProps = {
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

function GoodNight({ marks, onHome, onDone }: NightProps) {
  const [night, setNight] = useState(false)
  const [rung, setRung] = useState<number[]>(() => STARS.map(() => 0))
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const told = useRef<Promise<boolean> | null>(null)
  const tell = () => {
    told.current = say(TELLS.end, true)
  }
  const ring = (at: number) => {
    unlockAudio()
    sfx.chime(at + 1)
    setRung((was) => was.map((n, i) => (i === at ? n + 1 : n)))
  }
  useMount(() => {
    later(() => {
      setNight(true)
      tell()
    }, DARK_MS)
    later(() => void Promise.resolve(told.current).then(() => alive() && onDone()), NIGHT_MS)
  })
  return (
    <div className="screen sleepy">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        prompt={TELLS.end}
        onReplay={() => {
          unlockAudio()
          tell()
        }}
      />
      <main className={`sleepy-body good-night ${night ? 'dark' : ''}`}>
        <div className="sleepy-stars">
          {night &&
            STARS.map(([left, top], i) => (
              <button
                key={left}
                className="sleepy-star"
                style={{ left: `${left}%`, top: `${top}%` }}
                onClick={() => ring(i)}
                aria-label="Star"
              >
                <svg key={rung[i]} className={rung[i] > 0 ? 'rung' : ''} viewBox="0 0 40 40" aria-hidden="true">
                  <path
                    d="M20 4l4.7 10 11 1.3-8.1 7.5 2.1 10.8L20 28.2l-9.7 5.4 2.1-10.8-8.1-7.5 11-1.3z"
                    fill="#ffe08a"
                    stroke="#ffe08a"
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ))}
        </div>
        <BearRoom night={night} onLamp={() => setNight((was) => !was)} />
      </main>
    </div>
  )
}
