/**
 * Shape Town: she builds a picture out of flat shapes. A shape is dragged
 * from the tray to where it goes, or tapped and then its place tapped; on
 * some levels a tap turns it round. It only stays where it fits. When all the
 * pictures of the round are made they stand side by side.
 */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Friend } from '../components/HideFriends'
import { BlockShape, Squares, TownArt, TownDots, TownLand } from '../components/TownArt'
import { TopBar } from '../components/TopBar'
import { COLORS } from '../data/shapes'
import { TURNS, boxOf } from '../data/town'
import {
  TOWN_DONE,
  drop,
  madeSay,
  makeTownRound,
  nameOf,
  openPlaces,
  showSay,
  slipsAllowed,
  turnSay,
  wayFor,
  wrongSay,
  type Laid,
  type Task,
} from '../games/town'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, markGuided, needsGuide, outcomeFor, type RoundResult } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'
import '../styles/town.css'
import { holdOn } from '../lib/hold'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

type Drag = {
  /** The finger that carries it. */
  pointer: number
  slot: number
  startX: number
  startY: number
  /** Where the middle of the shape is, on the screen. */
  x: number
  y: number
  lift: number
  moved: boolean
}

/** Shapes waiting in the tray at once. */
const TRAY = 4
/** A shape under a finger is held a little above it, so it can be seen. */
const LIFT = 40
const DRAGGED = 10
const IDLE_MS = [14000, 14000, 18000]
const ADMIRE_MS = 1700
const TOWN_MS = 4200
/** They come down the road to see what she has built. */
const GUESTS = ['dog', 'rabbit', 'bear', 'frog'] as const
/** This many wrong places in a round, and it was trying them all: no stars for that. */
const WILD = 9
/** Room round the picture, in squares. */
const EDGE = 0.4

/** Pictures made since the app was opened, so the same ones do not come straight back. */
const made: string[] = []

const guideOf = (task: Task): string => `town-${task.turning ? 'turn-' : ''}${task.kind}`

