/** An egg, a caterpillar, a chrysalis, a butterfly, and an egg again. She finds what comes next, all the way round. */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import type { Ring } from '../../games/camp'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Camp, Cards } from './Camp'
import { StageArt } from './Stages'

export function RingJob({ task, ...round }: JobProps & { task: Ring }) {
  const { stages, cards } = task
  const later = useLater()
  const choice = useChoice()
  /** So many have their place; the first one has it from the beginning. */
  const [there, setThere] = useState(1)
  const [whole, setWhole] = useState(false)
  const { now, coaching, say, wait, settle, enjoy, slip, goOn, bar } = useJob(
    { ...task, asked: choice.wake },
    round,
    (speak) => {
      choice.clear()
      void speak(task.show, true)
      later(choice.point, 700)
    },
  )
  const pick = (n: number) =>
    choice.answer(
      n,
      cards.indexOf(there),
      now.current,
      () => {
        setThere(there + 1)
        sfx.grow(there)
        if (there < 3) {
          const more = task.steps[there - 1]
          if (now.current.coaching) {
            void say(more, true)
            choice.point()
            return
          }
          goOn(more)
          void say(more, true)
          wait()
          return
        }
        settle()
        later(() => {
          setWhole(true)
          sfx.sprinkle()
          enjoy(`${yes(Math.random)} ${task.done}`, 3400)
        }, 700)
      },
      () => void slip(task.no),
    )
  return (
    <Camp
      bar={bar}
      text={task.text}
      look="is-ring"
      tray={
        <Cards
          cards={cards.map((n) => ({ art: <StageArt stage={stages[n]} />, label: stages[n].name }))}
          asleep={choice.asleep}
          right={null}
          wrong={choice.wrong}
          gone={cards.flatMap((n, i) => (n < there ? [i] : []))}
          pointed={choice.pointed && coaching && there < 4 ? cards.indexOf(there) : null}
          onPick={pick}
        />
      }
    >
      <div className={`camp-ring ${whole ? 'is-whole' : ''}`}>
        <svg viewBox="0 0 100 100" className="camp-arrows" aria-hidden="true">
          {[0, 90, 180, 270].map((turn, n) => (
            <g key={turn} transform={`rotate(${turn} 50 50)`} className={n < there ? 'is-on' : ''}>
              <path d="M64.5 20.5A33 33 0 0 1 78 33" />
              <path d="M79.6 27.4L79 35L71.8 32.6" />
            </g>
          ))}
        </svg>
        {stages.map((stage, n) => (
          <span
            key={stage.name}
            className={`camp-step at-${n} ${n < there ? 'is-there' : ''} ${n === there ? 'is-next' : ''}`}
          >
            {n < there ? <StageArt stage={stage} /> : n === there && '?'}
          </span>
        ))}
      </div>
    </Camp>
  )
}
