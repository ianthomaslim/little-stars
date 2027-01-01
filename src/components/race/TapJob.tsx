/** One kart is the answer: who came third, who is right behind the pig, the seventh of ten. */
import { useState } from 'react'
import { emojiUrl } from '../../data/emoji'
import { yes } from '../../games/phrases'
import { signOf, type Tap } from '../../games/race'
import { sfx } from '../../lib/sfx'
import { useLater } from '../../lib/hooks'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { COUNT_MS, NAP_MS, SEEN_MS } from './jobs'
import { Lights, Scene } from './Scene'
import { straightSpot } from './spots'
import { Plate, Track, type Seat } from './Track'
import { useLaps } from './useLaps'

export function TapJob({ task, ...round }: JobProps & { task: Tap }) {
  const { order, phase, race, racing, look, flag } = useLaps(task)
  const later = useLater()
  const { dozing, sleep, wake } = useNap()
  /** How far the counting has come, when it is done together. */
  const [counted, setCounted] = useState(-1)
  const [pointed, setPointed] = useState(false)
  const [told, setTold] = useState<number | null>(null)
  const [won, setWon] = useState(false)
  const count = task.drivers.length
  const last = task.key === 'race:place-last'
  const { now, coaching, enjoy, slip, bar } = useJob({ ...task, before: race, asked: wake }, round, (say) => {
    void say(task.show, true)
    setTold(null)
    wake()
    if (task.about.length > 0 || last) return setPointed(true)
    for (let place = 0; place <= task.right; place++) later(() => setCounted(place), 250 + place * COUNT_MS)
    later(() => setPointed(true), 250 + (task.right + 1) * COUNT_MS)
  })

  const tap = (place: number, toot: () => void) => {
    const s = now.current
    if (s.busy || racing() || dozing() || (s.coaching && place !== task.right)) return toot()
    if (place === task.right) {
      setWon(true)
      setPointed(false)
      if (task.prize) sfx.star()
      enjoy(`${yes(Math.random)} ${task.done}`, 2400)
      return
    }
    setTold(place)
    later(() => setTold((was) => (was === place ? null : was)), SEEN_MS)
    sleep(NAP_MS)
    void slip(task.why[place])
  }

  const signs = won && task.about.length === 0
  const seats: Seat[] = order.map((driver, place) => ({
    who: task.drivers[driver],
    spot: straightSpot(place, count),
    className: [
      task.about.includes(place) && !racing() ? 'is-about' : '',
      won && place === task.right ? 'is-glad' : '',
      counted === place && !won ? 'is-lit' : '',
      phase === 'lights' ? 'is-waiting' : '',
    ].join(' '),
    pointed: pointed && coaching && place === task.right,
    sign:
      won && place === task.right && task.prize ? (
        <img className="race-prize" src={emojiUrl(task.prize)} alt="" draggable={false} />
      ) : (signs && place <= task.right) || (counted >= place && !won) || told === place ? (
        <Plate look={place === task.right && won ? 'is-right' : ''}>{signOf(place + 1)}</Plate>
      ) : null,
    onTap: (toot) => tap(place, toot),
  }))

  return (
    <Scene
      bar={bar}
      text={task.text}
      racing={racing}
      look={`is-${task.road}`}
      stage={
        <Track
          seats={seats}
          look={`${look} ${won ? 'is-won' : ''}`}
          road={task.road}
          flag={flag}
          size={task.road === 'bends' ? [21, 27] : count > 4 ? [26, 38] : [32, 42]}
        >
          <Lights phase={phase} />
        </Track>
      }
    />
  )
}
