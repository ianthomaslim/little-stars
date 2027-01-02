/**
 * Draw with me: Twinkle shows a line, she draws it, and then comes the next one. Her line stays as she has drawn it.
 * When she has been all along the pale line the next step comes by itself; drawn in some other way, the arrow goes on.
 * In the end there is a picture of her own, and she colours it.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { calm, useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { markGuided, needsGuide } from '../lib/store'
import { coveredOf } from '../tracing/following'
import { resample, type Pt } from '../tracing/geometry'
import { drawDot, drawEnd, drawPiece, redraw, type Op, type Stroke } from './ink'
import { savePicture } from './keep'
import { LessonArt } from './LessonArt'
import { DRAW_SAY, type Lesson } from './lessons'
import { useSheet } from './useSheet'
import '../styles/draw.css'
import { holdOn } from '../lib/hold'

const BOX = { w: 100, h: 100 }
/** As wide as the lines of the pictures to colour, and a little more: it is a crayon. */
const PEN = 2.2
/** So much of a line has to be there, and no further beside it than this. */
const ENOUGH = 0.6
const BESIDE = 9
/** Time to draw a little more before the next step comes. */
const BREATH_MS = 750
/** Nothing has happened for a while. */
const QUIET_MS = 9000
/** How fast the hand shows a line, in page units in a second. */
const HAND_SPEED = 48

type Props = {
  lesson: Lesson
  /** What she drew the last time, and how far she had come. */
  begun?: { ops: Op[]; step: number }
  onDrawn: (ops: Op[]) => void
  onHome: () => void
}

type Live = { pointer: number; op: Stroke; length: number }

/** The hand goes along the lines, again and again. */
function Showing({ lines }: { lines: Pt[][] }) {
  const hand = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const put = ({ x, y }: Pt) => {
      if (hand.current) Object.assign(hand.current.style, { left: `${x}%`, top: `${y}%` })
    }
    const ways = lines.map((one) => resample(one, 1))
    put(ways[0][0])
    if (calm()) return
    let frame = 0
    let way = 0
    let from = performance.now()
    const go = (now: number) => {
      // The first frame may have begun before the hand did.
      const at = Math.max(0, Math.floor(((now - from) / 1000) * HAND_SPEED))
      const points = ways[way]
      put(points[Math.min(at, points.length - 1)])
      // A short rest at the end of a line, and a longer one after the last.
      if (at > points.length + (way === ways.length - 1 ? 40 : 10)) {
        way = (way + 1) % ways.length
        from = now
      }
      frame = requestAnimationFrame(go)
    }
    frame = requestAnimationFrame(go)
    return () => cancelAnimationFrame(frame)
  }, [lines])
  return (
    <span className="paint-spot draw-hand" ref={hand}>
      <Hand />
    </span>
  )
}

const pointsOf = ({ p }: { p: number[] }): Pt[] =>
  Array.from({ length: p.length / 2 }, (_, i) => ({ x: p[i * 2], y: p[i * 2 + 1] }))

