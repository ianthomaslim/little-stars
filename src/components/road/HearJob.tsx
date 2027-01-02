/** Fog on the road: nothing is to be seen, but she can hear whether something is coming. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { ROAD_SAYS, type HearTask } from '../../games/road'
import { useAlive, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob } from '../../lib/task'
import { Icon } from '../Icon'
import { hearIt } from './noises'
import { HandIcon, ManIcon } from './RoadArt'
import { RoadButton, Street, Walkers, type RoadJobProps } from './Street'
import { useCars } from './useCars'
import { useWalk } from './useWalk'

const SOUND_MS = 2100

export function HearJob({ task, inside, ...round }: RoadJobProps & { task: HearTask }) {
  const later = useLater()
  const alive = useAlive()
  /** She knows it: nothing more is heard from the fog. */
  const over = useRef(false)
  const [fog, setFog] = useState(true)
  const [rings, setRings] = useState(0)
  const [heard, setHeard] = useState(false)
  const cars = useCars({ near: false, far: false })
  const walk = useWalk(task.who.length)
  function listen() {
    if (over.current || !alive()) return
    setRings((n) => n + 1)
    hearIt(task.sound, later)
    later(() => setHeard(true), SOUND_MS)
  }
  const { now, mood, coaching, settle, enjoy, slip, bar } = useJob(
    { ...task, asked: () => listen(), always: true },
    round,
    (say) => {
      void say(task.show, true).then(listen)
    },
  )

  const answer = (waits: boolean) => {
    if (now.current.busy || !heard) return
    if (waits !== !!task.comes) {
      if (now.current.coaching) return void sfx.tap()
      return void slip(task.comes ? ROAD_SAYS.heard : ROAD_SAYS.unheard).then(listen)
    }
    settle()
    over.current = true
    setFog(false)
    const walkers = () => walk.all(() => enjoy(`${yes(Math.random)} ${task.done}`))
    if (!task.comes) return later(walkers, 800)
    hearIt(task.comes, later)
    later(() => cars.send(task.comes!, Math.random() < 0.5 ? 'near' : 'far'), 500)
    const gone = () => (cars.traffic.near() ? later(gone, 200) : walkers())
    later(gone, 1500)
  }

  return (
    <Street
      bar={bar}
      text={task.text}
      cars={cars}
      inside={mood === 'happy' ? [...inside, task.who[0]] : inside}
      arms={mood === 'no' ? 'stop' : mood === 'happy' ? 'go' : 'rest'}
      happy={mood === 'happy'}
      className={fog ? 'has-fog' : ''}
      walkers={<Walkers who={task.who} going={walk.going} />}
      front={
        <>
          <i className="road-fog" />
          {rings > 0 && fog && <i key={rings} className="road-rings" />}
        </>
      }
      tray={
        <>
          <RoadButton
            look="wait"
            label="Wait"
            asleep={!heard}
            pointed={coaching && heard && !!task.comes}
            onTap={() => answer(true)}
          >
            <HandIcon />
          </RoadButton>
          <RoadButton look="ear" label="Listen again" onTap={listen}>
            <Icon name="speaker" />
          </RoadButton>
          <RoadButton
            look="walk"
            label="Walk"
            asleep={!heard}
            pointed={coaching && heard && !task.comes}
            onTap={() => answer(false)}
          >
            <ManIcon walks />
          </RoadButton>
        </>
      }
    />
  )
}
