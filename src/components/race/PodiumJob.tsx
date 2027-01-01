/** Three steps for the winners. They are called up one after the other, and not always from the first. */
import { useRef, useState } from 'react'
import { emojiUrl } from '../../data/emoji'
import { signOf, whoCame, type Podium } from '../../games/race'
import { sfx } from '../../lib/sfx'
import { useLater } from '../../lib/hooks'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { COUNT_MS, NAP_MS, SEEN_MS } from './jobs'
import { Lights, Scene } from './Scene'
import { straightSpot } from './spots'
import { Plate, Track, type Seat } from './Track'
import { useLaps } from './useLaps'

/** As the steps stand: the second on the left, the first in the middle. */
const STEPS = [1, 0, 2]

export function PodiumJob({ task, ...round }: JobProps & { task: Podium }) {
  const { order, phase, race, racing, look, flag } = useLaps(task)
  const later = useLater()
  const { dozing, sleep, wake } = useNap()
  const [found, setFound] = useState<number[]>([])
  const [counted, setCounted] = useState(-1)
  const [pointed, setPointed] = useState(false)
  const [told, setTold] = useState<number | null>(null)
  const done = useRef(0)
  const wanted = task.asks[found.length]
  const { now, coaching, say, wait, enjoy, slip, goOn, bar } = useJob(
    { ...task, before: race, asked: wake },
    round,
    (speak) => {
      const at = task.asks[done.current]
      void speak(`${task.show} ${whoCame(at)}`, true)
      setTold(null)
      wake()
      for (let place = 0; place <= at; place++) later(() => setCounted(place), 900 + place * COUNT_MS)
      later(() => setPointed(true), 900 + (at + 1) * COUNT_MS)
    },
  )

  const tap = (place: number, toot: () => void) => {
    const s = now.current
    const at = task.asks[done.current]
    if (s.busy || racing() || dozing() || found.includes(place) || (s.coaching && place !== at)) return toot()
    if (place !== at) {
      setTold(place)
      later(() => setTold((was) => (was === place ? null : was)), SEEN_MS)
      sleep(NAP_MS)
      void slip(`${task.came[place]} ${whoCame(at)}`)
      return
    }
    done.current++
    setFound((was) => [...was, place])
    setPointed(false)
    setCounted(-1)
    sfx.hop(4 - place * 2)
    if (done.current === task.asks.length) {
      enjoy(`${task.came[place]} ${task.done}`, 2800)
      return
    }
    const next = whoCame(task.asks[done.current])
    goOn(next, true)
    sleep(600)
    void say(`${task.came[place]} ${next}`)
    wait()
  }

  const all = found.length === task.asks.length
  const seats: Seat[] = order.map((driver, place) => ({
    who: task.drivers[driver],
    spot: straightSpot(place, task.drivers.length),
    className: [
      found.includes(place) ? 'is-found' : '',
      counted === place ? 'is-lit' : '',
      phase === 'lights' ? 'is-waiting' : '',
    ].join(' '),
    pointed: pointed && coaching && place === wanted,
    sign:
      found.includes(place) || told === place || (coaching && counted >= place) ? (
        <Plate look={found.includes(place) ? 'is-right' : ''}>{signOf(place + 1)}</Plate>
      ) : null,
    onTap: (toot) => tap(place, toot),
  }))

  return (
    <Scene
      bar={bar}
      text={all ? task.text : whoCame(wanted)}
      racing={racing}
      stage={
        <Track seats={seats} look={look} flag={flag} size={[30, 42]}>
          <Lights phase={phase} />
        </Track>
      }
    >
      <div className={`race-podium ${all ? 'is-full' : ''}`}>
        {STEPS.map((step) => (
          <div
            key={step}
            className={`podium-step step-${step + 1} ${!all && !racing() && step === wanted ? 'is-next' : ''}`}
          >
            {found.includes(step) ? (
              <img className="podium-who" src={emojiUrl(task.drivers[step])} alt="" draggable={false} />
            ) : (
              <span className="podium-who is-empty" />
            )}
            <b>{signOf(step + 1)}</b>
          </div>
        ))}
      </div>
    </Scene>
  )
}