export function TownGame({ onFinish, onHome }: Props) {
  const [round] = useState<Task[]>(() => makeTownRound(getState().games.town.level, Math.random, made))
  const [index, setIndex] = useState(0)
  const [tray, setTray] = useState<(number | null)[]>([])
  /** How each piece of the picture lies now: counted on, so that it turns the short way. */
  const [turns, setTurns] = useState<number[]>(() => round[0].turns)
  const [laid, setLaid] = useState<Laid[]>([])
  const [held, setHeld] = useState<{ slot: number; piece: number; unit: number } | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [hint, setHint] = useState<{ slot: number; way: Laid | null } | null>(null)
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null)
  const [shaking, setShaking] = useState<number | null>(null)
  const [stage, setStage] = useState<'build' | 'made' | 'town'>('build')
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()

  // What the timers and the finger need to know as they go.
  const now = useRef({
    index: 0,
    tray: [] as (number | null)[],
    queue: [] as number[],
    turns: round[0].turns,
    laid: [] as Laid[],
    picked: null as number | null,
    drag: null as Drag | null,
    hint: false,
    slips: 0,
    wrong: 0,
    firstTime: false,
    busy: false,
    marks: round.map(() => null) as (boolean | null)[],
  })
  const board = useRef<SVGSVGElement>(null)
  const float = useRef<HTMLSpanElement | null>(null)
  const slots = useRef<(HTMLButtonElement | null)[]>([])

  const task = () => round[now.current.index]

  const pick = (slot: number | null) => {
    now.current.picked = slot
    setPicked(slot)
  }
  const unhint = () => {
    now.current.hint = false
    setHint(null)
    setHand(null)
  }

  /** A point on the screen, in squares of the picture. */
  const onGrid = (x: number, y: number): [number, number] | null => {
    const matrix = board.current?.getScreenCTM()
    if (!matrix) return null
    return [(x - matrix.e) / matrix.a, (y - matrix.f) / matrix.d]
  }

  /** The hand shows one shape its place, or first how to turn it. */
  const show = (free: boolean) => {
    const s = now.current
    if (s.busy) return
    const slot = s.picked !== null && s.tray[s.picked] !== null ? s.picked : s.tray.findIndex((p) => p !== null)
    const piece = s.tray[slot]
    if (piece === null || piece === undefined) return
    const way = wayFor(task(), s.laid, piece)
    if (!way) return
    if (!free && !s.firstTime && !s.hint) s.slips++
    s.hint = true
    const from = slots.current[slot]?.getBoundingClientRect()
    const matrix = board.current?.getScreenCTM()
    const { kind, size } = task().pieces[piece]
    const lies = (s.turns[piece] - way.turn) % TURNS[kind] === 0
    setHint({ slot, way: lies ? way : null })
    if (from && matrix) {
      const at = { fx: from.left + from.width / 2, fy: from.top + from.height / 2 }
      const box = boxOf({ kind, size, turn: way.turn })
      setHand(
        lies
          ? {
              ...at,
              tx: matrix.e + (way.x + box.w / 2) * matrix.a,
              ty: matrix.f + (way.y + box.h / 2) * matrix.d,
            }
          : { ...at, tx: at.fx, ty: at.fy },
      )
    }
    void say(lies ? showSay(task(), piece) : turnSay(task(), piece), true)
  }

  /** Waits for a shape to go in. First the words again, then one is shown its place. */
  const wait = (step = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.busy) return
        if (s.drag) {
          wait(step)
          return
        }
        if (step === 0) void say(task().say)
        else show(false)
        wait(step + 1)
      },
      IDLE_MS[Math.min(step, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    const one = round[i]
    s.index = i
    s.laid = []
    s.turns = one.turns
    s.tray = one.order.slice(0, TRAY)
    s.queue = one.order.slice(TRAY)
    s.slips = 0
    s.busy = false
    s.firstTime = needsGuide(guideOf(one))
    setIndex(i)
    setLaid(s.laid)
    setTurns(s.turns)
    setTray(s.tray)
    setStage('build')
    pick(null)
    unhint()
    void say(one.say).then((current) => {
      // A first-time player is shown one shape on its way.
      if (now.current.index === i && s.firstTime && !s.busy && !s.drag && s.laid.length === 0 && current) show(true)
    })
    wait()
  }

  useMount(() => {
    start(0)
    // The hand points at a place on the screen, and that has moved when the device is turned.
    const turned = () => setHand(null)
    window.addEventListener('resize', turned)
    return () => window.removeEventListener('resize', turned)
  })

  const finish = () => {
    const s = now.current
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }
  /** Going home when everything is done is the end of a round that is over: its stars are hers. */
  const home = () => (now.current.marks.includes(null) ? onHome() : finish())

  /** The picture is whole. */
  const complete = () => {
    const s = now.current
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.slips <= slipsAllowed(task().pieces.length) : m))
    setMarks(s.marks)
    markGuided(guideOf(task()))
    made.push(task().picture.id)
    setStage('made')
    sfx.correct()
    const admired = new Promise<void>((resolve) => later(resolve, ADMIRE_MS))
    void Promise.all([say(madeSay(task()), true), admired]).then(() =>
      later(() => {
        if (s.index + 1 < round.length) {
          start(s.index + 1)
          return
        }
        setStage('town')
        const seen = new Promise<void>((resolve) => later(resolve, TOWN_MS))
        void Promise.all([say(TOWN_DONE, true), seen]).then(() => later(finish, 200))
      }, 300),
    )
  }

  /** The shape in this slot is let go of with its middle at a point of the grid. */
  const tryAt = (slot: number, cx: number, cy: number) => {
    const s = now.current
    const piece = s.tray[slot]
    if (piece === null || s.busy) return
    const turn = s.turns[piece] % TURNS[task().pieces[piece].kind]
    const verdict = drop(task(), s.laid, piece, turn, cx, cy)
    if (verdict.is === 'in') {
      s.laid = [...s.laid, verdict.at]
      const coming = s.queue.shift() ?? null
      s.tray = s.tray.map((p, i) => (i === slot ? coming : p))
      setLaid(s.laid)
      setTray(s.tray)
      pick(null)
      unhint()
      sfx.pop()
      buzz()
      if (s.firstTime) {
        s.firstTime = false
        markGuided(guideOf(task()))
      }
      if (s.laid.length === task().pieces.length) complete()
      else {
        void say(nameOf(task().pieces[piece]))
        wait()
      }
      return
    }
    if (!s.firstTime) {
      s.wrong++
      s.slips++
    }
    setShaking(slot)
    later(() => setShaking(null), 450)
    sfx.wrong()
    void say(wrongSay(task(), piece, verdict.is), true)
    wait()
  }

  const grab = (e: PointerEvent<HTMLButtonElement>, slot: number) => {
    const s = now.current
    const piece = s.tray[slot]
    const matrix = board.current?.getScreenCTM()
    // A first finger on the screen means that nothing is being carried any more, whatever became of the last one.
    if (piece === null || s.busy || (s.drag && !e.isPrimary) || !matrix) return
    unlockAudio()
    holdOn(e.currentTarget, e.pointerId)
    const lift = e.pointerType === 'mouse' ? 0 : LIFT
    s.drag = {
      pointer: e.pointerId,
      slot,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY - lift,
      lift,
      moved: false,
    }
    setHeld({ slot, piece, unit: matrix.a })
    setHand(null)
  }

  /** What is carried is moved directly, so that carrying it does not redraw the whole screen. */
  const follow = (el: HTMLSpanElement | null) => {
    float.current = el
    const d = now.current.drag
    if (!el || !d) return
    el.style.left = `${d.x}px`
    el.style.top = `${d.y}px`
    el.style.opacity = d.moved ? '1' : '0'
  }

  const carry = (e: PointerEvent<HTMLButtonElement>) => {
    const d = now.current.drag
    if (!d || d.pointer !== e.pointerId) return
    d.x = e.clientX
    d.y = e.clientY - d.lift
    if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > DRAGGED) d.moved = true
    follow(float.current)
  }

  /** A tap picks a shape up, to be put down with a tap on the picture; where shapes can be turned, it turns it. */
  const tapped = (slot: number) => {
    const s = now.current
    const piece = s.tray[slot]
    if (piece === null) return
    sfx.tap()
    if (!task().turning) {
      pick(s.picked === slot ? null : slot)
      return
    }
    s.turns = s.turns.map((turn, i) => (i === piece ? turn + 1 : turn))
    setTurns(s.turns)
    pick(slot)
    if (s.hint) show(true)
    wait()
  }

  const letGo = (e: PointerEvent<HTMLButtonElement>) => {
    const s = now.current
    const d = s.drag
    // Another finger that lifts does not make her drop what she is carrying.
    if (!d || d.pointer !== e.pointerId) return
    s.drag = null
    setHeld(null)
    if (!d.moved) {
      tapped(d.slot)
      return
    }
    pick(null)
    const at = onGrid(d.x, d.y)
    const { w, h } = task().picture
    // Let go away from the picture: it just goes back.
    if (!at || at[0] < -1 || at[1] < -1 || at[0] > w + 1 || at[1] > h + 1) return
    tryAt(d.slot, at[0], at[1])
  }

  const dropped = (e: PointerEvent<HTMLButtonElement>) => {
    if (now.current.drag?.pointer !== e.pointerId) return
    now.current.drag = null
    setHeld(null)
  }

  /** A tap on the picture puts down the shape that was tapped in the tray. */
  const tapBoard = (e: PointerEvent<SVGSVGElement>) => {
    const s = now.current
    if (s.busy || s.picked === null) return
    unlockAudio()
    const at = onGrid(e.clientX, e.clientY)
    if (at) tryAt(s.picked, at[0], at[1])
  }

  const replay = () => {
    if (now.current.busy) return
    unlockAudio()
    void say(task().say)
    wait()
  }

  const showMe = () => {
    if (now.current.busy) return
    unlockAudio()
    show(false)
    wait(1)
  }

  const current = round[index]
  const { picture, pieces, kind } = current
  const open = kind === 'lines' ? openPlaces(current, laid) : []
  const dark = kind === 'shadow' || kind === 'big'
  const squares = kind === 'copy' || kind === 'half'
  const box = `${-EDGE} ${-EDGE} ${picture.w + EDGE * 2} ${picture.h + EDGE * 2}`

  return (
    <div className="screen town">
      <TopBar
        onHome={home}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      {stage === 'town' ? (
        <main
          className="town-end"
          aria-label={TOWN_DONE}
          style={{ '--n': round.length, '--rows': Math.ceil(round.length / 2) } as CSSProperties}
        >
          <TownLand />
          <div className="town-row">
            {round.map((one) => (
              <TownArt key={one.picture.id} picture={one.picture} />
            ))}
          </div>
          <div className="town-guests dance">
            {GUESTS.map((id, i) => (
              <span key={id} style={{ ['--i' as string]: i }}>
                <Friend id={id} />
              </span>
            ))}
          </div>
        </main>
      ) : (
        <main className="town-body">
          <div className={`town-stage ${kind === 'copy' ? 'with-model' : ''}`} key={index}>
            {kind === 'copy' && (
              <div className="town-model">
                <TownArt picture={picture} grid />
              </div>
            )}
            <div className={`town-paper ${stage}`}>
              <svg
                ref={board}
                className="town-board"
                viewBox={box}
                onPointerDown={tapBoard}
                role="img"
                aria-label={`${picture.name}: ${laid.length} of ${pieces.length} shapes in`}
              >
                {squares && stage === 'build' && <Squares picture={picture} />}
                {dark &&
                  stage === 'build' &&
                  pieces.map((piece, i) => <BlockShape key={i} block={piece} {...piece} className="town-shadow" />)}
                {open.map((i) => (
                  <BlockShape
                    key={i}
                    block={pieces[i]}
                    {...pieces[i]}
                    className="town-place"
                    fill={current.tinted ? `color-mix(in srgb, ${COLORS[pieces[i].color]} 26%, #fff)` : undefined}
                  />
                ))}
                {current.laid.map((block, i) => (
                  <BlockShape key={i} block={block} {...block} className="town-block" fill={COLORS[block.color]} />
                ))}
                {kind === 'half' && stage === 'build' && (
                  <path
                    className="town-fold"
                    d={`M${picture.w / 2} ${-EDGE / 2}V${picture.h + EDGE / 2}`}
                    vectorEffect="non-scaling-stroke"
                  />
                )}
                {laid.map(({ piece, x, y, turn }) => (
                  <BlockShape
                    key={piece}
                    block={pieces[piece]}
                    x={x}
                    y={y}
                    turn={turn}
                    className="town-block"
                    fill={COLORS[pieces[piece].color]}
                  />
                ))}
                {hint?.way && (
                  <BlockShape block={pieces[hint.way.piece]} {...hint.way} className="town-hint" fill="none" />
                )}
                {stage === 'made' && <TownDots picture={picture} />}
              </svg>
            </div>
          </div>
          <div className="puzzle-tray town-tray" style={{ ['--slots' as string]: tray.length }}>
            {tray.map((piece, slot) => (
              <button
                key={slot}
                ref={(el) => {
                  slots.current[slot] = el
                }}
                className={`puzzle-slot ${picked === slot ? 'picked' : ''} ${hint?.slot === slot ? 'pointed' : ''} ${
                  shaking === slot ? 'no' : ''
                }`}
                disabled={piece === null}
                data-piece={piece ?? undefined}
                onPointerDown={(e) => grab(e, slot)}
                onPointerMove={carry}
                onPointerUp={letGo}
                onPointerCancel={dropped}
                aria-label={piece === null ? 'No shape' : `A ${nameOf(pieces[piece])}`}
              >
                {piece !== null && (
                  <TrayShape
                    key={`${index}-${piece}`}
                    task={current}
                    piece={piece}
                    turn={turns[piece]}
                    away={held?.slot === slot && held.piece === piece}
                  />
                )}
              </button>
            ))}
          </div>
        </main>
      )}
      {held && (
        <span ref={follow} className="puzzle-float town-float" style={{ ['--unit' as string]: `${held.unit}px` }}>
          <Carried task={current} piece={held.piece} turn={turns[held.piece]} />
        </span>
      )}
      {hand && !held && stage === 'build' && (
        <span
          className={`puzzle-hand ${hint?.way ? '' : 'town-tap'}`}
          style={
            {
              '--fx': `${hand.fx}px`,
              '--fy': `${hand.fy}px`,
              '--tx': `${hand.tx}px`,
              '--ty': `${hand.ty}px`,
            } as CSSProperties
          }
        >
          <Hand />
        </span>
      )}
    </div>
  )
}

