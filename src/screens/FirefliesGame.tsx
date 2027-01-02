/** Firefly Night: five looks into the dark, a lamp for each of them, and then the small mouse is home. */
import { useState } from 'react'
import { FireflyJob } from '../components/fireflies/FireflyJob'
import { Homecoming } from '../components/fireflies/Homecoming'
import { makeFireflyRound } from '../games/fireflies'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/fireflies.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function FirefliesGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeFireflyRound(getState().games.fireflies.level, Math.random, itemWeight))
  const [picture] = useState(() => getState().games.fireflies.rounds)
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <Homecoming
        picture={picture}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  return <FireflyJob key={jobs.index} task={round[jobs.index]} {...jobs} />
}
