/** What comes first, and what comes next? Four pictures go into a row, one after the other. */
import { useRef, useState } from 'react'
import { ORDERS } from '../../data/lunch'
import { LUNCH_SAYS, type StepsTask } from '../../games/lunch'
import { yes } from '../../games/phrases'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Kitchen } from './Kitchen'
import { KIDS } from './kids'
import { StepArt } from './StepArt'

type Props = JobProps & { task: StepsTask }

export function StepsJob({ task, ...round }: Props) {
  const { order, cards } = task
  const says = ORDERS[order].steps
  const [done, setDone] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const s = useRef({ done: 0 })
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, later, alive, bar } = useJob(
    { ...task, say: task.text },
    round,
    (say) => void say(task.show, true),
  )
  const take = (i: number) => {
    const step = cards[i]
    if (now.current.busy || step < s.current.done) return
    if (step !== s.current.done) {
      if (now.current.coaching) return void sfx.tap()
      setWrong(i)
      later(() => setWrong((was) => (was === i ? null : was)), 700)
      return void slip(LUNCH_SAYS.notYet)
    }
    rest()
    s.current.done = step + 1
    setDone(step + 1)
    sfx.grow(step)
    const last = step === cards.length - 1
    if (last) settle()
    void say(says[step], true).then((current) => {
      if (last) {
        if (alive()) enjoy(`${yes(Math.random)} ${task.done}`)
      } else if (current && !now.current.busy) wait()
    })
  }
  return (
    <div className="screen lunch of-steps">
      <TopBar prompt={task.text} {...bar} />
      <main className="lunch-main">
        <Kitchen kid={KIDS[round.index % KIDS.length]} pose={mood === 'happy' ? 'cheer' : 'stand'}>
          <ol className="lunch-strip">
            {cards.map((_, step) => (
              <li key={step} className={step < done ? 'is-in' : step === done ? 'is-next' : ''}>
                {step < done ? <StepArt order={order} step={step} /> : <b>{step + 1}</b>}
              </li>
            ))}
          </ol>
        </Kitchen>
        <div className="lunch-table is-four">
          {cards.map((step, i) => (
            <button
              key={step}
              className={`lunch-card ${wrong === i ? 'is-wrong' : ''} ${step < done ? 'is-placed' : ''}`}
              aria-label={says[step]}
              disabled={step < done}
              onClick={() => {
                unlockAudio()
                take(i)
              }}
            >
              <StepArt order={order} step={step} />
              {coaching && step === done && <Hand className="lunch-points" />}
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
