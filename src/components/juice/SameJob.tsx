/** The juice of one of them goes into another kind of glass. Who has more now? In the end it is poured back, and everybody can see. */
import { useState } from 'react'
import { emojiName, emojiUrl } from '../../data/emoji'
import { yes } from '../../games/phrases'
import type { Same } from '../../games/juice'
import { useAlive, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Bar, Choices, Guest } from './Bar'
import { pause } from './jobs'
import { pouredInto } from './shapes'
import { useChoice } from './useChoice'
import { Vessel } from './Vessel'

/** Each in its own glass; the other glass is there; it is being poured; it stands in front of its owner. */
type Scene = 'start' | 'ready' | 'pour' | 'there' | 'back'

export function SameJob({ task, ...round }: JobProps & { task: Same }) {
  const later = useLater()
  const alive = useAlive()
  const choice = useChoice()
  const [scene, setScene] = useState<Scene>('start')
  const [told, setTold] = useState(false)

  const story = async (say: Say) => {
    await Promise.all([say(task.start, true), pause(1800)])
    if (!alive()) return
    setScene('ready')
    const words = say(task.move, true)
    await pause(1100)
    if (!alive()) return
    setScene('pour')
    sfx.bubbles()
    await Promise.all([words, pause(1900)])
    if (!alive()) return
    setScene('there')
    await pause(700)
    if (alive()) setTold(true)
  }
  const { now, coaching, settle, enjoy, slip, bar } = useJob(
    { ...task, before: story, asked: choice.wake },
    round,
    (say) => {
      void say(task.show, true)
      choice.clear()
      setScene('back')
      later(choice.point, 2400)
    },
  )
  const pick = (who: number) => {
    if (!told) return
    choice.answer(
      who,
      task.right,
      now.current,
      () => {
        settle()
        setScene('back')
        sfx.bubbles()
        later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2800), scene === 'back' ? 200 : 1200)
      },
      () => void slip(task.hint),
    )
  }
  const over = scene === 'pour' || scene === 'there'
  const [a, b] = task.who

  return (
    <Bar
      bar={bar}
      text={told ? task.text : task.start}
      telling={() => !told}
      look="is-same"
      tray={
        <Choices
          asleep={choice.asleep || !told}
          choices={[0, 2, 1]}
          label={(who) =>
            who === 2 ? (
              <span className="juice-equal">the same</span>
            ) : (
              <img src={emojiUrl(task.who[who])} alt="" draggable={false} />
            )
          }
          say={(who) => (who === 2 ? 'The same' : emojiName(task.who[who]))}
          right={choice.won ? task.right : null}
          wrong={choice.wrong}
          pointed={choice.pointed && coaching ? task.right : null}
          onPick={pick}
        />
      }
    >
      <div className={`juice-two is-${scene}`}>
        <span className="two-left">
          <Guest who={a} />
        </span>
        <span className="two-right">
          <Guest who={b} />
        </span>
        <span className="two-glass is-first">
          <Vessel shape="glass" layers={[{ juice: task.juice, fill: task.fills[0] }]} />
        </span>
        <span className="two-glass is-second">
          <Vessel shape="glass" layers={[{ juice: task.juice, fill: over ? 0 : task.fills[1] }]} />
        </span>
        <span className={`two-other into-${task.into}`}>
          <Vessel
            shape={task.into}
            layers={[{ juice: task.juice, fill: over ? pouredInto(task.fills[1], 'glass', task.into) : 0 }]}
          />
        </span>
      </div>
    </Bar>
  )
}
