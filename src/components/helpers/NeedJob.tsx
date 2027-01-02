/** One of the helpers needs something for the work: which of the three is it? */
import { useState } from 'react'
import { HELPERS } from '../../data/helpers'
import { yes } from '../../games/phrases'
import type { Need } from '../../games/helpers'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Cards } from './Cards'
import { driveNoise } from './noises'
import { Bubble, Car, Person, Town } from './Street'
import { useLater } from '../../lib/hooks'

export function NeedJob({ task, ...round }: JobProps & { task: Need }) {
  const choice = useChoice()
  const later = useLater()
  const [has, setHas] = useState(false)
  const [off, setOff] = useState(false)
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 900)
  })
  const { choices, right, sent } = task
  const tap = (i: number) =>
    choice.answer(
      i,
      right,
      now.current,
      () => {
        settle()
        later(() => {
          setHas(true)
          sfx.plop()
        }, 300)
        later(() => enjoy(`${yes(Math.random)} ${task.done}`, 3200), 700)
        // Off to work.
        later(() => {
          setOff(true)
          driveNoise(sent, later)
        }, 2600)
      },
      () => void slip(task.why[i]),
    )
  return (
    <Town
      bar={bar}
      text={task.text}
      look="is-need"
      tray={
        <Cards
          cards={choices.map((id) => ({ pics: [HELPERS[id].tool!.pic], label: HELPERS[id].tool!.name }))}
          asleep={choice.asleep}
          right={choice.won ? right : null}
          wrong={choice.wrong}
          pointed={choice.pointed && coaching ? right : null}
          onPick={tap}
        />
      }
    >
      <Car who={sent} spot={{ at: off ? -30 : 76 }} />
      {!off && <Person who={sent} spot={{ at: 30 }} />}
      <Bubble pics={[has ? HELPERS[sent].tool!.pic : 'question']} good={has} />
    </Town>
  )
}
