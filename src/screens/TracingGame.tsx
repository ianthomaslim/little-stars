/**
 * Trace & Write: follow the line with a finger. The path fills in behind the
 * finger, and each stroke must be drawn from its start, in the right direction.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { yes } from '../games/phrases'
import { useAlive, useLater } from '../lib/hooks'
import { sample } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import {
  getState,
  recordTraced,
  setTracingPosition,
  useStore,
  type RoundResult,
  type TracingSequence,
} from '../lib/store'
import { advance, headingAt, pathData, type Pt } from '../tracing/geometry'
import {
  CAPITAL_LINES,
  GLYPHS,
  LINE_IDS,
  LOWER_IDS,
  NUMBER_IDS,
  SMALL_LINES,
  UPPER_IDS,
  nameGlyphs,
  type Glyph,
} from '../tracing/glyphs'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

type SetId = 'lines' | 'numbers' | 'upper' | 'lower' | 'name'

/** How many shapes or letters make one sitting. */
const SET_SIZE = 5
/** How far (in the 100-wide box) a finger may stray from the line. */
const REACH = 10

/** The square of the drawing box that is shown: the 100 × 100 box with room for thick lines and tails. */
const VIEW = { x: -3, y: -2, size: 106 }

const SEQUENCES: Record<TracingSequence, string[]> = { numbers: NUMBER_IDS, upper: UPPER_IDS, lower: LOWER_IDS }

/** Chooses what to trace, carrying on through numbers and letters from where she stopped. */
function pickSet(set: SetId): string[] {
  const state = getState()
  if (set === 'name') return nameGlyphs(state.profile.name)
  if (set === 'lines') {
    // Favour the shapes she has traced least.
    const traced = state.tracing.traced
    const least = [...LINE_IDS].sort((a, b) => (traced[a] ?? 0) - (traced[b] ?? 0)).slice(0, SET_SIZE + 2)
    return sample(Math.random, least, SET_SIZE)
  }
  const ids = SEQUENCES[set]
  const start = state.tracing[set] % ids.length
  setTracingPosition(set, (start + SET_SIZE) % ids.length)
  return Array.from({ length: SET_SIZE }, (_, i) => ids[(start + i) % ids.length])
}

export function TracingGame({ onFinish, onHome }: Props) {
  const name = useStore((s) => s.profile.name)
  const [ids, setIds] = useState<string[] | null>(null)
  const [index, setIndex] = useState(0)
  const hasName = nameGlyphs(name).length > 0

  useEffect(() => {
    if (!ids) void speak('What shall we trace?')
  }, [ids])

  if (!ids) {
    const options: { id: SetId; label: string; say: string; sample: string }[] = [
      { id: 'lines', label: 'Lines', say: 'Lines and shapes', sample: '' },
      { id: 'numbers', label: 'Numbers', say: 'Numbers', sample: '123' },
      { id: 'upper', label: 'Capitals', say: 'Capital letters', sample: 'ABC' },
      { id: 'lower', label: 'Small letters', say: 'Small letters', sample: 'abc' },
    ]
    if (hasName) options.push({ id: 'name', label: 'My name', say: 'Your name', sample: name.trim() })
    const start = (set: SetId, say: string) => {
      unlockAudio()
      sfx.tap()
      void speak(say)
      setIds(pickSet(set))
    }
    return (
      <div className="screen tracing">
        <TopBar onHome={onHome} prompt="What shall we trace?" onReplay={() => void speak('What shall we trace?')} />
        <main className={`trace-picker count-${options.length}`}>
          {options.map((o) => (
            <button key={o.id} className="trace-option" onClick={() => start(o.id, o.say)}>
              <span className={`trace-sample ${o.sample.length > 5 ? 'long' : ''}`}>
                {o.id === 'lines' ? (
                  <svg viewBox="0 0 100 60" aria-hidden="true">
                    <path d="M8 46 L28 14 L48 46 L68 14 L92 46" />
                  </svg>
                ) : (
                  o.sample
                )}
              </span>
              <span className="trace-label">{o.label}</span>
            </button>
          ))}
        </main>
      </div>
    )
  }

  const glyph = GLYPHS[ids[index]]
  const marks = ids.map((_, i) => (i < index ? true : null))
  const finishGlyph = () => {
    recordTraced(glyph.id)
    if (index + 1 < ids.length) setIndex(index + 1)
    else onFinish({ asked: ids.length, firstTry: ids.length, stars: ids.length, outcome: 'same' })
  }

  return (
    <div className="screen tracing">
      <TopBar
        onHome={onHome}
        prompt={`Trace ${displayName(glyph)}`}
        onReplay={() => void speak(`Trace ${glyph.name}.`)}
        marks={marks}
        current={index}
      />
      <main className="trace-stage">
        <TraceBoard key={`${index}-${glyph.id}`} glyph={glyph} onDone={finishGlyph} />
      </main>
    </div>
  )
}

