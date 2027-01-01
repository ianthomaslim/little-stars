/** Price tags: what costs 1 dollar and 20 cents, what can she buy, what costs too much? She taps it in the window. */
import { yes } from '../../games/phrases'
import { sumOf, type Tags } from '../../games/snacks'
import { useLater } from '../../lib/hooks'
import { unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Hand } from '../Hand'
import { Dropped, Machine, Shelf } from './Machine'
import { MoneyArt } from './MoneyArt'
import { Room } from './Room'
import { useVend } from './vend'

export function TagsJob({ task, ...round }: JobProps & { task: Tags }) {
  const later = useLater()
  const choice = useChoice()
  const { stage, vend } = useVend()
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 1400)
  })
  const { won, wrong, pointed } = choice
  const tap = (i: number) => {
    unlockAudio()
    choice.answer(
      i,
      task.right,
      now.current,
      () => {
        settle()
        later(() => vend(() => enjoy(`${yes(Math.random)} ${task.done}`, 2600)), 300)
      },
      () => void slip(task.why[i]),
    )
  }
  const have = sumOf(task.have)
  return (
    <Room
      bar={bar}
      text={task.text}
      look="is-tags"
      guest={task.guest}
      eats={stage === 'eaten' ? task.snack : null}
      tray={
        have > 0 && (
          <div className="snack-purse is-shown">
            {task.have.map((money, i) => (
              <span key={i} className="snack-money">
                <MoneyArt money={money} />
              </span>
            ))}
          </div>
        )
      }
    >
      <Machine
        price={won ? task.tags[task.right].price : null}
        inside={have > 0 ? have : null}
        glad={stage !== 'in'}
        out={stage === 'out' && <Dropped snack={task.snack} />}
      >
        {task.tags.map(({ snack, price }, i) => (
          <Shelf
            key={snack}
            snack={snack}
            price={price}
            look={`is-tag ${choice.asleep ? 'is-asleep' : ''} ${won ? (i === task.right ? 'is-right' : 'is-left') : ''} ${wrong === i ? 'is-wrong' : ''} ${stage !== 'in' && snack === task.snack ? 'is-empty' : ''}`}
            onTap={() => tap(i)}
          >
            {pointed && coaching && i === task.right && <Hand className="snack-hand" />}
          </Shelf>
        ))}
      </Machine>
    </Room>
  )
}
