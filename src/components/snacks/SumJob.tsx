/** Three amounts to choose from: how much are these coins, how much are both things together, how much comes back? */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import { sumOf, writeMoney, type Both, type Change, type Count, type Money } from '../../games/snacks'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Dropped, Machine, Shelf } from './Machine'
import { MoneyArt } from './MoneyArt'
import { Amounts, Room } from './Room'
import { useVend } from './vend'

/** One coin after the other rolls out. */
const ROLL_MS = 260

export function SumJob({ task, ...round }: JobProps & { task: Count | Both | Change }) {
  const later = useLater()
  const choice = useChoice()
  const { stage, vend } = useVend()
  /** As a help the coins lie in order, and each has the sum up to it. */
  const [helped, setHelped] = useState(false)
  const [rolled, setRolled] = useState(0)
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    setHelped(true)
    later(choice.point, task.kind === 'count' ? 2600 : 1600)
  })
  const { won, wrong, pointed } = choice
  const back: Money[] = task.kind === 'change' ? task.back : []

  const pick = (amount: number) =>
    choice.answer(
      amount,
      task.right,
      now.current,
      () => {
        settle()
        setHelped(true)
        back.forEach((_, i) =>
          later(
            () => {
              setRolled(i + 1)
              sfx.clink(0.9)
            },
            200 + i * ROLL_MS,
          ),
        )
        later(
          () => vend(() => enjoy(`${yes(Math.random)} ${task.done}`, 2600)),
          back.length === 0 ? 200 : 700 + back.length * ROLL_MS,
        )
      },
      () => {
        setHelped(true)
        void slip(task.hint)
      },
    )

  return (
    <Room
      bar={bar}
      text={task.text}
      look={`is-${task.kind}`}
      guest={task.guest}
      wish={task.kind === 'count' ? task.snack : null}
      eats={stage === 'eaten' ? task.snack : null}
      tray={
        <Amounts
          asleep={choice.asleep}
          choices={task.choices}
          right={won ? task.right : null}
          wrong={wrong}
          pointed={pointed && coaching ? task.right : null}
          onPick={pick}
        />
      }
    >
      <Machine
        price={task.kind === 'change' ? task.price : null}
        inside={task.kind === 'change' ? task.paid : won ? task.right : null}
        glad={stage !== 'in'}
        out={
          stage === 'out' ? (
            <Dropped snack={task.snack} />
          ) : (
            back.length > 0 && (
              <span className="snack-rolled">
                {back.slice(0, rolled).map((money, i) => (
                  <MoneyArt key={i} money={money} />
                ))}
              </span>
            )
          )
        }
      >
        {task.kind === 'count' && <Coins coins={task.coins} sums={helped} />}
        {task.kind === 'both' &&
          task.tags.map(({ snack, price }) => (
            <Shelf key={snack} snack={snack} price={price} look={stage !== 'in' ? 'is-empty' : 'is-wanted'} />
          ))}
        {task.kind === 'change' && (
          <>
            <Shelf snack={task.snack} price={task.price} look={stage !== 'in' ? 'is-empty' : 'is-wanted'} />
            <span className="snack-paid">
              <MoneyArt money={task.paid} />
            </span>
            {helped && !won && <From from={task.price} to={task.paid} />}
          </>
        )}
      </Machine>
    </Room>
  )
}

/** Her coins in the window of the machine. */
function Coins({ coins, sums }: { coins: readonly Money[]; sums: boolean }) {
  const order = sums ? [...coins].sort((a, b) => b - a) : coins
  return (
    <span className={`snack-coins of-${coins.length}`}>
      {order.map((money, i) => (
        <span key={`${sums}-${i}`}>
          {sums && <b>{writeMoney(sumOf(order.slice(0, i + 1)))}</b>}
          <MoneyArt money={money} />
        </span>
      ))}
    </span>
  )
}

/** Counting on, step by step, from the price to what was paid. */
function From({ from, to }: { from: number; to: number }) {
  const step = to > 100 ? 100 : 10
  const stops = Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step)
  return (
    <span className="snack-steps">
      {stops.map((stop) => (
        <b key={stop}>{writeMoney(stop)}</b>
      ))}
    </span>
  )
}
