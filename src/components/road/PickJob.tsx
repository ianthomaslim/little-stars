/** Where is a good place to cross? And which sign is it? Three pictures, and one of them is right. */
import { yes } from '../../games/phrases'
import { type PickTask, type SignId, type SpotId } from '../../games/road'
import { useLater } from '../../lib/hooks'
import { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { useChoice } from '../juice/useChoice'
import { SignArt } from './RoadArt'
import { SpotArt } from './SpotArt'
import { Street, Walkers, type RoadJobProps } from './Street'
import { useCars } from './useCars'
import { useWalk } from './useWalk'
import { unlockAudio } from '../../lib/sfx'

export function PickJob({ task, inside, ...round }: RoadJobProps & { task: PickTask }) {
  const later = useLater()
  const choice = useChoice()
  const cars = useCars({ near: true, far: true })
  const walk = useWalk(task.who.length)
  const { now, mood, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 1500)
  })
  const tap = (i: number) =>
    choice.answer(
      i,
      task.right,
      now.current,
      () => {
        settle()
        cars.hold({ near: true, far: true })
        const free = () => {
          if (!cars.traffic.free) return later(free, 150)
          walk.all(() => cars.hold({ near: false, far: false }))
          enjoy(`${yes(Math.random)} ${task.done}`, 3400)
        }
        later(free, 300)
      },
      () => void slip(task.why[i]),
    )
  return (
    <Street
      bar={bar}
      text={task.text}
      cars={cars}
      inside={mood === 'happy' ? [...inside, task.who[0]] : inside}
      arms={mood === 'no' ? 'stop' : choice.won ? 'go' : 'rest'}
      happy={mood === 'happy'}
      className="is-pick"
      walkers={<Walkers who={task.who} going={walk.going} />}
      tray={
        <div className={`road-cards ${choice.asleep ? 'is-asleep' : ''}`}>
          {task.choices.map((id, i) => (
            <button
              key={id}
              className={`road-card ${choice.won ? (i === task.right ? 'is-right' : 'is-left') : ''} ${choice.wrong === i ? 'is-no' : ''}`}
              aria-label={id}
              aria-disabled={choice.asleep}
              onClick={() => {
                unlockAudio()
                tap(i)
              }}
            >
              {task.of === 'sign' ? <SignArt id={id as SignId} /> : <SpotArt id={id as SpotId} />}
              {choice.pointed && coaching && i === task.right && <Hand className="road-points" />}
            </button>
          ))}
        </div>
      }
    />
  )
}
