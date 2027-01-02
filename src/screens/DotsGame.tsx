/**
 * Dot to Dot: she joins the dots in order, by tapping each one or by drawing
 * from one to the next, and a picture appears. Three pictures make a round.
 *
 * Only the next dot joins. Touching another one says what it is and what to
 * look for, and the dots rest for a moment, so tapping or scribbling over
 * everything gets nowhere.
 */
import { useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { COLORS } from '../data/shapes'
import { makeDotRound, slipsAllowed, type DotPuzzle } from '../games/dots'
import { useAlive, useLater, useMount, whenIdle } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, markGuided, needsGuide, outcomeFor, type RoundResult } from '../lib/store'
import { holdOn } from '../lib/hold'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

type Point = [number, number]

/** A new kind of counting is shown for this many dots; the rest of the picture is hers. */
const SHOWN = 3
/** The picture's box, with room round it for the dots on its edge. */
const EDGE = 8
const SIZE = 100 + EDGE * 2
/** How near a tap must be to a dot, and how near a finger drawing past it, in picture units. */
const REACH = 7.5
const REACH_DRAWN = 5.6
/** Drawing right over the wrong dot counts as choosing it. */
const REACH_WRONG = 4
/** After a wrong dot the dots rest for this long. */
const QUIET_MS = 900
/** This many wrong dots in a round, and it was tapping whatever is there: no stars for that. */
const WILD = 8
/** With no dot joined: say which one to find, then light it up. */
const IDLE_MS = [10000, 10000, 14000]
/** How long the finished picture is admired. */
const ADMIRE_MS = 2600

const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const fill = (color: string) => (color === 'white' ? '#fff' : COLORS[color as keyof typeof COLORS])

