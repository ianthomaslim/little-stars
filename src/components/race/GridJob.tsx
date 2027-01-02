/** Clues on cards, and the karts are put in a row at the start, from the front to the back. */
import { useRef, useState } from 'react'
import { emojiName, emojiUrl } from '../../data/emoji'
import { signOf, whoIs, type Grid } from '../../games/race'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { NAP_MS } from './jobs'
import { KartArt } from './Kart'
import { Scene } from './Scene'
import { straightSpot } from './spots'
import { Track, type Seat } from './Track'

export function GridJob({ task, ...round }: JobProps & { task: Grid }) {
  const { asleep, dozing, sleep, wake } = useNap()
  const [placed, setPlaced] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const [read, setRead] = useState<number | null>(null)
  const done = useRef(0)
  const count = task.drivers.length
  const over = placed === count
  const { now, coaching, say, wait, later, enjoy, slip, goOn, bar } = useJob(
    { ...task, asked: wake },
    round,
    (speak) => {
      setWrong(null)
      wake()
      void speak(`${whoIs(done.current)} ${task.why[done.current]}`, true)
    },
  )

  const put = (one: number) => {
    const s = now.current
    const at = done.current
    if (s.busy || dozing() || one < at || (s.coaching && one !== at)) return void sfx.tap()
    if (one !== at) {
      setWrong(one)
      later(() => setWrong((was) => (was === one ? null : was)), 700)
      sleep(NAP_MS)
      void slip(`${task.why[at]} ${whoIs(at)}`)
      return
    }
    done.current++
    setPlaced(done.current)
    sfx.zoom()
    if (done.current === count) {
      enjoy(task.done, 2600)
      return
    }
    const ask = whoIs(done.current)
    // The first time all of it is done together, and later she goes on alone after the help.
    goOn(ask, !s.firstTime)
    sleep(500)
    void say(s.firstTime ? `${ask} ${task.why[done.current]}` : ask)
    if (!s.firstTime) wait()
  }

  const seats: Seat[] = task.drivers.slice(0, placed).map((who, place) => ({
    who,
    spot: straightSpot(place, count),
    className: 'is-parked',
  }))

  return (
    <Scene
      bar={bar}
      text={over || placed === 0 ? task.text : whoIs(placed)}
      look="is-grid"
      stage={
        <Track seats={seats} look={over ? 'is-off' : 'is-still'} flag={false} size={count > 3 ? [27, 46] : [30, 46]}>
          {!over &&
            task.drivers.map((who, place) => {
              const { x, y } = straightSpot(place, count)
              return (
                <span
                  key={who}
                  className={`race-box ${place === placed ? 'is-next' : ''} ${place < placed ? 'is-full' : ''}`}
                  style={{ left: `${x}%`, bottom: `${y}%` }}
                >
                  {signOf(place + 1)}
                </span>
              )
            })}
        </Track>
      }
    >
      <div className="race-clues">
        {task.clues.map(({ text, who }, i) => (
          <button
            key={text}
            className={`race-clue ${read === i ? 'is-read' : ''}`}
            onClick={() => {
              unlockAudio()
              if (now.current.busy) return
              setRead(i)
              // She is working already: the karts need not wait for the rest of the question.
              wake()
              void say(text).then(() => setRead((was) => (was === i ? null : was)))
            }}
          >
            {who.map((id) => (
              <img key={id} src={emojiUrl(id)} alt="" draggable={false} />
            ))}
            <span>{text}</span>
          </button>
        ))}
      </div>
      <div className={`race-shelf ${asleep ? 'is-asleep' : ''}`}>
        {task.shelf.map((one) => (
          <button
            key={one}
            className={`race-toy ${one < placed ? 'is-gone' : ''} ${wrong === one ? 'is-wrong' : ''}`}
            aria-label={emojiName(task.drivers[one])}
            aria-disabled={asleep || one < placed}
            onClick={() => {
              unlockAudio()
              put(one)
            }}
          >
            <KartArt who={task.drivers[one]} />
            {coaching && one === placed && <Hand className="race-hand" />}
          </button>
        ))}
      </div>
    </Scene>
  )
}
