/** Monster Parade: five rows of monsters, and a dance. */
import { useState } from 'react'
import { Dance } from '../components/parade/Dance'
import { MonsterJob } from '../components/parade/MonsterJob'
import { TurnJob } from '../components/parade/TurnJob'
import { BODIES, COLOURS, HATS, makeParadeRound, MOUTHS, type Look } from '../games/parade'
import { sample } from '../lib/random'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/parade.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** Four who have nothing in common. */
function dancers(): Look[] {
  const some = (most: number) =>
    sample(
      Math.random,
      Array.from({ length: most }, (_, i) => i),
      4,
    )
  const [bodies, colours, mouths, hats] = [some(BODIES), some(COLOURS), some(MOUTHS), some(HATS)]
  return bodies.map((body, i) => ({ body, colour: colours[i], mouth: mouths[i], hat: hats[i] }))
}

export function ParadeGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeParadeRound(getState().games.parade.level, Math.random, itemWeight))
  const [looks] = useState(dancers)
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return <Dance looks={looks} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  const task = round[jobs.index]
  if (task.kind === 'turn') return <TurnJob key={jobs.index} task={task} {...jobs} />
  return <MonsterJob key={jobs.index} task={task} {...jobs} />
}
