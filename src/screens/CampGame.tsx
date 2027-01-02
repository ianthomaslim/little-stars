/** Nature Camp: five things to find out in the wood, and a fire in the evening. */
import { useState } from 'react'
import { Campfire } from '../components/camp/Campfire'
import { PointJob } from '../components/camp/PointJob'
import { RiddleJob } from '../components/camp/RiddleJob'
import { RingJob } from '../components/camp/RingJob'
import { SnapJob } from '../components/camp/SnapJob'
import { TrialJob } from '../components/camp/TrialJob'
import { makeCampRound } from '../games/camp'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/camp.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function CampGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeCampRound(getState().games.camp.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) return <Campfire marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  const task = round[jobs.index]
  switch (task.kind) {
    case 'point':
      return <PointJob key={jobs.index} task={task} {...jobs} />
    case 'snap':
      return <SnapJob key={jobs.index} task={task} {...jobs} />
    case 'ring':
      return <RingJob key={jobs.index} task={task} {...jobs} />
    case 'trial':
      return <TrialJob key={jobs.index} task={task} {...jobs} />
    case 'riddle':
      return <RiddleJob key={jobs.index} task={task} {...jobs} />
  }
}