type PieceProps = { task: Task; piece: number; turn: number }

/** A shape in the tray, turning round its middle: a small one looks smaller, but not as small as it is. */
function TrayShape({ task, piece, turn, away }: PieceProps & { away: boolean }) {
  const block = task.pieces[piece]
  const { w, h } = boxOf({ ...block, turn: 0 })
  const most = Math.max(...task.pieces.map((one) => Math.max(boxOf(one).w, boxOf(one).h)))
  const side = Math.sqrt(Math.max(w, h) * most) * 1.2
  return (
    <svg
      className={away ? 'away' : ''}
      viewBox={`${-side / 2} ${-side / 2} ${side} ${side}`}
      aria-hidden="true"
      focusable="false"
    >
      <g className="town-turning" style={{ transform: `rotate(${turn * 90}deg)` }}>
        <BlockShape block={block} x={-w / 2} y={-h / 2} turn={0} className="town-block" fill={COLORS[block.color]} />
      </g>
    </svg>
  )
}

/** The shape in her hand, as big as its place. */
function Carried({ task, piece, turn }: PieceProps) {
  const block = task.pieces[piece]
  const { w, h } = boxOf({ ...block, turn })
  return (
    <svg
      viewBox={`-0.06 -0.06 ${w + 0.12} ${h + 0.12}`}
      style={{ width: `calc(${w + 0.12} * var(--unit))`, height: `calc(${h + 0.12} * var(--unit))` }}
      aria-hidden="true"
      focusable="false"
    >
      <BlockShape block={block} x={0} y={0} turn={turn} className="town-block" fill={COLORS[block.color]} />
    </svg>
  )
}
