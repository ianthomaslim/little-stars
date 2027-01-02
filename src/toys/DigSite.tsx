/** Sand, and something under it. She brushes it away with a finger, and bone after bone comes to light. */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { calm, useLater, useMount } from '../lib/hooks'
import { seededRng } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle } from '../lib/talk'
import { PieceArt } from './DinoArt'
import { boxAt, piecesOf } from './dinobones'
import type { DinoId } from './dinos'
import type { PieceId } from './dinoshape'
import { brushAway, bury, isOut, paintSand, uncover, type Buried } from './dinosand'
import { holdOn } from '../lib/hold'

const HEARD_MS = 150
/** Nothing found for so long: something glitters in the sand. */
const HINT_MS = 9000

type Props = {
  id: DinoId
  guide: boolean
  /** One has come to light. */
  onFound: (piece: PieceId, all: boolean) => void
}

export function DigSite({ id, guide, onFound }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const brush = useRef<HTMLSpanElement>(null)
  const [lying, setLying] = useState<Buried[]>([])
  const [found, setFound] = useState<PieceId[]>([])
  const [glitter, setGlitter] = useState<PieceId | null>(null)
  const [started, setStarted] = useState(false)
  const [seed] = useState(() => Math.floor(Math.random() * 1e6))
  const later = useLater()
  const { watch } = useIdle()
  const s = useRef({
    buried: [] as Buried[],
    fingers: new Map<number, [number, number]>(),
    wide: 30,
    heard: 0,
    still: false,
    /** The size of the stage the sand was strewn for. */
    w: 0,
    h: 0,
  })

  const hint = () =>
    watch(() => {
      setGlitter(s.current.buried.find((one) => !isOut(one))?.piece ?? null)
      hint()
    }, HINT_MS)
  useMount(hint)

  // The sand is strewn anew when the screen turns. What has been found stays found.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const at = s.current
    at.still = calm()
    const strew = () => {
      const [w, h] = [el.clientWidth, el.clientHeight]
      const cv = canvas.current
      const ctx = cv?.getContext('2d')
      if (!cv || !ctx || w === 0 || h === 0) return
      const sharp = Math.min(2, window.devicePixelRatio || 1)
      // The bubble above grows and shrinks with its words: then the sand, and what is brushed away of it, only stretches.
      if (w === at.w && at.buried.length > 0) {
        if (h === at.h) return
        const before = document.createElement('canvas')
        before.width = cv.width
        before.height = cv.height
        before.getContext('2d')?.drawImage(cv, 0, 0)
        cv.height = h * sharp
        ctx.setTransform(sharp, 0, 0, sharp, 0, 0)
        ctx.drawImage(before, 0, 0, w, h)
        const k = h / at.h
        at.h = h
        at.buried = at.buried.map((one) => ({
          ...one,
          y: one.y * k,
          points: one.points.map((point) => ({ ...point, y: point.y * k })),
        }))
        setLying(at.buried)
        return
      }
      at.w = w
      at.h = h
      cv.width = w * sharp
      cv.height = h * sharp
      ctx.setTransform(sharp, 0, 0, sharp, 0, 0)
      const out = new Set(at.buried.filter(isOut).map(({ piece }) => piece))
      at.wide = Math.min(58, Math.max(24, Math.min(w, h) * 0.072))
      at.buried = bury(piecesOf(id), (piece) => boxAt(id, piece), w, h, seededRng(seed))
      paintSand(ctx, w, h, seed, at.buried, (piece) => boxAt(id, piece))
      for (const one of at.buried) {
        if (!out.has(one.piece)) continue
        for (const point of one.points) {
          point.clear = true
          brushAway(ctx, [point.x, point.y], [point.x, point.y], at.wide)
        }
      }
      setLying(at.buried)
    }
    strew()
    const watcher = new ResizeObserver(strew)
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [id, seed])

  const place = (event: PointerEvent): [number, number] => {
    const box = stage.current!.getBoundingClientRect()
    // The stage has a border of its own.
    return [event.clientX - box.left - stage.current!.clientLeft, event.clientY - box.top - stage.current!.clientTop]
  }

  const dust = (x: number, y: number) => {
    const el = stage.current
    if (!el || s.current.still) return
    for (let i = 0; i < 3; i++) {
      const grain = document.createElement('i')
      grain.className = 'dino-dust'
      el.append(grain)
      const a = Math.random() * Math.PI * 2
      const far = s.current.wide * (0.9 + Math.random() * 1.1)
      const [fx, fy] = [x + Math.cos(a) * s.current.wide * 0.7, y + Math.sin(a) * s.current.wide * 0.7]
      const flight = grain.animate(
        [
          { transform: `translate(${fx}px, ${fy}px) scale(1)`, opacity: 0.9 },
          {
            transform: `translate(${x + Math.cos(a) * far}px, ${y + Math.sin(a) * far + 14}px) scale(0.3)`,
            opacity: 0,
          },
        ],
        { duration: 420, easing: 'ease-out' },
      )
      flight.onfinish = () => grain.remove()
    }
  }

  const stroke = (from: [number, number], to: [number, number], time: number) => {
    const at = s.current
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    brushAway(ctx, from, to, at.wide)
    if (time - at.heard > HEARD_MS) {
      at.heard = time
      sfx.brushing(Math.min(1, Math.hypot(to[0] - from[0], to[1] - from[1]) / 40))
      dust(...to)
    }
    for (const piece of uncover(at.buried, from, to, at.wide)) bring(piece, ctx)
  }

  /** It is out: the last of the sand falls off, and it shines. */
  const bring = (piece: PieceId, ctx: CanvasRenderingContext2D) => {
    const at = s.current
    const one = at.buried.find((each) => each.piece === piece)!
    for (const point of one.points) {
      point.clear = true
      brushAway(ctx, [point.x, point.y], [point.x, point.y], at.wide)
    }
    sfx.chime(3 + at.buried.filter(isOut).length * 2)
    setFound((was) => [...was, piece])
    setGlitter(null)
    hint()
    onFound(piece, at.buried.every(isOut))
  }

  const follow = ([x, y]: [number, number]) => {
    if (brush.current) brush.current.style.transform = `translate(${x}px, ${y}px)`
  }
  const down = (event: PointerEvent<HTMLDivElement>) => {
    unlockAudio()
    setStarted(true)
    const at = place(event)
    s.current.fingers.set(event.pointerId, at)
    holdOn(event.currentTarget, event.pointerId)
    brush.current?.classList.add('is-down')
    follow(at)
    stroke(at, at, event.timeStamp)
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const from = s.current.fingers.get(event.pointerId)
    if (!from) return
    const to = place(event)
    if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 2) return
    s.current.fingers.set(event.pointerId, to)
    follow(to)
    stroke(from, to, event.timeStamp)
  }
  const up = (event: PointerEvent<HTMLDivElement>) => {
    s.current.fingers.delete(event.pointerId)
    if (s.current.fingers.size === 0) later(() => brush.current?.classList.remove('is-down'), 120)
  }

  const first = lying[0]
  const shining = lying.find(({ piece }) => piece === glitter)
  return (
    <div
      ref={stage}
      className="dino-site"
      role="img"
      aria-label="Sand with bones in it"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {lying.map(({ piece, x, y, size, turn }) => {
        const { w, h } = boxAt(id, piece)
        return (
          <span
            key={piece}
            className={`dino-buried ${found.includes(piece) ? 'is-out' : ''}`}
            style={{ left: x, top: y, width: w * size, height: h * size, rotate: `${turn}deg` }}
          >
            <PieceArt id={id} piece={piece} />
          </span>
        )
      })}
      <canvas ref={canvas} />
      {shining && !found.includes(shining.piece) && (
        <span className="dino-glitter" style={{ left: shining.x, top: shining.y }} aria-hidden="true">
          <svg viewBox="0 0 40 40">
            <path d="M20 2Q22 18 38 20Q22 22 20 38Q18 22 2 20Q18 18 20 2Z" fill="#fff" />
          </svg>
        </span>
      )}
      {guide && !started && first && (
        <span className="dino-show" style={{ left: first.x, top: first.y }}>
          <Hand />
        </span>
      )}
      <span ref={brush} className="dino-brush" aria-hidden="true">
        <svg viewBox="0 0 60 90">
          <rect x={23} y={2} width={14} height={42} rx={7} fill="#d9622b" />
          <rect x={14} y={40} width={32} height={14} rx={4} fill="#8a5a34" />
          <path d="M14 54H46L50 84Q30 92 10 84Z" fill="#f2d9a2" />
          <path d="M20 56L18 84M30 56V87M40 56L42 84" stroke="#c9a25f" strokeWidth={2} />
        </svg>
      </span>
    </div>
  )
}
