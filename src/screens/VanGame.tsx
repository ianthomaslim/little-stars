/** Ice Cream Van: five picture graphs, and at the end there is ice cream for everybody. */
import { useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { ConeArt, VanArt } from '../components/van/VanArt'
import { VanJob } from '../components/van/VanJob'
import { emojiName, emojiUrl } from '../data/emoji'
import { FLAVOURS, TELLS, makeVanRound, type VanTask } from '../games/van'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/van.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function VanGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeVanRound(getState().games.van.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (!result) return <VanJob key={jobs.index} task={round[jobs.index]} {...jobs} />
  return <Party round={round} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
}

/** Time for everybody's ice cream before the round is over. */
const PARTY_MS = 7000

type PartyProps = {
  round: VanTask[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

/** Everybody who asked something today gets one. Each tap on the van brings the next, in another flavour. */
function Party({ round, marks, onHome, onDone }: PartyProps) {
  const [given, setGiven] = useState(0)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({ given: 0, told: Promise.resolve(true) })
  const give = () => {
    const n = ++now.current.given
    setGiven(n)
    sfx.bell((n - 1) % 5)
  }
  const tell = () => {
    now.current.told = say(TELLS.party, true)
  }
  useMount(() => {
    sfx.win()
    tell()
    // They are served in any case, one after the other.
    round.forEach((_, i) => later(() => now.current.given <= i && give(), 2400 + i * 750))
    later(() => void now.current.told.then(() => alive() && onDone()), PARTY_MS)
  })
  return (
    <div className="screen van">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        prompt={TELLS.party}
        onReplay={() => {
          unlockAudio()
          tell()
        }}
      />
      <main className="van-room party">
        <button
          className="van-shop"
          key={given}
          onClick={() => {
            unlockAudio()
            give()
          }}
          aria-label="Ice cream, please"
        >
          <VanArt wave />
        </button>
        <section className="van-friends">
          {round.map(({ guest }, i) => {
            // The fifth ice cream is for the fifth guest, and the sixth for the first again.
            const had = Math.floor((given + round.length - 1 - i) / round.length)
            return (
              <span key={`${guest}-${had}`} className={`van-guest ${had > 0 ? 'happy has' : ''}`}>
                <img src={emojiUrl(guest)} alt={emojiName(guest)} draggable={false} />
                {had > 0 && <ConeArt flavour={FLAVOURS[(i + had) % FLAVOURS.length]} />}
              </span>
            )
          })}
        </section>
      </main>
    </div>
  )
}
