/** On the way. The rocket follows her finger, catches stars, and bumps into rocks that do no harm. */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { useAlive } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { PlanetArt, RocketArt, RockArt, StarArt } from './SpaceArt'
import { DRIFT_MS, WAY_MS, wayThere, type Rocket, type WorldId } from './space'
import { arrive, bump } from './spacesounds'
import { holdOn } from '../lib/hold'

/** The place grows ahead of her, and the rocket flies into it. */
const ARRIVE_MS = 1500

type Props = { to: WorldId; rocket: Rocket; guide: boolean; onThere: (caught: number) => void }

export function SpaceFlight({ to, rocket, guide, onThere }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const ship = useRef<HTMLDivElement>(null)
  const things = useRef<(HTMLSpanElement | null)[]>([])
  const [drifting] = useState(() => wayThere(Math.random))
  const [caught, setCaught] = useState<readonly number[]>([])
  const [near, setNear] = useState(false)
  const [held, setHeld] = useState(false)
  const alive = useAlive()
  const s = useRef({ wantX: 0.5, wantY: 0.74, x: 0.5, y: 0.74, hit: new Set<number>(), shake: 0, stars: 0 })
  const there = useRef(onThere)
  useEffect(() => {
    there.current = onThere
  })

  useEffect(() => {
    const at = s.current
    let frame = 0
    let last = 0
    let time = 0
    let ending = 0
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const el = stage.current
      const art = ship.current
      if (!el || !art) return
      // A page that was asleep goes on where it was.
      const dt = last === 0 ? 0 : Math.min(now - last, 60)
      last = now
      time += dt
      const [w, h] = [el.clientWidth, el.clientHeight]
      const size = Math.min(w * 0.17, h * 0.2)
      if (time > WAY_MS) {
        if (ending === 0) {
          ending = time
          setNear(true)
          arrive()
        }
        at.wantX = 0.5
        at.wantY = 0.34
      }
      const follow = 1 - Math.exp(-dt / (ending ? 380 : 110))
      const before = at.x
      at.x += (at.wantX - at.x) * follow
      at.y += (at.wantY - at.y) * follow
      at.shake = Math.max(0, at.shake - dt / 600)
      const lean =
        Math.max(-24, Math.min(24, ((at.x - before) * w * 60) / Math.max(dt, 1))) + Math.sin(now / 45) * 16 * at.shake
      const small = ending ? Math.max(0.16, 1 - (time - ending) / ARRIVE_MS) : 1
      art.style.transform = `translate(${at.x * w}px, ${at.y * h}px) rotate(${lean}deg) scale(${small})`
      for (const [n, one] of drifting.entries()) {
        const thing = things.current[n]
        if (!thing || at.hit.has(n)) continue
        const way = (time - one.at) / DRIFT_MS
        const seen = way > 0 && way < 1.05
        thing.style.visibility = seen ? 'visible' : 'hidden'
        if (!seen) continue
        const [x, y] = [(one.x / 100) * w, way * (h + size) - size / 2]
        thing.style.transform = `translate(${x}px, ${y}px) rotate(${way * (n % 2 ? 200 : -200)}deg)`
        if (Math.hypot(x - at.x * w, (y - at.y * h) * 0.75) > size * 0.85) continue
        at.hit.add(n)
        if (one.kind === 'star') {
          at.stars++
          sfx.chime(at.stars)
          thing.classList.add('is-caught')
          setCaught([...at.hit].filter((hit) => drifting[hit].kind === 'star'))
        } else {
          at.shake = 1
          bump()
          thing.classList.add('is-bumped')
        }
      }
      if (ending && time - ending > ARRIVE_MS) {
        cancelAnimationFrame(frame)
        if (alive()) there.current(at.stars)
      }
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [alive, drifting])

  const steer = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === 'pointerdown') {
      unlockAudio()
      holdOn(event.currentTarget, event.pointerId)
      setHeld(true)
    } else if (event.pointerType === 'mouse' && event.buttons === 0) return
    const box = event.currentTarget.getBoundingClientRect()
    // A little above the finger, where it can be seen.
    const above = event.pointerType === 'mouse' ? 0 : 0.1
    s.current.wantX = Math.min(0.93, Math.max(0.07, (event.clientX - box.left) / box.width))
    s.current.wantY = Math.min(0.86, Math.max(0.3, (event.clientY - box.top) / box.height - above))
  }
  return (
    <div
      ref={stage}
      className={`space-stage is-way ${near ? 'is-near' : ''}`}
      onPointerDown={steer}
      onPointerMove={steer}
    >
      <div className="space-stars is-far" aria-hidden="true" />
      <div className="space-stars is-close" aria-hidden="true" />
      <div className="space-ahead">
        <PlanetArt id={to} />
      </div>
      {drifting.map(({ kind }, n) => (
        <span
          key={n}
          ref={(el) => {
            things.current[n] = el
          }}
          className={`space-drift is-${kind}`}
        >
          <i>{kind === 'star' ? <StarArt /> : <RockArt />}</i>
        </span>
      ))}
      <div ref={ship} className="space-flying">
        <RocketArt rocket={rocket} fire />
      </div>
      {guide && !held && <Hand className="space-hand is-steering" />}
      <span className="space-caught" aria-label={`${caught.length} stars`}>
        <StarArt />
        <b key={caught.length}>{caught.length}</b>
      </span>
    </div>
  )
}
