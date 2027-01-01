/** Glasses in a row, and one of them is the answer: the most juice, or the one that is half full. */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import type { Pick } from '../../games/juice'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { Bar } from './Bar'
import { useChoice } from './useChoice'
import { Vessel } from './Vessel'

export function PickJob({ task, ...round }: JobProps & { task: Pick }) {
  const later = useLater()
  const choice = useChoice()
  const [drunk, setDrunk] = useState(false)
  const { now, coaching, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 900)
  })
  const { won, wrong, pointed } = choice
  const tap = (i: number) => {
    unlockAudio()
    choice.answer(
      i,
      task.right,
      now.current,
      () => {
        enjoy(`${yes(Math.random)} ${task.done}`, 3000)
        if (task.glasses[i] === 0) return
        later(() => {
          setDrunk(true)
          sfx.bubble()
        }, 1500)
      },
      () => void slip(task.why[i]),
    )
  }
  return (
    <Bar bar={bar} text={task.text} guests={task.guests} glad={won} look={`is-pick of-${task.glasses.length}`}>
      <div className={`juice-row of-${task.glasses.length} ${choice.asleep ? 'is-asleep' : ''}`}>
        {task.glasses.map((fill, i) => {
          const it = i === task.right
          return (
            <button
              key={i}
              className={`juice-glass ${won ? (it ? 'is-right' : 'is-left') : ''} ${wrong === i ? 'is-wrong' : ''}`}
              aria-label={`Glass ${i + 1}`}
              onClick={() => tap(i)}
            >
              <Vessel
                shape="glass"
                layers={[{ juice: task.juice, fill: it && drunk ? 0.04 : fill }]}
                straw={won && it && fill > 0}
              />
              {pointed && coaching && it && <Hand className="juice-hand" />}
            </button>
          )
        })}
      </div>
    </Bar>
  )
}
