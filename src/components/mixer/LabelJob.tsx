/** One goes in and three come out; or somebody does something, now or yesterday. She finds the word for the gap. */
import { useState } from 'react'
import { big, type Label } from '../../games/mixer'
import { yes } from '../../games/phrases'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Machine, type Mood } from './Machine'
import { RUN_MS, startMachine } from './machinery'
import { Cards, Room, type MixProps } from './Room'

export function LabelJob({ task, kept, ...round }: MixProps<Label>) {
  const later = useLater()
  const choice = useChoice()
  const many = task.scene === 'many'
  const [machine, setMachine] = useState<Mood>(many ? 'running' : 'idle')
  const [lit, setLit] = useState<number | null>(null)

  const { now, coaching, enjoy, slip, bar } = useJob(
    {
      ...task,
      before: many
        ? () =>
            new Promise<void>((resolve) => {
              later(() => startMachine(later), 300)
              later(() => {
                setMachine('done')
                sfx.pop()
                resolve()
              }, 300 + RUN_MS)
            })
        : undefined,
      // The cards are read to her before she chooses: this is about the word that fits, and not about reading it.
      asked: (say) => {
        const read = (i: number) => {
          if (i === task.labels.length || task.stem) {
            setLit(null)
            choice.wake()
            return
          }
          setLit(i)
          void say(`${big(task.labels[i])}.`).then((through) => read(through ? i + 1 : task.labels.length))
        }
        read(0)
      },
    },
    round,
    (say) => {
      setLit(null)
      void say(task.show, true)
      choice.clear()
      later(choice.point, 900)
    },
  )
  const { won, wrong, pointed } = choice
  const tap = (i: number) =>
    choice.answer(
      i,
      task.right,
      now.current,
      () => {
        setMachine('done')
        enjoy(`${yes(Math.random)} ${task.done}`, 3000)
      },
      () => void slip(task.why[i]),
    )
  return (
    <Room
      bar={bar}
      text={task.text}
      look="is-label"
      kept={kept}
      tray={
        <Cards
          cards={task.labels.map((label) => ({ word: label, label: task.stem ? `Ending ${label}` : label }))}
          asleep={choice.asleep}
          right={won ? task.right : null}
          wrong={wrong}
          lit={lit}
          pointed={pointed && coaching ? task.right : null}
          onPick={tap}
        />
      }
    >
      <Machine
        mood={machine}
        puts={[
          many
            ? machine === 'running'
              ? { pic: task.pic, word: task.one }
              : null
            : machine === 'done'
              ? null
              : { word: task.one },
        ]}
        shows={task.pic}
        when={many ? undefined : task.scene === 'now' ? 'now' : 'before'}
        out={
          machine !== 'done'
            ? null
            : many
              ? { pic: task.pic, count: 3 }
              : { pic: task.pic, count: 1, word: task.labels[task.right] }
        }
      />
      <p className="mixer-sign" aria-hidden="true">
        {task.sign}{' '}
        <span>
          {task.stem}
          <b className={won ? 'is-full' : ''}>{won ? task.labels[task.right] : ' '}</b>
        </span>
      </p>
    </Room>
  )
}
