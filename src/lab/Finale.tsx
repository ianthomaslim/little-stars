/** All six test tubes go into one flask. It rumbles, and out comes a rainbow of foam. */
import { useRef, useState, type CSSProperties } from 'react'
import { DONE } from '../games/lab'
import { useLater, useMount } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { TUBES } from './colours'
import { noises } from './noises'
import { Room } from './Room'

const POUR_MS = 420
const FULL_MS = 700 + TUBES.length * POUR_MS
const RUMBLE_MS = 900
/** How long there is to look at the foam. */
const FOAM_MS = 3600

/** Blobs of foam that are thrown up, each in a colour of the rainbow. */
const BLOBS = Array.from({ length: 22 }, (_, n) => {
  const side = n % 2 ? 1 : -1
  return {
    side: side * (30 + ((n * 47) % 190)),
    up: 190 + ((n * 83) % 170),
    size: 16 + ((n * 29) % 24),
    late: (n * 71) % 900,
  }
})

type Props = {
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

export function Finale({ marks, onHome, onDone }: Props) {
  const room = useRef<HTMLDivElement>(null)
  const { say, caption, talking } = useSay()
  const later = useLater()
  const [poured, setPoured] = useState(0)
  const [phase, setPhase] = useState<'pour' | 'rumble' | 'foam'>('pour')

  useMount(() => {
    const told = say(DONE, true)
    TUBES.forEach((_, n) =>
      later(
        () => {
          setPoured(n + 1)
          noises.pour(0.3)
          sfx.hop(n * 2)
        },
        700 + n * POUR_MS,
      ),
    )
    later(() => setPhase('rumble'), FULL_MS)
    later(() => {
      setPhase('foam')
      noises.foam()
      sfx.win()
    }, FULL_MS + RUMBLE_MS)
    const shown = new Promise<void>((resolve) => later(resolve, FULL_MS + RUMBLE_MS + FOAM_MS))
    void Promise.all([told, shown]).then(onDone)
  })

  return (
    <Room
      text={DONE}
      trying={{
        bar: {
          marks,
          current: -1,
          onHome,
          caption,
          talking,
          onReplay: () => void say(DONE, true),
          onShowMe: () => sfx.tap(),
        },
        mood: phase === 'foam' ? 'happy' : 'wait',
        trial: phase === 'foam' ? null : { at: 0, phase: 'test' },
        asleep: true,
      }}
      room={room}
      set="finale"
      choices={0}
      emptied={poured}
    >
      <div className={`lab-stage lab-finale ${phase}`}>
        {phase === 'foam' && (
          <svg className="lab-foam" viewBox="0 0 460 300" aria-hidden="true" focusable="false">
            {TUBES.map((colour, n) => {
              const r = 196 - n * 28
              return (
                <path
                  key={colour}
                  className="lab-arch"
                  style={{ '--n': n } as CSSProperties}
                  d={`M${230 - r} 262q-14 -40 8 -${70 + r * 0.4}q${r * 0.3} -${r * 0.62} ${r - 8} -${r * 0.62}t${r - 8} ${r * 0.62}q22 ${30 + r * 0.4} 8 ${70 + r * 0.4}q-6 24 -26 24t-24 -26H${230 - r + 50}q-4 26 -24 26t-26 -24z`}
                  fill={colour}
                />
              )
            })}
          </svg>
        )}
        <span className={`lab-cauldron ${phase}`}>
          <svg viewBox="0 0 240 250" aria-hidden="true" focusable="false">
            <defs>
              <clipPath id="lab-cauldron-in">
                <path d="M92 14h56v74l70 118q14 34 -22 34H44q-36 0 -22 -34L92 88z" />
              </clipPath>
            </defs>
            <path d="M92 14h56v74l70 118q14 34 -22 34H44q-36 0 -22 -34L92 88z" fill="#f2fbff" opacity={0.85} />
            <g clipPath="url(#lab-cauldron-in)">
              {TUBES.map((colour, n) => (
                <path
                  key={colour}
                  className={`lab-layer ${n < poured ? 'in' : ''}`}
                  d={`M0 ${228 - n * 22}q30 -8 60 0t60 0 60 0 60 0v26H0z`}
                  fill={colour}
                />
              ))}
            </g>
            <path
              d="M92 14h56v74l70 118q14 34 -22 34H44q-36 0 -22 -34L92 88z"
              fill="none"
              stroke="#a3c2d2"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <rect x={82} y={6} width={76} height={13} rx={6.5} fill="#d5e9f2" stroke="#a3c2d2" strokeWidth={2.4} />
            <path d="M104 30v52M60 160l-20 34" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.85} />
          </svg>
        </span>
        {TUBES.map((colour, n) => (
          <span
            key={colour}
            className={`lab-vial ${n < poured ? 'pours' : ''}`}
            style={{ '--n': n, '--paint': colour } as CSSProperties}
          >
            <i />
          </span>
        ))}
        {phase === 'foam' &&
          BLOBS.map(({ side, up, size, late }, n) => (
            <i
              key={n}
              className="lab-blob"
              style={
                {
                  '--side': side,
                  '--rise': up,
                  '--size': size,
                  '--late': `${late}ms`,
                  '--paint': TUBES[n % TUBES.length],
                } as CSSProperties
              }
            />
          ))}
      </div>
    </Room>
  )
}
