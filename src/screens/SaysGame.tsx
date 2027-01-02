/** Twinkle Says: five things to listen to and do, and at the end it is the other way round. */
import { useRef, useState } from 'react'
import { Mascot } from '../components/Mascot'
import { BossArt } from '../components/says/BossArt'
import { ChestArt, WindowArt } from '../components/says/SaysArt'
import { SaysJob } from '../components/says/SaysJob'
import { TopBar } from '../components/TopBar'
import { BOSS, bossSay, makeSaysRound, TELLS, type Boss } from '../games/says'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, playerName, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/says.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function SaysGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeSaysRound(getState().games.says.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (!result) return <SaysJob key={jobs.index} task={round[jobs.index]} {...jobs} />
  return <TheBoss marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
}

/** So often Twinkle does what she says, and then it is enough. */
const ORDERS = 4
/** If she would rather not. */
const SHY_MS = 9000
/** One jump, one turn. */
const ACT_MS = 1900

type BossProps = { marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

/** Now she says it, and Twinkle does it. */
function TheBoss({ marks, onHome, onDone }: BossProps) {
  const [act, setAct] = useState<{ what: Boss; n: number } | null>(null)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({ n: 0, quiet: 0, over: false })

  const end = () => {
    if (now.current.over || !alive()) return
    now.current.over = true
    onDone()
  }
  /** Nobody has said anything for a while. */
  const shy = (ms: number) => {
    const mine = ++now.current.quiet
    later(() => mine === now.current.quiet && end(), ms)
  }
  const order = (what: Boss) => {
    unlockAudio()
    const s = now.current
    if (s.over || s.n >= ORDERS) return
    const n = ++s.n
    s.quiet++
    void say(bossSay(what, playerName(getState())), true).then((current) => {
      if (!current) return
      if (n >= ORDERS) later(end, ACT_MS)
      else shy(SHY_MS)
    })
    later(() => {
      setAct({ what, n })
      if (what === 'jump') sfx.boing()
      else if (what === 'hide') sfx.peekaboo()
      else if (what === 'spin') sfx.whoosh()
      else sfx.giggle()
    }, 350)
  }

  useMount(() => {
    sfx.win()
    void say(TELLS.boss, true).then(() => shy(SHY_MS))
  })

  return (
    <div className="screen says">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        prompt={TELLS.boss}
        onReplay={() => {
          unlockAudio()
          void say(TELLS.boss, true)
          // The words that were cut short would have gone on from here.
          if (now.current.n >= ORDERS) later(end, ACT_MS * 2)
          else shy(SHY_MS)
        }}
      />
      <main className="says-play the-boss">
        <section className="says-stage">
          <WindowArt outside="sun" />
          <span key={act?.n ?? 0} className={`says-star ${act ? `does-${act.what}` : ''}`}>
            <Mascot mood="cheer" />
          </span>
          <ChestArt />
        </section>
        <section className="says-orders">
          {BOSS.map((what) => (
            <button
              key={what}
              className={`says-order-card ${act?.what === what ? 'now' : ''}`}
              onClick={() => order(what)}
              aria-label={what}
            >
              <BossArt what={what} />
            </button>
          ))}
        </section>
      </main>
    </div>
  )
}
