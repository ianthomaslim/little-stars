/** Egg Farm: five things to do with boxes of ten, and then an egg hatches. */
import { useState } from 'react'
import { EggsJob } from '../components/eggs/EggsJob'
import { Hatch } from '../components/eggs/Hatch'
import { makeEggsRound } from '../games/eggs'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/eggs.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function EggsGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeEggsRound(getState().games.eggs.level, Math.random, itemWeight))
  const [before] = useState(() => getState().games.eggs.rounds)
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return <Hatch before={before} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  return <EggsJob key={jobs.index} task={round[jobs.index]} {...jobs} />
}
