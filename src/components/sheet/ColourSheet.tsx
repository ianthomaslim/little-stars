/** A sheet to colour in: she takes a crayon, and rubs until it is full. */
import { useRef, useState, type CSSProperties } from 'react'
import { yes } from '../../games/phrases'
import { CRAYONS, SHEET_SAYS, type Colour, type ColourTask } from '../../games/sheet'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import type { Pt } from '../../tracing/geometry'
import { Hand } from '../Hand'
import { Desk, Done, Paper } from './Desk'
import { SHAPES } from './outlines'
import { inkPath, usePencil } from './usePencil'

/** How wide a crayon is, in a field of 100 by 100. */
const WIDE = 19
/** So much of it, and the rest fills by itself. */
const FULL = 0.7
/** So much of a wrong one, and she hears it. */
const ENOUGH = 0.22
const STEP = 9
/** So long after she stopped in the middle of it. */
const MORE_MS = 5000

type Patch = { at: number; colour: Colour; lines: Pt[][]; full: boolean }

/** The rubbing of the hand that shows it: to and fro, from the top to the bottom. */
const rubbing = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }): Pt[] =>
  [0.26, 0.38, 0.5, 0.62, 0.74].flatMap((down, i) => {
    const row = [
      { x: x + w * 0.22, y: y + h * down },
      { x: x + w * 0.78, y: y + h * down },
    ]
    return i % 2 ? row.toReversed() : row
  })

