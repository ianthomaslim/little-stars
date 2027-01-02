/** What comes out when these two go in? Or: one is in, and which other one does the word need? */
import { useState } from 'react'
import { partPic } from '../../data/mixer'
import type { Guess } from '../../games/mixer'
import { yes } from '../../games/phrases'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Machine, type Mood } from './Machine'
import { RUN_MS, startMachine } from './machinery'
import { Cards, Room, type MixProps } from './Room'

export function GuessJob({ task, kept, ...round }: MixProps<Guess>) {
  const later = useLater()
  const choice = useChoice()
  const [machine, setMachine] = useState<Mood>('idle')
  const gap = task.inside.indexOf(null)
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 900)
  })
  const { won, wrong, pointed } = choice
  const tap = (i: number) =>
    choice.answer(
      i,
      task.right,
      now.current,
      () => {
        settle()
        if (gap >= 0) sfx.plop()
        later(() => {
          setMachine('running')
          startMachine(later)
        }, 350)
        later(() => {
          setMachine('done')
          enjoy(`${yes(Math.random)} ${task.done}`, 3000)
        }, 350 + RUN_MS)
      },
      () => void slip(task.why[i]),
    )
  const done = machine === 'done'
  const puts = task.inside.map((part, i) => {
    const word = part ?? (won && i === gap ? task.choices[task.right].name : null)
    return done || word === null ? null : { pic: part ? partPic(part) : task.choices[task.right].pic, word }
  })
  return (
    <Room
      bar={bar}
      text={task.text}
      look="is-guess"
      kept={kept}
      tray={
        <Cards
          cards={task.choices.map(({ pic, name }) => ({ pic, word: name, label: name }))}
          asleep={choice.asleep}
          right={won ? task.right : null}
          wrong={wrong}
          pointed={pointed && coaching ? task.right : null}
          onPick={tap}
        />
      }
    >
      <Machine
        mood={machine}
        puts={puts}
        shows={gap >= 0 || done ? task.made.pic : null}
        out={done ? { pic: task.made.pic, count: 1, word: task.word } : null}
      />
    </Room>
  )
}
