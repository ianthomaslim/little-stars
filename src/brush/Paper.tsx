/**
 * The rice paper, and the brush that writes on it. Her finger leaves a trace of water wherever it goes, which dries
 * away. Where it follows the stroke that comes next, there is ink, and it takes the shape of a real brush stroke: what
 * is seen of its outline grows along its middle line.
 *
 * All of this happens many times a second, so it goes straight to the drawing and not through React.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import {
  follow,
  pointAt,
  putDown,
  REACH,
  strayed,
  strokesOf,
  type Astray,
  type Help,
  type Press,
  type Stroke,
} from '../games/brush'
import { useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle } from '../lib/talk'
import { dist, pathData, type Pt } from '../tracing/geometry'
import { MagicBrush } from './MagicBrush'
import { holdOn } from '../lib/hold'

type Props = {
  hanzi: string
  help: Help
  /** They do it together: the brush shows the way of every stroke, over and over. */
  coaching: boolean
  /** Nothing can be written yet, or no more. */
  closed: boolean
  /** It is written, and about to come to life. */
  awake: boolean
  /** The brush went down on the paper. */
  onPress: () => void
  /** So many strokes are written. */
  onStroke: (written: number) => void
  onWritten: () => void
  /** A line that is no stroke, and how many of those there were for this character. */
  onStray: (astray: Astray, times: number) => void
  /** Where she is to find the way by herself, the brush had to show it, so many times in this character. */
  onShown: (times: number) => void
}

/** How wide the ink runs along the middle line: wider than any stroke, whose outline cuts it to its shape. */
const INK = 19
/** The strokes are drawn in this box, and everything else in one of 100. */
const BOX = 512
/** A line this long that has not written anything is a mistake. */
const LOST = 30
/** So many taps one after the other that write nothing, and the red dot comes. */
const TAPS = 3
/** How long water stays on the paper. */
const DRY_MS = 1300
/** So long her finger is away before the brush shows the way again; when they do it together, sooner. */
const AGAIN_MS = 4200
const TOGETHER_MS = 2400
/** With nothing happening on the levels with less help: the red dot, and then the brush. */
const WONDER_MS = 5500
/** One breath of the brush after the other. */
const BREATH_MS = 120

type Drop = { x: number; y: number; wide: number; born: number; first: boolean }

/** What is shown of the stroke that comes next: nothing, where it begins, or the brush going along it. */
type Aid = 0 | 1 | 2

/** The middle line as far as the ink has come, from a little before its beginning so that the outline is full there. */
function inkPath(stroke: Stroke, shown: number): string {
  const [a, b] = stroke.points
  const long = dist(a, b) || 1
  const before = { x: a.x - ((b.x - a.x) / long) * 5, y: a.y - ((b.y - a.y) / long) * 5 }
  return pathData([before, ...stroke.points.filter((_, i) => stroke.at[i] < shown), pointAt(stroke, shown)])
}

/** The hand with the brush is as large as the paper, so that a part of a hundred is the same for both. */
const placed = ({ x, y }: Pt) => `translate(${x}%, ${y}%)`
const dotStyle = ({ x, y }: Pt): CSSProperties => ({ left: `${x}%`, top: `${y}%` })

