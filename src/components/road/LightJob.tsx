/** The red man and the green one: she waits, and then they walk. Sometimes there is a button, and sometimes a siren. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { ROAD_SAYS, SIRENS, type LightTask } from '../../games/road'
import { useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob } from '../../lib/task'
import { hearIt, tickGreen, tickRed } from './noises'
import { ManIcon, ManLight } from './RoadArt'
import { RoadButton, Street, Walkers, type RoadJobProps } from './Street'
import { useCars } from './useCars'
import { useWalk } from './useWalk'

/** When nobody listens to the end, the light changes all the same. */
const BEGIN_MS = 5200
const TICK_MS = 700
/** So long after the siren is heard, the car is there. */
const SIREN_MS = 1500

export function LightJob({ task, inside, ...round }: RoadJobProps & { task: LightTask }) {
  const later = useLater()
  const [green, setGreen] = useState(false)
  const [count, setCount] = useState<number | null>(null)
  const [pressed, setPressed] = useState(false)
  const [urgent, setUrgent] = useState(false)
  const s = useRef({ begun: false, pressed: false, green: false, urgent: false })
  // The far lane is left free for somebody in a hurry.
  const cars = useCars({ near: true, far: !task.siren }, {}, SIRENS)
  const walk = useWalk(task.who.length)
  const { now, mood, coaching, settle, enjoy, slip, rest, wait, bar } = useJob(
    { ...task, asked: () => begin() },
    round,
    (say) => {
      void say(task.show, true)
      begin()
    },
  )
  useMount(() => later(() => begin(), BEGIN_MS))

  function begin() {
    if (s.current.begun || (task.press && !s.current.pressed)) return
    s.current.begun = true
    if (task.press) {
      const seconds = Math.round(task.redMs / 1000)
      for (let n = seconds; n > 0; n--)
        later(
          () => {
            setCount(n)
            tickRed()
          },
          (seconds - n) * 1000,
        )
    }
    later(() => cars.hold({ near: true, far: !task.siren }), task.redMs - 900)
    later(turn, task.redMs)
  }
  /** The light turns green when the cars stand, and not before. */
  function turn() {
    if (!cars.traffic.cars.every(({ v, lane }) => v < 1 || lane !== 'near') || !clear()) return later(turn, 150)
    setCount(null)
    if (task.siren) hurry(task.siren)
    s.current.green = true
    setGreen(true)
    tick()
    rest()
    wait()
  }
  const clear = () => cars.traffic.free
  function tick() {
    if (!s.current.green || now.current.busy) return
    tickGreen()
    later(tick, TICK_MS)
  }
  function hurry(kind: NonNullable<LightTask['siren']>) {
    s.current.urgent = true
    setUrgent(true)
    hearIt(kind, later)
    later(() => cars.send(kind, 'far'), SIREN_MS)
    later(passed, SIREN_MS + 600)
  }
  function passed() {
    if (cars.traffic.near(SIRENS)) return later(passed, 200)
    s.current.urgent = false
    setUrgent(false)
  }

  const press = () => {
    if (now.current.busy || s.current.pressed) return
    sfx.clink(1)
    s.current.pressed = true
    setPressed(true)
    begin()
  }
  const go = () => {
    if (now.current.busy) return
    const why =
      task.press && !s.current.pressed
        ? ROAD_SAYS.press
        : !s.current.green
          ? ROAD_SAYS.red
          : s.current.urgent
            ? ROAD_SAYS.siren
            : null
    if (why) return now.current.coaching ? void sfx.tap() : void slip(why)
    settle()
    walk.all(() => {
      cars.hold({ near: false, far: false })
      enjoy(`${yes(Math.random)} ${task.done}`)
      s.current.green = false
      setGreen(false)
    })
  }

  const ready = green && !urgent
  return (
    <Street
      bar={bar}
      text={task.text}
      cars={cars}
      inside={mood === 'happy' ? [...inside, task.who[0]] : inside}
      arms={mood === 'no' ? 'stop' : ready ? 'go' : 'rest'}
      happy={mood === 'happy'}
      className={urgent ? 'is-urgent' : ''}
      walkers={<Walkers who={task.who} going={walk.going} />}
      front={<ManLight green={green} count={count} />}
      tray={
        <>
          {task.press && (
            <RoadButton
              look="press"
              label="Press the button"
              asleep={pressed}
              pointed={coaching && !pressed}
              onTap={press}
            >
              <i className="road-press" />
            </RoadButton>
          )}
          <RoadButton look="walk" label="Walk" pointed={coaching && ready} onTap={go}>
            <ManIcon walks />
          </RoadButton>
        </>
      }
    />
  )
}
