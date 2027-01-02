/** Helper Town: five calls, and a parade of everybody who has helped. */
import { useState } from 'react'
import { CallJob } from '../components/helpers/CallJob'
import { GoJob } from '../components/helpers/GoJob'
import { NeedJob } from '../components/helpers/NeedJob'
import { OrderJob } from '../components/helpers/OrderJob'
import { Parade } from '../components/helpers/Parade'
import { RingJob } from '../components/helpers/RingJob'
import { SendJob } from '../components/helpers/SendJob'
import { makeHelpersRound, REMEMBER } from '../games/helpers'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/helpers.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function HelpersGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeHelpersRound(getState().games.helpers.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <Parade
        text={round[0].kind === 'ring' ? REMEMBER : undefined}
        sent={round.map(({ sent }) => sent)}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  const task = round[jobs.index]
  switch (task.kind) {
    case 'call':
      return <CallJob key={jobs.index} task={task} {...jobs} />
    case 'need':
      return <NeedJob key={jobs.index} task={task} {...jobs} />
    case 'work':
    case 'drive':
      return <GoJob key={jobs.index} task={task} {...jobs} />
    case 'order':
      return <OrderJob key={jobs.index} task={task} {...jobs} />
    case 'ring':
      return <RingJob key={jobs.index} task={task} {...jobs} />
    case 'send':
      return <SendJob key={jobs.index} task={task} {...jobs} />
  }
}
