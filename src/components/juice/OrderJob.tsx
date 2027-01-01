/** From the least to the most: she taps the glasses one after the other, and then they stand like stairs. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import type { Order } from '../../games/juice'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { Bar } from './Bar'
import { NAP_MS } from './jobs'
import { Vessel } from './Vessel'

export function OrderJob({ task, ...round }: JobProps & { task: Order }) {
  const later = useLater()
  const { asleep, dozing, sleep, wake } = useNap()
  const [found, setFound] = useState<number[]>([])
  const [pointed, setPointed] = useState(false)
  const [wrong, setWrong] = useState<number | null>(null)
  const done = useRef(0)
  const { now, coaching, wait, settle, enjoy, slip, bar } = useJob({ ...task, asked: wake }, round, (say) => {
    void say(task.show, true)
    setWrong(null)
    wake()
    later(() => setPointed(true), 700)
  })
  const count = task.glasses.length
  const wanted = task.asks[found.length]
  const won = found.length === count

  const tap = (i: number) => {
    unlockAudio()
    const s = now.current
    const next = task.asks[done.current]
    if (s.busy || dozing() || found.includes(i) || (s.coaching && i !== next)) return void sfx.tap()
    if (i !== next) {
      setWrong(i)
      later(() => setWrong((was) => (was === i ? null : was)), 700)
      sleep(NAP_MS)
      void slip(task.why)
      return
    }
    done.current++
    setFound((was) => [...was, i])
    sfx.chime(done.current * 2)
    if (done.current < count) {
      if (!s.coaching) wait()
      return
    }
    settle()
    later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2600), 700)
  }

  return (
    <Bar bar={bar} text={task.text} guests={task.guests} glad={won} look={`is-pick of-${count}`}>
      <div className={`juice-line of-${count} ${asleep ? 'is-asleep' : ''}`}>
        {task.glasses.map((fill, i) => {
          const at = won ? found.indexOf(i) : i
          return (
            <button
              key={i}
              className={`juice-glass ${found.includes(i) ? 'is-found' : ''} ${won ? 'is-right' : ''} ${wrong === i ? 'is-wrong' : ''}`}
              style={{ left: `${((at + 0.5) / count) * 100}%` }}
              aria-label={`Glass ${i + 1}`}
              onClick={() => tap(i)}
            >
              {found.includes(i) && <span className="juice-plate">{found.indexOf(i) + 1}</span>}
              <Vessel shape="glass" layers={[{ juice: task.juice, fill }]} />
              {pointed && coaching && i === wanted && <Hand className="juice-hand" />}
            </button>
          )
        })}
      </div>
    </Bar>
  )
}