export function Paper({ hanzi, help, coaching, closed, awake, onPress, onStroke, onWritten, onStray, onShown }: Props) {
  const strokes = strokesOf(hanzi)
  const clip = useId()
  /** The stroke that comes next, and how many lie there finished. */
  const [next, setNext] = useState(0)
  const [dry, setDry] = useState(0)
  /** Where the ink of this stroke ended when she last lifted the brush. */
  const [lifted, setLifted] = useState(0)
  const [held, setHeld] = useState(false)
  const [nudge, setNudge] = useState<Aid>(0)
  /** From memory: the character is there until she begins. */
  const [fresh, setFresh] = useState(help === 'memory')

  const sheet = useRef<HTMLDivElement>(null)
  const inks = useRef<(SVGPathElement | null)[]>([])
  const water = useRef<HTMLCanvasElement>(null)
  const hand = useRef<HTMLDivElement>(null)
  const showing = useRef<Animation | null>(null)
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    next: 0,
    /** How far each stroke is written, and how much of that is to be seen: the ink runs after the finger. */
    written: strokes.map(() => 0),
    shown: strokes.map(() => 0),
    drops: [] as Drop[],
    frame: 0,
    strays: 0,
    taps: 0,
    nudge: 0 as Aid,
    helped: 0,
    /** The finger that holds the brush. */
    pen: null as null | { id: number; press: Press; from: Pt; far: number; done: boolean; lost: boolean },
    breath: 0,
  })

  const aid: Aid = help === 'full' || coaching ? 2 : nudge

  // ------------------------------------------------------------ ink and water

  /** Draws the water. True while there is some left on the paper. */
  const drawWater = (): boolean => {
    const s = now.current
    const canvas = water.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return false
    const time = performance.now()
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    s.drops = s.drops.filter((drop) => time - drop.born < DRY_MS)
    const scale = canvas.width / 100
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#60748e'
    s.drops.forEach((drop, i) => {
      const before = drop.first ? drop : (s.drops[i - 1] ?? drop)
      const left = 1 - (time - drop.born) / DRY_MS
      // It dries from the edges. The canvas as a whole lets the paper shine through: piece by piece that would show
      // where the pieces overlap.
      ctx.lineWidth = drop.wide * scale * Math.sqrt(left)
      ctx.beginPath()
      ctx.moveTo(before.x * scale, before.y * scale)
      ctx.lineTo(drop.x * scale + 0.01, drop.y * scale)
      ctx.stroke()
    })
    return s.drops.length > 0
  }

  const draw = () => {
    const s = now.current
    s.frame = 0
    let more = drawWater()
    strokes.forEach((stroke, i) => {
      const gap = s.written[i] - s.shown[i]
      if (gap <= 0) return
      s.shown[i] = gap < 0.6 ? s.written[i] : s.shown[i] + Math.max(0.6, gap * 0.34)
      inks.current[i]?.setAttribute('d', inkPath(stroke, s.shown[i]))
      if (s.shown[i] < s.written[i]) more = true
      else if (s.written[i] === stroke.length) setDry((n) => Math.max(n, i + 1))
    })
    if (more) flow()
  }

  /** Draws from now on, until all is still. */
  const flow = () => {
    const s = now.current
    if (!s.frame) s.frame = requestAnimationFrame(draw)
  }

  // --------------------------------------------------------------- the brush

  const putBrush = (place: Pt) => {
    if (hand.current) hand.current.style.transform = placed(place)
  }

  /** One step more of help, where she gets none to begin with: the red dot first, and then the brush. */
  const more = () => {
    const s = now.current
    if (help === 'full' || coaching || s.nudge === 2) return
    s.nudge = s.nudge === 0 ? 1 : 2
    setNudge(s.nudge)
    if (s.nudge === 2) onShown(++s.helped)
  }
  const helpMore = useRef(more)
  useEffect(() => {
    helpMore.current = more
  })

  // A new stroke, a lifted finger, or more help: the brush goes to where the ink ends, and shows the way from there.
  useEffect(() => {
    const s = now.current
    const stroke = strokesOf(hanzi)[next]
    if (closed || held || !stroke) return
    const begun = s.written[next]
    if (aid > 0) putBrush(pointAt(stroke, begun))
    // The brush goes along what is left of the stroke, by itself. Also where less movement is asked for: it is how she
    // learns which way to go.
    const show = () => {
      const long = stroke.length - begun
      const way = Array.from({ length: 25 }, (_, i) => ({
        transform: placed(pointAt(stroke, begun + (long * i) / 24)),
      }))
      showing.current =
        hand.current?.animate?.(way, {
          duration: 520 + long * 15,
          easing: 'cubic-bezier(0.45, 0, 0.4, 1)',
        }) ?? null
    }
    const guide = (soon: number) =>
      watch(() => {
        show()
        guide(coaching ? TOGETHER_MS : AGAIN_MS)
      }, soon)
    if (aid === 2) guide(begun > 0 ? 1300 : 350)
    // On the levels with less help she gets time to find out by herself.
    else watch(() => helpMore.current(), WONDER_MS)
    return () => {
      rest()
      showing.current?.cancel()
    }
  }, [hanzi, next, aid, closed, held, coaching, watch, rest])

  useMount(() => {
    const canvas = water.current
    const wide = (sheet.current?.getBoundingClientRect().width ?? 0) * Math.min(2, window.devicePixelRatio)
    if (canvas && wide) canvas.width = canvas.height = Math.round(Math.min(700, wide))
    const s = now.current
    return () => cancelAnimationFrame(s.frame)
  })

  // -------------------------------------------------------------- her finger

  const placeOf = (event: PointerEvent): Pt | null => {
    const box = sheet.current?.getBoundingClientRect()
    if (!box || box.width === 0) return null
    return { x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 }
  }

  const finished = () => {
    const s = now.current
    s.next++
    if (s.pen) s.pen.done = true
    sfx.swish()
    s.nudge = 0
    s.taps = 0
    setNudge(0)
    setLifted(0)
    setNext(s.next)
    onStroke(s.next)
    if (s.next === strokes.length) later(onWritten, 300)
  }

  const go = (finger: Pt, first: boolean) => {
    const s = now.current
    const { pen } = s
    if (!pen) return
    const way = dist(pen.press.last, finger)
    const time = performance.now()
    pen.far += way
    // Slow is thick and quick is thin, as it is with a wet brush.
    s.drops.push({ ...finger, wide: Math.max(5, 11 - way * 0.5), born: time, first })
    putBrush(finger)
    flow()
    const stroke = strokes[s.next]
    if (pen.done || !stroke) {
      pen.press.last = finger
      return
    }
    const before = s.written[s.next]
    const after = follow(stroke, before, pen.press, finger, REACH[help])
    if (after > before) {
      s.written[s.next] = after
      if (time - s.breath > BREATH_MS) {
        s.breath = time
        sfx.brushing(Math.min(1, way / 9))
      }
      if (after === stroke.length) finished()
      return
    }
    if (pen.lost || pen.far < LOST || before - pen.press.from > 8) return
    pen.lost = true
    s.strays++
    more()
    onStray(strayed(strokes, s.next, pen.from, REACH[help]), s.strays)
  }

  const down = (event: PointerEvent) => {
    const s = now.current
    if (closed || s.next >= strokes.length || (event.pointerType === 'mouse' && event.button !== 0)) return
    // The side of her hand may have come down first. Whoever writes is the one that holds the brush.
    if (s.pen && (s.pen.done || s.written[s.next] > s.pen.press.from)) return
    const finger = placeOf(event)
    if (!finger) return
    unlockAudio()
    holdOn(sheet.current, event.pointerId)
    rest()
    showing.current?.cancel()
    const press = putDown(s.written[s.next], finger)
    s.pen = { id: event.pointerId, press, from: finger, far: 0, done: false, lost: false }
    setHeld(true)
    setFresh(false)
    onPress()
    sfx.drop()
    go(finger, true)
  }

  const move = (event: PointerEvent) => {
    if (now.current.pen?.id !== event.pointerId) return
    const finger = placeOf(event)
    if (finger) go(finger, false)
  }

  const up = (event: PointerEvent) => {
    const s = now.current
    if (s.pen?.id !== event.pointerId) return
    const { pen } = s
    s.pen = null
    if (!pen.done && !pen.lost && s.written[s.next] === pen.press.from && ++s.taps % TAPS === 0) more()
    setHeld(false)
    setLifted(s.written[s.next] ?? 0)
  }

  // ------------------------------------------------------------- what is seen

  const current = strokes[next]
  const dot = current && !closed && !held && aid > 0 ? pointAt(current, lifted) : null
  /** The pale shapes to write over: all of them, or from memory only the one she is helped with. */
  const pale = (i: number) => i >= next && (help !== 'memory' || coaching || (aid > 0 && i === next))
  return (
    <div
      ref={sheet}
      className={`brush-paper ${closed ? 'closed' : ''} ${awake ? 'awake' : ''} ${held ? 'held' : ''}`}
      data-draw
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="img"
      aria-label={`Write ${hanzi}: ${next} of ${strokes.length} strokes`}
    >
      <svg className="brush-grid" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 3v94M3 50h94" />
        <path d="M3 3l94 94M97 3 3 97" className="slanting" />
      </svg>
      <canvas ref={water} className="brush-water" />
      <svg className="brush-word" viewBox={`0 0 ${BOX} ${BOX}`} aria-hidden="true">
        {strokes.map(
          ({ outline }, i) =>
            pale(i) && (
              <path key={`pale-${i}`} className={`brush-pale ${aid > 0 && i === next ? 'now' : ''}`} d={outline} />
            ),
        )}
        {strokes.map(({ outline }, i) =>
          i < dry ? (
            <path key={`dry-${i}`} className="brush-ink" style={{ '--nth': i } as CSSProperties} d={outline} />
          ) : i <= next ? (
            <g key={`wet-${i}`}>
              <clipPath id={`${clip}${i}`}>
                <path d={outline} />
              </clipPath>
              <g clipPath={`url(#${clip}${i})`}>
                <path
                  ref={(ink) => {
                    inks.current[i] = ink
                  }}
                  className="brush-flow"
                  transform={`scale(${BOX / 100})`}
                  strokeWidth={INK}
                />
              </g>
            </g>
          ) : null,
        )}
      </svg>
      {help === 'memory' && (
        <svg
          className={`brush-model ${fresh && !closed && !coaching ? '' : 'gone'}`}
          viewBox={`0 0 ${BOX} ${BOX}`}
          aria-hidden="true"
        >
          {strokes.map(({ outline }, i) => (
            <path key={i} d={outline} />
          ))}
        </svg>
      )}
      {next > 0 && (
        <span
          key={next}
          className="brush-splash"
          style={dotStyle(pointAt(strokes[next - 1], strokes[next - 1].length))}
        >
          <i />
          <i />
          <i />
        </span>
      )}
      {dot && (
        <b key={`${next}-${aid}`} className={`brush-start ${lifted > 0 ? 'again' : ''}`} style={dotStyle(dot)}>
          {lifted > 0 ? '' : next + 1}
        </b>
      )}
      <div ref={hand} className={`brush-hand ${closed || (aid === 0 && !held) ? 'away' : ''}`}>
        <MagicBrush />
      </div>
    </div>
  )
}
