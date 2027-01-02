/**
 * Magic Mirror: she draws with a finger, and the mirror draws along on every side. There is always something
 * beautiful at the end of it, which can turn round like a kaleidoscope, and hang on her wall next to the paintings.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { keepPicture } from '../paint/wall'
import { keepToy, loadToy } from './keep'
import {
  BRUSHES,
  cleanStrokes,
  drawAll,
  drawTo,
  FOLD_IDS,
  FOLDS,
  MOST,
  newPen,
  noteAt,
  WIDTHS,
  type Brush,
  type Fold,
  type MirrorColour,
  type Pen,
  type Stroke,
} from './mirror'
import { SKY_COLOURS } from './sky'
import type { ToyProps } from './types'
import { BRUSH_NAMES, MIRROR_SAYS } from './words'
import '../styles/mirror.css'
import { holdOn } from '../lib/hold'

const COLOURS: MirrorColour[] = ['rainbow', 'pink', 'yellow', 'green', 'blue', 'purple', 'red', 'orange', 'white']
/** A finger that moves less than this (thousandths of half the paper) adds nothing. */
const STEP = 7
const KEEP_MS = 700
/** One note at most in this time while she draws. */
const NOTE_MS = 130
const TURN_MS = 9000
const SHARPEST = 2

/** Very much on one sheet: the oldest lines make way, rather than that nothing is kept. */
function keepStrokes(strokes: readonly Stroke[]): void {
  let all = strokes
  while (!keepToy('mirror', { strokes: all }) && all.length > 1) all = all.slice(Math.ceil(all.length / 8))
}

function FoldArt({ fold }: { fold: Fold }) {
  const line = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.3,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const
  const { times } = FOLDS[fold]
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {fold === 'butterfly' ? (
        <path
          d="M12 7v11M12 10C9 3 2.5 4 3.5 9.5 4 12.5 8 13 12 12M12 10c3-7 9.5-6 8.5-.5C20 12.5 16 13 12 12M12 13c-5-.5-7.5 2-6 5 1.3 2.5 5 1.5 6-2.5M12 13c5-.5 7.5 2 6 5-1.3 2.5-5 1.5-6-2.5"
          {...line}
          strokeWidth={1.9}
        />
      ) : (
        Array.from({ length: times }, (_, i) => (
          <g
            key={i}
            transform={`rotate(${(i * 360) / times} 12 12)`}
            {...line}
            strokeWidth={fold === 'wheel' ? 2.3 : 2}
          >
            {fold === 'flower' && <ellipse cx={12} cy={6.3} rx={3} ry={4.2} />}
            {fold === 'snowflake' && <path d="M12 12V2.5M9.3 4.3 12 7l2.7-2.7" />}
            {fold === 'wheel' && <path d="M12 12q4.5-3 1.5-9" />}
          </g>
        ))
      )}
    </svg>
  )
}

function BrushArt({ brush }: { brush: Brush }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {brush === 'line' && (
        <path
          d="M4 18C6 6 11 5 12 12s6 6 8-6"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.4}
          strokeLinecap="round"
        />
      )}
      {brush === 'beads' &&
        [
          [4.5, 17],
          [8, 11],
          [12.5, 9],
          [16.5, 12],
          [20, 7],
        ].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.5} />)}
      {brush === 'stars' &&
        [
          [6.5, 15.5],
          [15.5, 8.5],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={`translate(${x - 12} ${y - 12})`}
            d="M12 5.5l1.8 4 4.3.4-3.2 2.9.9 4.2L12 14.8 8.2 17l.9-4.2-3.2-2.9 4.3-.4z"
          />
        ))}
    </svg>
  )
}

