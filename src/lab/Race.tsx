/** Two cars on two ramps. They are let go together, and it can be seen which of them comes farther. */
import { useRef, useState, type CSSProperties } from 'react'
import type { Lane, RaceTask } from '../games/lab'
import type { JobProps } from '../lib/task'
import { Car } from './Car'
import { COATS } from './drawings'
import { noises } from './noises'
import { Room } from './Room'
import { Tray } from './Tray'
import { useTrial } from './useTrial'
import { useWiggle } from './useWiggle'

/** How high the low, the middling and the high ramp are. */
const HIGH = [0, 42, 84, 126]
/** Where the floor begins, and how far apart the marks on it are. */
const FOOT = 166
const MARK = 31
/** Down the ramp, and then a little longer for each mark that it reaches. */
const DOWN_MS = 700
const ON_MS = 260
/** The floor of the upper and of the lower lane. */
const FLOORS = [196, 404]

type TrackProps = {
  lane: Lane
  floor: number
  go: boolean
  /** It has come farther than the other. */
  won: boolean
  glad: boolean
  /** She may also choose the car where it stands. */
  onPick: () => boolean
}

function Track({ lane, floor, go, won, glad, onPick }: TrackProps) {
  const wiggle = useWiggle()
  const { car, ramp, carpet, goes } = lane
  const high = HIGH[ramp]
  const style = {
    '--floor': floor,
    '--high': high,
    '--slope': `${Math.round((Math.atan2(high, FOOT - 62) * 180) / Math.PI)}deg`,
    '--goes': goes * MARK,
    '--time': `${goes * ON_MS}ms`,
    '--turn': `${goes * 210}deg`,
    '--paint': COATS[car][0],
  } as CSSProperties
  return (
    <div className={`lab-lane ${go ? 'runs' : ''} ${won && glad ? 'glad' : ''} ${wiggle.of(0)}`} style={style}>
      <svg className="lab-track" viewBox="0 0 460 170" aria-hidden="true" focusable="false">
        {carpet && (
          <>
            <path d="M170 141h284v9H170z" fill="#e58fae" />
            <path
              d="M170 136q3.5 -6 7 0t7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0v6H170z"
              fill="#f6b3c8"
            />
            <path d="M162 138v12M456 138v12" stroke="#c96c8d" strokeWidth={3} strokeLinecap="round" />
          </>
        )}
        <rect x={4} y={148} width={452} height={10} rx={5} fill="#c99560" />
        <rect x={4} y={148} width={452} height={4} rx={2} fill="#f0cf9f" />
        <path d={`M8 150V${148 - high}q0 -5 5 -5h45q5 0 9 3L${FOOT} 150z`} fill="#9ad27f" />
        <path d={`M8 150V${148 - high}q0 -5 5 -5h12V150z`} fill="#7ebb65" />
        <path
          d={`M12 ${145 - high}h46q4 0 8 3L${FOOT - 2} 148`}
          fill="none"
          stroke="#d8f3c6"
          strokeWidth={5}
          strokeLinecap="round"
        />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(${FOOT + (i + 1) * MARK} 0)`}>
            <path d="M0 151v7" stroke="#7a5130" strokeWidth={2.5} />
          </g>
        ))}
      </svg>
      <i className="lab-trace" />
      <span className="lab-flag">
        <svg viewBox="0 0 40 60" aria-hidden="true" focusable="false">
          <path d="M8 4v54" stroke="#8d97a8" strokeWidth={5} strokeLinecap="round" />
          <path d="M10 6h26l-7 9 7 9H10z" fill={won ? '#ffc531' : '#dbe3ee'} />
          {won && <path d="M19 9l1.8 3.7 4 .5 -3 2.7 .8 4 -3.6 -2 -3.6 2 .8 -4 -3 -2.7 4 -.5z" fill="#fff" />}
        </svg>
      </span>
      <span className="lab-car">
        <span>
          <Car coat={car} />
        </span>
      </span>
      <button className="lab-choose" onClick={() => onPick() || wiggle.start(0)} aria-label={`The ${car} car`} />
    </div>
  )
}

export function Race({ task, ...round }: { task: RaceTask } & JobProps) {
  const { lanes, right, fact } = task
  const room = useRef<HTMLDivElement>(null)
  const [go, setGo] = useState(false)
  const longest = DOWN_MS + Math.max(...lanes.map(({ goes }) => goes)) * ON_MS

  const trying = useTrial(
    {
      task,
      guide: 'lab-race',
      right,
      fact: () => fact,
      takes: () => longest + 700,
      onTest: () => {
        setGo(true)
        noises.rolling((longest - 200) / 1000)
        trying.later(noises.ding, longest)
      },
      shows: true,
    },
    round,
  )

  return (
    <Room
      text={task.text}
      trying={trying}
      room={room}
      set="race"
      choices={2}
      tray={
        <Tray
          choices={lanes.map(({ car }) => ({ label: `The ${car} car`, art: <Car coat={car} /> }))}
          trying={trying}
          gone={() => false}
          className="wide"
        />
      }
    >
      <div className="lab-stage lab-race-set">
        {lanes.map((lane, i) => (
          <Track
            key={i}
            lane={lane}
            floor={FLOORS[i]}
            go={go}
            won={i === right}
            glad={trying.solved}
            onPick={() => trying.pick(i)}
          />
        ))}
      </div>
    </Room>
  )
}
