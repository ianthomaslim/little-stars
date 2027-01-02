/**
 * Trace & Write: follow the line with a finger. The path fills in behind the
 * finger, and each stroke must be drawn from its start, in the right direction.
 * Whenever her finger is off the board for a moment, a hand shows the way by
 * sliding along the line from the green dot. Along a finished line walks a
 * ladybird, the way her finger went, and a finished rainbow gets its colours.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { BY_HANZI } from '../data/chinese'
import { emojiUrl } from '../data/emoji'
import { said, saidTwice } from '../games/chinese'
import { yes } from '../games/phrases'
import { playLine, stopClips } from '../lib/clips'
import { calm, useAlive, useLater, useMount } from '../lib/hooks'
import { shakyFirst } from '../lib/adapt'
import { sample } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import {
  getState,
  itemWeight,
  playerName,
  recordTraced,
  setTracingPosition,
  useStore,
  type RoundResult,
  type TracingSequence,
} from '../lib/store'
import { advance, arc, dist, headingAt, pathData, type Pt } from '../tracing/geometry'
import {
  CAPITAL_LINES,
  GLYPHS,
  HANZI_IDS,
  LINE_IDS,
  LOWER_IDS,
  NUMBER_IDS,
  SMALL_LINES,
  UPPER_IDS,
  nameGlyphs,
  type Glyph,
} from '../tracing/glyphs'
import { pickWords, placeIn, wordKey, type TraceWord } from '../tracing/words'
import { holdOn } from '../lib/hold'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

type SetId = 'lines' | 'numbers' | 'upper' | 'lower' | 'words' | 'hanzi' | 'name'

/** How many shapes or letters make one sitting. */
const SET_SIZE = 5
/** How far (in the 100-wide box) a finger may stray from the line. */
const REACH = 10

/** How long her finger is off the board before the hand shows the way again. */
const SHOW_AGAIN_MS = 2600
/** With nothing traced for this long, say what to do once more. */
const REMIND_MS = 11000
const HOW = 'Put your finger on the green dot. Then follow the line.'

/** The square of the drawing box that is shown: the 100 × 100 box with room for thick lines and tails. */
const VIEW = { x: -3, y: -2, size: 106 }

/** How the other games track the same numbers, letters and characters: "n:7", "L:B", "l:b", "zi:人". */
const TRACED_AS: Record<TracingSequence, string> = { numbers: 'n', upper: 'L', lower: 'l', hanzi: 'zi' }
/** The most letters or numbers in one sitting that are there because they are shaky. */
const SHAKY_TRACED = 2

const SEQUENCES: Record<TracingSequence, string[]> = {
  numbers: NUMBER_IDS,
  upper: UPPER_IDS,
  lower: LOWER_IDS,
  hanzi: HANZI_IDS,
}

/**
 * Chooses what to trace, carrying on through numbers and letters from where she stopped. `traced` is for the end of it:
 * the place along the row moves on when they have been written, and not when they were only looked at.
 */
function pickSet(set: Exclude<SetId, 'words'>): { ids: string[]; traced?: () => void } {
  const state = getState()
  if (set === 'name') return { ids: nameGlyphs(playerName(state)) }
  if (set === 'lines') {
    // Favour the shapes she has traced least.
    const traced = state.tracing.traced
    const least = [...LINE_IDS].sort((a, b) => (traced[a] ?? 0) - (traced[b] ?? 0)).slice(0, SET_SIZE + 2)
    return { ids: sample(Math.random, least, SET_SIZE) }
  }
  const ids = SEQUENCES[set]
  const start = state.tracing[set] % ids.length
  // One or two that she finds hard to read in the other games join in; the rest carry on along the row.
  const hard = shakyFirst(ids, (id) => itemWeight(`${TRACED_AS[set]}:${id}`), SHAKY_TRACED)
  const row = Array.from({ length: ids.length }, (_, i) => ids[(start + i) % ids.length])
    .filter((id) => !hard.includes(id))
    .slice(0, SET_SIZE - hard.length)
  const chosen = [row[0], ...hard, ...row.slice(1)]
  return { ids: chosen, traced: () => setTracingPosition(set, (ids.indexOf(row[row.length - 1]) + 1) % ids.length) }
}

