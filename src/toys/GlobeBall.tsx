/** The globe: she turns it with a finger, and a tap on a flag sends the plane there. */
import { useEffect, useRef } from 'react'
import { Hand } from '../components/Hand'
import { calm } from '../lib/hooks'
import { FlagArt } from './FlagArt'
import { PlaneArt } from './GlobeBits'
import {
  inSight,
  LAND,
  leftInside,
  onTheWay,
  PLACE_IDS,
  PLACES,
  toVec,
  turn,
  wayBetween,
  type PlaceId,
  type Spot,
  type Vec,
} from './globe'
import { holdOn } from '../lib/hold'

const DEG = 180 / Math.PI
/** Lighter land, where it is dry. It lies well inside the coasts. */
const DRY: readonly (readonly Spot[])[] = [
  [
    [-9, 27],
    [8, 31],
    [26, 28],
    [31, 22],
    [27, 18],
    [8, 18],
    [-10, 20],
  ],
  [
    [40, 29],
    [48, 26],
    [53, 21],
    [46, 18],
  ],
  [
    [120, -22],
    [134, -19],
    [141, -25],
    [132, -29],
    [121, -28],
  ],
  [
    [62, 42],
    [88, 43],
    [106, 43],
    [84, 39],
    [60, 38],
  ],
]
const SANDS = DRY.map((spots) => leftInside(spots.map(toVec)))
const FLAGS = PLACE_IDS.map((id) => ({ id, at: toVec(PLACES[id].at), flag: PLACES[id].flag }))
/** So far she has to move her finger before it is a turn, and no longer a tap. */
const SLOP = 7
const CLOSE = 2.1
/**
 * Half as wide as the ball. It may be cut off at two sides: so the flags have more room, and she turns it anyway.
 * On a big screen it does not have to be.
 */
const roundOf = (w: number, h: number) => {
  const [short, long] = [Math.min(w, h), Math.max(w, h)]
  return Math.min(Math.max(short * (w < h ? 0.72 : 0.58), 210), short * 0.72, long * 0.47)
}

type Props = {
  here: PlaceId
  /** On the way there. */
  to: PlaceId | null
  photos: readonly PlaceId[]
  /** Where Twinkle would like to go: after a while, that flag hops. */
  wish: PlaceId | null
  guide: boolean
  onPick: (id: PlaceId) => void
  onThere: () => void
  onTurn: () => void
}

