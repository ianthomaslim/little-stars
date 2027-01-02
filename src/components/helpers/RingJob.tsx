/** Three things have happened: for which one do we ring 112? And then she rings it, on a big telephone. */
import { useState } from 'react'
import { DIAL, GROWN_UP, WHEN, type Ring } from '../../games/helpers'
import { yes } from '../../games/phrases'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { useChoice } from '../juice/useChoice'
import { Cards } from './Cards'
import { Car, Town } from './Street'
import { useDrive } from './useDrive'

const NUMBER = '112'
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '']
/** Each of the three is shown for so long after it has been told. */
const BREATH_MS = 250

export function RingJob({ task, ...round }: JobProps & { task: Ring }) {
  const { cases, right } = task
  const choice = useChoice()
  const { spot, later, drive } = useDrive()
  const [lit, setLit] = useState<number | null>(null)
  const [dialled, setDialled] = useState('')
  const [called, setCalled] = useState(false)
  const { now, coaching, say, settle, enjoy, slip, goOn, bar } = useJob(
    {
      ...task,
      // First all three are told, one after the other, and then the question.
      before: async (tell) => {
        for (const [i, one] of cases.entries()) {
          setLit(i)
          if (!(await tell(one.say, true)) || now.current.coaching) break
          await new Promise((resolve) => setTimeout(resolve, BREATH_MS))
        }
        setLit(null)
      },
      asked: choice.wake,
    },
    round,
    (tell) => {
      setLit(null)
      void tell(choice.won ? DIAL : task.show, true)
      choice.clear()
      if (!choice.won) later(choice.point, 900)
    },
  )
  const tap = (i: number) =>
    choice.answer(
      i,
      right,
      now.current,
      () => {
        sfx.pop()
        goOn(DIAL, true)
        void say(`${yes(Math.random)} ${DIAL}`, true)
      },
      () => void slip(`${cases[i].say} ${GROWN_UP} ${WHEN}`),
    )
  const press = (key: string) => {
    unlockAudio()
    if (!choice.won || now.current.busy || called) return void sfx.tap()
    if (key !== NUMBER[dialled.length]) {
      sfx.wrong()
      void say(DIAL, true)
      return
    }
    sfx.beep()
    const next = dialled + key
    setDialled(next)
    if (next !== NUMBER) return
    settle()
    later(() => {
      setCalled(true)
      drive(task.sent, { at: 50 }, () => enjoy(task.done, 2600))
    }, 500)
  }
  return (
    <Town
      bar={bar}
      text={choice.won ? DIAL : task.text}
      look={`is-ring ${choice.won ? 'is-dialling' : ''} ${called ? 'is-called' : ''}`}
      tray={
        choice.won ? undefined : (
          <Cards
            look="is-pairs"
            cards={cases.map(({ pics, say: words }) => ({ pics, label: words }))}
            asleep={choice.asleep}
            lit={lit}
            wrong={choice.wrong}
            pointed={choice.pointed && coaching ? right : null}
            onPick={tap}
          />
        )
      }
    >
      <div className="helper-phone" aria-hidden={!choice.won}>
        <output>{dialled.split('').join(' ')}</output>
        <div>
          {KEYS.map((key, i) => {
            if (!key) return <i key={i} />
            // Until the number is asked for it is only the picture of a telephone.
            if (!choice.won) return <b key={i}>{key}</b>
            return (
              <button key={i} onClick={() => press(key)} aria-label={`Key ${key}`}>
                {key}
                {!called && dialled.length < 3 && key === NUMBER[dialled.length] && <Hand className="helper-hand" />}
              </button>
            )
          })}
        </div>
      </div>
      {called && <Car who={task.sent} spot={spot} />}
    </Town>
  )
}
