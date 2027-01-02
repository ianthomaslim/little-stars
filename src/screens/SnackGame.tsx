/** Snack Machine: five things to buy, with coins, with notes, and in the end with the right change. */
import { useState } from 'react'
import { FindJob } from '../components/snacks/FindJob'
import { Party } from '../components/snacks/Party'
import { PayJob } from '../components/snacks/PayJob'
import { SumJob } from '../components/snacks/SumJob'
import { TagsJob } from '../components/snacks/TagsJob'
import { WhoJob } from '../components/snacks/WhoJob'
import { GUESTS, makeSnackRound } from '../games/snacks'
import { sample } from '../lib/random'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/snacks.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function SnackGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeSnackRound(getState().games.snacks.level, Math.random, itemWeight))
  const [guests] = useState(() => sample(Math.random, GUESTS, 2))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <Party
        guests={guests}
        tasks={round}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  const task = round[jobs.index]
  if (task.kind === 'find') return <FindJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'pay') return <PayJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'who') return <WhoJob key={jobs.index} task={task} {...jobs} />
  if (task.kind === 'tags') return <TagsJob key={jobs.index} task={task} {...jobs} />
  return <SumJob key={jobs.index} task={task} {...jobs} />
}