export function DrawWithMe({ lesson, begun, onDrawn, onHome }: Props) {
  const { steps } = lesson
  const [step, setStep] = useState(Math.min(begun?.step ?? 0, steps.length - 1))
  const [showing, setShowing] = useState(false)
  /** She has drawn something for this step. */
  const [tried, setTried] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const [lines, setLines] = useState(begun?.ops.length ?? 0)
  const [talking, setTalking] = useState(false)
  const ops = useRef<Op[]>(begun?.ops ?? [])
  const live = useRef<Live | null>(null)
  const now = useRef({ step, over: false, from: begun?.ops.length ?? 0, quiet: 0, going: 0, voice: 0 })
  const { sheet, canvas, ink, scale, at } = useSheet(BOX, ops)
  const later = useLater()
  const alive = useAlive()

  const say = (text: string) => {
    const mine = ++now.current.voice
    setTalking(true)
    return speak(text).then(() => {
      const current = alive() && mine === now.current.voice
      if (current) setTalking(false)
      return current
    })
  }

  const keep = (over = false) =>
    savePicture({ page: lesson.id, ops: ops.current, fills: [], ...(over ? {} : { step: now.current.step }) })

  /** When nothing happens for a while: what to do, once more. */
  const listen = () => {
    const mine = ++now.current.quiet
    later(() => {
      const s = now.current
      if (mine !== s.quiet || s.over || live.current) return
      if (ops.current.length > s.from) void say(DRAW_SAY.arrow)
      else {
        void say(steps[s.step].say)
        setShowing(true)
      }
    }, QUIET_MS)
  }

  const tell = (index: number, before = '') => {
    setShowing(true)
    void say(`${before}${steps[index].say}`).then((current) => current && listen())
  }

  useMount(() => {
    const first = needsGuide('draw-with-me')
    if (first) markGuided('draw-with-me')
    tell(now.current.step, `${DRAW_SAY.go(lesson)} ${first ? `${DRAW_SAY.free} ` : ''}`)
  })

  const goOn = () => {
    const s = now.current
    if (s.over) return
    s.going++
    s.from = ops.current.length
    setTried(false)
    if (s.step + 1 < steps.length) {
      s.step++
      setStep(s.step)
      keep()
      tell(s.step)
      return
    }
    s.over = true
    s.quiet++
    setDrawn(true)
    setShowing(false)
    keep(true)
    sfx.win()
    const wait = new Promise<void>((resolve) => later(resolve, 1900))
    void Promise.all([say(DRAW_SAY.done(lesson)), wait]).then(() => alive() && onDrawn(ops.current))
  }

  const next = () => {
    unlockAudio()
    const s = now.current
    if (s.over) return
    if (ops.current.length === s.from) {
      sfx.tap()
      return tell(s.step)
    }
    sfx.chime(s.step)
    goOn()
  }

  const undo = () => {
    unlockAudio()
    const s = now.current
    const ctx = ink()
    if (s.over || !ctx || ops.current.length === 0) return
    sfx.tap()
    s.going++
    ops.current.pop()
    s.from = Math.min(s.from, ops.current.length)
    setTried(ops.current.length > s.from)
    setLines(ops.current.length)
    redraw(ctx, ops.current, scale())
    keep()
    listen()
  }

  const down = (event: PointerEvent<HTMLDivElement>) => {
    const ctx = ink()
    if (!ctx || live.current || now.current.over) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    now.current.going++
    now.current.quiet++
    setShowing(false)
    const op: Stroke = { t: 's', c: 'black', w: PEN, p: at(event.clientX, event.clientY) }
    live.current = { pointer: event.pointerId, op, length: 0 }
    drawDot(ctx, op, scale())
  }

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const stroke = live.current
    const ctx = ink()
    if (!stroke || !ctx || event.pointerId !== stroke.pointer) return
    const native = event.nativeEvent
    const between = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : []
    const p = stroke.op.p
    for (const e of between.length > 0 ? between : [native]) {
      const [x, y] = at(e.clientX, e.clientY)
      if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < 0.5) continue
      p.push(x, y)
      stroke.length = drawPiece(ctx, stroke.op, p.length / 2 - 1, scale(), stroke.length)
    }
  }

  const up = (event: PointerEvent<HTMLDivElement>) => {
    const stroke = live.current
    if (!stroke || event.pointerId !== stroke.pointer) return
    live.current = null
    const ctx = ink()
    if (ctx) drawEnd(ctx, stroke.op, scale(), stroke.length)
    ops.current.push(stroke.op)
    setTried(true)
    setLines(ops.current.length)
    keep()
    listen()
    const s = now.current
    const mine = ops.current.slice(s.from).flatMap((op) => (op.t === 's' ? [pointsOf(op)] : []))
    const all = steps[s.step].lines.every((one) => coveredOf(resample(one, 3), mine, BESIDE) >= ENOUGH)
    if (!all) return
    const going = ++s.going
    later(() => {
      if (going !== s.going || live.current) return
      sfx.chime(s.step)
      goOn()
    }, BREATH_MS)
  }

  return (
    <div className="screen paint draw">
      <TopBar
        onHome={onHome}
        prompt={DRAW_SAY.go(lesson)}
        caption={drawn ? DRAW_SAY.done(lesson) : steps[step].say}
        onReplay={() => {
          unlockAudio()
          if (!now.current.over) tell(now.current.step)
        }}
        talking={talking}
      >
        <div className="paint-actions">
          <button className="round-btn" onClick={undo} disabled={lines === 0 || drawn} aria-label="Undo">
            <Icon name="undo" />
          </button>
          <button
            className={`round-btn paint-done ${tried && !drawn ? 'ready' : ''}`}
            onClick={next}
            disabled={drawn}
            aria-label="The next step"
          >
            <Icon name="next" />
          </button>
        </div>
      </TopBar>
      <main className="paint-body">
        <div className="paint-stage">
          <div
            className={`paint-sheet draw-sheet ${drawn ? 'drawn' : ''}`}
            ref={sheet}
            data-draw
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onContextMenu={(event) => event.preventDefault()}
            role="img"
            aria-label={`Your ${lesson.name}`}
          >
            <div className="paint-clip">
              {!drawn && <LessonArt key={step} className="draw-ghost" lesson={lesson} only={step} />}
              <canvas ref={canvas} className="paint-ink" />
            </div>
            {showing && <Showing key={step} lines={steps[step].lines} />}
          </div>
        </div>
        <ol className="draw-steps" aria-label="The steps">
          {steps.map((_, i) => (
            <li key={i} className={drawn || i < step ? 'done' : i === step ? 'now' : ''}>
              <LessonArt lesson={lesson} until={i} />
            </li>
          ))}
        </ol>
      </main>
    </div>
  )
}
