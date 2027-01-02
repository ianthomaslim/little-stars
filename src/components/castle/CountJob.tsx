/** How many blocks are there? When it is right the floors are lifted off each other, and all are counted. */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import { blocksIn, highest, type Count } from '../../games/castle'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Blocks } from './Blocks'
import { APART, CORNER } from './view'
import { Cards, Yard } from './Yard'

const EACH_MS = 330
const LIFT_MS = 1300

export function CountJob({ task, ...round }: JobProps & { task: Count }) {
  const { plan, choices, right } = task
  const choice = useChoice()
  const later = useLater()
  const [apart, setApart] = useState(false)
  const [counted, setCounted] = useState(0)
  const all = blocksIn(plan)
  /** They are counted one by one, and then goes on. */
  const count = (then: () => void) => {
    setApart(true)
    sfx.whoosh()
    for (let n = 1; n <= all; n++)
      later(
        () => {
          setCounted(n)
          sfx.hop(n)
        },
        LIFT_MS + n * EACH_MS,
      )
    later(then, LIFT_MS + all * EACH_MS + 300)
  }
  const { now, mood, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    count(choice.point)
  })
  const tap = (i: number) =>
    choice.answer(
      i,
      right,
      now.current,
      () => {
        settle()
        const cheer = () => enjoy(`${yes(Math.random)} ${task.done}`, 1900)
        if (counted < all) count(cheer)
        else cheer()
      },
      () => void slip(choices[i] < all ? task.less : task.more),
    )
  return (
    <Yard
      bar={bar}
      text={task.text}
      look="is-count"
      parts={round.index + (mood === 'happy' ? 1 : 0)}
      happy={mood === 'happy'}
      tray={
        <Cards
          cards={choices}
          labelOf={String}
          render={(n) => <b>{n}</b>}
          asleep={choice.asleep}
          right={choice.won ? right : null}
          wrong={choice.wrong}
          pointed={choice.pointed && coaching ? right : null}
          onPick={tap}
        />
      }
    >
      <div className="castle-site">
        <div className="castle-place">
          <Blocks plan={plan} high={Math.max(2, highest(plan))} look={apart ? APART : CORNER} counted={counted} />
        </div>
      </div>
    </Yard>
  )
}
