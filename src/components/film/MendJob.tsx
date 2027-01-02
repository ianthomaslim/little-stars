/** There is a hole in the script: she looks at the picture, reads the sentence, and puts in the word that fits. */
import { useState } from 'react'
import { ACTION, type Mend, type Shot as ShotOf } from '../../games/film'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { useChoice } from '../juice/useChoice'
import { Shot } from './Shot'
import { Studio, Take } from './Studio'

type Props = JobProps & { task: Mend; film: readonly (ShotOf | null)[] }
export function MendJob({ task, film, ...round }: Props) {
  const choice = useChoice()
  const later = useLater()
  const [taking, setTaking] = useState(false)
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 900)
  })
  const { start, rest, words, right, shot, rule } = task
  const tap = (i: number) => {
    unlockAudio()
    choice.answer(
      i,
      right,
      now.current,
      () => {
        settle()
        sfx.pop()
        later(() => {
          setTaking(true)
          sfx.slate()
          enjoy(`${ACTION} ${shot.line}`, 3000)
        }, 900)
      },
      () => void slip(rule),
    )
  }
  return (
    <Studio
      bar={bar}
      text={task.text}
      film={film}
      index={round.index}
      look="is-script"
      tray={
        <div className={`film-words ${choice.asleep ? 'is-asleep' : ''}`}>
          {words.map((word, i) => (
            <button
              key={word}
              className={[
                choice.won ? (i === right ? 'is-right' : 'is-left') : '',
                choice.wrong === i ? 'is-wrong' : '',
              ].join(' ')}
              aria-disabled={choice.asleep}
              onClick={() => tap(i)}
            >
              {word}
              {choice.pointed && coaching && i === right && <Hand className="film-hand" />}
            </button>
          ))}
        </div>
      }
    >
      <div className="film-wide">
        <Shot scene={shot.scene} />
        <p className="film-script">
          {start} <b className={choice.won ? 'is-full' : ''}>{choice.won ? words[right] : '?'}</b> {rest}
        </p>
      </div>
      {taking && <Take shot={shot} scene={round.index + 1} />}
    </Studio>
  )
}
