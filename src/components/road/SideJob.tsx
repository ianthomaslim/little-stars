/** Cars from the left and from the right: which side does she stop first? */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { ROAD_SAYS, type Side, type SideTask } from '../../games/road'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob } from '../../lib/task'
import { HandIcon } from './RoadArt'
import { RoadButton, Street, Walkers, type RoadJobProps } from './Street'
import { LANE_FROM } from './traffic'
import { useCars } from './useCars'
import { useWalk } from './useWalk'

export function SideJob({ task, inside, ...round }: RoadJobProps & { task: SideTask }) {
  const later = useLater()
  const [stopped, setStopped] = useState<Side[]>([])
  const s = useRef<Side[]>([])
  const both = task.order.length > 1
  const comes = (side: Side) => both || task.order[0] === side
  const cars = useCars({ near: comes('right'), far: comes('left') }, { near: [task.cars.right], far: [task.cars.left] })
  const walk = useWalk(task.who.length)
  const { now, mood, coaching, say, settle, enjoy, slip, bar } = useJob(task, round, (say) => {
    void say(ROAD_SAYS[task.order[s.current.length]], true)
  })

  const stop = (side: Side) => {
    if (now.current.busy || s.current.includes(side)) return
    if (side !== task.order[s.current.length]) return now.current.coaching ? void sfx.tap() : void slip(ROAD_SAYS.other)
    s.current = [...s.current, side]
    setStopped(s.current)
    cars.hold({ [LANE_FROM[side]]: true })
    sfx.slate()
    if (s.current.length < task.order.length) {
      if (now.current.coaching) void say(ROAD_SAYS[task.order[s.current.length]], true)
      return
    }
    settle()
    const free = () => {
      if (!cars.traffic.free) return later(free, 150)
      walk.all(() => {
        cars.hold({ near: false, far: false })
        setStopped([])
        enjoy(`${yes(Math.random)} ${task.done}`)
      })
    }
    later(free, 500)
  }
  const paddle = (side: Side) => (
    <RoadButton
      look={`paddle is-${side}`}
      label={`Stop the ${side} side`}
      asleep={stopped.includes(side)}
      pointed={coaching && task.order[stopped.length] === side}
      onTap={() => stop(side)}
    >
      <HandIcon />
    </RoadButton>
  )
  return (
    <Street
      bar={bar}
      text={task.text}
      cars={cars}
      inside={mood === 'happy' ? [...inside, task.who[0]] : inside}
      arms={mood === 'no' ? 'stop' : now.current.busy ? 'go' : 'rest'}
      happy={mood === 'happy'}
      className="is-sides"
      walkers={<Walkers who={task.who} going={walk.going} />}
      front={stopped.map((side) => (
        <b key={side} className={`road-held on-${LANE_FROM[side]}`}>
          STOP
        </b>
      ))}
      tray={
        <>
          {paddle('left')}
          {paddle('right')}
        </>
      }
    />
  )
}
