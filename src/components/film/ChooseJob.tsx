/** A sentence of the script, and pictures: which of them is it? */
import { useState } from 'react'
import { ACTION, LISTEN, LOOK, type Choose, type Shot as ShotOf } from '../../games/film'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { useChoice } from '../juice/useChoice'
import { Shot } from './Shot'
import { Studio, Take } from './Studio'

type Props = JobProps & { task: Choose; film: readonly (ShotOf | null)[] }
export function ChooseJob({ task, film, ...round }: Props) {
  const choice = useChoice()
  const later = useLater()
  const [taking, setTaking] = useState(false)
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 900)
  })
  const { shots, right, shot } = task
  const tap = (i: number) =>
    choice.answer(
      i,
      right,
      now.current,
      () => {
        settle()
        later(() => {
          setTaking(true)
          sfx.slate()
          enjoy(`${ACTION} ${shot.line}`, 3000)
        }, 450)
      },
      () => void slip(`${LOOK} ${shots[i].line} ${LISTEN} ${shot.line}`),
    )
  return (
    <Studio bar={bar} text={task.text} film={film} index={round.index} look="is-choose">
      <div className={`film-takes of-${shots.length} ${choice.asleep ? 'is-asleep' : ''}`}>
        {shots.map(({ line, scene }, i) => (
          <button
            key={i}
            className={[
              'film-pick',
              choice.won ? (i === right ? 'is-right' : 'is-left') : '',
              choice.wrong === i ? 'is-wrong' : '',
            ].join(' ')}
            aria-label={line}
            aria-disabled={choice.asleep}
            onClick={() => {
              unlockAudio()
              tap(i)
            }}
          >
            <Shot scene={scene} />
            {choice.pointed && coaching && i === right && <Hand className="film-hand" />}
          </button>
        ))}
      </div>
      {taking && <Take shot={shot} scene={round.index + 1} />}
    </Studio>
  )
}
