/**
 * One picture in its frame. It feels where a finger touches it, and everything that lies over it (rings, a lens, the
 * hand) is put down in the measures of the picture, which is 300 by 200.
 */
import { useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { SCENES, type Box } from '../../data/twinScenes'
import { boxOf, type Looks, type Seen } from '../../games/twins'
import { Hand } from '../Hand'
import { SceneArt } from './SceneArt'
import { glassAt, LENS, spotAt, TALL, WIDE, type At } from './places'

/** A finger may be so far beside a thing, in pixels of the screen. */
const REACH_PX = 18

type Props = {
  label: string
  /** What is in it, for who cannot see it, and for a keyboard. */
  place: Seen['place']
  looks: Looks
  className?: string
  onTouch: (x: number, y: number, reach: number) => void
  children: ReactNode
}

export function Picture({ label, place, looks, className = '', onTouch, children }: Props) {
  const stage = useRef<HTMLDivElement>(null)

  const touch = (event: MouseEvent) => {
    const all = stage.current!.getBoundingClientRect()
    const one = all.width / WIDE
    // The buttons are only there for a keyboard: a finger goes through them. Then the middle of the thing is meant.
    const button = (event.target as Element).closest('button')?.getBoundingClientRect()
    const x = button ? button.left + button.width / 2 : event.clientX
    const y = button ? button.top + button.height / 2 : event.clientY
    onTouch((x - all.left) / one, (y - all.top) / one, REACH_PX / one)
  }

  return (
    <div className={`twins-frame ${className}`} role="group" aria-label={label} onClick={touch}>
      <div className="twins-stage" ref={stage}>
        {children}
        {SCENES[place].things.map((thing) =>
          looks[thing.id] && !looks[thing.id].gone ? (
            <button
              key={thing.id}
              className="twins-thing"
              data-id={thing.id}
              style={spotAt(boxOf(thing, looks[thing.id]))}
              aria-label={thing.name}
            />
          ) : null,
        )}
      </div>
    </div>
  )
}

/** Once round it, as with a pencil: it does not quite meet itself, and ends a little further out. */
export function Ring({ box: [x, y, w, h], quiet }: { box: Box; quiet?: boolean }) {
  const [left, top] = [Math.max(4, x - 10), Math.max(4, y - 10)]
  const [right, bottom] = [Math.min(WIDE - 4, x + w + 10), Math.min(TALL - 4, y + h + 10)]
  const [cx, cy, rx, ry] = [(left + right) / 2, (top + bottom) / 2, (right - left) / 2, (bottom - top) / 2]
  const path = Array.from({ length: 49 }, (_, i) => {
    const turn = -2.1 + (i / 48) * 6.9
    const out = 0.93 + 0.07 * (i / 48) + 0.015 * Math.sin(turn * 3)
    return `${i === 0 ? 'M' : 'L'}${(cx + rx * out * Math.cos(turn)).toFixed(1)} ${(cy + ry * out * Math.sin(turn)).toFixed(1)}`
  }).join('')
  return (
    <svg className={`twins-ring ${quiet ? 'quiet' : ''}`} viewBox={`0 0 ${WIDE} ${TALL}`} aria-hidden="true">
      <path d={path} pathLength={100} className="under" />
      <path d={path} pathLength={100} />
    </svg>
  )
}

/** A little cloud where a finger found nothing. */
export const Puff = ({ at: [x, y] }: { at: At }) => (
  <span className="twins-puff" style={{ left: `${(x / WIDE) * 100}%`, top: `${(y / TALL) * 100}%` }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <i key={i} style={{ '--turn': `${i * 72}deg` } as CSSProperties} />
    ))}
  </span>
)

/** Everything else goes a little darker, and the eye goes there by itself. */
export const Spotlight = ({ box }: { box: Box }) => <span className="twins-light" style={spotAt(box)} />

/** How much bigger things are under the lens. */
const ZOOM = 1.4

/** The magnifying glass. What is under it is really bigger. */
export function Lens({ at, place, looks }: { at: At; place: Seen['place']; looks: Looks }) {
  const [x, y] = at
  const [left, top] = glassAt(at)
  const view: CSSProperties = {
    width: `${((WIDE * ZOOM) / LENS) * 100}%`,
    height: `${((TALL * ZOOM) / LENS) * 100}%`,
    transform: `translate(${((LENS / 2 - x * ZOOM) / (WIDE * ZOOM)) * 100}%, ${((LENS / 2 - y * ZOOM) / (TALL * ZOOM)) * 100}%)`,
  }
  return (
    <span
      className="twins-lens"
      style={{
        width: `${(LENS / WIDE) * 100}%`,
        height: `${(LENS / TALL) * 100}%`,
        transform: `translate(${((left - LENS / 2) / LENS) * 100}%, ${((top - LENS / 2) / LENS) * 100}%)`,
      }}
    >
      <i className={`twins-handle ${x > WIDE * 0.6 ? 'left' : ''} ${y > TALL * 0.55 ? 'up' : ''}`} />
      <span className="twins-glass">
        <span className="twins-view" style={view}>
          <SceneArt place={place} looks={looks} />
        </span>
      </span>
    </span>
  )
}

/** The hand points at the edge of the lens, from below or from above, so that what is in it can be seen. */
export function Pointer({ at }: { at: At }) {
  const [x, y] = glassAt(at)
  const above = y > TALL * 0.55
  return (
    <span
      className={`twins-pointer ${above ? 'above' : ''}`}
      style={{
        left: `${(x / WIDE) * 100}%`,
        top: `${((y + (above ? -LENS * 0.42 : LENS * 0.42)) / TALL) * 100}%`,
      }}
    >
      <Hand />
    </span>
  )
}
