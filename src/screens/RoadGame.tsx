/** Zebra Crossing: five times across the road, and then the school bell rings. */
import { useState } from 'react'
import { CountJob } from '../components/road/CountJob'
import { HearJob } from '../components/road/HearJob'
import { LightJob } from '../components/road/LightJob'
import { LookJob } from '../components/road/LookJob'
import { PickJob } from '../components/road/PickJob'
import { SchoolBell } from '../components/road/SchoolBell'
import { SideJob } from '../components/road/SideJob'
import { makeRoadRound } from '../games/road'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/road.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function RoadGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeRoadRound(getState().games.crossing.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  const leaders = round.map(({ who }) => who[0])
  if (result)
    return (
      <SchoolBell inside={leaders} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
    )
  const task = round[jobs.index]
  const shared = { ...jobs, inside: leaders.slice(0, jobs.index) }
  switch (task.kind) {
    case 'light':
      return <LightJob key={jobs.index} task={task} {...shared} />
    case 'look':
      return <LookJob key={jobs.index} task={task} {...shared} />
    case 'hear':
      return <HearJob key={jobs.index} task={task} {...shared} />
    case 'count':
      return <CountJob key={jobs.index} task={task} {...shared} />
    case 'side':
      return <SideJob key={jobs.index} task={task} {...shared} />
    case 'pick':
      return <PickJob key={jobs.index} task={task} {...shared} />
  }
}