/** On screen, show the letter itself as she will write it. */
function displayName(glyph: Glyph): string {
  if (glyph.set === 'upper' || glyph.set === 'lower') return `the letter ${glyph.id}`
  return glyph.name
}

function TraceBoard({ glyph, onDone }: { glyph: Glyph; onDone: () => void }) {
  const [stroke, setStroke] = useState(0)
  const [reached, setReached] = useState(-1)
  const [complete, setComplete] = useState(false)
  // The pointer handler runs many times a second: keep its position outside React state.
  const progress = useRef({ stroke: 0, reached: -1, complete: false })
  const svg = useRef<SVGSVGElement>(null)
  const later = useLater()
  const alive = useAlive()

  useEffect(() => {
    void speak(`Trace ${glyph.name}.`)
  }, [glyph])

  const toBox = (event: PointerEvent): Pt | null => {
    const rect = svg.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return null
    return {
      x: VIEW.x + ((event.clientX - rect.left) / rect.width) * VIEW.size,
      y: VIEW.y + ((event.clientY - rect.top) / rect.height) * VIEW.size,
    }
  }

  const follow = (event: PointerEvent) => {
    const now = progress.current
    if (now.complete) return
    // A mouse only draws while its button is held; a finger always is.
    if (event.pointerType === 'mouse' && event.buttons === 0) return
    const finger = toBox(event)
    if (!finger) return
    const points = glyph.strokes[now.stroke]
    const next = advance(points, now.reached, finger, REACH)
    if (next === now.reached) return
    now.reached = next
    if (next < points.length - 1) {
      setReached(next)
      return
    }
    // Stroke finished.
    sfx.pop()
    if (now.stroke + 1 < glyph.strokes.length) {
      now.stroke += 1
      now.reached = -1
      setStroke(now.stroke)
      setReached(-1)
      return
    }
    now.complete = true
    setReached(next)
    setComplete(true)
    sfx.correct()
    buzz()
    const spoken = speak(yes(Math.random))
    const paused = new Promise<void>((resolve) => later(resolve, 1100))
    void Promise.all([spoken, paused]).then(() => {
      if (alive()) onDone()
    })
  }

  const down = (event: PointerEvent) => {
    unlockAudio()
    svg.current?.setPointerCapture?.(event.pointerId)
    follow(event)
  }

  const rules = glyph.rules === 'capital' ? CAPITAL_LINES : glyph.rules === 'small' ? SMALL_LINES : null
  const current = glyph.strokes[stroke]
  const target = current[Math.min(reached + 1, current.length - 1)]
  const heading = headingAt(current, Math.max(0, reached))

  return (
    <div className="trace-cell">
      <svg
        ref={svg}
        className={`trace-board ${complete ? 'complete' : ''}`}
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.size} ${VIEW.size}`}
        onPointerDown={down}
        onPointerMove={follow}
        role="img"
        aria-label={`Trace ${glyph.name}`}
      >
        {rules && (
          <g className="trace-rules">
            <line x1={2} x2={98} y1={rules.top} y2={rules.top} />
            <line x1={2} x2={98} y1={rules.mid} y2={rules.mid} className="dashed" />
            <line x1={2} x2={98} y1={rules.base} y2={rules.base} />
          </g>
        )}
        {/* The pale shape to fill in. */}
        {glyph.strokes.map((points, i) => (
          <path key={`guide-${i}`} className="trace-guide" d={pathData(points)} />
        ))}
        {/* Strokes already drawn, and the part of this one behind the finger. */}
        {glyph.strokes.map((points, i) => {
          const shown = complete || i < stroke ? points.length : i === stroke ? reached + 1 : 0
          return shown > 0 ? <path key={`ink-${i}`} className="trace-ink" d={pathData(points, shown)} /> : null
        })}
        {!complete && (
          <>
            <path className="trace-dashes" d={pathData(current.slice(Math.max(0, reached)))} />
            {/* Where the strokes still to come begin. */}
            {glyph.strokes.map((points, i) =>
              i > stroke ? (
                <g key={`start-${i}`} className="trace-start later">
                  <circle cx={points[0].x} cy={points[0].y} r={4.2} />
                  <text x={points[0].x} y={points[0].y} textAnchor="middle" dominantBaseline="central">
                    {i + 1}
                  </text>
                </g>
              ) : null,
            )}
            <g className="trace-target" transform={`translate(${target.x} ${target.y})`}>
              <circle r={7} className="trace-pulse" />
              <circle r={5.4} />
              {reached < 0 && glyph.strokes.length > 1 ? (
                <text textAnchor="middle" dominantBaseline="central">
                  {stroke + 1}
                </text>
              ) : (
                <path d="M-2.2 -2.6 L2.4 0 L-2.2 2.6 Z" transform={`rotate(${heading})`} />
              )}
            </g>
          </>
        )}
      </svg>
      {complete && <Mascot mood="cheer" className="trace-cheer" />}
    </div>
  )
}
