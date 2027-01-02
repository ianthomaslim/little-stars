/** Photos of everything that is alive, or things for the backpack: three of the six belong to it. */
import { useRef, useState } from 'react'
import { emojiName } from '../../data/emoji'
import { yes } from '../../games/phrases'
import { SHOTS, type Snap } from '../../games/camp'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { Hand } from '../Hand'
import { NAP_MS } from '../juice/jobs'
import { Camp, Thing, type Weather } from './Camp'

const WEATHER: Partial<Record<Snap['topic'], Weather>> = {
  rain: 'rain',
  sun: 'sun',
  cold: 'cold',
  night: 'night',
  lake: 'lake',
}

export function SnapJob({ task, ...round }: JobProps & { task: Snap }) {
  const { things, right, look } = task
  const later = useLater()
  const nap = useNap()
  const [taken, setTaken] = useState<Snap['right']>([])
  const [wrong, setWrong] = useState<string | null>(null)
  const [pointing, setPointing] = useState(false)
  const has = useRef(taken)
  const { now, coaching, mood, wait, rest, settle, enjoy, slip, bar } = useJob(
    { ...task, asked: nap.wake },
    round,
    (say) => {
      setWrong(null)
      nap.wake()
      void say(task.show, true)
      later(() => setPointing(true), 700)
    },
  )
  const next = right.find((id) => !taken.includes(id))
  const tap = (id: Snap['things'][number]) => {
    unlockAudio()
    const { busy, coaching: together } = now.current
    if (busy || nap.dozing() || has.current.includes(id)) return
    if (!right.includes(id)) {
      if (together) return void sfx.tap()
      setWrong(id)
      later(() => setWrong((was) => (was === id ? null : was)), 700)
      nap.sleep(NAP_MS)
      void slip(task.no[id]!)
      return
    }
    has.current = [...has.current, id]
    setTaken(has.current)
    if (look === 'camera') sfx.shutter()
    else sfx.zip()
    if (has.current.length < SHOTS) {
      if (together) return
      rest()
      wait()
      return
    }
    settle()
    setPointing(false)
    later(() => enjoy(`${yes(Math.random)} ${task.done}`, 3000), 800)
  }
  return (
    <Camp
      bar={bar}
      text={task.text}
      look={`is-snap is-${look}`}
      weather={WEATHER[task.topic] ?? 'fine'}
      tray={
        <div className={`camp-keeps ${mood === 'happy' ? 'is-happy' : ''}`}>
          {look === 'backpack' && <BackpackArt />}
          <ol>
            {Array.from({ length: SHOTS }, (_, n) => (
              <li key={n} className={taken[n] ? 'is-full' : ''}>
                {taken[n] && <Thing id={taken[n]} />}
              </li>
            ))}
          </ol>
        </div>
      }
    >
      <div className={`camp-things ${nap.asleep ? 'is-asleep' : ''}`}>
        {things.map((id) => (
          <button
            key={id}
            className={`camp-thing ${taken.includes(id) ? 'is-taken' : ''} ${wrong === id ? 'is-wrong' : ''}`}
            aria-label={emojiName(id)}
            aria-disabled={nap.asleep}
            onClick={() => tap(id)}
          >
            <Thing id={id} />
            {look === 'camera' && taken.includes(id) && <i className="camp-finder" />}
            {pointing && coaching && id === next && <Hand className="camp-hand" />}
          </button>
        ))}
      </div>
      {look === 'camera' && taken.length > 0 && <i key={taken.length} className="camp-flash" />}
    </Camp>
  )
}

const BackpackArt = () => (
  <svg viewBox="0 0 320 110" preserveAspectRatio="none" aria-hidden="true" className="camp-backpack">
    <path d="M130 18V10Q130 2 140 2H180Q190 2 190 10V18" stroke="#2c6f42" strokeWidth={7} fill="none" />
    <path d="M14 44Q14 14 48 14H272Q306 14 306 44V92Q306 108 288 108H32Q14 108 14 92Z" fill="#3f9a5c" />
    <path d="M14 44Q14 14 48 14H272Q306 14 306 44V50H14Z" fill="#57b877" />
    <path d="M70 14V46M250 14V46" stroke="#ffd449" strokeWidth={9} />
  </svg>
)
