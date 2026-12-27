/**
 * Puzzles: one of the painting pictures, taken apart. She drags each piece
 * from the tray to its place (or taps a piece, then its place). A piece only
 * stays where it belongs; anywhere else it goes back to the tray.
 *
 * Pieces are the parts of the picture as they are seen: a part that lies
 * behind another is the shape that shows, as on a real jigsaw.
 */
import { Fragment, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { COLORS } from '../data/shapes'
import { SHADOW_LEVEL, TINT_LEVEL, findPlace, nextPuzzle, puzzleStars, wildAt, type Piece } from '../games/puzzle'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { shuffle } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, markGuided, needsGuide, outcomeFor, type RoundResult } from '../lib/store'
import { LINE, LINE_WIDTH, regionAt } from '../paint/ink'
import type { Page } from '../paint/pages'
import { measurePieces } from '../paint/pieces'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

type Drag = {
  piece: number
  slot: number
  startX: number
  startY: number
  /** Where the middle of the piece is, on the screen. */
  x: number
  y: number
  /** A piece under a finger is held a little above it, so it can be seen. */
  lift: number
  moved: boolean
}

const GUIDE = 'puzzle'
/** Pieces waiting in the tray at once; the rest come as places empty. */
const TRAY = 4
const LIFT = 40
/** In the tray a piece this big (page units) fills its square. */
const FULL = 46
/** Room round a piece for its outline. */
const ROOM = 5
/** Further than this from where it was picked up, it is being dragged, not tapped. */
const DRAGGED = 10
/** With nothing put in: the words again, then one piece is shown its place. */
const IDLE_MS = [14000, 14000, 18000]
/** How long the finished picture is admired. */
const ADMIRE_MS = 2600
const EMPTY = '#f3eee4'
const SHADOW = '#e1d9ca'
/** A finished puzzle is scored out of three stars. */
const STARS = 3

/** Pictures made since the app was opened, so the same one does not come straight back. */
const made: string[] = []

const over = (page: Page, i: number) => `url(#pz-${page.id}-over-${i})`

/** What cuts each piece to the shape that shows: everything that lies over it. */
function Cutters({ page }: { page: Page }) {
  return (
    <svg className="puzzle-defs" width={0} height={0} aria-hidden="true" focusable="false">
      <defs>
        {page.regions.map((region, i) => (
          <Fragment key={i}>
            <mask id={`pz-${page.id}-over-${i}`} maskUnits="userSpaceOnUse" x={-5} y={-5} width={110} height={110}>
              <rect x={-5} y={-5} width={110} height={110} fill="#fff" />
              {page.regions.slice(i + 1).map((above, j) => (
                <path key={j} d={above.d} fill="#000" />
              ))}
            </mask>
            <clipPath id={`pz-${page.id}-in-${i}`}>
              <path d={region.d} />
            </clipPath>
          </Fragment>
        ))}
      </defs>
    </svg>
  )
}

/** One piece, in page units: its colour, its own edge, and the edge where another part cuts into it. */
function PieceArt({ page, index }: { page: Page; index: number }) {
  const region = page.regions[index]
  return (
    <g mask={over(page, index)}>
      <path d={region.d} fill={COLORS[page.slots[region.slot]]} />
      <g clipPath={`url(#pz-${page.id}-in-${index})`}>
        {page.regions.slice(index + 1).map((above, j) => (
          <path key={j} d={above.d} fill="none" stroke={LINE} strokeWidth={LINE_WIDTH * 2} strokeLinejoin="round" />
        ))}
      </g>
      <path d={region.d} fill="none" stroke={LINE} strokeWidth={LINE_WIDTH} strokeLinejoin="round" />
    </g>
  )
}

/**
 * A square view of a piece. In the tray (`full` given) a big piece fills its square and a small one is
 * shown smaller, but not as small as it really is, so that it can still be seen and picked up.
 */
