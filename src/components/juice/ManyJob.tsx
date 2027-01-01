/** One jug fills three glasses, she can see that. And how many do two jugs fill? */
import { useState, type CSSProperties } from 'react'
import { yes } from '../../games/phrases'
import type { Many } from '../../games/juice'
import { useAlive, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Bar, Choices } from './Bar'
import { CUP_MS, pause } from './jobs'
import { Shelf } from './Shelf'
import { useChoice } from './useChoice'

export function ManyJob({ task, ...round }: JobProps & { task: Many }) {
  const { per, jugs, right } = task
  const later = useLater()
  const alive = useAlive()
  const choice = useChoice()
  /** The glasses of the first jug are full from the start. */
  const [poured, setPoured] = useState(per)
  /** As a help, the empty glasses of the others can be seen. */
  const [open, setOpen] = useState(false)
  const [counted, setCounted] = useState(false)

  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    setOpen(true)
    later(choice.point, 2600)
  })
  const pick = (n: number) =>
    choice.answer(
      n,
      right,
      now.current,
      () => {
        settle()
        setOpen(true)
        setCounted(true)
        const pour = async () => {
          for (let all = per + 1; all <= right; all++) {
            await pause(CUP_MS * 0.6)
            if (!alive()) return
            sfx.drop()
            setPoured(all)
          }
          await pause(400)
          if (alive()) enjoy(`${yes(Math.random)} ${task.done}`, 2600)
        }
        void pour()
      },
      () => {
        setOpen(true)
        void slip(task.hint)
      },
    )

  return (
    <Bar
      bar={bar}
      text={task.text}
      look={`is-shelves of-${jugs}`}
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
      <div className="juice-shelves" style={{ '--n': per } as CSSProperties}>
        {Array.from({ length: jugs }, (_, i) => (
          <Shelf
            key={i}
            jug={{ look: 'round', colour: 'blue' }}
            juice={task.juice}
            cups={per}
            shape="glass"
            poured={Math.min(Math.max(poured - i * per, 0), per)}
            open={open || i === 0}
            numbers={counted ? i * per : null}
            look={choice.won ? 'is-right' : ''}
          />
        ))}
      </div>
    </Bar>
  )
}