export function DotsGame({ onFinish, onHome }: Props) {
  const [round] = useState<DotPuzzle[]>(() => makeDotRound(getState().games.dots.level, Math.random))
  const [index, setIndex] = useState(0)
  const [joined, setJoined] = useState(0)
  const [found, setFound] = useState(false)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const [wrongDot, setWrongDot] = useState<number | null>(null)
  const [band, setBand] = useState<Point | null>(null)
  const [talking, setTalking] = useState(false)
  const [caption, setCaption] = useState<string | null>(null)
  const later = useLater()
  const alive = useAlive()

  // What the timers and the finger need to know as they go.
  const now = useRef({
    index: 0,
    joined: 0,
    /** Wrong dots in this picture, and in the whole round. */
    wrong: 0,
    wrongAll: 0,
    helped: false,
    firstTime: false,
    /** Between one picture and the next: nothing can be joined. */
    changing: true,
    done: false,
    quietUntil: 0,
    /** The finger that draws the line, while it is down. */
    pen: null as number | null,
    marks: round.map(() => null) as (boolean | null)[],
  })
  const voice = useRef(0)
  const idle = useRef<(() => void) | null>(null)

  const say = (text: string, shown = false) => {
    const mine = ++voice.current
    setTalking(true)
    setCaption(shown ? text : null)
    return speak(text).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  const rest = () => {
    idle.current?.()
    idle.current = null
  }

  const findIt = () => {
    const s = now.current
    const puzzle = round[s.index]
    return s.joined === 0 ? puzzle.say : `Find ${puzzle.says[s.joined]}.`
  }

  /** Waits for the next dot. First the words, then the dot lights up. */
  const watch = (stage = 0) => {
    rest()
    idle.current = whenIdle(
      () => {
        idle.current = null
        const s = now.current
        if (!alive() || s.done || s.changing) return
        if (stage >= 1) {
          if (!s.firstTime) s.helped = true
          setGlow(true)
        }
        void say(findIt())
        watch(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.joined = 0
    s.wrong = 0
    s.helped = false
    s.changing = false
    s.pen = null
    setIndex(i)
    setJoined(0)
    setFound(false)
    setBand(null)
    setGlow(s.firstTime)
    setGuiding(s.firstTime)
    void say(round[i].say)
    watch()
  }

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrongAll >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(round.length, clean),
      // The sticker is for two pictures in three joined in order, and never for tapping every dot in sight.
      earned: !wild && clean * 3 >= round.length * 2,
    })
  }

  /** Every dot joined: the picture appears and is named. */
  const complete = () => {
    const s = now.current
    const puzzle = round[s.index]
    s.changing = true
    s.pen = null
    rest()
    const clean = s.firstTime || (!s.helped && s.wrong <= slipsAllowed(puzzle.picture.points.length))
    s.marks = s.marks.map((m, i) => (i === s.index ? clean : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(puzzle.guide)
      s.firstTime = false
    }
    setBand(null)
    setGlow(false)
    setGuiding(false)
    setFound(true)
    sfx.correct()
    void say(`It is ${puzzle.picture.name}!`, true)
    later(() => {
      if (s.index + 1 < round.length) start(s.index + 1)
      else finish()
    }, ADMIRE_MS)
  }

  const join = () => {
    const s = now.current
    const puzzle = round[s.index]
    const label = puzzle.says[s.joined]
    s.joined++
    setJoined(s.joined)
    if (s.firstTime && puzzle.guide !== 'dots' && s.joined >= SHOWN) {
      markGuided(puzzle.guide)
      s.firstTime = false
      setGuiding(false)
    }
    setGlow(s.firstTime)
    sfx.pop()
    buzz()
    if (s.joined >= puzzle.picture.points.length) {
      complete()
      return
    }
    // Each one is said as it is joined: counting aloud is the point.
    void say(label)
    watch()
  }

  /** Not that one: it says what it is and what to find, and the dots rest. */
  const miss = (dot: number) => {
    const s = now.current
    const puzzle = round[s.index]
    if (!s.firstTime) {
      s.wrong++
      s.wrongAll++
    }
    s.quietUntil = performance.now() + QUIET_MS
    s.pen = null
    setBand(null)
    setWrongDot(dot)
    later(() => setWrongDot(null), 450)
    sfx.wrong()
    void say(`That is ${puzzle.says[dot]}. Find ${puzzle.says[s.joined]}.`, true)
    watch()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(round[0].guide)
    start(0)
    return rest
  })

  const pointOf = (e: PointerEvent<SVGSVGElement>): Point => {
    const box = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - box.left) / box.width) * SIZE - EDGE, ((e.clientY - box.top) / box.height) * SIZE - EDGE]
  }

  /** The dot still to be joined, other than the next one, that this point is on. */
  const otherDot = (p: Point, reach: number): number => {
    const s = now.current
    let hit = -1
    let best = reach
    round[s.index].picture.points.forEach((q, i) => {
      const d = far(p, q)
      if (i > s.joined && d <= best) {
        best = d
        hit = i
      }
    })
    return hit
  }

  const down = (e: PointerEvent<SVGSVGElement>) => {
    const s = now.current
    if (s.done || s.changing) return
    unlockAudio()
    if (performance.now() < s.quietUntil) return
    const p = pointOf(e)
    const found = far(p, round[s.index].picture.points[s.joined]) <= REACH
    // The side of her hand may rest on the picture as well: while a line is drawn, another touch only counts if it is right.
    if (s.pen !== null && !e.isPrimary && !found) return
    holdOn(e.currentTarget, e.pointerId)
    s.pen = e.pointerId
    if (found) {
      join()
      return
    }
    const other = otherDot(p, REACH)
    if (other >= 0) miss(other)
    else if (s.joined > 0) setBand(p)
  }

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const s = now.current
    if (s.pen !== e.pointerId || s.done || s.changing) return
    const p = pointOf(e)
    if (far(p, round[s.index].picture.points[s.joined]) <= REACH_DRAWN) {
      join()
      if (!s.changing) setBand(p)
      return
    }
    const other = otherDot(p, REACH_WRONG)
    if (other >= 0) miss(other)
    else if (s.joined > 0) setBand(p)
  }

  const up = (e: PointerEvent<SVGSVGElement>) => {
    if (now.current.pen !== e.pointerId) return
    now.current.pen = null
    setBand(null)
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.changing) return
    unlockAudio()
    void say(s.joined === 0 ? round[s.index].say : findIt())
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.changing) return
    unlockAudio()
    if (!s.firstTime) s.helped = true
    setGlow(true)
    void say(findIt())
    watch(1)
  }

  const puzzle = round[index]
  const { picture, labels } = puzzle
  const points = picture.points
  const path = (count: number, close: boolean) =>
    `M${points
      .slice(0, count)
      .map((p) => p.join(' '))
      .join('L')}${close ? 'Z' : ''}`
  const next = points[Math.min(joined, points.length - 1)]
  const last = joined > 0 ? points[joined - 1] : null

  return (
    <div className="screen dots">
      <TopBar
        onHome={onHome}
        prompt={puzzle.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className="dots-stage">
        <div className={`dots-cell ${found ? 'found' : ''}`}>
          <svg
            key={index}
            className="dots-board"
            viewBox={`${-EDGE} ${-EDGE} ${SIZE} ${SIZE}`}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            role="img"
            aria-label={found ? picture.name : `Dots to join: ${joined} of ${points.length} joined`}
          >
            {found && (
              <g className="dots-picture">
                <path d={path(points.length, true)} fill={fill(picture.color)} />
                {picture.patches?.map((patch, i) => (
                  <path key={`p${i}`} className="dots-patch" d={patch.d} fill={fill(patch.color)} />
                ))}
                {picture.lines?.map((d, i) => (
                  <path key={`l${i}`} className="dots-detail" d={d} />
                ))}
                {picture.solids?.map((d, i) => (
                  <path key={`s${i}`} className="dots-solid" d={d} />
                ))}
              </g>
            )}
            {joined > 1 && <path className="dots-line" d={path(joined, found)} />}
            {band && last && !found && (
              <line className="dots-band" x1={last[0]} y1={last[1]} x2={band[0]} y2={band[1]} />
            )}
            {!found &&
              points.map((p, i) => (
                <g
                  key={i}
                  className={`dot ${i < joined ? 'joined' : ''} ${i === joined && glow ? 'lit' : ''} ${
                    wrongDot === i ? 'no' : ''
                  }`}
                  data-dot={i}
                >
                  {i === joined && glow && <circle className="dot-halo" cx={p[0]} cy={p[1]} r={8.4} />}
                  <circle className="dot-disc" cx={p[0]} cy={p[1]} r={5.2} />
                  <text
                    className="dot-label"
                    x={p[0]}
                    y={p[1]}
                    fontSize={labels[i].length > 2 ? 4.3 : labels[i].length > 1 ? 5.3 : 6.6}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {labels[i]}
                  </text>
                </g>
              ))}
          </svg>
          {guiding && !found && (
            <span
              className="dots-hand"
              style={{ left: `${((next[0] + EDGE) / SIZE) * 100}%`, top: `${((next[1] + EDGE) / SIZE) * 100}%` }}
            >
              <Hand />
            </span>
          )}
        </div>
      </main>
    </div>
  )
}