export function GlobeBall({ here, to, photos, wish, guide, onPick, onThere, onTurn }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const plane = useRef<HTMLSpanElement>(null)
  const flags = useRef(new Map<PlaceId, HTMLButtonElement>())
  const look = useRef({
    middle: PLACES[here].at as Spot,
    zoom: calm() ? 1 : CLOSE,
    /** In degrees a frame, after she has let go. */
    speed: [0, 0] as [number, number],
    size: [0, 0, 1] as [w: number, h: number, ratio: number],
    plane: { at: PLACES[here].at as Spot, heading: 40, high: 0 },
    trail: [] as Vec[],
    flying: false,
    frame: 0,
    finger: null as null | { id: number; x: number; y: number; from: [number, number]; moved: boolean },
  })
  const there = useRef(onThere)
  useEffect(() => {
    there.current = onThere
  })

  /** Everything once, as it is now. */
  const draw = useRef(() => {
    const s = look.current
    const [w, h, ratio] = s.size
    const pen = canvas.current?.getContext('2d')
    if (!pen || !w) return
    const round = roundOf(w, h) * s.zoom
    const [x0, y0] = [w / 2, h / 2]
    const turned = turn(s.middle)
    const px = (at: Vec): [number, number] => [x0 + at[0] * round, y0 - at[1] * round]
    pen.setTransform(ratio, 0, 0, ratio, 0, 0)
    pen.clearRect(0, 0, w, h)
    const ball = () => {
      pen.beginPath()
      pen.arc(x0, y0, round, 0, Math.PI * 2)
    }
    pen.fillStyle = 'rgb(255 255 255 / 0.5)'
    pen.beginPath()
    pen.arc(x0, y0, round * 1.035, 0, Math.PI * 2)
    pen.fill()
    const sea = pen.createRadialGradient(x0 - round * 0.35, y0 - round * 0.4, round * 0.1, x0, y0, round)
    sea.addColorStop(0, '#7cc8f5')
    sea.addColorStop(0.7, '#459fe0')
    sea.addColorStop(1, '#2f7fc9')
    pen.fillStyle = sea
    ball()
    pen.fill()
    pen.save()
    ball()
    pen.clip()
    pen.lineJoin = 'round'
    const shape = (coast: readonly Vec[]): boolean => {
      const parts = inSight(coast.map(turned))
      pen.beginPath()
      for (const part of parts) {
        part.forEach(([x, y], i) => pen[i ? 'lineTo' : 'moveTo'](x0 + x * round, y0 - y * round))
        pen.closePath()
      }
      return parts.length > 0
    }
    for (const { ice, coast } of LAND) {
      if (!shape(coast)) continue
      pen.fillStyle = ice ? '#ffffff' : '#93d06f'
      pen.strokeStyle = ice ? '#d8ecf8' : '#74b855'
      pen.lineWidth = round * 0.008
      pen.fill()
      pen.stroke()
    }
    pen.fillStyle = pen.strokeStyle = '#ecd995'
    pen.lineWidth = round * 0.05
    for (const sand of SANDS) {
      if (!shape(sand)) continue
      pen.fill()
      pen.stroke()
    }
    const shade = pen.createRadialGradient(x0 - round * 0.12, y0 - round * 0.15, round * 0.66, x0, y0, round)
    shade.addColorStop(0, 'rgb(20 40 90 / 0)')
    shade.addColorStop(1, 'rgb(20 40 90 / 0.3)')
    pen.fillStyle = shade
    ball()
    pen.fill()
    pen.restore()

    // Where the plane has flown.
    pen.strokeStyle = '#fff'
    pen.lineWidth = 3.5
    pen.lineCap = 'round'
    pen.setLineDash([2, 9])
    pen.beginPath()
    let on = false
    for (const at of s.trail.map(turned)) {
      if (at[2] < 0) on = false
      else if (on) pen.lineTo(...px(at))
      else {
        pen.moveTo(...px(at))
        on = true
      }
    }
    pen.stroke()
    pen.setLineDash([])

    for (const { id, at, flag } of FLAGS) {
      const spot = turned(at)
      const button = flags.current.get(id)
      if (!button) continue
      const seen = spot[2] > 0.16 && s.zoom < 1.5
      button.style.visibility = seen ? 'visible' : 'hidden'
      if (!seen) continue
      const [x, y] = px(spot)
      if (s.flying) continue
      const reach = round / 100 / s.zoom
      const [fx, fy] = [x + flag[0] * reach, y + flag[1] * reach]
      pen.strokeStyle = '#3c3f63'
      pen.lineWidth = 3
      pen.beginPath()
      pen.moveTo(x, y)
      pen.lineTo(fx, fy)
      pen.stroke()
      pen.fillStyle = '#3c3f63'
      pen.beginPath()
      pen.arc(x, y, 4, 0, Math.PI * 2)
      pen.fill()
      button.style.transform = `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px) translate(-50%, -50%) scale(${(0.72 + 0.28 * Math.min(1, spot[2] * 1.3)).toFixed(3)})`
    }
    if (plane.current) {
      const at = turned(toVec(s.plane.at))
      const [x, y] = px(at)
      plane.current.style.visibility = at[2] > 0 ? 'visible' : 'hidden'
      plane.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${s.plane.heading.toFixed(1)}deg) scale(${(0.62 + 0.6 * s.plane.high).toFixed(3)})`
    }
  })

  /** Draws, and goes on for as long as `step` says so. */
  const run = useRef((step: (ms: number) => boolean) => {
    const s = look.current
    cancelAnimationFrame(s.frame)
    const start = performance.now()
    const next = (at: number) => {
      const more = step(Math.max(0, at - start))
      draw.current()
      if (more) s.frame = requestAnimationFrame(next)
    }
    s.frame = requestAnimationFrame(next)
  })

  useEffect(() => {
    const s = look.current
    const element = box.current!
    const fit = () => {
      const [w, h] = [element.clientWidth, element.clientHeight]
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      s.size = [w, h, ratio]
      const paper = canvas.current
      if (!paper) return
      paper.width = Math.round(w * ratio)
      paper.height = Math.round(h * ratio)
      draw.current()
    }
    const watch = new ResizeObserver(fit)
    watch.observe(element)
    fit()
    // She comes back from where she was: from near to far.
    if (s.zoom > 1)
      run.current((ms) => {
        const part = Math.min(1, ms / 600)
        s.zoom = CLOSE - (CLOSE - 1) * (1 - (1 - part) ** 3)
        return part < 1
      })
    return () => {
      watch.disconnect()
      cancelAnimationFrame(s.frame)
    }
  }, [])

  // Off it goes: the plane takes the shortest way, and the globe turns below it.
  useEffect(() => {
    if (!to) return
    const s = look.current
    const [from, goal, began] = [s.plane.at, PLACES[to].at, s.middle]
    s.speed = [0, 0]
    s.zoom = 1
    s.flying = true
    if (calm()) {
      there.current()
      return
    }
    const flight = 1500 + wayBetween(from, goal) * 13
    const down = 420
    const last = { zoom: false }
    run.current((ms) => {
      const part = Math.min(1, ms / flight)
      const soft = part < 0.5 ? 2 * part * part : 1 - (2 - 2 * part) ** 2 / 2
      const at = onTheWay(from, goal, soft)
      s.plane.at = at
      s.plane.high = Math.sin(Math.PI * part) ** 0.6
      s.middle = onTheWay(began, at, Math.min(1, part * 3.5))
      s.trail = Array.from({ length: 31 }, (_, i) => toVec(onTheWay(from, goal, (soft * i) / 30)))
      const ahead = turn(at)(toVec(onTheWay(from, goal, Math.min(1, soft + 0.02))))
      if (part < 0.97) s.plane.heading = Math.atan2(ahead[0], ahead[1]) * DEG
      const landing = Math.max(0, Math.min(1, (ms - flight) / down))
      s.zoom = 1 + (CLOSE - 1) * landing ** 2
      if (landing === 1 && !last.zoom) {
        last.zoom = true
        there.current()
      }
      return landing < 1
    })
  }, [to])

  // A wish: if the flag has not been found after a while, the globe turns to it, and the flag hops.
  useEffect(() => {
    if (!wish || to) return
    const s = look.current
    const timer = setTimeout(() => {
      const [began, goal] = [s.middle, PLACES[wish].at]
      const low: Spot = [goal[0], Math.max(-62, Math.min(62, goal[1]))]
      s.speed = [0, 0]
      if (calm()) {
        s.middle = low
        draw.current()
      } else
        run.current((ms) => {
          const part = Math.min(1, ms / 1300)
          s.middle = onTheWay(began, low, part * part * (3 - 2 * part))
          return part < 1
        })
      flags.current.get(wish)?.classList.add('is-wished')
    }, 9000)
    const all = flags.current
    return () => {
      clearTimeout(timer)
      all.get(wish)?.classList.remove('is-wished')
    }
  }, [wish, to])

  const turnBy = (dx: number, dy: number) => {
    const s = look.current
    const [w, h] = s.size
    const k = DEG / roundOf(w, h)
    const [lon, lat] = s.middle
    s.speed = [-dx * k, dy * k]
    s.middle = [lon + s.speed[0], Math.max(-72, Math.min(72, lat + s.speed[1]))]
  }

  return (
    <div
      ref={box}
      className={`globe-ball ${to ? 'is-flying' : ''}`}
      onPointerDown={(e) => {
        const s = look.current
        if (to || s.finger) return
        cancelAnimationFrame(s.frame)
        s.zoom = 1
        s.finger = { id: e.pointerId, x: e.clientX, y: e.clientY, from: [e.clientX, e.clientY], moved: false }
      }}
      onPointerMove={(e) => {
        const s = look.current
        const finger = s.finger
        if (!finger || finger.id !== e.pointerId || to) return
        if (!finger.moved) {
          if (Math.hypot(e.clientX - finger.from[0], e.clientY - finger.from[1]) < SLOP) return
          finger.moved = true
          holdOn(e.currentTarget, e.pointerId)
          onTurn()
        }
        turnBy(e.clientX - finger.x, e.clientY - finger.y)
        finger.x = e.clientX
        finger.y = e.clientY
        cancelAnimationFrame(s.frame)
        s.frame = requestAnimationFrame(() => draw.current())
      }}
      onPointerUp={(e) => {
        const s = look.current
        const finger = s.finger
        if (!finger || finger.id !== e.pointerId) return
        // The click that follows still has to know that it was a turn.
        setTimeout(() => (s.finger = null), 0)
        if (!finger.moved || calm()) return
        run.current(() => {
          s.speed = [s.speed[0] * 0.94, s.speed[1] * 0.9]
          s.middle = [s.middle[0] + s.speed[0], Math.max(-72, Math.min(72, s.middle[1] + s.speed[1]))]
          return Math.hypot(...s.speed) > 0.04
        })
      }}
      onPointerCancel={() => (look.current.finger = null)}
      onClickCapture={(e) => {
        if (look.current.finger?.moved) e.stopPropagation()
      }}
    >
      <canvas ref={canvas} aria-hidden="true" />
      {PLACE_IDS.map((id) => (
        <button
          key={id}
          ref={(element) => {
            if (element) flags.current.set(id, element)
            else flags.current.delete(id)
          }}
          className={`globe-flag ${photos.includes(id) ? 'is-seen' : ''}`}
          aria-label={PLACES[id].title}
          onClick={() => onPick(id)}
        >
          <i>
            <FlagArt id={id} />
          </i>
        </button>
      ))}
      <span ref={plane} className="globe-plane">
        <PlaneArt />
      </span>
      {guide && !to && <Hand className="globe-hand" />}
    </div>
  )
}