function viewOf(piece: Piece, full: number): { box: string; side: number } {
  const size = Math.max(piece.w, piece.h)
  // In the tray there is a little more room round it, so that a wide piece does not touch the edges.
  const side = Math.max(size, Math.sqrt(size * full)) + (full ? ROOM * 2 : ROOM)
  return { box: `${piece.x + piece.w / 2 - side / 2} ${piece.y + piece.h / 2 - side / 2} ${side} ${side}`, side }
}

export function PuzzleGame({ onFinish, onHome }: Props) {
  const [setup] = useState(() => {
    const level = getState().games.puzzle.level
    const page = nextPuzzle(level, Math.random, made)
    return {
      level,
      page,
      pieces: measurePieces(page),
      order: shuffle(
        Math.random,
        page.regions.map((_, i) => i),
      ),
    }
  })
  const { level, page, pieces, order } = setup
  const shadow = level >= SHADOW_LEVEL
  const [tray, setTray] = useState<(number | null)[]>(() =>
    Array.from({ length: TRAY }, (_, i) => (i < order.length ? order[i] : null)),
  )
  const [placed, setPlaced] = useState<(number | null)[]>(() => page.regions.map(() => null))
  /** The piece in her hand: which, where from, and how it is drawn while carried. */
  const [held, setHeld] = useState<{ piece: number; slot: number; box: string; size: number } | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [hint, setHint] = useState<{ slot: number; place: number } | null>(null)
  const [way, setWay] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null)
  const [shaking, setShaking] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)
  const [talking, setTalking] = useState(false)
  const [caption, setCaption] = useState<string | null>(null)
  const later = useLater()
  const alive = useAlive()

  // What the timers and the finger need to know as they go.
  const now = useRef({
    tray,
    placed,
    queue: order.slice(TRAY),
    picked: null as number | null,
    drag: null as Drag | null,
    wrong: 0,
    helped: 0,
    firstTime: false,
    done: false,
  })
  const board = useRef<SVGSVGElement>(null)
  const float = useRef<SVGSVGElement>(null)
  const slots = useRef<(HTMLButtonElement | null)[]>([])
  const voice = useRef(0)
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null)

  const text = `Make the ${page.name}`
  const opening = `Let's make the ${page.name}. Put each piece in its place.`

  const say = (words: string, shown = false) => {
    const mine = ++voice.current
    setTalking(true)
    setCaption(shown ? words : null)
    return speak(words).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  const rest = () => {
    if (idle.current) clearTimeout(idle.current)
    idle.current = null
  }

  const pick = (slot: number | null) => {
    now.current.picked = slot
    setPicked(slot)
  }

  /** A hand goes from a piece in the tray to where it belongs, and the place lights up. */
  const show = (free: boolean) => {
    const s = now.current
    if (s.done) return
    const slot = s.picked !== null && s.tray[s.picked] !== null ? s.picked : s.tray.findIndex((p) => p !== null)
    const piece = slot >= 0 ? s.tray[slot] : null
    if (piece === null) return
    const kind = pieces[piece].kind
    const place = s.placed[piece] === null ? piece : pieces.findIndex((p, i) => s.placed[i] === null && p.kind === kind)
    if (place < 0) return
    if (!free && !s.firstTime) s.helped++
    setHint({ slot, place })
    const from = slots.current[slot]?.getBoundingClientRect()
    const box = board.current?.getBoundingClientRect()
    if (from && box) {
      const spot = pieces[place]
      setWay({
        fx: from.left + from.width / 2,
        fy: from.top + from.height / 2,
        tx: box.left + ((spot.x + spot.w / 2) / 100) * box.width,
        ty: box.top + ((spot.y + spot.h / 2) / 100) * box.height,
      })
    }
    void say('This piece goes here.', true)
  }

  /** Waits for a piece to go in. First the words again, then one piece is shown its place. */
  const watch = (stage = 0) => {
    rest()
    idle.current = setTimeout(
      () => {
        idle.current = null
        const s = now.current
        if (!alive() || s.done) return
        if (s.drag) {
          watch(stage)
          return
        }
        if (stage === 0) void say(opening)
        else show(false)
        watch(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const finish = () => {
    const s = now.current
    const count = page.regions.length
    const stars = s.wrong >= wildAt(count) ? 0 : puzzleStars(count, s.wrong + s.helped)
    onFinish({
      asked: STARS,
      firstTry: stars,
      stars,
      outcome: outcomeFor(STARS, stars),
      // The sticker is for fitting pieces by their shape, not for trying each one everywhere.
      earned: stars >= 2,
    })
  }

  const put = (piece: number, slot: number, place: number) => {
    const s = now.current
    s.placed = s.placed.map((p, i) => (i === place ? piece : p))
    setPlaced(s.placed)
    const coming = s.queue.shift() ?? null
    s.tray = s.tray.map((p, i) => (i === slot ? coming : p))
    setTray(s.tray)
    pick(null)
    setHint(null)
    setWay(null)
    sfx.pop()
    buzz()
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    }
    if (s.placed.every((p) => p !== null)) {
      s.done = true
      rest()
      setFinished(true)
      sfx.correct()
      void say(`You made the ${page.name}!`, true)
      later(finish, ADMIRE_MS)
    } else {
      watch()
    }
  }

  /** Not its place: the piece goes back to the tray. */
  const refuse = (slot: number) => {
    const s = now.current
    if (!s.firstTime) s.wrong++
    setShaking(slot)
    later(() => setShaking(null), 450)
    sfx.wrong()
    if (s.wrong % 3 === 1) void say('Look at its shape. Where does it fit?', true)
    watch()
  }

  useMount(() => {
    const s = now.current
    s.firstTime = needsGuide(GUIDE)
    void say(opening)
    // A first-time player is shown one piece on its way, once the screen has settled.
    if (s.firstTime) later(() => show(true), 900)
    watch()
    return rest
  })

  const grab = (e: PointerEvent<HTMLButtonElement>, slot: number) => {
    const s = now.current
    const piece = s.tray[slot]
    const box = board.current?.getBoundingClientRect()
    if (piece === null || s.done || s.drag || !box) return
    unlockAudio()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const lift = e.pointerType === 'mouse' ? 0 : LIFT
    s.drag = {
      piece,
      slot,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY - lift,
      lift,
      moved: false,
    }
    const view = viewOf(pieces[piece], 0)
    setHeld({ piece, slot, box: view.box, size: (view.side * box.width) / 100 })
    setWay(null)
    sfx.tap()
  }

  /** The carried piece is moved directly, so that carrying it does not redraw the whole screen. */
  const follow = (el: SVGSVGElement | null) => {
    float.current = el
    const d = now.current.drag
    if (!el || !d) return
    el.style.left = `${d.x}px`
    el.style.top = `${d.y}px`
  }

  const carry = (e: PointerEvent<HTMLButtonElement>) => {
    const d = now.current.drag
    if (!d) return
    d.x = e.clientX
    d.y = e.clientY - d.lift
    if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > DRAGGED) d.moved = true
    follow(float.current)
  }

  const letGo = () => {
    const s = now.current
    const d = s.drag
    if (!d) return
    s.drag = null
    setHeld(null)
    if (!d.moved) {
      // A tap picks the piece up, to be put down with a tap on the picture.
      pick(s.picked === d.slot ? null : d.slot)
      return
    }
    pick(null)
    const box = board.current?.getBoundingClientRect()
    if (!box || s.done) return
    const at: [number, number] = [((d.x - box.left) / box.width) * 100, ((d.y - box.top) / box.height) * 100]
    // Let go away from the picture: it just goes back.
    if (at[0] < -4 || at[0] > 104 || at[1] < -4 || at[1] > 104) return
    const place = findPlace(pieces, s.placed, d.piece, at)
    if (place >= 0) put(d.piece, d.slot, place)
    else refuse(d.slot)
  }

  const dropped = () => {
    now.current.drag = null
    setHeld(null)
  }

  /** A tap on the picture puts down the piece that was tapped in the tray. */
  const tapBoard = (e: PointerEvent<SVGSVGElement>) => {
    const s = now.current
    if (s.done || s.picked === null) return
    const slot = s.picked
    const piece = s.tray[slot]
    if (piece === null) return
    unlockAudio()
    const box = e.currentTarget.getBoundingClientRect()
    const place = regionAt(page, ((e.clientX - box.left) / box.width) * 100, ((e.clientY - box.top) / box.height) * 100)
    if (place < 0 || s.placed[place] !== null) return
    if (pieces[place].kind === pieces[piece].kind) put(piece, slot, place)
    else refuse(slot)
  }

  const replay = () => {
    if (now.current.done) return
    unlockAudio()
    void say(opening)
  }

  const showMe = () => {
    if (now.current.done) return
    unlockAudio()
    show(false)
    watch(1)
  }

  const colourOf = (piece: number) => COLORS[page.slots[page.regions[piece].slot]]

  return (
    <div className="screen puzzle">
      <TopBar onHome={onHome} prompt={text} caption={caption} onReplay={replay} talking={talking} onShowMe={showMe} />
      <Cutters page={page} />
      <main className="puzzle-body">
        <div className="puzzle-stage">
          <div className={`puzzle-cell ${finished ? 'finished' : ''}`}>
            <svg
              ref={board}
              className="puzzle-board"
              viewBox="0 0 100 100"
              onPointerDown={tapBoard}
              role="img"
              aria-label={`${page.name}: ${placed.filter((p) => p !== null).length} of ${placed.length} pieces in`}
            >
              {(finished || !shadow) &&
                page.back?.map((d, i) => (
                  <path key={`b${i}`} d={d} fill="none" stroke={LINE} strokeWidth={LINE_WIDTH} strokeLinecap="round" />
                ))}
              {page.regions.map((region, i) => {
                const by = placed[i]
                const tint = level <= TINT_LEVEL ? `color-mix(in srgb, ${colourOf(i)} 24%, #fff)` : EMPTY
                return (
                  <path
                    key={i}
                    className={by !== null ? 'puzzle-in' : 'puzzle-place'}
                    data-place={i}
                    d={region.d}
                    fill={by !== null ? colourOf(by) : shadow ? SHADOW : tint}
                  />
                )
              })}
              {page.regions.map((region, i) =>
                !shadow || finished || placed[i] !== null ? (
                  <path
                    key={`o${i}`}
                    d={region.d}
                    fill="none"
                    stroke={LINE}
                    strokeWidth={LINE_WIDTH}
                    strokeLinejoin="round"
                    mask={over(page, i)}
                  />
                ) : null,
              )}
              {hint && <path className="puzzle-hint" d={page.regions[hint.place].d} mask={over(page, hint.place)} />}
              {(finished || !shadow) && (
                <g className={finished ? 'puzzle-extras' : 'puzzle-extras faint'}>
                  {page.lines?.map((d, i) => (
                    <path
                      key={`l${i}`}
                      d={d}
                      fill="none"
                      stroke={LINE}
                      strokeWidth={LINE_WIDTH}
                      strokeLinecap="round"
                    />
                  ))}
                  {page.solids?.map((d, i) => (
                    <path key={`s${i}`} d={d} fill={LINE} />
                  ))}
                </g>
              )}
            </svg>
          </div>
        </div>
        <div className="puzzle-tray">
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
              aria-label={piece === null ? 'No piece' : 'A piece of the puzzle'}
            >
              {piece !== null && held?.slot !== slot && (
                <svg viewBox={viewOf(pieces[piece], FULL).box} aria-hidden="true" focusable="false">
                  <PieceArt page={page} index={piece} />
                </svg>
              )}
            </button>
          ))}
        </div>
      </main>
      {held && (
        <svg
          ref={follow}
          className="puzzle-float"
          viewBox={held.box}
          style={{ width: held.size, height: held.size }}
          aria-hidden="true"
          focusable="false"
        >
          <PieceArt page={page} index={held.piece} />
        </svg>
      )}
      {way && !held && (
        <span
          className="puzzle-hand"
          style={
            {
              '--fx': `${way.fx}px`,
              '--fy': `${way.fy}px`,
              '--tx': `${way.tx}px`,
              '--ty': `${way.ty}px`,
            } as CSSProperties
          }
        >
          <Hand />
        </span>
      )}
    </div>
  )
}
