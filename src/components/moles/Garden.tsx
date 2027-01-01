/**
 * The garden at noon: the sky, the fence, and what grows there. The sun, the
 * cloud, the flowers, the snail, the butterfly and the cabbages answer when
 * they are touched. They have nothing to do with the question, they are there
 * for fun.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { emojiUrl } from '../../data/emoji'
import { sfx, unlockAudio } from '../../lib/sfx'
import { replay } from './play'

/** The cloud takes this long to drift there and back, in seconds. */
const DRIFT = 54

/**
 * A new job puts a new garden on the screen, and the cloud would jump back to
 * where it began. So it starts as far on as the clock is.
 */
const drifting = (): CSSProperties => ({
  animationDuration: `${DRIFT}s`,
  animationDelay: `-${((performance.now() / 1000) % DRIFT).toFixed(2)}s`,
})

type ToyProps = { name: string; className: string; sound: () => void; children: ReactNode }

/** Something in the garden that moves and makes a sound when it is touched. */
function Toy({ name, className, sound, children }: ToyProps) {
  const me = useRef<HTMLButtonElement>(null)
  return (
    <button
      ref={me}
      className={`moles-thing ${className}`}
      tabIndex={-1}
      aria-label={name}
      onClick={() => {
        unlockAudio()
        sound()
        replay(me.current, 'played')
      }}
    >
      {children}
    </button>
  )
}

const Picture = ({ id }: { id: 'sunflower' | 'snail' | 'butterfly' }) => (
  <img src={emojiUrl(id)} alt="" draggable={false} />
)

/** Flits from place to place when she reaches for it. */
function Butterfly() {
  const [at, setAt] = useState(0)
  return (
    <button
      className={`moles-thing moles-butterfly spot-${at}`}
      tabIndex={-1}
      aria-label="Butterfly"
      onClick={() => {
        unlockAudio()
        sfx.flip()
        setAt((at + 1) % 4)
      }}
    >
      <span key={at}>
        <Picture id="butterfly" />
      </span>
    </button>
  )
}

/** The sentence hangs on the fence. */
type Props = { children?: ReactNode }

export function Garden({ children }: Props) {
  const [drift] = useState(drifting)
  return (
    <>
      <div className="moles-ground">
        <span className="moles-drift" style={drift}>
          <Toy name="Cloud" className="moles-cloud" sound={sfx.puff}>
            <svg viewBox="0 0 120 60">
              <path
                d="M26 56a18 18 0 0 1-2-36A26 26 0 0 1 72 14a20 20 0 0 1 26 13 15 15 0 0 1-4 29z"
                fill="#fff"
                fillOpacity={0.94}
              />
            </svg>
          </Toy>
        </span>
        <span className="moles-far" />
        <Toy name="Sun" className="moles-sun" sound={() => sfx.chime(5)}>
          <span className="moles-rays">
            <svg viewBox="-50 -50 100 100">
              {Array.from({ length: 10 }, (_, i) => (
                <path key={i} d="M0-33 6-47 0-50-6-47z" fill="#ffb02e" transform={`rotate(${i * 36})`} />
              ))}
            </svg>
          </span>
          <svg viewBox="-50 -50 100 100">
            <circle r={31} fill="#ffd34d" />
            <circle cx={-10} cy={-5} r={3.6} fill="#7a4a10" />
            <circle cx={10} cy={-5} r={3.6} fill="#7a4a10" />
            <path d="M-11 6q11 12 22 0" fill="none" stroke="#7a4a10" strokeWidth={3.4} strokeLinecap="round" />
            <circle cx={-19} cy={4} r={4.4} fill="#ffb02e" />
            <circle cx={19} cy={4} r={4.4} fill="#ffb02e" />
          </svg>
        </Toy>
        {[0, 1, 2].map((i) => (
          <Toy key={i} name="Sunflower" className={`moles-sunflower nth-${i}`} sound={() => sfx.bell(i * 2)}>
            <Picture id="sunflower" />
          </Toy>
        ))}
        <span className="moles-fence" />
        <Toy name="Snail" className="moles-snail" sound={sfx.peekaboo}>
          <Picture id="snail" />
        </Toy>
        <span className="moles-lawn" />
      </div>
      {children}
      {/* These stand between the hills, above their touch areas: who wants to touch a cabbage must not boop a mole. */}
      {[0, 1, 2, 3].map((i) => (
        <Toy key={i} name="Cabbage" className={`moles-cabbage nth-${i}`} sound={() => sfx.hop(i)}>
          <svg viewBox="0 0 80 56">
            <path d="M4 40C0 18 20 10 28 18 30 2 52 2 54 18c8-8 26 0 22 22-4 18-68 18-72 0z" fill="#57a845" />
            <path d="M16 44C12 24 30 14 40 14s28 10 24 30c-6 12-42 12-48 0z" fill="#82cf5c" />
            <path d="M28 46c-4-14 4-24 12-24s16 10 12 24c-4 7-20 7-24 0z" fill="#b5e88a" />
            <path d="M40 24v28M40 38l-9-8M40 38l9-8" stroke="#82cf5c" strokeWidth={2.6} fill="none" />
          </svg>
        </Toy>
      ))}
      <Butterfly />
    </>
  )
}
