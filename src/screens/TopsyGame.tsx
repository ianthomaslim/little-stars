/** Topsy-Turvy: five things for the machine that turns everything round, and at the end she pulls the lever herself. */
import { useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { MachineArt } from '../components/topsy/MachineArt'
import { PairArt } from '../components/topsy/PairArt'
import { TopsyJob } from '../components/topsy/TopsyJob'
import { makeTopsyRound, PLAYTHINGS, TELLS, turnedSay, type Side } from '../games/topsy'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/topsy.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function TopsyGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeTopsyRound(getState().games.topsy.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (!result) return <TopsyJob key={jobs.index} task={round[jobs.index]} {...jobs} />
  return <Lever marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
}

/** So many things are turned round, and then it is enough. */
const TURNS = 7
/** If she would rather not. */
const QUIET_MS = 8000

type LeverProps = { marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

/** The machine is hers: each pull of the lever turns something round, and so does a tap on the thing itself. */
function Lever({ marks, onHome, onDone }: LeverProps) {
  const [things, setThings] = useState<Side[]>(() => PLAYTHINGS.map((pair) => ({ pair, side: 0 })))
  const [turned, setTurned] = useState({ n: 0, at: -1 })
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({ n: 0, quiet: 0, over: false, things })

  const end = () => {
    if (now.current.over || !alive()) return
    now.current.over = true
    onDone()
  }
  /** Nobody has touched anything for a while. */
  const quiet = (ms: number) => {
    const mine = ++now.current.quiet
    later(() => mine === now.current.quiet && end(), ms)
  }
  const turn = (at: number) => {
    unlockAudio()
    const s = now.current
    if (s.over || s.n >= TURNS) return
    const n = ++s.n
    s.quiet++
    s.things = s.things.map((one, i) => (i === at ? { ...one, side: one.side === 0 ? 1 : 0 } : one))
    setThings(s.things)
    setTurned({ n, at })
    sfx.boing()
    void say(turnedSay(s.things[at]), true).then((current) => {
      if (current) quiet(n >= TURNS ? 900 : QUIET_MS)
    })
  }

  useMount(() => {
    sfx.win()
    void say(TELLS.lever, true).then((current) => current && quiet(QUIET_MS))
  })

  return (
    <div className="screen topsy">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        prompt={TELLS.lever}
        onReplay={() => {
          unlockAudio()
          void say(TELLS.lever, true).then((current) => current && quiet(QUIET_MS))
        }}
      />
      <main className="topsy-room is-lever">
        <button
          className="topsy-machine pull"
          // The lever goes through all of them, one after the other.
          onClick={() => turn(now.current.n % PLAYTHINGS.length)}
          aria-label="Pull the lever"
        >
          <span key={turned.n} className={`topsy-pulled ${turned.n > 0 ? 'works' : ''}`}>
            <MachineArt happy down={false} />
          </span>
        </button>
        <section className="topsy-table">
          <div className="topsy-cards of-6 as-picture">
            {things.map((one, at) => (
              <button
                key={one.pair}
                className={`topsy-card ${turned.at === at ? 'flips' : ''}`}
                onClick={() => turn(at)}
                aria-label={turnedSay(one)}
              >
                <span key={one.side} className="topsy-flip">
                  <PairArt {...one} />
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
