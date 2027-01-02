/** One pupil, and one way through the school: a room, or two or three of them one after the other. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { ROOMS, thisIs, type TourTask } from '../../games/tour'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { TopBar } from '../TopBar'
import { arrive } from './arrive'
import { PlanStrip } from './PlanStrip'
import { School, type Settled } from './School'
import { useTrip } from './useTrip'

const SHAKE_MS = 700
/** So long they look around in a room before they go on. */
const STAY_MS = 900

type Props = JobProps & { task: TourTask; settled: readonly Settled[]; onSettled: (one: Settled) => void }

export function TourJob({ task, settled, onSettled, ...round }: Props) {
  const later = useLater()
  const [done, setDone] = useState(0)
  const [open, setOpen] = useState<number[]>([])
  const [lit, setLit] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number | null>(null)
  const s = useRef({ done: 0, walking: false })
  const { at, go } = useTrip(task.from)
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, bar } = useJob(task, round, (say) => {
    void say(task.show, true)
  })

  const tap = (cell: number) => {
    const here = s.current
    if (now.current.busy || here.walking) return
    if (cell !== task.stops[here.done]) {
      if (now.current.coaching) return void sfx.tap()
      setWrong(cell)
      later(() => setWrong((was) => (was === cell ? null : was)), SHAKE_MS)
      return void slip(task.why ?? thisIs(task.rooms[cell]))
    }
    const last = here.done + 1 === task.stops.length
    here.walking = true
    if (last) settle()
    else rest()
    sfx.pop()
    go(cell, () => {
      const room = task.rooms[cell]
      here.walking = false
      here.done++
      setDone(here.done)
      setOpen((was) => [...was, cell])
      setLit(cell)
      arrive[room]()
      if (last) {
        enjoy(`${yes(Math.random)} ${task.done}`)
        later(() => onSettled({ who: task.who, cell }), 2200)
        return
      }
      void say(ROOMS[room].there, true)
      later(() => setLit((was) => (was === cell ? null : was)), STAY_MS * 2)
      wait()
    })
  }

  return (
    <div className="screen tour">
      <TopBar prompt={task.text} {...bar} />
      <main className="tour-main">
        <PlanStrip task={task} done={done} coaching={coaching} />
        <School
          rooms={task.rooms}
          settled={settled}
          who={task.who}
          trip={at}
          happy={mood === 'happy'}
          closed={task.closed}
          open={open}
          lit={lit}
          wrong={wrong}
          pointed={coaching && !at.walks && !at.rides && done < task.stops.length ? task.stops[done] : null}
          onRoom={tap}
        />
      </main>
    </div>
  )
}
