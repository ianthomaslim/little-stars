/** Word Mixer: five words out of the machine. */
import { useState } from 'react'
import { GuessJob } from '../components/mixer/GuessJob'
import { LabelJob } from '../components/mixer/LabelJob'
import { MakeJob } from '../components/mixer/MakeJob'
import { Shelf } from '../components/mixer/Shelf'
import { makeMixerRound } from '../games/mixer'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/mixer.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function MixerGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeMixerRound(getState().games.mixer.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) {
    return (
      <Shelf
        made={round.map(({ made }) => made)}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  }
  const task = round[jobs.index]
  const kept = round.slice(0, jobs.index).map(({ made }) => made)
  if (task.kind === 'make') return <MakeJob key={jobs.index} task={task} kept={kept} {...jobs} />
  if (task.kind === 'guess') return <GuessJob key={jobs.index} task={task} kept={kept} {...jobs} />
  return <LabelJob key={jobs.index} task={task} kept={kept} {...jobs} />
}
