/** Kart Race: five races or riddles about first, second and third, and a lap of honour. */
import { useState } from 'react'
import { GridJob } from '../components/race/GridJob'
import { HiddenJob } from '../components/race/HiddenJob'
import { Lap } from '../components/race/Lap'
import { PodiumJob } from '../components/race/PodiumJob'
import { SignJob } from '../components/race/SignJob'
import { TapJob } from '../components/race/TapJob'
import { lapCast, makeRaceRound } from '../games/race'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/race.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function RaceGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeRaceRound(getState().games.race.level, Math.random, itemWeight))
  const [cast] = useState(() => lapCast(round, Math.random))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return <Lap cast={cast} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  const task = round[jobs.index]
  if (task.kind === 'tap') return <TapJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'podium') return <PodiumJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'sign') return <SignJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'hidden') return <HiddenJob key={jobs.index} task={task} {...jobs} />
  return <GridJob key={jobs.index} task={task} {...jobs} />
}
