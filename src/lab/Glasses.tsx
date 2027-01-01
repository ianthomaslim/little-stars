/**
 * Glasses that ring when they are tapped. Each lets a note fly up, as high on
 * the wall as it sounds: up to the bird with little water, and only as far as
 * the bear with a lot of it.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { emojiUrl } from '../data/emoji'
import type { GlassesTask } from '../games/lab'
import type { JobProps } from '../lib/task'
import { noises } from './noises'
import { Poke } from './Poke'
import { Room } from './Room'
import { useTrial } from './useTrial'
import { useWiggle } from './useWiggle'

/** What a glass sounds like with this much water in it, from 1 to 5: notes that go well together, however she plays them. */
const PITCH = [0, 1046.5, 880, 784, 659.3, 523.3]
const COLOURS = ['', '#ff6f9f', '#ffa23f', '#4fbf62', '#3f97ea', '#8e6bd8']
/** One after the other, when they are listened to. */
const STEP_MS = 850

function GlassArt({ water }: { water: number }) {
  const top = 122 - water * 19
  return (
    <svg viewBox="0 0 96 130" aria-hidden="true" focusable="false">
      <path
        d={`M${13 + (top - 8) * 0.03} ${top}h${70 - (top - 8) * 0.06}L80 112q-1 10 -10 10H26q-9 0 -10 -10z`}
        fill="#6cc6f2"
      />
      <path d={`M66 ${top}h${16 - (top - 8) * 0.03}L80 112q-1 10 -10 10h-9q6 -4 6 -12z`} fill="#3f9fdb" opacity={0.5} />
      <ellipse
        cx={48}
        cy={top}
        rx={34.5 - (top - 8) * 0.03}
        ry={6.5}
        fill="#b5e6fb"
        stroke="#4fa9dd"
        strokeWidth={1.6}
      />
      <path
        d="M10 8h76l-5 104q-1 13 -13 13H28q-12 0 -13 -13z"
        fill="#fff"
        fillOpacity={0.24}
        stroke="#9fbccd"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <ellipse cx={48} cy={8} rx={38} ry={5.5} fill="none" stroke="#9fbccd" strokeWidth={3} />
      <path d="M22 24l4 76" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
    </svg>
  )
}

function NoteArt({ colour }: { colour: string }) {
  return (
    <svg viewBox="0 0 60 64" aria-hidden="true" focusable="false">
      <path
        d="M22 50V10l30 -6v38"
        fill="none"
        stroke={colour}
        strokeWidth={6}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M22 20l30 -6" stroke={colour} strokeWidth={6} />
      <ellipse cx={14} cy={52} rx={10.5} ry={8} fill={colour} transform="rotate(-18 14 52)" />
      <ellipse cx={44} cy={44} rx={10.5} ry={8} fill={colour} transform="rotate(-18 44 44)" />
    </svg>
  )
}

export function Glasses({ task, ...round }: { task: GlassesTask } & JobProps) {
  const { water, want, listen, right, facts } = task
  const room = useRef<HTMLDivElement>(null)
  /** How often each has been rung. */
  const [rung, setRung] = useState<readonly number[]>(() => water.map(() => 0))
  const wiggle = useWiggle()

  const ring = (at: number) => {
    noises.glass(PITCH[water[at]])
    setRung((list) => list.map((times, i) => (i === at ? times + 1 : times)))
  }

  const trying = useTrial(
    {
      task,
      guide: 'lab-glasses',
      right,
      fact: (at) => facts[at],
      takes: () => 1500,
      onTest: ring,
      asked: () =>
        new Promise<void>((resolve) => {
          if (listen) water.forEach((_, i) => trying.later(() => ring(i), 150 + i * STEP_MS))
          trying.later(resolve, listen ? 200 + water.length * STEP_MS : 0)
        }),
      onRight: () => {
        // All of them once more, from the lowest to the highest.
        const upwards = water.map((_, i) => i).sort((a, b) => water[b] - water[a])
        upwards.forEach((i, n) => trying.later(() => ring(i), 1500 + n * 260))
      },
      joy: 3200,
    },
    round,
  )
  const { lit, pick, solved, asleep, now } = trying
  const winner = want === 'highest' ? 'bird' : 'bear'

  return (
    <Room text={task.text} trying={trying} room={room} set="glasses" choices={water.length}>
      <div className={`lab-stage lab-glasses-set ${asleep ? 'asleep' : ''}`}>
        <div className="lab-heights">
          {[1, 2, 3, 4, 5].map((n) => (
            <i key={n} style={{ '--n': n } as CSSProperties} />
          ))}
        </div>
        <span className={`lab-listener bird ${solved && winner === 'bird' ? 'glad' : ''}`}>
          <Poke label="Bird" sound={noises.tweet}>
            <img src={emojiUrl('bird')} alt="" draggable={false} />
          </Poke>
        </span>
        <span className={`lab-listener bear ${solved && winner === 'bear' ? 'glad' : ''}`}>
          <Poke label="Bear" sound={noises.hum}>
            <img src={emojiUrl('bear')} alt="" draggable={false} />
          </Poke>
        </span>
        {water.map((level, i) => {
          const [wide, apart] = water.length > 3 ? [98, 109] : [118, 141]
          const style = { '--x': 230 + (i - (water.length - 1) / 2) * apart, '--wide': wide, '--n': level }
          return (
            <span key={i} style={style as CSSProperties} className="lab-column">
              {rung[i] > 0 && (
                <span key={rung[i]} className="lab-note">
                  <NoteArt colour={COLOURS[level]} />
                </span>
              )}
              <button
                data-at={i}
                className={`lab-glass ${lit === i ? 'lit' : ''} ${wiggle.of(i)} ${solved && i === right ? 'glad' : ''}`}
                onClick={() => {
                  // When it is solved she may play on them as she likes.
                  if (now.current.busy) ring(i)
                  else if (!pick(i)) wiggle.start(i)
                }}
                aria-label={`Glass ${i + 1}`}
              >
                <span key={rung[i]} className={rung[i] > 0 ? 'lab-rings' : ''}>
                  <GlassArt water={level} />
                </span>
                {rung[i] > 0 && (
                  <span key={`spoon-${rung[i]}`} className="lab-spoon">
                    <img src={emojiUrl('spoon')} alt="" draggable={false} />
                  </span>
                )}
                {lit === i && <Hand className="lab-hand" />}
              </button>
            </span>
          )
        })}
      </div>
    </Room>
  )
}
