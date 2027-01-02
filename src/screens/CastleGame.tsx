/** Block Castle: five tasks, each of them a part of the castle, and then the little dragon moves in. */
import { useState } from 'react'
import { BuildJob } from '../components/castle/BuildJob'
import { CountJob } from '../components/castle/CountJob'
import { Finish } from '../components/castle/Finish'
import { LookJob } from '../components/castle/LookJob'
import { PrintJob } from '../components/castle/PrintJob'
import { TowerJob } from '../components/castle/TowerJob'
import { makeCastleRound } from '../games/castle'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/castle.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function CastleGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeCastleRound(getState().games.castle.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) return <Finish marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  const task = round[jobs.index]
  switch (task.kind) {
    case 'tower':
      return <TowerJob key={jobs.index} task={task} {...jobs} />
    case 'stamp':
    case 'press':
      return <PrintJob key={jobs.index} task={task} {...jobs} />
    case 'build':
      return <BuildJob key={jobs.index} task={task} {...jobs} />
    case 'count':
      return <CountJob key={jobs.index} task={task} {...jobs} />
    case 'look':
      return <LookJob key={jobs.index} task={task} {...jobs} />
  }
}
