/** Karts that cannot be seen: in the tunnel in front of the sixth, or in the fog on both sides. Then they can. */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import { signOf, type Hidden } from '../../games/race'
import { sfx } from '../../lib/sfx'
import { useLater } from '../../lib/hooks'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { COUNT_MS, NAP_MS } from './jobs'
import { Choices, Scene } from './Scene'
import type { Spot } from './spots'
import { Plate, Track, type Seat } from './Track'

/** Where they stand once they can be seen: the one in question does not move, whatever there is around it. */
function spotIn(task: Hidden, place: number): Spot {
  const y = (place - task.at) % 2 === 0 ? 5 : 22
  if (task.cover === 'tunnel') {
    if (place === task.at) return { x: 15, y }
    const apart = 56 / Math.max(task.at - 1, 4)
    return { x: 93 - (task.at - 1 - place >= 0 ? place : 0) * apart, y }
  }
  const back = task.drivers.length - 1 - task.at
  const apart = 34 / Math.max(task.at, back, 3)
  return { x: 50 + (task.at - place) * apart + Math.sign(task.at - place) * 5, y }
}

const PUFFS = [
  [18, 74, 17],
  [40, 78, 19],
  [64, 76, 18],
  [84, 74, 16],
  [14, 50, 15],
  [34, 50, 20],
  [60, 48, 21],
  [84, 52, 15],
  [26, 28, 14],
  [48, 22, 17],
  [70, 28, 14],
]
/** A bank of fog, in two layers that drift past each other. */
const Fog = ({ side }: { side: string }) => (
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`race-fog ${side}`} aria-hidden="true">
    {['#DCE6F3', '#F7FAFE'].map((colour, layer) => (
      <g key={colour} className={`fog-layer-${layer}`} fill={colour}>
        {PUFFS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x + layer * 3 - 2} cy={y + layer * 5} r={r - layer * 2} />
        ))}
      </g>
    ))}
  </svg>
)

export function HiddenJob({ task, ...round }: JobProps & { task: Hidden }) {
  const later = useLater()
  const { asleep, dozing, sleep, wake } = useNap()
  const [open, setOpen] = useState(false)
  const [counted, setCounted] = useState(-1)
  const [pointed, setPointed] = useState(false)
  const [wrong, setWrong] = useState<number | null>(null)
  const [won, setWon] = useState(false)
  const all = task.drivers.length
  const tunnel = task.cover === 'tunnel'

  /** It gets light, and they are counted. */
  const count = (from: number): number => {
    setOpen(true)
    const most = tunnel ? task.at : all
    for (let place = 0; place < most; place++) later(() => setCounted(place), from + place * COUNT_MS)
    return from + most * COUNT_MS
  }

  const { now, coaching, enjoy, slip, settle, bar } = useJob({ ...task, asked: wake }, round, (say) => {
    void say(task.show, true)
    setWrong(null)
    wake()
    later(() => setPointed(true), count(300))
  })

  const choose = (choice: number) => {
    const s = now.current
    if (s.busy || dozing() || (s.coaching && choice !== task.right)) return void sfx.tap()
    if (choice !== task.right) {
      setWrong(choice)
      later(() => setWrong((was) => (was === choice ? null : was)), 700)
      sleep(NAP_MS)
      void slip(task.hint)
      return
    }
    setWon(true)
    setPointed(false)
    settle()
    sfx.awaken()
    const long = open ? 0 : count(450)
    later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2300), long)
  }

  const seats: Seat[] = task.drivers.map((who, place) => {
    const it = place === task.at
    return {
      who,
      spot: spotIn(task, place),
      className: [it ? 'is-about' : open ? 'is-small' : 'is-small is-unseen', won ? 'is-glad' : ''].join(' '),
      sign:
        it && tunnel ? (
          <Plate look="is-right">{signOf(place + 1)}</Plate>
        ) : counted >= place ? (
          <Plate>{tunnel ? signOf(place + 1) : place + 1}</Plate>
        ) : null,
    }
  })

  return (
    <Scene
      bar={bar}
      text={task.text}
      stage={
        <Track
          seats={seats}
          look={`is-still has-${task.cover} ${open ? 'is-open' : ''}`}
          flag={!tunnel}
          size={[26, 40]}
        >
          {tunnel ? (
            <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="race-tunnel" aria-hidden="true">
              <path d="M14 100V58Q22 20 62 14T138 8T200 20V100Z" fill="#8C7B6B" />
              <path d="M14 100V58Q22 20 62 14T138 8T200 20V34Q150 18 112 26T40 50L34 100Z" fill="#A08E7C" />
              <path d="M8 100V62Q10 40 24 40T42 62V100Z" fill="#3A3342" />
              <path d="M8 100V62Q10 40 24 40T42 62V100" fill="none" stroke="#C9B8A4" strokeWidth={5} />
            </svg>
          ) : (
            <>
              <Fog side="is-front" />
              <Fog side="is-behind" />
              <div className="race-posts" aria-hidden="true">
                <span>
                  <svg viewBox="0 0 24 16">
                    <path d="M9 2L2 8L9 14M2 8H22" />
                  </svg>
                  {signOf(all - task.at)}
                </span>
                <span>
                  {signOf(task.at + 1)}
                  <svg viewBox="0 0 24 16">
                    <path d="M15 2L22 8L15 14M22 8H2" />
                  </svg>
                </span>
              </div>
            </>
          )}
        </Track>
      }
    >
      <Choices
        asleep={asleep}
        choices={task.choices}
        label={(n) => <b>{n}</b>}
        say={String}
        right={won ? task.right : null}
        wrong={wrong}
        pointed={pointed && coaching ? task.right : null}
        onPick={choose}
      />
    </Scene>
  )
}
