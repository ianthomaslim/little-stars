/** She has landed. She jumps to wherever she taps, as high as one can jump there, or floats where there is no ground. */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { calm, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { AstronautArt, PlanetArt, RocketArt } from './SpaceArt'
import { SpaceLand, Thing } from './SpaceLand'
import { jumpOn, WORLDS, type Rocket, type WorldId } from './space'
import { arrive, float, jump, land, wake } from './spacesounds'

const THING_MS = 2600
const FLOAT_MS = 1700
/** As many footprints as there is room for. */
const PRINTS = 9
/** Where there is no ground she floats beside the planet, and does not hide it. */
const ASIDE = { x: 18, y: 12 }

type Props = {
  id: WorldId
  rocket: Rocket
  guide: boolean
  say: (text: string, shown?: boolean) => Promise<boolean>
  onFly: () => void
}

export function SpaceWorld({ id, rocket, guide, say, onFly }: Props) {
  const { name, facts, jump: about, thing, size, ground } = WORLDS[id]
  const stage = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLSpanElement>(null)
  /** In hundredths of the stage. */
  const [at, setAt] = useState(ground ? { x: 50, y: 0 } : ASIDE)
  const [prints, setPrints] = useState<number[]>([])
  const [awake, setAwake] = useState(0)
  const [measured, setMeasured] = useState(false)
  const [moved, setMoved] = useState(false)
  const s = useRef({ ...at, up: false, told: 1, jumps: 0 })
  const later = useLater()

  useMount(() => {
    arrive()
    void say(`${name}!`, true).then((through) => through && say(facts[0], true))
  })

  const go = (event: PointerEvent<HTMLDivElement>) => {
    const box = stage.current?.getBoundingClientRect()
    const art = body.current
    const now = s.current
    if (!box || !art || now.up || measured) return
    unlockAudio()
    setMoved(true)
    now.up = true
    const x = Math.min(90, Math.max(10, ((event.clientX - box.left) / box.width) * 100))
    const y = Math.min(62, Math.max(4, 88 - ((event.clientY - box.top) / box.height) * 100))
    const [dx, dy] = [((x - now.x) / 100) * box.width, ((y - now.y) / 100) * box.height]
    const { high, ms } = jumpOn(id)
    const took = ground ? ms : FLOAT_MS
    now.x = x
    setAt({ x, y: ground ? 0 : y })
    now.jumps++
    if (now.jumps === 1) void say(about, true)
    else if (now.jumps % 3 === 0) void say(facts[now.told++ % facts.length], true)
    if (ground) jump(took)
    else {
      now.y = y
      float()
    }
    if (!calm()) {
      const top = `${-(high / 100) * box.height}px`
      // Up against the pull and down with it: two halves of a thrown ball's way, as a curve in time.
      if (ground)
        art.animate(
          [
            { transform: `translate(${-dx}px, 0)`, easing: 'cubic-bezier(0.333, 0.667, 0.667, 1)' },
            { transform: `translate(${-dx / 2}px, ${top})`, easing: 'cubic-bezier(0.333, 0, 0.667, 0.333)' },
            { transform: 'translate(0, 0)' },
          ],
          { duration: took },
        )
      else
        art.animate(
          [
            { transform: `translate(${-dx}px, ${dy}px)` },
            { transform: `translate(${-dx / 2}px, ${dy / 2}px) rotate(${dx < 0 ? -180 : 180}deg)` },
            { transform: `translate(0, 0) rotate(${dx < 0 ? -360 : 360}deg)` },
          ],
          { duration: took, easing: 'ease-in-out' },
        )
    }
    later(
      () => {
        now.up = false
        if (!ground) return
        land()
        setPrints((all) => [...all, x].slice(-PRINTS))
      },
      calm() ? 60 : took,
    )
  }
  const touch = () => {
    if (measured) return
    unlockAudio()
    wake(id)
    const turn = awake + 1
    setAwake(turn)
    void say(thing, true)
    later(() => setAwake((was) => (was === turn ? 0 : was)), THING_MS)
  }
  const measure = () => {
    unlockAudio()
    sfx.pop()
    setMeasured(!measured)
    if (!measured) void say(size, true)
  }
  return (
    <div className="space-place">
      <div
        ref={stage}
        className={`space-stage is-there on-${id} ${ground ? 'has-ground' : 'is-gas'}`}
        onPointerDown={go}
      >
        <SpaceLand id={id} />
        {/* Where there is no ground, the planet itself is behind her. */}
        <button
          key={`thing-${awake}`}
          className={`space-thing ${awake ? 'is-awake' : ''}`}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={touch}
          aria-label={thing}
        >
          <Thing id={id} />
        </button>
        {id === 'neptune' && awake > 0 && <Wind />}
        {ground && (
          <div className="space-parked" aria-hidden="true">
            <RocketArt rocket={rocket} />
          </div>
        )}
        {id === 'moon' &&
          prints.map((x, n) => (
            <i key={`${n}-${x}`} className="space-print" style={{ left: `${x}%` } as CSSProperties} />
          ))}
        <span
          ref={body}
          className={`space-walker ${ground ? '' : 'is-floating'}`}
          style={{ left: `${at.x}%`, '--up': `${at.y}cqh` } as CSSProperties}
        >
          <AstronautArt rocket={rocket} />
        </span>
        {guide && !moved && <Hand className="space-hand is-there" />}
        {measured && <Measure id={id} />}
      </div>
      <div className="space-row">
        <button
          className={`space-pick ${measured ? 'is-on' : ''}`}
          onClick={measure}
          aria-label="How big is it?"
          aria-pressed={measured}
        >
          <span className="space-two">
            <PlanetArt id="earth" />
            {id === 'earth' ? <i className="space-minisun" /> : <PlanetArt id={id} />}
          </span>
        </button>
        <button className="space-pick is-go" onClick={onFly} aria-label="Fly on">
          <RocketArt rocket={rocket} fire />
        </button>
      </div>
    </div>
  )
}

const Wind = () => (
  <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="space-wind" aria-hidden="true">
    <path
      d="M-60 40H210Q250 40 246 18T212 12M-60 96H320Q366 96 360 126T318 128M-60 152H150Q190 152 184 176T152 176"
      stroke="#fff"
      strokeWidth={6}
      strokeLinecap="round"
      fill="none"
    />
  </svg>
)

/** Side by side in their true sizes: how many Earths it is wide, or how small it is next to Earth. */
function Measure({ id }: { id: WorldId }) {
  const { wide } = WORLDS[id]
  const many = Math.round(wide)
  return (
    <div className="space-measure" aria-hidden="true">
      {id === 'earth' ? (
        <span className="space-sunwide">
          <span className="space-dot">
            <PlanetArt id="earth" />
          </span>
          <svg viewBox="0 0 60 60">
            <path
              d="M10 10L44 44M44 22V44H22"
              stroke="#3a2a6b"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </span>
      ) : many > 1 ? (
        <span className={`space-big ${id === 'saturn' ? 'has-rings' : ''}`}>
          <PlanetArt id={id} />
          <span className="space-across">
            {Array.from({ length: many }, (_, n) => (
              <PlanetArt key={n} id="earth" />
            ))}
          </span>
        </span>
      ) : (
        <span className="space-pair" style={{ '--part': wide } as CSSProperties}>
          <PlanetArt id="earth" />
          {id === 'moon' ? (
            <span className="space-moons">
              {[0, 1, 2, 3].map((n) => (
                <PlanetArt key={n} id="moon" />
              ))}
            </span>
          ) : (
            <PlanetArt id={id} className="is-small" />
          )}
        </span>
      )}
    </div>
  )
}
