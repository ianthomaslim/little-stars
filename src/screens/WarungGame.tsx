/** Warung: a day in Bu Bebek's little shop. Five things to buy or to help with, and crackers for everybody at the end. */
import { useState } from 'react'
import { ChooseJob } from '../components/warung/ChooseJob'
import { Closing } from '../components/warung/Closing'
import { ListJob } from '../components/warung/ListJob'
import { PayJob } from '../components/warung/PayJob'
import { makeWarungRound, PAYS } from '../games/warung'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/warung.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function WarungGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeWarungRound(getState().games.warung.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <Closing
        guests={round.map(({ guest }) => guest)}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  const task = round[jobs.index]
  const Job = task.kind === 'list' ? ListJob : PAYS.includes(task.kind) ? PayJob : ChooseJob
  return <Job key={jobs.index} task={task} hour={jobs.index} {...jobs} />
}
