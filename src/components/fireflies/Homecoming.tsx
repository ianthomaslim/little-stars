/** All five lamps are on, and the small mouse is home. The fireflies dance into a picture, and a tap on the sky calls one more. */
import { useRef, useState, type PointerEvent } from 'react'
import { FIELD, FIREFLY_HOME, type Spot } from '../../games/fireflies'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { TopBar } from '../TopBar'
import { Fly, Night } from './NightArt'
import { pictureOf } from './pictures'

/** The most she can call, so that the sky does not get too full. */
const GUESTS = 30
/** So long there is to look at it and to play with it. */
const STAY_MS = 6500

type Props = {
  /** Which picture it is: another one every time. */
  picture: number
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

export function Homecoming({ picture, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [danced, setDanced] = useState(false)
  const [guests, setGuests] = useState<readonly Spot[]>([])
  const sky = useRef<SVGSVGElement>(null)
  const places = pictureOf(picture)
  useMount(() => {
    sfx.win()
    later(() => {
      setDanced(true)
      sfx.tinkle(7)
    }, 900)
    const pause = new Promise<void>((resolve) => later(resolve, STAY_MS))
    void Promise.all([say(FIREFLY_HOME, true), pause]).then(() => later(() => alive() && onDone(), 300))
  })
  const call = (e: PointerEvent) => {
    unlockAudio()
    const at = sky.current?.getScreenCTM()?.inverse()
    if (!at || guests.length >= GUESTS) return
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(at)
    sfx.tinkle(guests.length % 8)
    setGuests([...guests, [x, y]])
  }
  return (
    <div className="screen fly-game is-ending">
      <TopBar
        prompt={FIREFLY_HOME}
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        onReplay={() => void say(FIREFLY_HOME, true)}
      />
      <main className="fly-main">
        <Night lamps={5} glad home>
          <svg
            ref={sky}
            viewBox={`0 0 ${FIELD.width} ${FIELD.height}`}
            className="fly-swarm"
            role="img"
            aria-label="The fireflies make a picture"
            onPointerDown={call}
          >
            <defs>
              <radialGradient id="fly-glow">
                <stop offset="0" stopColor="#fff3a0" stopOpacity={0.95} />
                <stop offset="0.35" stopColor="#ffe45c" stopOpacity={0.6} />
                <stop offset="1" stopColor="#ffd83a" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect width={FIELD.width} height={FIELD.height} fill="transparent" />
            {places.map(([x, y], i) => {
              const [fromX, fromY] = [(i * 47) % FIELD.width, FIELD.height - ((i * 29) % 30)]
              return (
                <g
                  key={i}
                  className="fly-dancer"
                  style={{
                    transform: danced ? `translate(${x}px, ${y}px)` : `translate(${fromX}px, ${fromY}px)`,
                    transitionDelay: `${i * 35}ms`,
                  }}
                >
                  <Fly at={[0, 0]} i={i} />
                </g>
              )
            })}
            {guests.map((at, i) => (
              <g key={i} className="fly-guest">
                <Fly at={at} i={i} />
              </g>
            ))}
          </svg>
        </Night>
      </main>
    </div>
  )
}
