/** Which jug holds more? Nobody can see into them: they are poured into cups, or two sentences tell. */
import { useState, type CSSProperties } from 'react'
import { yes } from '../../games/phrases'
import { WATCH, type Colour, type Jugs, type Juice } from '../../games/juice'
import { calm, useAlive, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Hand } from '../Hand'
import { Bar } from './Bar'
import { CUP_MS, pause } from './jobs'
import { JugArt } from './JugArt'
import { Shelf } from './Shelf'
import { useChoice } from './useChoice'

const INSIDE: Record<Colour, Juice> = { red: 'strawberry', blue: 'blueberry', yellow: 'mango' }

export function JugsJob({ task, ...round }: JobProps & { task: Jugs }) {
  const later = useLater()
  const alive = useAlive()
  const choice = useChoice()
  const most = Math.max(...task.jugs.map(({ cups }) => cups))
  /** So many cups have been poured from each jug. */
  const [poured, setPoured] = useState(0)
  const [numbers, setNumbers] = useState(false)
  const first = task.poured === 'before'
  const [told, setTold] = useState(!first)

  const pourAll = async () => {
    for (let n = 1; n <= most; n++) {
      if (!calm()) await pause(CUP_MS * 0.75)
      if (!alive()) return
      sfx.drop()
      setPoured(n)
    }
    await pause(CUP_MS)
  }
  const story = async (say: Say) => {
    await Promise.all([say(WATCH), pause(700).then(pourAll)])
    if (alive()) setTold(true)
  }
  const { now, coaching, settle, enjoy, slip, bar } = useJob(
    { ...task, before: first ? story : undefined, asked: choice.wake },
    round,
    (say) => {
      void say(task.show, true)
      choice.clear()
      if (first) setNumbers(true)
      later(choice.point, first ? 900 : 2600)
    },
  )
  const { won, wrong, pointed } = choice

  const tap = (i: number) => {
    if (!told) return void sfx.tap()
    choice.answer(
      i,
      task.right,
      now.current,
      () => {
        settle()
        const praise = () => enjoy(`${yes(Math.random)} ${task.done}`, 2600)
        setNumbers(true)
        if (first) return praise()
        void pourAll().then(() => alive() && praise())
      },
      () => {
        if (first) setNumbers(true)
        void slip(task.why[i])
      },
    )
  }

  return (
    <Bar
      bar={bar}
      text={task.text}
      telling={() => !told}
      look={`is-shelves of-${task.jugs.length}`}
      tray={
        first ? undefined : (
          <div className="juice-clues" aria-hidden="true">
            {task.clues.map(({ text, jugs: [a, b], more }) => (
              <span key={text} className="juice-clue">
                <JugArt look="round" colour={task.jugs[a].colour} />
                <b>{more ? 'more than' : 'less than'}</b>
                <JugArt look="round" colour={task.jugs[b].colour} />
              </span>
            ))}
          </div>
        )
      }
    >
      <div
        className={`juice-shelves ${choice.asleep || !told ? 'is-asleep' : ''}`}
        style={{ '--n': most } as CSSProperties}
      >
        {task.jugs.map((jug, i) => (
          <Shelf
            key={i}
            jug={jug}
            juice={INSIDE[jug.colour]}
            cups={jug.cups}
            poured={Math.min(poured, jug.cups)}
            numbers={numbers ? 0 : null}
            pouring={poured > 0 && poured < jug.cups}
            look={`${won ? (i === task.right ? 'is-right' : 'is-left') : ''} ${wrong === i ? 'is-wrong' : ''}`}
            onTap={() => tap(i)}
          >
            {pointed && coaching && i === task.right && <Hand className="juice-hand" />}
          </Shelf>
        ))}
      </div>
    </Bar>
  )
}
