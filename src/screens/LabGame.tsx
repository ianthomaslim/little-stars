/**
 * The Little Lab: six experiments, each with its own set on the bench. She
 * says what she thinks, it is tried out, and the world gives the answer. At
 * the end the six test tubes are poured together.
 */
import { useState } from 'react'
import { makeLabRound, type Task } from '../games/lab'
import { Album } from '../lab/album'
import { Bench } from '../lab/Bench'
import { Finale } from '../lab/Finale'
import { Need, Pots } from '../lab/Garden'
import { Glasses } from '../lab/Glasses'
import { Guess } from '../lab/Guess'
import { Make, Mix } from '../lab/Mixing'
import { Race } from '../lab/Race'
import { Fit, Shadow, TorchMoves } from '../lab/Shadows'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs, type JobProps } from '../lib/task'
import '../styles/lab.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** Every kind of experiment has its own set. */
function Experiment({ task, ...jobs }: { task: Task } & JobProps) {
  switch (task.kind) {
    case 'try':
      return <Bench task={task} {...jobs} />
    case 'guess':
      return <Guess task={task} {...jobs} />
    case 'race':
      return <Race task={task} {...jobs} />
    case 'mix':
      return <Mix task={task} {...jobs} />
    case 'make':
      return <Make task={task} {...jobs} />
    case 'shadow':
      return <Shadow task={task} {...jobs} />
    case 'torch':
      return <TorchMoves task={task} {...jobs} />
    case 'fit':
      return <Fit task={task} {...jobs} />
    case 'need':
      return <Need task={task} {...jobs} />
    case 'pots':
      return <Pots task={task} {...jobs} />
    case 'glasses':
      return <Glasses task={task} {...jobs} />
  }
}

export function LabGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeLabRound(getState().games.lab.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)

  return (
    <Album.Provider value={round}>
      {result ? (
        <Finale marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
      ) : (
        <Experiment key={jobs.index} task={round[jobs.index]} {...jobs} />
      )}
    </Album.Provider>
  )
}
