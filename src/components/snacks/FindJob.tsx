/** Coins on the table. Which one is meant? It goes into the slot, and something drops. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { FOOD, sayMoney, type Find } from '../../games/snacks'
import { useLater } from '../../lib/hooks'
import { shuffle } from '../../lib/random'
import { unlockAudio, sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Hand } from '../Hand'
import { Dropped, Machine, Shelf } from './Machine'
import { MoneyArt } from './MoneyArt'
import { Room } from './Room'
import { useFlight, useVend } from './vend'

export function FindJob({ task, ...round }: JobProps & { task: Find }) {
  const later = useLater()
  const choice = useChoice()
  const { slot, send } = useFlight()
  const { stage, vend } = useVend()
  const buttons = useRef<HTMLDivElement>(null)
  const [window] = useState(() =>
    shuffle(Math.random, [
      task.snack,
      ...shuffle(
        Math.random,
        FOOD.filter((one) => one !== task.snack),
      ).slice(0, 3),
    ]),
  )
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 900)
  })
  const { won, wrong, pointed } = choice
  const tap = (i: number) => {
    unlockAudio()
    choice.answer(
      i,
      task.right,
      now.current,
      () => {
        settle()
        const button = buttons.current?.children[i]
        if (button) send(button)
        sfx.clink(1)
        later(() => vend(() => enjoy(`${yes(Math.random)} ${task.done}`, 2400)), 400)
      },
      () => void slip(task.why[i]),
    )
  }
  return (
    <Room
      bar={bar}
      text={task.text}
      guest={task.guest}
      wish={task.snack}
      eats={stage === 'eaten' ? task.snack : null}
      tray={
        <div ref={buttons} className={`snack-purse is-table ${choice.asleep ? 'is-asleep' : ''}`}>
          {task.coins.map((money, i) => (
            <button
              key={money}
              className={`snack-money ${won ? (i === task.right ? 'is-gone' : 'is-left') : ''} ${wrong === i ? 'is-wrong' : ''}`}
              aria-label={sayMoney(money)}
              onClick={() => tap(i)}
            >
              <MoneyArt money={money} />
              {pointed && coaching && i === task.right && <Hand className="snack-hand" />}
            </button>
          ))}
        </div>
      }
    >
      <Machine
        inside={won ? task.coins[task.right] : null}
        glad={stage !== 'in'}
        slot={slot}
        out={stage === 'out' && <Dropped snack={task.snack} />}
      >
        {window.map((one) => (
          <Shelf
            key={one}
            snack={one}
            look={one !== task.snack ? 'is-other' : stage === 'in' ? 'is-wanted' : 'is-empty'}
          />
        ))}
      </Machine>
    </Room>
  )
}
