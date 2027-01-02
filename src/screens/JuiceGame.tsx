/** Juice Bar: five drinks to look at, to pour, to measure and to mix. */
import { useState } from 'react'
import { Cheers } from '../components/juice/Cheers'
import { FillJob } from '../components/juice/FillJob'
import { JugsJob } from '../components/juice/JugsJob'
import { ManyJob } from '../components/juice/ManyJob'
import { MarksJob } from '../components/juice/MarksJob'
import { MixJob } from '../components/juice/MixJob'
import { OrderJob } from '../components/juice/OrderJob'
import { PickJob } from '../components/juice/PickJob'
import { PourJob } from '../components/juice/PourJob'
import { SameJob } from '../components/juice/SameJob'
import { GUESTS, makeJuiceRound } from '../games/juice'
import { sample } from '../lib/random'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/juice.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function JuiceGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeJuiceRound(getState().games.juice.level, Math.random, itemWeight))
  const [guests] = useState(() => sample(Math.random, GUESTS, 2))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return <Cheers guests={guests} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  const task = round[jobs.index]
  if (task.kind === 'pick') return <PickJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'pour') return <PourJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'order') return <OrderJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'jugs') return <JugsJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'same') return <SameJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'fill') return <FillJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'marks') return <MarksJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'mix') return <MixJob key={jobs.index} task={task} {...jobs} />
  return <ManyJob key={jobs.index} task={task} {...jobs} />
}
