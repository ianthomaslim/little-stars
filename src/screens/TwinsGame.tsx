/** Spot the Difference: some pictures to compare, and at the end a page of the photo album, where she changes things. */
import { useState } from 'react'
import { Album } from '../components/twins/Album'
import { BeforeJob } from '../components/twins/BeforeJob'
import { PairJob } from '../components/twins/PairJob'
import { SignJob } from '../components/twins/SignJob'
import { SpotJob } from '../components/twins/SpotJob'
import { makeTwinsRound, type TwinsTask } from '../games/twins'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs, type JobProps } from '../lib/task'
import '../styles/twins.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

function Job({ task, ...round }: JobProps & { task: TwinsTask }) {
  if (task.form === 'pair') return <PairJob task={task} {...round} />
  if (task.form === 'sign') return <SignJob task={task} {...round} />
  if (task.form === 'before') return <BeforeJob task={task} {...round} />
  return <SpotJob task={task} {...round} />
}

export function TwinsGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeTwinsRound(getState().games.twins.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (!result) return <Job key={jobs.index} task={round[jobs.index]} {...jobs} />
  return <Album tasks={round} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
}
