/** Coin after coin goes into the slot, and the machine counts along. Too much, and it gives everything back. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { BACK, FOOD, nextFor, PRIZES, sayMoney, sumOf, TOO_MUCH, type Pay } from '../../games/snacks'
import { useLater } from '../../lib/hooks'
import { shuffle } from '../../lib/random'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { Dropped, Machine, Shelf } from './Machine'
import { MoneyArt } from './MoneyArt'
import { Room } from './Room'
import { useFlight, useVend } from './vend'

/** The money that is too much lies in there for a moment before it comes back. */
const RETURN_MS = 1100

export function PayJob({ task, ...round }: JobProps & { task: Pay }) {
  const later = useLater()
  const { slot, send } = useFlight()
  const { stage, vend } = useVend()
  const tray = useRef<HTMLDivElement>(null)
  const [put, setPut] = useState<number[]>([])
  const [pointing, setPointing] = useState(false)
  const [cross, setCross] = useState(false)
  const s = useRef({ put: [] as number[], returning: false })
  const [window] = useState(() => {
    const pool = (PRIZES as readonly string[]).includes(task.snack) ? PRIZES : FOOD
    const others = shuffle(
      Math.random,
      pool.filter((one) => one !== task.snack),
    ).slice(0, 3)
    return shuffle(Math.random, [task.snack, ...others])
  })

  const inside = (at: readonly number[]) => task.start + sumOf(at.map((i) => task.purse[i]))
  const rest = (at: readonly number[]) => task.purse.filter((_, i) => !at.includes(i))
  const set = (at: number[]) => {
    s.current.put = at
    setPut(at)
  }
  const giveBack = () => {
    for (const i of s.current.put) {
      const button = tray.current?.children[i]
      if (button) send(button, true)
    }
    sfx.clink(0.8)
    set([])
  }

  const { now, coaching, say, wait, settle, enjoy, slip, bar } = useJob(
    { ...task, before: (speak) => speak(task.wish, true) },
    round,
    (speak) => {
      void speak(task.show, true)
      // With what is left in the purse it cannot be paid any more: she starts afresh.
      if (nextFor(task.price - inside(s.current.put), rest(s.current.put)) === null) giveBack()
      setPointing(true)
    },
  )

  const next = coaching ? nextFor(task.price - inside(put), rest(put)) : null
  const wanted = next === null ? -1 : task.purse.findIndex((one, i) => one === next && !put.includes(i))

  const tap = (i: number, button: Element) => {
    unlockAudio()
    const at = s.current
    if (now.current.busy || at.returning || at.put.includes(i)) return
    if (now.current.coaching && task.purse[i] !== nextFor(task.price - inside(at.put), rest(at.put)))
      return void sfx.tap()
    send(button)
    sfx.clink(1)
    const all = [...at.put, i]
    set(all)
    const sum = inside(all)
    if (sum < task.price) {
      void say(`${sayMoney(sum)}.`, true)
      if (!now.current.coaching) wait()
      return
    }
    if (sum > task.price) {
      at.returning = true
      setCross(true)
      void slip(TOO_MUCH, sfx.boing)
      later(() => {
        at.returning = false
        setCross(false)
        giveBack()
      }, RETURN_MS)
      return
    }
    settle()
    setPointing(false)
    later(() => vend(() => enjoy(`${yes(Math.random)} ${task.done}`, 2400)), 350)
  }
  const back = () => {
    unlockAudio()
    if (now.current.busy || s.current.returning || s.current.put.length === 0) return
    giveBack()
    void say(BACK, true)
    wait()
  }

  return (
    <Room
      bar={bar}
      text={task.text}
      guest={task.guest}
      wish={task.snack}
      eats={stage === 'eaten' ? task.snack : null}
      tray={
        <div ref={tray} className={`snack-purse of-${task.purse.length}`} role="group" aria-label="Your money">
          {task.purse.map((money, i) => (
            <button
              key={i}
              className={`snack-money ${put.includes(i) ? 'is-gone' : ''}`}
              aria-label={sayMoney(money)}
              disabled={put.includes(i)}
              onClick={(event) => tap(i, event.currentTarget)}
            >
              <MoneyArt money={money} />
              {pointing && i === wanted && <Hand className="snack-hand" />}
            </button>
          ))}
        </div>
      }
    >
      <Machine
        price={task.price}
        inside={inside(put)}
        glad={stage !== 'in'}
        cross={cross}
        slot={slot}
        onBack={put.length > 0 && stage === 'in' && !cross ? back : undefined}
        out={stage === 'out' && <Dropped snack={task.snack} />}
      >
        {window.map((one) => (
          <Shelf
            key={one}
            snack={one}
            price={one === task.snack ? task.price : undefined}
            look={one !== task.snack ? 'is-other' : stage === 'in' ? 'is-wanted' : 'is-empty'}
          />
        ))}
      </Machine>
    </Room>
  )
}