export function ColourSheet({ task, ...round }: JobProps & { task: ColourTask }) {
  const [crayon, setCrayon] = useState<Colour | null>(null)
  const [patches, setPatches] = useState<Patch[]>([])
  const [point, setPoint] = useState<'crayon' | 'done' | null>(null)
  const shapes = useRef<(SVGPathElement | null)[]>([])
  const s = useRef({
    patches: [] as Patch[],
    /** What is covered already, for each shape: of the points that lie inside it. */
    inside: new Map<number, { points: Pt[]; covered: Set<number> }>(),
    crayon: null as Colour | null,
    over: -1,
    turn: 0,
    /** That was a wrong one: this finger draws no more until it is lifted. */
    spent: false,
  })
  const later = useLater()
  const { now, mood, coaching, say, wait, rest, enjoy, slip, bar } = useJob(task, round, (say) => {
    void say(task.show, true)
    if (task.many) wipe()
    later(teach, 900)
  })

  const full = () => s.current.patches.filter((patch) => patch.full)
  const enough = () => full().length === (task.many ?? task.at.length)

  const pencil = usePencil({
    onStart: () => {
      if (now.current.busy) return false
      rest()
      s.current.turn++
      s.current.over = -1
      s.current.spent = false
      if (s.current.crayon) return true
      setPoint('crayon')
      void say(SHEET_SAYS.colour, true)
      return false
    },
    onPoint: (p) => rub(p),
    onLine: (_, id) => {
      pencil.drop([id])
      if (now.current.busy) return
      again()
      const mine = s.current.turn
      const begun = s.current.patches.some((patch) => !patch.full)
      if (!begun && !(task.finish && enough())) return
      later(() => {
        if (mine !== s.current.turn || now.current.busy || now.current.coaching) return
        void say(begun ? SHEET_SAYS.all : SHEET_SAYS.ready)
      }, MORE_MS)
    },
    onTurn: () => [],
  })
  const again = () => (now.current.coaching ? later(teach, 700) : wait())

  function teach() {
    if (!now.current.coaching || now.current.busy || pencil.drawing()) return
    const mine = ++s.current.turn
    if (s.current.crayon !== task.colour) return setPoint('crayon')
    if (enough()) return setPoint('done')
    setPoint(null)
    const next = task.at.find((at) => !full().some((patch) => patch.at === at))!
    void pencil.show([rubbing(pencil.rectOf(`${next}`))]).then((whole) => {
      if (whole) later(() => mine === s.current.turn && teach(), 2000)
    })
  }

  const put = (patches: Patch[]) => {
    s.current.patches = patches
    setPatches(patches)
  }
  function wipe() {
    s.current.inside.clear()
    put([])
  }
  /** Points all over the shape, to see how much of it is done. */
  const insideOf = (at: number) => {
    const known = s.current.inside.get(at)
    if (known) return known
    const points: Pt[] = []
    const path = shapes.current[at]
    const spot = path?.ownerSVGElement?.createSVGPoint()
    for (let x = STEP / 2; x < 100; x += STEP)
      for (let y = STEP / 2; y < 100; y += STEP) {
        if (spot && path) {
          spot.x = x
          spot.y = y
          if (!path.isPointInFill(spot)) continue
        }
        points.push({ x, y })
      }
    const made = { points, covered: new Set<number>() }
    s.current.inside.set(at, made)
    return made
  }

  const rub = (p: Pt) => {
    const at = s.current
    if (now.current.busy || !at.crayon || at.spent) return
    let over = -1
    let spot: Pt = p
    task.things.forEach((_, i) => {
      const { x, y, w, h } = pencil.rectOf(`${i}`)
      if (p.x < x || p.x > x + w || p.y < y || p.y > y + h) return
      over = i
      spot = { x: ((p.x - x) / w) * 100, y: ((p.y - y) / h) * 100 }
    })
    const before = at.over
    at.over = over
    if (over < 0) return
    const was = at.patches.find((patch) => patch.at === over)
    if (was?.full) return
    const same = was && was.colour === at.crayon
    if (!same) at.inside.delete(over)
    const { points, covered } = insideOf(over)
    const last = same && before === over ? was.lines[was.lines.length - 1].at(-1)! : spot
    points.forEach((one, i) => {
      // Everything along the way, and not only where the finger stopped.
      const long = (spot.x - last.x) ** 2 + (spot.y - last.y) ** 2
      const t = long
        ? Math.min(1, Math.max(0, ((one.x - last.x) * (spot.x - last.x) + (one.y - last.y) * (spot.y - last.y)) / long))
        : 0
      const far = Math.hypot(one.x - last.x - t * (spot.x - last.x), one.y - last.y - t * (spot.y - last.y))
      if (far < WIDE * 0.62) covered.add(i)
    })
    const lines = !same
      ? [[spot]]
      : before === over
        ? [...was.lines.slice(0, -1), [...was.lines.at(-1)!, spot]]
        : [...was.lines, [spot]]
    const part = covered.size / Math.max(1, points.length)
    const isRight = at.crayon === task.colour && task.at.includes(over)
    const patch: Patch = { at: over, colour: at.crayon, lines, full: isRight && part >= FULL }
    put([...at.patches.filter((one) => one !== was), patch])
    if (!isRight && part > ENOUGH) {
      const why = task.at.includes(over) ? SHEET_SAYS.crayon : SHEET_SAYS.other
      at.inside.delete(over)
      put(at.patches.filter((one) => one !== patch))
      at.over = -1
      at.spent = true
      if (now.current.coaching) sfx.boop()
      else void slip(why)
      return
    }
    if (!patch.full) return
    if (!task.finish && enough()) return enjoy(`${yes(Math.random)} ${task.done}`)
    sfx.ding()
  }

  const take = (colour: Colour) => {
    if (now.current.busy) return
    unlockAudio()
    sfx.flip()
    rest()
    s.current.crayon = colour
    setCrayon(colour)
    setPoint(null)
    if (now.current.coaching) later(teach, 400)
    else wait()
  }
  const finish = () => {
    if (now.current.busy || !task.finish) return
    rest()
    if (enough()) return enjoy(`${yes(Math.random)} ${task.done}`)
    if (now.current.coaching) return teach()
    const over = full().length > (task.many ?? task.at.length)
    if (over) wipe()
    void slip(over ? SHEET_SAYS.many : task.finish.less)
  }

  const happy = mood === 'happy'
  return (
    <Desk
      bar={bar}
      text={task.say}
      read={task.say === task.text ? undefined : task.text}
      mood={mood}
      planes={round.index + (happy ? 1 : 0)}
      look="is-colour"
      tray={
        <>
          <div className="sheet-crayons">
            {task.crayons.map((colour) => (
              <button
                key={colour}
                className={`sheet-crayon ${crayon === colour ? 'is-taken' : ''}`}
                style={{ '--wax': CRAYONS[colour] } as CSSProperties}
                aria-label={colour}
                aria-pressed={crayon === colour}
                onClick={() => take(colour)}
              >
                <i />
                {point === 'crayon' && (coaching ? colour === task.colour : colour === task.crayons[0]) && (
                  <Hand className="sheet-points" />
                )}
              </button>
            ))}
          </div>
          {task.finish && (
            <Done awake={patches.some((patch) => patch.full) && !happy} pointed={point === 'done'} onDone={finish} />
          )}
        </>
      }
    >
      <Paper
        pencil={pencil}
        className={`${task.row ? 'is-row' : 'is-grid'} has-${task.things.length}`}
        label={task.things.map(({ what }) => what).join(', ')}
      >
        {task.things.map(({ what, size }, i) => {
          const patch = patches.find(({ at }) => at === i)
          const { fill, lines } = SHAPES[what]
          return (
            <div key={i} className={`sheet-cell ${patch?.full ? 'is-found' : ''}`}>
              <svg
                data-at={i}
                viewBox="0 0 100 100"
                className="sheet-pic sheet-outline"
                style={{ '--size': size } as CSSProperties}
              >
                <clipPath id={`sheet-clip-${i}`}>
                  <path d={fill} />
                </clipPath>
                <path
                  ref={(el) => {
                    shapes.current[i] = el
                  }}
                  d={fill}
                  className="sheet-white"
                />
                {patch && (
                  <g clipPath={`url(#sheet-clip-${i})`}>
                    {patch.full && (
                      <rect width={100} height={100} fill={CRAYONS[patch.colour]} className="sheet-full" />
                    )}
                    <g
                      fill="none"
                      stroke={CRAYONS[patch.colour]}
                      strokeWidth={WIDE}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {patch.lines.map((points, n) => (
                        <path key={n} d={inkPath(points)} />
                      ))}
                    </g>
                  </g>
                )}
                <path d={fill} className="sheet-line" />
                {lines && <path d={lines} className="sheet-line is-thin" />}
              </svg>
            </div>
          )
        })}
      </Paper>
    </Desk>
  )
}