export function MirrorToy({ onBack }: ToyProps) {
  const [fold, setFold] = useState<Fold>('flower')
  const [brush, setBrush] = useState<Brush>('line')
  const [colour, setColour] = useState<MirrorColour>('rainbow')
  const [thick, setThick] = useState(1)
  const [count, setCount] = useState(0)
  const [turning, setTurning] = useState(false)
  const [guide, setGuide] = useState(false)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const canvas = useRef<HTMLCanvasElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const now = useRef({
    strokes: [] as Stroke[],
    /** What a new page took away: undo brings it back. */
    wiped: null as Stroke[] | null,
    live: null as { pointer: number; stroke: Stroke; pen: Pen } | null,
    note: 0,
    saving: undefined as ReturnType<typeof setTimeout> | undefined,
    turn: 0,
    w: 1,
    h: 1,
  })

  /** The pencil, in the middle of the paper, and how many pixels a thousandth of half its short side is. */
  const pen = (): [CanvasRenderingContext2D, number] | null => {
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return null
    ctx.setTransform(1, 0, 0, 1, cv.width / 2, cv.height / 2)
    return [ctx, Math.min(cv.width, cv.height) / 2000]
  }

  const again = () => {
    const tool = pen()
    if (!tool) return
    const [ctx, scale] = tool
    const { width, height } = ctx.canvas
    ctx.clearRect(-width / 2, -height / 2, width, height)
    drawAll(ctx, now.current.strokes, scale)
  }

  const keep = () => {
    const s = now.current
    setCount(s.strokes.length)
    clearTimeout(s.saving)
    s.saving = setTimeout(() => keepStrokes(s.strokes), KEEP_MS)
  }

  useMount(() => {
    const s = now.current
    const kept = loadToy('mirror') as { strokes?: unknown } | null
    s.strokes = cleanStrokes(kept?.strokes)
    setCount(s.strokes.length)
    const last = s.strokes[s.strokes.length - 1]
    if (last) setFold(last.f)
    setGuide(s.strokes.length === 0 && needsGuide('toy-mirror'))
    void say(MIRROR_SAYS.how)
    return () => {
      clearTimeout(s.saving)
      keepStrokes(s.strokes)
    }
  })

  useEffect(() => {
    const el = paper.current
    const cv = canvas.current
    if (!el || !cv) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      const scale = Math.min(window.devicePixelRatio || 1, SHARPEST)
      const [w, h] = [Math.max(1, Math.round(box.width * scale)), Math.max(1, Math.round(box.height * scale))]
      now.current.w = box.width
      now.current.h = box.height
      if (cv.width === w && cv.height === h) return
      cv.width = w
      cv.height = h
      again()
    }
    fit()
    const watcher = new ResizeObserver(fit)
    watcher.observe(el)
    return () => watcher.disconnect()
    // Set up once: everything it needs is in refs.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  const place = (event: { clientX: number; clientY: number }): [number, number] => {
    const box = paper.current!.getBoundingClientRect()
    const half = Math.min(box.width, box.height) / 2000
    return [
      Math.round((event.clientX - box.left - box.width / 2) / half),
      Math.round((event.clientY - box.top - box.height / 2) / half),
    ]
  }

  const ring = (x: number, y: number) => {
    const at = performance.now()
    if (at - now.current.note < NOTE_MS) return
    now.current.note = at
    sfx.chime(noteAt(x, y))
  }

  const down = (event: PointerEvent<HTMLDivElement>) => {
    const s = now.current
    if (s.live || turning || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    if (guide) {
      setGuide(false)
      markGuided('toy-mirror')
    }
    holdOn(event.currentTarget, event.pointerId)
    const [x, y] = place(event)
    const stroke: Stroke = { f: fold, c: colour, b: brush, w: WIDTHS[thick], p: [x, y] }
    s.live = { pointer: event.pointerId, stroke, pen: newPen() }
    const tool = pen()
    if (tool) drawTo(tool[0], stroke, 0, tool[1], s.live.pen)
    ring(x, y)
  }

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const { live } = now.current
    if (live?.pointer !== event.pointerId) return
    const tool = pen()
    if (!tool) return
    const native = event.nativeEvent
    const between = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : []
    const { p } = live.stroke
    for (const e of between.length > 0 ? between : [native]) {
      const [x, y] = place(e)
      if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < STEP) continue
      p.push(x, y)
      drawTo(tool[0], live.stroke, p.length / 2 - 1, tool[1], live.pen)
      ring(x, y)
    }
  }

  const up = (event: PointerEvent<HTMLDivElement>) => {
    const s = now.current
    if (s.live?.pointer !== event.pointerId) return
    s.strokes = [...s.strokes, s.live.stroke].slice(-MOST)
    s.live = null
    s.wiped = null
    keep()
  }

  const undo = () => {
    const s = now.current
    unlockAudio()
    if (s.wiped) {
      s.strokes = s.wiped
      s.wiped = null
    } else if (s.strokes.length > 0) {
      s.strokes = s.strokes.slice(0, -1)
    } else return
    sfx.flip()
    again()
    keep()
  }

  const fresh = () => {
    const s = now.current
    if (s.strokes.length === 0) return
    unlockAudio()
    s.wiped = s.strokes
    s.strokes = []
    sfx.flip()
    again()
    keep()
    void say(MIRROR_SAYS.fresh)
  }

  /** The drawing on its dark paper, as a picture. */
  const picture = (): string => {
    const cv = canvas.current
    const out = document.createElement('canvas')
    if (!cv) return ''
    out.width = cv.width
    out.height = cv.height
    const ctx = out.getContext('2d')
    if (!ctx) return ''
    ctx.fillStyle = '#1a1c56'
    ctx.fillRect(0, 0, out.width, out.height)
    ctx.drawImage(cv, 0, 0)
    return out.toDataURL('image/png')
  }

  const hang = () => {
    unlockAudio()
    if (now.current.strokes.length === 0) {
      void say(MIRROR_SAYS.empty, true)
      return
    }
    const made = picture()
    if (made) void keepPicture(made, Date.now())
    sfx.star()
    void say(MIRROR_SAYS.hung, true)
  }

  const spin = () => {
    unlockAudio()
    const s = now.current
    const mine = ++s.turn
    if (turning) {
      setTurning(false)
      return
    }
    if (s.strokes.length === 0) {
      void say(MIRROR_SAYS.empty, true)
      return
    }
    setTurning(true)
    void say(MIRROR_SAYS.turn)
    ;[1, 3, 5, 8, 6, 5, 3, 5, 8, 10, 8, 5, 3, 1].forEach((note, i) =>
      later(
        () => {
          if (s.turn === mine) sfx.chime(note)
        },
        600 + i * 560,
      ),
    )
    later(() => {
      if (alive() && s.turn === mine) setTurning(false)
    }, TURN_MS)
  }

  const choose = (act: () => void, words: string) => () => {
    unlockAudio()
    sfx.tap()
    act()
    void say(words)
  }

  return (
    <div className="screen mirror">
      <TopBar
        back
        onHome={onBack}
        prompt="Magic mirror"
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(MIRROR_SAYS.how)
        }}
      >
        <div className="mirror-acts">
          <button className="round-btn" onClick={undo} aria-label="Undo">
            <Icon name="undo" />
          </button>
          <button className="round-btn" onClick={fresh} aria-label="New page">
            <Icon name="page" />
          </button>
          <button className="round-btn" onClick={hang} aria-label="Hang it on my wall">
            <Icon name="frame" />
          </button>
          <button className={`round-btn mirror-spin ${turning ? 'on' : ''}`} onClick={spin} aria-label="Turn it round">
            <Icon name="replay" />
          </button>
        </div>
      </TopBar>
      <main
        className={`mirror-paper fold-${fold} ${count === 0 ? 'blank' : ''}`}
        ref={paper}
        data-draw
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <svg className="mirror-lines" viewBox="-50 -50 100 100" aria-hidden="true">
          {Array.from({ length: FOLDS[fold].times }, (_, i) => (
            <path key={i} d="M0 0V-140" transform={`rotate(${(i * 360) / FOLDS[fold].times})`} />
          ))}
          {fold === 'butterfly' && <path d="M0 0V140" />}
        </svg>
        <canvas ref={canvas} className={turning ? 'turning' : ''} />
        {guide && <Hand className="mirror-hand" />}
      </main>
      <div className="mirror-tools">
        <div className="fw-row" role="group" aria-label="The mirror">
          {FOLD_IDS.map((id) => (
            <button
              key={id}
              className={`fw-pick ${fold === id ? 'on' : ''}`}
              onClick={choose(() => setFold(id), FOLDS[id].name)}
              aria-label={FOLDS[id].name}
              aria-pressed={fold === id}
            >
              <FoldArt fold={id} />
            </button>
          ))}
        </div>
        <div className="fw-row" role="group" aria-label="Brushes">
          {BRUSHES.map((id) => (
            <button
              key={id}
              className={`fw-pick ${brush === id ? 'on' : ''}`}
              onClick={choose(() => {
                setThick((n) => (brush === id ? (n + 1) % WIDTHS.length : n))
                setBrush(id)
              }, BRUSH_NAMES[id])}
              aria-label={BRUSH_NAMES[id]}
              aria-pressed={brush === id}
              style={{ '--thick': [0.55, 0.78, 1][brush === id ? thick : 1] } as CSSProperties}
            >
              <BrushArt brush={id} />
            </button>
          ))}
        </div>
        <div className="fw-row mirror-colours" role="group" aria-label="Colours">
          {COLOURS.map((id) => (
            <button
              key={id}
              className={`fw-pick fw-paint is-${id} ${colour === id ? 'on' : ''}`}
              style={id === 'rainbow' ? undefined : ({ '--ink-of': SKY_COLOURS[id] } as CSSProperties)}
              onClick={choose(() => setColour(id), id === 'rainbow' ? 'Rainbow' : id)}
              aria-label={id}
              aria-pressed={colour === id}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
