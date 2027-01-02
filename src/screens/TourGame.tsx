/** School Tour: five new pupils find their way, and then there is a picture of them all. */
import { useState } from 'react'
import { ClassPhoto } from '../components/tour/ClassPhoto'
import type { Settled } from '../components/tour/School'
import { TourJob } from '../components/tour/TourJob'
import { makeTourRound } from '../games/tour'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/tour.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function TourGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeTourRound(getState().games.tour.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const [settled, setSettled] = useState<Settled[]>([])
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <ClassPhoto
        pupils={round.map(({ who }) => who)}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  return (
    <TourJob
      key={jobs.index}
      task={round[jobs.index]}
      settled={settled.slice(0, jobs.index)}
      onSettled={(one) => setSettled((was) => [...was, one])}
      {...jobs}
    />
  )
}
