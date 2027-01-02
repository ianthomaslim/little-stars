/** Folded paper and scissors. What is cut out of it comes again eleven times when the paper is opened. */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { calm } from '../lib/hooks'
import { hiss, unlockAudio } from '../lib/sfx'
import { plain } from './flip'
import { cutOf, LONG, MOST_CORNERS, MOST_CUTS, touches, type Cut, type Flake } from './snow'
import { foldedOn, openedOn, PAPER } from './snowpaint'
import { holdOn } from '../lib/hold'

/** A snowflake, open, of any size. */
export function FlakeArt({ flake, size, opens = false }: { flake: Flake; size: number; opens?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    if (!opens || calm()) {
      openedOn(cv, flake)
      return
    }
    // Fold by fold: one, two, four, and so on round.
    let step = 0
    const steps = [1, 2, 4, 6, 8, 10, 12]
    const show = () => openedOn(cv, flake, steps[step] / 12)
    show()
    const timer = setInterval(() => {
      step++
      show()
      hiss([{ freq: 2200, to: 1200, dur: 0.07, gain: 0.05, tight: 0.6 }])
      if (step === steps.length - 1) clearInterval(timer)
    }, 170)
    return () => clearInterval(timer)
  }, [flake, size, opens])
  return <canvas ref={canvas} className="snow-flake" width={size} height={size} aria-hidden="true" />
}

const snip = () =>
  hiss([
    { freq: 4200, to: 2600, dur: 0.05, gain: 0.07, tight: 1.2 },
    { at: 0.07, freq: 3600, to: 2200, dur: 0.05, gain: 0.06, tight: 1.2 },
  ])

type Props = { flake: Flake; guided: boolean; onCut: (cut: Cut) => void; onFull: () => void }

export function SnowPaper({ flake, guided, onCut, onFull }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const way = useRef<{ id: number; p: number[]; felt: number } | null>(null)
  const [line, setLine] = useState('')
  const [scraps, setScraps] = useState<{ n: number; x: number; y: number } | null>(null)

  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    const fit = () => {
      const scale = Math.min(2, window.devicePixelRatio || 1)
      const [w, h] = [Math.round(cv.clientWidth * scale), Math.round(cv.clientHeight * scale)]
      if (w < 2 || h < 2) return
      if (w !== cv.width || h !== cv.height) {
        cv.width = w
        cv.height = h
      }
      foldedOn(cv, flake)
    }
    fit()
    const watcher = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null
    watcher?.observe(cv)
    return () => watcher?.disconnect()
  }, [flake])

  /** In thousandths of the paper, from its point: see `foldedOn`. */
  const spot = (event: PointerEvent): [number, number] => {
    const box = canvas.current!.getBoundingClientRect()
    const scale = box.height / (LONG * 1.04)
    return [(event.clientX - box.left - box.width / 2) / scale, (box.bottom - event.clientY) / scale - LONG * 0.02]
  }
  const shown = (p: readonly number[]) => {
    let d = ''
    for (let i = 0; i < p.length; i += 2)
      d += `${i ? 'L' : 'M'}${p[i].toFixed(0)} ${(LONG * 1.02 - p[i + 1]).toFixed(0)}`
    return d
  }

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (way.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    if (flake.cuts.length >= MOST_CUTS) {
      onFull()
      return
    }
    holdOn(event.currentTarget, event.pointerId)
    way.current = { id: event.pointerId, p: spot(event), felt: 0 }
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const own = way.current
    if (own?.id !== event.pointerId) return
    const [x, y] = spot(event)
    if (Math.hypot(x - own.p.at(-2)!, y - own.p.at(-1)!) < 9 || own.p.length > 1200) return
    own.p.push(x, y)
    setLine(shown(own.p))
    if (event.timeStamp - own.felt > 190) {
      own.felt = event.timeStamp
      snip()
    }
  }
  const up = (event: PointerEvent<HTMLDivElement>) => {
    const own = way.current
    if (own?.id !== event.pointerId) return
    way.current = null
    setLine('')
    let near = 6
    let p = plain(own.p, near)
    while (p.length > MOST_CORNERS * 2) p = plain(p, (near *= 1.5))
    const cut = cutOf(p)
    if (!cut || !touches(cut)) return
    snip()
    onCut(cut)
    const n = cut.length / 2
    const mid = [0, 1].map((k) => cut.reduce((sum, at, i) => (i % 2 === k ? sum + at : sum), 0) / n)
    setScraps((was) => ({ n: (was?.n ?? 0) + 1, x: mid[0], y: LONG * 1.02 - mid[1] }))
  }

  return (
    <div
      className="snow-paper"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="img"
      aria-label="Folded paper to cut"
    >
      <div className="snow-fold">
        <canvas ref={canvas} />
        <svg viewBox="-312 0 624 1040" aria-hidden="true">
          {line && <path d={line} className="snow-cutting" />}
          {scraps && (
            <g key={scraps.n} className="snow-scraps" fill={PAPER[flake.paper][0]} stroke="#9fc3e6" strokeWidth={4}>
              {[-26, 4, 30].map((dx, i) => (
                <path key={dx} d={`M${scraps.x + dx} ${scraps.y + i * 9 - 12}l28-10 6 26Z`} />
              ))}
            </g>
          )}
        </svg>
        {guided && <Hand className="snow-cuts" />}
      </div>
    </div>
  )
}
