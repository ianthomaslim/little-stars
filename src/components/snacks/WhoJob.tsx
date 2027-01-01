/** Two animals with their money. More coins are not always more money. */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import { sumOf, writeMoney, type Who } from '../../games/snacks'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Hand } from '../Hand'
import { MoneyArt } from './MoneyArt'
import { Customer, Room } from './Room'

export function WhoJob({ task, ...round }: JobProps & { task: Who }) {
  const later = useLater()
  const choice = useChoice()
  const [sums, setSums] = useState(false)
  const [eaten, setEaten] = useState(false)
  const { now, coaching, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    setSums(true)
    later(choice.point, 1600)
  })
  const { won, wrong, pointed } = choice
  const tap = (i: number) => {
    unlockAudio()
    choice.answer(
      i,
      task.right,
      now.current,
      () => {
        setSums(true)
        enjoy(`${yes(Math.random)} ${task.done}`, 2600)
        later(() => {
          setEaten(true)
          sfx.munch()
        }, 1100)
      },
      () => {
        setSums(true)
        void slip(task.why[i])
      },
    )
  }
  return (
    <Room bar={bar} text={task.text} look="is-who">
      <div className={`snack-two ${choice.asleep ? 'is-asleep' : ''}`}>
        {task.who.map((who, i) => (
          <button
            key={who}
            className={`snack-hands ${won ? (i === task.right ? 'is-right' : 'is-left') : ''} ${wrong === i ? 'is-wrong' : ''}`}
            aria-label={`The ${who}`}
            onClick={() => tap(i)}
          >
            <Customer who={who} eats={eaten && i === task.right ? task.snack : null} />
            <span className="snack-heap">
              {task.heaps[i].map((money, n) => (
                <MoneyArt key={n} money={money} />
              ))}
            </span>
            {sums && <b className="snack-sum">{writeMoney(sumOf(task.heaps[i]))}</b>}
            {pointed && coaching && i === task.right && <Hand className="snack-hand" />}
          </button>
        ))}
      </div>
    </Room>
  )
}
