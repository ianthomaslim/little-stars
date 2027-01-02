/** Hungry Bins: five things to do on the beach, and then the turtles run to the sea. */
import { useState } from 'react'
import { BinsJob } from '../components/bins/BinsJob'
import { Turtles } from '../components/bins/Turtles'
import { makeBinsRound } from '../games/bins'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/bins.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function BinsGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeBinsRound(getState().games.bins.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) return <Turtles marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  return <BinsJob key={jobs.index} task={round[jobs.index]} {...jobs} />
}
