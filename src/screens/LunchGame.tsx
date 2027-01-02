/** Lunch Box: five things to do in the kitchen, and then a picnic. */
import { useState } from 'react'
import { MatchJob } from '../components/lunch/MatchJob'
import { PackJob } from '../components/lunch/PackJob'
import { Picnic } from '../components/lunch/Picnic'
import { StepsJob } from '../components/lunch/StepsJob'
import { TakeJob } from '../components/lunch/TakeJob'
import { isPack, makeLunchRound } from '../games/lunch'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/lunch.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function LunchGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeLunchRound(getState().games.lunch.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) return <Picnic marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  const task = round[jobs.index]
  if (isPack(task)) return <PackJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'treats') return <TakeJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'steps') return <StepsJob key={jobs.index} task={task} {...jobs} />
  return <MatchJob key={jobs.index} task={task} {...jobs} />
}
