/** A riddle on the notice board. She reads it herself; it is read to her when she asks for help. */
import { emojiName } from '../../data/emoji'
import { yes } from '../../games/phrases'
import type { Riddle } from '../../games/camp'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Camp, Cards, Thing } from './Camp'

export function RiddleJob({ task, ...round }: JobProps & { task: Riddle }) {
  const { choices, who } = task
  const later = useLater()
  const choice = useChoice()
  const right = choices.indexOf(who)
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    choice.clear()
    void say(task.show, true).then(choice.point)
  })
  const pick = (n: number) =>
    choice.answer(
      n,
      right,
      now.current,
      () => {
        settle()
        sfx.star()
        later(() => enjoy(`${yes(Math.random)} ${task.done}`), 350)
      },
      () => void slip(task.read),
    )
  return (
    <Camp
      bar={bar}
      text={task.text}
      look="is-riddle"
      tray={
        <Cards
          cards={choices.map((id) => ({ art: <Thing id={id} />, label: emojiName(id) }))}
          asleep={choice.asleep}
          right={choice.won ? right : null}
          wrong={choice.wrong}
          pointed={choice.pointed && coaching ? right : null}
          onPick={pick}
        />
      }
    >
      <div className="camp-board">
        <p>
          {task.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <span className={`camp-answer ${choice.won ? 'is-there' : ''}`}>{choice.won ? <Thing id={who} /> : '?'}</span>
      </div>
    </Camp>
  )
}
