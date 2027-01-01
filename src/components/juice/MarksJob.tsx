/** The jug has a mark for every cup: how many more are needed, and how many are left? */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import type { Marks } from '../../games/juice'
import { useAlive, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Bar, Choices } from './Bar'
import { CUP_MS, pause } from './jobs'
import { SHAPES, surface } from './shapes'
import { useChoice } from './useChoice'
import { Vessel } from './Vessel'

export function MarksJob({ task, ...round }: JobProps & { task: Marks }) {
  const { from, to, marks, right } = task
  const later = useLater()
  const alive = useAlive()
  const choice = useChoice()
  const [level, setLevel] = useState(from)
  /** An arrow from where it is to where it has to go. */
  const [shown, setShown] = useState(false)

  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    setShown(true)
    later(choice.point, 2200)
  })
  const pick = (n: number) =>
    choice.answer(
      n,
      right,
      now.current,
      () => {
        settle()
        const go = async () => {
          for (let at = from; at !== to;) {
            at += Math.sign(to - from)
            await pause(CUP_MS * 0.7)
            if (!alive()) return
            sfx.drop()
            setLevel(at)
          }
          await pause(450)
          if (alive()) enjoy(`${yes(Math.random)} ${task.done}`, 2600)
        }
        void go()
      },
      () => {
        setShown(true)
        void slip(task.hint)
      },
    )
  const at = (cups: number) => surface(SHAPES.jug, cups / marks)
  const way = Math.sign(at(to) - at(from))

  return (
    <Bar
      bar={bar}
      text={task.text}
      guests={task.guests}
      glad={choice.won}
      look="is-jug"
      tray={
        <Choices
          asleep={choice.asleep}
          choices={task.choices}
          right={choice.won ? right : null}
          wrong={choice.wrong}
          pointed={choice.pointed && coaching ? right : null}
          onPick={pick}
        />
      }
    >
      <div className="juice-row">
        <span className={`juice-glass ${choice.won ? 'is-right' : ''}`}>
          <Vessel
            shape="jug"
            layers={[{ juice: task.juice, fill: level / marks }]}
            marks={{ count: marks, numbers: true }}
          >
            {shown && (
              <path
                className="vessel-way"
                d={`M36 ${at(from)}V${at(to) - way * 3}M28 ${at(to) - way * 11}L36 ${at(to) - way * 3}L44 ${at(to) - way * 11}`}
              />
            )}
          </Vessel>
        </span>
      </div>
    </Bar>
  )
}
