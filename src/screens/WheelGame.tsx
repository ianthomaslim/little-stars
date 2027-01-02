/** Ferris Wheel: five rides while it gets dark, and then one for everybody, with all the lights on. */
import { useState } from 'react'
import { NightRide } from '../components/wheel/NightRide'
import { WheelJob } from '../components/wheel/WheelJob'
import { GUESTS, makeWheelRound } from '../games/wheel'
import { shuffle } from '../lib/random'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/fair.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function WheelGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeWheelRound(getState().games.wheel.level, Math.random, itemWeight))
  const [guests] = useState(() => shuffle(Math.random, GUESTS))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <NightRide guests={guests} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
    )
  return <WheelJob key={jobs.index} task={round[jobs.index]} {...jobs} />
}
