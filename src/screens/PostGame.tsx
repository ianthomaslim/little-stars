/** Post Office: five pieces of post to deliver, to stamp, to mend or to write, and at the end there is post for her. */
import { useState } from 'react'
import { DeliverJob } from '../components/post/DeliverJob'
import { MendJob } from '../components/post/MendJob'
import { StampJob } from '../components/post/StampJob'
import { Thanks } from '../components/post/Thanks'
import { WriteJob, type Card } from '../components/post/WriteJob'
import { makePostRound, type PostTask } from '../games/post'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs, type JobProps } from '../lib/task'
import '../styles/post.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

function Job({ task, onWritten, ...round }: JobProps & { task: PostTask; onWritten: (card: Card) => void }) {
  if (task.form === 'stamps') return <StampJob task={task} {...round} />
  if (task.form === 'mend') return <MendJob task={task} {...round} />
  if (task.form === 'write') return <WriteJob task={task} onWritten={onWritten} {...round} />
  return <DeliverJob task={task} {...round} />
}

export function PostGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makePostRound(getState().games.post.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const [cards, setCards] = useState<readonly Card[]>([])
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <Thanks
        tasks={round}
        cards={cards}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  return (
    <Job key={jobs.index} task={round[jobs.index]} onWritten={(card) => setCards((old) => [...old, card])} {...jobs} />
  )
}
