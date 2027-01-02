/** Look right, look left, and look right again. And then: is it safe? */
import { useRef, useState } from 'react'
import { emojiUrl } from '../../data/emoji'
import { yes } from '../../games/phrases'
import { ROAD_SAYS, type LookTask, type Side } from '../../games/road'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob } from '../../lib/task'
import { Icon } from '../Icon'
import { hearIt } from './noises'
import { HandIcon, ManIcon } from './RoadArt'
import { RoadButton, Street, Walkers, type RoadJobProps } from './Street'
import { LANE_FROM } from './traffic'
import { useCars } from './useCars'
import { useWalk } from './useWalk'

const LOOK_MS = 2000
const FIRST = [ROAD_SAYS.first, ROAD_SAYS.then, ROAD_SAYS.again] as const

export function LookJob({ task, inside, ...round }: RoadJobProps & { task: LookTask }) {
  const later = useLater()
  const [step, setStep] = useState(0)
  const [pan, setPan] = useState<Side | null>(null)
  const s = useRef({ step: 0, looking: false })
  const cars = useCars({ near: false, far: false })
  const walk = useWalk(task.who.length)
  const { now, mood, coaching, say, settle, enjoy, slip, goOn, rest, wait, bar } = useJob(task, round, (say) => {
    void say(s.current.step < 3 ? FIRST[s.current.step] : task.comes ? ROAD_SAYS.comes : ROAD_SAYS.free, true)
  })

  const look = (side: Side) => {
    const at = s.current
    if (now.current.busy || at.looking || at.step > 2) return
    const { side: right, comes } = task.looks[at.step]
    if (side !== right) return now.current.coaching ? void sfx.tap() : void slip(FIRST[at.step])
    rest()
    at.looking = true
    setPan(side)
    sfx.swish()
    if (comes) later(() => hearIt(comes, later), 350)
    later(() => {
      at.looking = false
      at.step++
      setStep(at.step)
      setPan(null)
      sfx.tap()
      if (at.step === 3) {
        goOn(ROAD_SAYS.safe)
        void say(now.current.coaching ? (task.comes ? ROAD_SAYS.comes : ROAD_SAYS.free) : ROAD_SAYS.safe, true)
      } else if (now.current.coaching) void say(FIRST[at.step], true)
      wait()
    }, LOOK_MS)
  }
  const answer = (waits: boolean) => {
    if (now.current.busy || s.current.step < 3) return
    if (waits !== !!task.comes)
      return now.current.coaching ? void sfx.tap() : void slip(task.comes ? ROAD_SAYS.comes : ROAD_SAYS.free)
    settle()
    const walkers = () => walk.all(() => enjoy(`${yes(Math.random)} ${task.done}`))
    if (!task.comes) return walkers()
    const side = task.looks.find(({ comes }) => comes)!.side
    sfx.ding()
    cars.send(task.comes, LANE_FROM[side])
    const gone = () => {
      if (cars.traffic.near()) return later(gone, 200)
      void say(ROAD_SAYS.gone, true)
      later(walkers, 700)
    }
    later(gone, 900)
  }

  const asks = step === 3
  const seen = pan && task.looks[step]?.comes
  const arrow = (side: Side) => (
    <RoadButton
      look="arrow"
      label={side === 'left' ? 'Look left' : 'Look right'}
      pointed={coaching && !pan && task.looks[step]?.side === side}
      onTap={() => look(side)}
    >
      <i className={side === 'left' ? 'is-turned' : ''}>
        <Icon name="next" />
      </i>
    </RoadButton>
  )
  return (
    <Street
      bar={bar}
      text={asks && mood !== 'happy' ? ROAD_SAYS.safe : task.text}
      cars={cars}
      inside={mood === 'happy' ? [...inside, task.who[0]] : inside}
      arms={mood === 'no' ? 'stop' : mood === 'happy' ? 'go' : 'rest'}
      looks={pan ?? 'front'}
      happy={mood === 'happy'}
      pan={pan}
      walkers={<Walkers who={task.who} going={walk.going} />}
      front={
        seen && (
          <div className={`road-seen on-${LANE_FROM[pan]} ${step === 2 ? 'is-nearer' : ''}`}>
            <img src={emojiUrl(seen)} alt="" draggable={false} />
          </div>
        )
      }
      tray={
        asks ? (
          <>
            <RoadButton look="wait" label="Wait" pointed={coaching && !!task.comes} onTap={() => answer(true)}>
              <HandIcon />
            </RoadButton>
            <RoadButton look="walk" label="Walk" pointed={coaching && !task.comes} onTap={() => answer(false)}>
              <ManIcon walks />
            </RoadButton>
          </>
        ) : (
          <>
            {arrow('left')}
            <div className="road-steps" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <i key={i} className={i < step ? 'is-done' : ''} />
              ))}
            </div>
            {arrow('right')}
          </>
        )
      }
    />
  )
}
