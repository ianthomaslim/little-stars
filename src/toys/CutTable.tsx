/**
 * A sheet of paper on the table, and scissors that follow her finger. When she is all the way around, the piece falls
 * out; from folded paper it opens, and both of its sides are the same. She may let go and go on, and nothing is spoilt.
 */
import { useEffect, useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from 'react'
import { Hand } from '../components/Hand'
import { calm, useLater } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import {
  cutOut,
  EDGE,
  FOLD,
  inkOf,
  lengthOf,
  loopOf,
  pathOf,
  PUNCHED,
  SIZE,
  type Dot,
  type Mis,
  type PaperId,
  type PunchId,
} from './paper'
import { Scissors } from './PaperArt'
import { holdOn } from '../lib/hold'

export type Cutter = {
  /** The scissors go around a shape by themselves. */
  punch: (id: PunchId) => void
  /** A new sheet: what was begun is forgotten. */
  anew: () => void
}
type Props = {
  paper: PaperId
  folded: boolean
  guide: boolean
  ref: Ref<Cutter>
  /** The scissors have begun. */
  onBegin: () => void
  onMis: (what: Mis) => void
  /** It is cut out, and is being lifted. */
  onOut: (ring: readonly Dot[], folded: boolean) => void
  /** It has been looked at, and goes to the picture. */
  onPiece: (ring: readonly Dot[]) => void
}

type Blades = { x: number; y: number; turn: number; shut: boolean }
/** Every so many pixels of the sheet the scissors take a new bite. */
const STEP = 15
const SNIP_MS = 170
const PUNCH_MS = 1100
const LIFT_MS = 1900

/** Folded paper, half of which is seen: the scissors begin beside the fold. */
const HOME = (folded: boolean): Blades => ({
  x: folded ? FOLD + 30 : 210,
  y: folded ? 250 : 760,
  turn: folded ? 20 : -30,
  shut: false,
})

/** The outline, all the way round, in little steps. */
function stepped(ring: readonly Dot[]): Dot[] {
  const out: Dot[] = []
  ring.forEach(([x, y], i) => {
    const [a, b] = ring[(i + 1) % ring.length]
    const many = Math.max(1, Math.round(Math.hypot(a - x, b - y) / 24))
    for (let n = 0; n < many; n++) out.push([x + ((a - x) * n) / many, y + ((b - y) * n) / many])
  })
  return [...out, ring[0]]
}

export function CutTable({ paper, folded, guide, ref, onBegin, onMis, onOut, onPiece }: Props) {
  const [line, setLine] = useState<readonly Dot[]>([])
  const [blades, setBlades] = useState<Blades>(() => HOME(folded))
  const [ring, setRing] = useState<readonly Dot[] | null>(null)
  const sheet = useRef<SVGSVGElement>(null)
  const later = useLater()
  const s = useRef({ line: [] as Dot[], pointer: null as number | null, bit: 0, busy: false, running: 0 })

  useEffect(() => {
    const here = s.current
    return () => cancelAnimationFrame(here.running)
  }, [])

  const show = (next: Dot[]) => {
    s.current.line = next
    setLine(next)
  }
  const anew = () => {
    cancelAnimationFrame(s.current.running)
    s.current.busy = false
    s.current.pointer = null
    setRing(null)
    show([])
    setBlades(HOME(folded))
  }

  const out = (found: readonly Dot[], opens: boolean) => {
    const here = s.current
    here.pointer = null
    here.busy = true
    setRing(found)
    sfx.snip()
    buzz()
    later(() => sfx.flip(), 260)
    onOut(found, opens)
    later(() => onPiece(found), calm() ? 1200 : LIFT_MS)
  }
  const finish = (loop: readonly Dot[]) => {
    const found = cutOut(loop, folded)
    if (typeof found === 'string') {
      s.current.pointer = null
      sfx.pop()
      show([])
      setBlades(HOME(folded))
      onMis(found)
    } else out(found, folded)
  }

  const punch = (id: PunchId) => {
    const here = s.current
    if (here.busy) return
    here.busy = true
    here.pointer = null
    const way = stepped(PUNCHED[id])
    if (calm()) {
      out(PUNCHED[id], false)
      return
    }
    const start = performance.now()
    let bites = 0
    const go = (time: number) => {
      const part = Math.min(1, Math.max(0, time - start) / PUNCH_MS)
      const n = Math.max(1, Math.round(part * (way.length - 1)))
      const [x, y] = way[n]
      const [a, b] = way[n - 1]
      const bite = Math.floor((part * PUNCH_MS) / 140)
      if (bite > bites) {
        bites = bite
        sfx.snip()
      }
      setLine(way.slice(0, n + 1))
      setBlades({ x, y, turn: (Math.atan2(y - b, x - a) * 180) / Math.PI, shut: bite % 2 === 1 })
      if (part < 1) here.running = requestAnimationFrame(go)
      else out(PUNCHED[id], false)
    }
    here.running = requestAnimationFrame(go)
  }
  useImperativeHandle(ref, () => ({ punch, anew }))

  const spotOf = (event: PointerEvent): Dot => {
    const box = sheet.current!.getBoundingClientRect()
    return [((event.clientX - box.left) / box.width) * SIZE, ((event.clientY - box.top) / box.height) * SIZE]
  }

  const down = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    if (here.busy || here.pointer !== null || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    const at = spotOf(event)
    if (folded && here.line.length === 0 && Math.abs(at[0] - FOLD) > 90) {
      sfx.pop()
      onMis('fold')
      return
    }
    holdOn(event.currentTarget, event.pointerId)
    here.pointer = event.pointerId
    onBegin()
    // She let go for a moment: the cut goes on from where it ended.
    show([...here.line, folded && here.line.length === 0 ? [FOLD, at[1]] : at])
    setBlades((was) => ({ ...was, x: at[0], y: at[1] }))
  }

  const move = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    if (here.pointer !== event.pointerId) return
    const at = spotOf(event)
    const last = here.line[here.line.length - 1]
    const long = Math.hypot(at[0] - last[0], at[1] - last[1])
    if (long < STEP) return
    const bites = event.timeStamp - here.bit > SNIP_MS
    if (bites) {
      here.bit = event.timeStamp
      sfx.snip()
    }
    show([...here.line, at])
    const ahead = (Math.atan2(at[1] - last[1], at[0] - last[0]) * 180) / Math.PI
    setBlades((was) => {
      // They come round softly, the shorter way.
      const by = ((((ahead - was.turn) % 360) + 540) % 360) - 180
      return { x: at[0], y: at[1], turn: was.turn + by * Math.min(1, long / 45), shut: bites ? !was.shut : was.shut }
    })
    const loop = loopOf(here.line, folded)
    if (loop) finish(loop)
  }

  const up = (event: PointerEvent<SVGSVGElement>) => {
    const here = s.current
    if (here.pointer !== event.pointerId) return
    here.pointer = null
    const { line: own } = here
    const [first, end] = [own[0], own[own.length - 1]]
    const long = lengthOf(own)
    if (own.length < 3) {
      show(own.length === 1 ? [] : own)
      if (own.length === 1) setBlades(HOME(folded))
    } else if (
      folded
        ? end[0] < FOLD + 90 && long > 220
        : long > 420 && Math.hypot(end[0] - first[0], end[1] - first[1]) < long * 0.22
    )
      // Almost there: the last little bit is cut for her.
      finish(folded ? [...own, [FOLD, end[1]]] : own)
  }

  const path = line.length > 1 ? `M${line.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L')}` : ''
  const side = SIZE - 2 * EDGE
  const under = inkOf(paper)
  const home = !folded && !ring && line.length > 14 ? line[0] : null
  return (
    <div className={`paper-sheet ${folded ? 'is-folded' : ''} ${ring ? 'is-out' : ''}`}>
      <svg
        ref={sheet}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        role="img"
        aria-label="A sheet of paper to cut from"
      >
        <clipPath id="paper-right">
          <rect x={FOLD} width={FOLD} height={SIZE} />
        </clipPath>
        <clipPath id="paper-left">
          <rect width={FOLD + 1} height={SIZE} />
        </clipPath>
        <g className="paper-rest">
          {folded ? (
            <>
              <rect x={EDGE} y={EDGE} width={FOLD - EDGE} height={side} className="paper-ghost" />
              <rect x={FOLD} y={EDGE + 10} width={side / 2 + 8} height={side} rx={6} fill="rgb(40 30 60 / 0.25)" />
              <rect x={FOLD} y={EDGE + 5} width={side / 2 + 4} height={side} rx={6} fill={under} />
              <rect x={FOLD} y={EDGE + 5} width={side / 2 + 4} height={side} rx={6} fill="rgb(40 30 60 / 0.16)" />
              <rect x={FOLD} y={EDGE} width={side / 2} height={side} rx={6} fill={under} />
              <rect x={FOLD} y={EDGE} width={26} height={side} fill="url(#paper-crease)" />
            </>
          ) : (
            <>
              <rect x={EDGE + 7} y={EDGE + 12} width={side} height={side} rx={6} fill="rgb(40 30 60 / 0.25)" />
              <rect x={EDGE} y={EDGE} width={side} height={side} rx={6} fill={under} />
            </>
          )}
          {ring && <path d={pathOf(ring)} className="paper-hole" clipPath={folded ? 'url(#paper-right)' : undefined} />}
        </g>
        {home && <circle cx={home[0]} cy={home[1]} r={46} className="paper-home" />}
        {path && !ring && (
          <>
            <path d={path} className="paper-slit" />
            <path d={path} className="paper-slit is-in" />
          </>
        )}
        {ring && (
          <g className="paper-out">
            {folded && !calm() ? (
              <>
                <path d={pathOf(ring)} fill={under} clipPath="url(#paper-right)" />
                <g className="paper-opens">
                  <path d={pathOf(ring)} fill={under} clipPath="url(#paper-left)" />
                </g>
              </>
            ) : (
              <path d={pathOf(ring)} fill={under} />
            )}
            <path d={pathOf(ring)} className="paper-rim" />
          </g>
        )}
        {!ring && (
          <g
            transform={`translate(${blades.x} ${blades.y}) rotate(${blades.turn}) scale(1.15)`}
            className={blades.shut ? 'is-shut' : ''}
          >
            <Scissors />
          </g>
        )}
      </svg>
      {guide && !ring && line.length === 0 && <Hand className="paper-hand" />}
    </div>
  )
}
