/** A tray of cookies, three rows of five. It is turned, and now there are five rows of three. How many cookies? */
import { useState, type CSSProperties } from 'react'
import { emojiUrl } from '../../data/emoji'
import { yes } from '../../games/phrases'
import type { Turn } from '../../games/parade'
import { useAlive, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Numbers, Street } from './Street'

const TURN_MS = 1300

export function TurnJob({ task, ...round }: JobProps & { task: Turn }) {
  const { rows, each, right } = task
  const later = useLater()
  const alive = useAlive()
  const choice = useChoice()
  const [turned, setTurned] = useState(false)
  const [helped, setHelped] = useState(false)
  const turn = () => {
    setTurned((was) => !was)
    sfx.whoosh()
  }
  const { now, coaching, settle, enjoy, slip, bar } = useJob(
    {
      ...task,
      // First she hears how many there are, and sees the tray turn. Nobody touches the cookies.
      before: async (say) => {
        await say(task.told, true)
        if (!alive()) return
        turn()
        await new Promise<void>((resolve) => later(resolve, TURN_MS))
      },
      asked: choice.wake,
    },
    round,
    (say) => {
      void say(task.show, true)
      choice.clear()
      setHelped(true)
      // Back, and round again: they are the same cookies.
      turn()
      later(turn, TURN_MS + 500)
      later(choice.point, TURN_MS * 2 + 700)
    },
  )
  const pick = (n: number) =>
    choice.answer(
      n,
      right,
      now.current,
      () => {
        settle()
        setHelped(true)
        later(turn, 250)
        later(() => enjoy(`${yes(Math.random)} ${task.done}`, 3000), 900)
      },
      () => {
        setHelped(true)
        void slip(task.hint)
      },
    )
  const { won, wrong, pointed } = choice
  return (
    <Street
      bar={bar}
      text={turned || won ? task.text : `${rows} × ${each} = ${right}`}
      look="is-turn"
      tray={
        <Numbers
          asleep={choice.asleep}
          choices={task.choices}
          right={won ? right : null}
          wrong={wrong}
          pointed={pointed && coaching ? right : null}
          onPick={pick}
        />
      }
    >
      <div className="parade-sums">
        <b className={turned ? '' : 'is-on'}>
          {rows} × {each} = {right}
        </b>
        <b className={turned ? 'is-on' : ''}>
          {each} × {rows} = {won ? right : '?'}
        </b>
      </div>
      <div
        className={`parade-board ${turned ? 'is-turned' : ''} ${helped ? 'is-helped' : ''}`}
        style={{ '--rows': rows, '--each': each } as CSSProperties}
      >
        {Array.from({ length: right }, (_, n) => (
          <img
            key={n}
            src={emojiUrl('cookie')}
            alt=""
            draggable={false}
            style={{ '--row': Math.floor(n / each), '--col': n % each } as CSSProperties}
          />
        ))}
      </div>
    </Street>
  )
}
