/**
 * Foggy Window: it is cold outside, and the glass has misted over. A mouse holds up a card, and she writes on the
 * window with her finger. Through the lines she can see out, and when her letter can be read the mist goes and somebody
 * is there. At the end they have all come to the window.
 */
import { useRef, useState } from 'react'
import { FogJob } from '../components/fog/FogJob'
import { Party } from '../components/fog/Party'
import { TopBar } from '../components/TopBar'
import { LOOK_OUT, VIEWS, makeFogRound, visitors } from '../games/fog'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { clipsOn } from '../lib/clips'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/books.css'
import '../styles/fog.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** Time to play with them before the round is over. */
const PARTY_MS = 5200

export function FogGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeFogRound(getState().games.fog.level, Math.random, clipsOn(), itemWeight))
  const [view] = useState(() => pick(Math.random, VIEWS))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (!result) return <FogJob key={jobs.index} task={round[jobs.index]} view={view} {...jobs} />
  return (
    <Finale {...{ round, view }} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  )
}

type FinaleProps = {
  round: Parameters<typeof visitors>[0]
  view: (typeof VIEWS)[number]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

/** The window is clear, and everybody is outside. Each of them answers a tap. */
function Finale({ round, view, marks, onHome, onDone }: FinaleProps) {
  const [friends] = useState(() => visitors(round, Math.random))
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const last = useRef<Promise<boolean> | null>(null)
  const tell = (text: string, shown: boolean) => {
    last.current = say(text, shown)
  }
  /** Whatever was said last is heard to its end. */
  async function end() {
    let heard
    do {
      heard = last.current
      await heard
    } while (heard !== last.current)
    if (alive()) onDone()
  }
  useMount(() => {
    sfx.win()
    tell(LOOK_OUT, true)
    later(() => void end(), PARTY_MS)
  })
  const greet = (name: string, i: number) => {
    unlockAudio()
    sfx.hop(i)
    tell(name, false)
  }
  return (
    <div className="screen fog">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        prompt={LOOK_OUT}
        onReplay={() => tell(LOOK_OUT, true)}
      />
      <main className="fog-room sunny party">
        <Party view={view} friends={friends} onGreet={greet} />
      </main>
    </div>
  )
}
