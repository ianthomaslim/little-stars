/** So many may walk, and no more: every tap is one child, and then the sign goes up. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { ROAD_SAYS, tooMany, type CountTask } from '../../games/road'
import { useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob } from '../../lib/task'
import { HandIcon, ManIcon } from './RoadArt'
import { RoadButton, Street, Walkers, type RoadJobProps } from './Street'
import { useCars } from './useCars'
import { useWalk, WALK_MS } from './useWalk'

/** One finger that bounces is not two taps. Tapping fast is fine: every tap is one child. */
const NEXT_MS = 140

export function CountJob({ task, inside, ...round }: RoadJobProps & { task: CountTask }) {
  const later = useLater()
  const [sent, setSent] = useState(0)
  const [shown, setShown] = useState<number | null>(null)
  const s = useRef({ sent: 0, dozing: false })
  const cars = useCars({ near: true, far: true })
  const walk = useWalk(task.who.length)
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, bar } = useJob(task, round, (say) => {
    back()
    void say(task.show, true)
  })
  // The cars stand already: she can begin at once.
  useMount(() => cars.hold({ near: true, far: true }))
  function back() {
    s.current.sent = 0
    setSent(0)
    setShown(null)
    walk.back()
  }
  const go = () => {
    const at = s.current
    if (now.current.busy || at.dozing || at.sent >= task.who.length) return
    if (now.current.coaching && at.sent === task.many) return void sfx.tap()
    rest()
    at.dozing = true
    later(() => (at.dozing = false), NEXT_MS)
    walk.one(at.sent)
    at.sent++
    setSent(at.sent)
    setShown(at.sent)
    void say(String(at.sent), true)
    if (now.current.coaching && at.sent === task.many) later(() => void say(ROAD_SAYS.stop, true), 700)
    wait()
  }
  const stop = () => {
    const at = s.current
    if (now.current.busy) return
    if (at.sent !== task.many) {
      if (now.current.coaching) return void sfx.tap()
      const why = tooMany(at.sent, task.many)
      // Too few: they can still go on. Too many: everybody comes back, and it begins again.
      if (at.sent > task.many) later(back, 1500)
      return void slip(why)
    }
    settle()
    later(() => {
      cars.hold({ near: false, far: false })
      enjoy(`${yes(Math.random)} ${task.done}`)
    }, WALK_MS * 0.8)
  }

  const full = sent === task.many
  return (
    <Street
      bar={bar}
      text={task.text}
      cars={cars}
      inside={mood === 'happy' ? [...inside, task.who[0]] : inside}
      arms={now.current.busy || mood === 'no' ? 'stop' : sent ? 'go' : 'rest'}
      happy={mood === 'happy'}
      walkers={<Walkers who={task.who} going={walk.going} row />}
      front={
        shown && (
          <b key={shown} className="road-number">
            {shown}
          </b>
        )
      }
      tray={
        <>
          <RoadButton look="walk" label="One walks" pointed={coaching && !full} onTap={go}>
            <ManIcon walks />
          </RoadButton>
          <RoadButton look="wait" label="Stop" pointed={coaching && full} onTap={stop}>
            <HandIcon />
          </RoadButton>
        </>
      }
    />
  )
}