export function TracingGame({ onFinish, onHome }: Props) {
  const name = useStore(playerName)
  const [ids, setIds] = useState<string[] | null>(null)
  const moveOn = useRef<(() => void) | undefined>(undefined)
  /** The words being written, when it is words; `ids` is then all their letters in a row. */
  const [words, setWords] = useState<TraceWord[] | null>(null)
  const [index, setIndex] = useState(0)
  /** Goes up each time "show me" is tapped, to bring the guiding hand back. */
  const [shows, setShows] = useState(0)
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
      { id: 'words', label: 'Words', say: 'Words', sample: 'cat' },
      { id: 'hanzi', label: 'Chinese', say: 'Chinese', sample: '人大口' },
    ]
    if (hasName) options.push({ id: 'name', label: 'My name', say: 'Your name', sample: name.trim() })
    const start = (set: SetId, say: string) => {
      unlockAudio()
      sfx.tap()
      void speak(say)
      if (set === 'words') {
        const chosen = pickWords(Math.random, getState().tracing.traced)
        setWords(chosen)
        setIds(chosen.flatMap(({ word }) => [...word]))
      } else {
        const picked = pickSet(set)
        moveOn.current = picked.traced
        setIds(picked.ids)
      }
    }
    return (
      <div className="screen tracing">
        <TopBar onHome={onHome} prompt="What shall we trace?" onReplay={() => void speak('What shall we trace?')} />
        <main className={`trace-picker count-${options.length}`}>
          {options.map((o) => (
            <button key={o.id} className="trace-option" onClick={() => start(o.id, o.say)}>
              <span className={`trace-sample ${o.sample.length > 5 ? 'long' : ''} ${o.id === 'hanzi' ? 'kai' : ''}`}>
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
  const at = words && placeIn(words, index)
  const now = words && at ? { ...words[at.which], letter: at.letter } : null
  const opening = now && `Let's write this word: ${now.word}.`
  const lastLetter = now !== null && now.letter === now.word.length - 1
  const finishGlyph = () => {
    recordTraced(glyph.id)
    if (now && lastLetter) recordTraced(wordKey(now.word))
    if (index + 1 < ids.length) setIndex(index + 1)
    else {
      moveOn.current?.()
      onFinish({ asked: ids.length, firstTry: ids.length, stars: ids.length, outcome: 'same' })
    }
  }
  const showMe = () => {
    unlockAudio()
    sayHow()
    setShows((n) => n + 1)
  }

  return (
    <div className="screen tracing">
      <TopBar
        onHome={onHome}
        prompt={now ? `Write the word ${now.word}` : `Trace ${displayName(glyph)}`}
        onReplay={() => {
          unlockAudio()
          void sayGlyph(glyph, !opening, opening)
        }}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className={`trace-stage ${now ? 'with-word' : ''}`}>
        {now && <WordStrip key={now.word} {...now} />}
        <TraceBoard
          key={`${index}-${glyph.id}`}
          glyph={glyph}
          first={index === 0}
          opening={now?.letter === 0 ? opening : null}
          praise={now && lastLetter ? `You wrote the word ${now.word}!` : null}
          shows={shows}
          onDone={finishGlyph}
        />
      </main>
    </div>
  )
}

/** The word being written: the letters she has done, the one she is on, and those to come. */
function WordStrip({ word, picture, number, letter }: TraceWord & { letter: number }) {
  return (
    <div className="trace-word" role="img" aria-label={`The word ${word}`}>
      {picture && <img src={emojiUrl(picture)} alt="" />}
      {number !== undefined && <span className="trace-word-number">{number}</span>}
      <span className="trace-word-letters">
        {[...word].map((ch, i) => (
          <span key={i} className={i < letter ? 'done' : i === letter ? 'now' : ''}>
            {ch}
          </span>
        ))}
      </span>
    </div>
  )
}

/**
 * What is said while tracing. A character is a recording and the rest is the
 * device's voice, so each new thing said puts an end to what came before it.
 */
let turn = 0
function hush(): number {
  stopClips()
  return ++turn
}
function sayHow(): void {
  hush()
  void speak(HOW)
}
async function sayGlyph(glyph: Glyph, how: boolean, opening: string | null = null): Promise<unknown> {
  const mine = hush()
  if (opening) return speak(how ? `${opening} ${HOW}` : `${opening} Trace ${glyph.name}.`)
  if (glyph.set !== 'hanzi') return speak(how ? `Trace ${glyph.name}. ${HOW}` : `Trace ${glyph.name}.`)
  const word = said(BY_HANZI[glyph.id])
  await playLine(how ? word : saidTwice(word))
  if (how && mine === turn) await speak(HOW)
}
/** Praise, or for a character its word once more, now that it is written. */
function sayDone(glyph: Glyph, praise: string | null): Promise<unknown> {
  hush()
  if (praise) return speak(praise)
  return glyph.set === 'hanzi' ? playLine([250, ...said(BY_HANZI[glyph.id])]) : speak(yes(Math.random))
}

/** On screen, show the letter itself as she will write it. */
function displayName(glyph: Glyph): string {
  if (glyph.set === 'hanzi') return glyph.name
  if (glyph.set === 'upper' || glyph.set === 'lower') return `the letter ${glyph.id}`
  return glyph.name
}

const lengthOf = (points: Pt[]): number =>
  points.reduce((sum, point, i) => (i === 0 ? 0 : sum + dist(points[i - 1], point)), 0)

/** How long the ladybird is on its way along all the strokes, in seconds. */
const walkTime = (strokes: Pt[][]): number =>
  Math.min(2.2, Math.max(1, strokes.reduce((sum, points) => sum + lengthOf(points), 0) / 90))

/** Starts a movement as soon as it is there, and not when the page was opened. */
const startNow = (motion: SVGAnimationElement | null) => {
  try {
    motion?.beginElement()
  } catch {
    // Animation is not supported here: what should move simply rests.
  }
}

/** Seen from above, so that it can walk any way the line goes. It is drawn walking to the right. */
function Ladybird({ strokes }: { strokes: Pt[][] }) {
  const last = strokes[strokes.length - 1]
  const end = last[last.length - 1]
  const still = calm()
  return (
    <g className="trace-bug" transform={still ? `translate(${end.x} ${end.y})` : undefined}>
      {!still && (
        <animateMotion
          ref={startNow}
          begin="indefinite"
          dur={`${walkTime(strokes)}s`}
          fill="freeze"
          rotate="auto"
          calcMode="linear"
          path={strokes.map((points) => pathData(points)).join('')}
        />
      )}
      <path
        className="trace-bug-legs"
        d="M-4 -5.5 L-5.5 -8M0 -6 V-8.6M4 -5.5 L5.5 -8M-4 5.5 L-5.5 8M0 6 V8.6M4 5.5 L5.5 8"
      />
      <path className="trace-bug-legs" d="M8.5 -1.6 L11.6 -3.6M8.5 1.6 L11.6 3.6" />
      <circle cx={6.2} r={3.9} className="trace-bug-dark" />
      <ellipse rx={7.4} ry={6.4} className="trace-bug-back" />
      <path className="trace-bug-legs" d="M-7.4 0 H7.4" />
      <circle cx={-3} cy={-3.1} r={1.4} className="trace-bug-dark" />
      <circle cx={2.4} cy={-3.1} r={1.4} className="trace-bug-dark" />
      <circle cx={-3} cy={3.1} r={1.4} className="trace-bug-dark" />
      <circle cx={2.4} cy={3.1} r={1.4} className="trace-bug-dark" />
      <circle cx={8} cy={-1.7} r={0.95} fill="#fff" />
      <circle cx={8} cy={1.7} r={0.95} fill="#fff" />
    </g>
  )
}

const RAINBOW = ['#ef4f4f', '#ff9a3c', '#ffd84a', '#55b95a', '#4a9be8', '#8a63d2']

/** The rainbow in its colours, over the line she has drawn, with a cloud at each foot. */
function Rainbow() {
  return (
    <g className="trace-rainbow">
      {RAINBOW.map((colour, i) => (
        <path key={colour} d={pathData(arc(50, 78, 41 - i * 2, 57 - i * 2, 180, 360))} stroke={colour} />
      ))}
      {[14, 86].map((x) => (
        <g key={x} transform={`translate(${x} 80)`}>
          <circle cx={-6} cy={1} r={5} />
          <circle cx={6} cy={1} r={5} />
          <circle cy={-2} r={6.6} />
        </g>
      ))}
    </g>
  )
}

type BoardProps = {
  glyph: Glyph
  /** The first one of a sitting gets the full spoken instructions. */
  first: boolean
  /** Said before the first letter of a word. */
  opening: string | null
  /** Said when the last letter of a word is done. */
  praise: string | null
  shows: number
  onDone: () => void
}

function TraceBoard({ glyph, first, opening, praise, shows, onDone }: BoardProps) {
  const [stroke, setStroke] = useState(0)
  const [reached, setReached] = useState(-1)
  const [complete, setComplete] = useState(false)
  /** The guiding hand is sliding along the line. */
  const [showing, setShowing] = useState(true)
  // The pointer handler runs many times a second: keep its position outside React state.
  const progress = useRef({ stroke: 0, reached: -1, complete: false })
  const svg = useRef<SVGSVGElement>(null)
  const away = useRef<ReturnType<typeof setTimeout> | null>(null)
  const quiet = useRef<ReturnType<typeof setTimeout> | null>(null)
  const later = useLater()
  const alive = useAlive()

  /** Says what to do once more if nothing is traced for a good while. */
  const remindLater = () => {
    if (quiet.current) clearTimeout(quiet.current)
    quiet.current = setTimeout(() => {
      if (alive() && !progress.current.complete) sayHow()
    }, REMIND_MS)
  }

  useMount(() => {
    void sayGlyph(glyph, first, opening)
    remindLater()
    return () => {
      if (away.current) clearTimeout(away.current)
      if (quiet.current) clearTimeout(quiet.current)
      hush()
    }
  })

  // "Show me" was tapped: bring the hand back now.
  const [shown, setShown] = useState(shows)
  if (shows !== shown) {
    setShown(shows)
    setShowing(true)
  }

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
    const spoken = sayDone(glyph, praise)
    const walked = calm() ? 1100 : walkTime(glyph.strokes) * 1000 + 300
    const paused = new Promise<void>((resolve) => later(resolve, walked))
    void Promise.all([spoken, paused]).then(() => {
      if (alive()) onDone()
    })
  }

  const down = (event: PointerEvent) => {
    unlockAudio()
    if (away.current) clearTimeout(away.current)
    setShowing(false)
    remindLater()
    holdOn(svg.current, event.pointerId)
    follow(event)
  }

  /** Her finger has lifted: if the shape is not finished, show the way again shortly. */
  const up = () => {
    if (away.current) clearTimeout(away.current)
    away.current = setTimeout(() => {
      if (alive() && !progress.current.complete) setShowing(true)
    }, SHOW_AGAIN_MS)
  }

  const rules = glyph.rules === 'capital' ? CAPITAL_LINES : glyph.rules === 'small' ? SMALL_LINES : null
  const current = glyph.strokes[stroke]
  const target = current[Math.min(reached + 1, current.length - 1)]
  const heading = headingAt(current, Math.max(0, reached))
  // What is left of this stroke: the hand slides along it, slowly enough to follow.
  const ahead = current.slice(Math.max(0, reached))
  const slide = Math.min(4.2, Math.max(1.6, lengthOf(ahead) / 34))

  return (
    <div className="trace-cell">
      <svg
        ref={svg}
        className={`trace-board ${complete ? 'complete' : ''}`}
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.size} ${VIEW.size}`}
        onPointerDown={down}
        onPointerMove={follow}
        onPointerUp={up}
        onPointerCancel={up}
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
        {complete && glyph.id === 'arch' && <Rainbow />}
        {complete && <Ladybird strokes={glyph.strokes} />}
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
            {showing && ahead.length > 1 && (
              <g className="trace-hand" key={`${stroke}-${reached}-${shows}`}>
                {/* Slide to the end of the stroke, wait there a moment, then start again. */}
                <animateMotion
                  // From the dot each time the hand appears, not part-way along.
                  ref={startNow}
                  begin="indefinite"
                  dur={`${slide}s`}
                  repeatCount="indefinite"
                  path={pathData(ahead)}
                  calcMode="linear"
                  keyPoints="0;0;1;1"
                  keyTimes="0;0.12;0.82;1"
                />
                {/* The fingertip (30, 4 in the hand's own box) rides on the line. */}
                <g transform="rotate(-24) scale(0.4) translate(-30 -4)">
                  <path
                    className="hand-shape"
                    d="M24 10a6 6 0 0 1 12 0V27C40 26 52 27 52 34V46C52 54 46 60 38 60H30C22 60 18 56 14 50L8 41C5 36 10 31 15 35L24 41V10Z"
                  />
                  <path className="hand-lines" d="M41 29V37M46.5 30.5V38" />
                </g>
              </g>
            )}
          </>
        )}
      </svg>
      {complete && <Mascot mood="cheer" className="trace-cheer" />}
    </div>
  )
}
