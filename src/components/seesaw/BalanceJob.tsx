/**
 * Something is missing on the right side. She puts on what she thinks it is,
 * a bag of apples, a weight, two weights or some blocks, and the seesaw says
 * whether it is level. What she has put on stays there until she takes it off
 * or puts something else in its place.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { emojiName } from '../../data/emoji'
import { yes } from '../../games/phrases'
import {
  ONE_MORE,
  heftOf,
  isLevel,
  makesRoom,
  showSay,
  tapSay,
  whySay,
  type Balance,
  type Load,
  type Rider,
  type Side,
} from '../../games/seesaw'
import { useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob } from '../../lib/task'
import { FLY_MS, bobOf, spotOf, type Spot } from './flight'
import { NAP_MS, SEE_MS, jolt, refuse, sized, tickle, useLeaving, type JobOf } from './jobs'
import { AppleBag, Apples, BlockPile, Critter, IronWeight } from './Loads'
import { Piece } from './Piece'
import { Pointer, Scene, Sign } from './Scene'
import { Seesaw } from './Seesaw'
import { replay } from './sway'

/** How big each kind is on a seat, in hundredths of the plank. For blocks and apples: a single one of them. */
const SEAT_SIZE = { apples: 5.9, bag: 13.5, blocks: 5.4 }
/** `alone`: nothing else will ever be on this side. */
const onSeat = (load: Load, alone: boolean) => {
  if (load.as === 'rider') return sized(load.rider.size)
  return sized(load.as === 'weight' ? (alone ? 18 : 14) : SEAT_SIZE[load.as])
}

const nameOf = (load: Load): string => {
  if (load.as === 'rider') return emojiName(load.rider.id)
  if (load.as === 'weight') return String(load.n)
  return load.as === 'bag' ? `Bag with ${load.n}` : `${load.n} ${load.as}`
}

function LoadPicture({ load }: { load: Load }) {
  if (load.as === 'rider') return <Critter id={load.rider.id} />
  if (load.as === 'apples') return <Apples n={load.n} />
  if (load.as === 'bag') return <AppleBag n={load.n} />
  return load.as === 'weight' ? <IronWeight n={load.n} /> : <BlockPile n={load.n} />
}

export function BalanceJob({ task, sway, ...rest }: JobOf<Balance>) {
  const { leaving, round } = useLeaving(rest, sway)
  const need = task.right.length
  /** How many sides have their load: they drop in one after the other. */
  const [here, setHere] = useState(0)
  /** What she has put on, in this order: places on the shelf. */
  const [on, setOn] = useState<{ at: number; from: Spot | null }[]>([])
  /** Where something that was taken off comes back from. */
  const [home, setHome] = useState<Record<number, Spot | null>>({})
  const [heard, setHeard] = useState(false)
  const [won, setWon] = useState(false)
  const { asleep, dozing, sleep, wake } = useNap()
  const run = useRef({
    on,
    landed: [] as number[],
    held: false,
    /** In her hand, and off the seesaw as long as that. */
    lifted: null as number | null,
  })
  const shelf = useRef<(HTMLElement | null)[]>([])
  const seats = useRef<Record<number, HTMLElement | null>>({})

  const { now, coaching, say, wait, later, enjoy, slip, goOn, bar } = useJob(
    { ...task, asked: () => asked() },
    round,
    () => {
      // What is on its way is looked at first, see `judge`.
      if (!run.current.held) showNext(true)
    },
  )

  useMount(() => {
    sway.clear()
    const drop = (side: Side) => {
      const heft = task.on[side].reduce((sum, load) => sum + heftOf(load), 0)
      setHere(side + 1)
      if (heft > 0) later(() => sway.load(side, heft), FLY_MS)
    }
    later(() => drop(0), 300)
    later(() => drop(1), 950)
  })

  /** From now on, what is said when nothing happens helps her along: "5 and how many more make 8?" */
  function asked() {
    goOn(task.hint)
    setHeard(true)
    wake()
    wait()
  }

  /** The bubble still says the whole question. */
  const askAgain = () => {
    if (now.current.busy) return
    unlockAudio()
    void say(task.say)
  }

  const chosen = () => run.current.on.map((one) => one.at)
  const nextRight = (among: readonly number[]) => task.right.find((at) => !among.includes(at))

  /** Doing it together: the hand shows what goes on. What does not belong there stays until it changes places with that. */
  function showNext(first: boolean) {
    const next = nextRight(chosen())
    if (next === undefined) return
    wake()
    void say(first ? showSay(task, next) : tapSay(task.shelf[next]), true)
  }

  function takeOff(at: number, from: Spot | null = spotOf(seats.current[at])) {
    const r = run.current
    setHome((spots) => ({ ...spots, [at]: from }))
    r.on = r.on.filter((one) => one.at !== at)
    r.landed = r.landed.filter((one) => one !== at)
    setOn(r.on)
    sfx.flip()
    // What was in her hand weighs nothing on the seesaw any more.
    if (r.lifted === at) r.lifted = null
    else sway.unload(1, heftOf(task.shelf[at]))
  }

  const put = (at: number, from: Spot | null) => {
    const s = now.current
    const r = run.current
    if (s.busy || r.held || dozing() || (s.coaching && at !== nextRight(chosen()))) {
      refuse(shelf.current[at])
      return
    }
    if (r.on.length === need) takeOff(makesRoom(task, chosen()))
    r.on = [...r.on, { at, from }]
    setOn(r.on)
    sfx.pop()
    later(() => {
      r.landed.push(at)
      sway.load(1, heftOf(task.shelf[at]))
    }, FLY_MS)
    if (s.coaching && nextRight(chosen()) !== undefined) showNext(false)
    else if (r.on.length === need) {
      r.held = true
      later(judge, FLY_MS + SEE_MS)
    } else {
      void say(ONE_MORE, true)
      wait()
    }
  }

  function judge() {
    run.current.held = false
    if (isLevel(task, chosen())) {
      setWon(true)
      enjoy(`${yes(Math.random)} ${task.done}`, 3600)
      later(() => sway.ride(2600), 600)
      return
    }
    if (now.current.coaching) {
      showNext(true)
      return
    }
    for (const at of chosen()) replay(bobOf(seats.current[at]), 'no')
    sleep(NAP_MS)
    void slip(whySay(task, chosen()))
  }

  const canComeOff = (at: number) => {
    const s = now.current
    const r = run.current
    return !s.busy && !s.coaching && !r.held && !dozing() && r.landed.includes(at)
  }

  const tapSeat = (at: number, el: HTMLElement) => {
    if (!canComeOff(at)) {
      jolt(el, sway, 1)
      return
    }
    takeOff(at)
    wait()
  }

  /** The plank feels it at once when something is lifted, and when it is put back. */
  const lift = (at: number) => {
    if (!canComeOff(at)) return
    run.current.lifted = at
    sway.unload(1, heftOf(task.shelf[at]))
  }

  const putBack = () => {
    const { lifted } = run.current
    if (lifted === null) return
    run.current.lifted = null
    sway.load(1, heftOf(task.shelf[lifted]))
  }

  /** Pulled off with the finger. */
  const pullOff = (at: number, spot: Spot) => {
    if (!canComeOff(at) || sway.sideAt(spot.x, spot.y) === 1) return
    takeOff(at, spot)
    wait()
  }

  const placed = on.map((one) => one.at)
  const next = coaching && !won ? nextRight(placed) : undefined

  const given = (side: Side) =>
    here > side &&
    task.on[side].map((load, i) => (
      <Piece
        key={`given-${i}`}
        label={nameOf(load)}
        className="dropping"
        style={{ ...onSeat(load, side === 0 && task.on[0].length === 1), animationDelay: `${i * 0.1}s` }}
        onTap={(el) => (load.as === 'rider' ? tickle(el, load.rider, sway, side) : jolt(el, sway, side))}
      >
        <LoadPicture load={load} />
      </Piece>
    ))

  return (
    <Scene
      bar={heard ? { ...bar, onReplay: askAgain } : bar}
      text={task.text}
      look={`${task.sum || task.rows ? 'signed' : ''} ${leaving ? 'leaving' : ''} ${won ? 'won' : ''}`}
    >
      {task.sum && <SumSign sum={task.sum} filled={placed.map((at) => heftOf(task.shelf[at]))} won={won} />}
      {task.rows && <RowsSign rows={task.rows} more={on.length > 0 ? heftOf(task.shelf[on[0].at]) : 0} />}
      <Seesaw
        sway={sway}
        glad={won}
        seats={[
          given(0),
          <>
            {given(1)}
            {on.map(({ at, from }) => (
              <Piece
                key={at}
                label={nameOf(task.shelf[at])}
                from={from}
                tipped={sway.tipped}
                style={onSeat(task.shelf[at], false)}
                hold={(el) => {
                  seats.current[at] = el
                }}
                onTap={(el) => tapSeat(at, el)}
                onDrop={(spot) => pullOff(at, spot)}
                onLift={() => lift(at)}
                onRelease={putBack}
              >
                <LoadPicture load={task.shelf[at]} />
              </Piece>
            ))}
          </>,
        ]}
      />
      <div className="seesaw-front seesaw-tray">
        <span className="seesaw-blanket" />
        <div className={`seesaw-shelf ${asleep && !won ? 'asleep' : ''}`}>
          {task.shelf.map((load, at) => (
            <span key={at} className={`seesaw-spot ${load.as}`}>
              {!placed.includes(at) && (
                <Piece
                  label={nameOf(load)}
                  from={home[at]}
                  className={next === at ? 'lit' : ''}
                  hold={(el) => {
                    shelf.current[at] = el
                  }}
                  onTap={(el) => put(at, spotOf(el))}
                  onDrop={(spot) => {
                    if (sway.sideAt(spot.x, spot.y) !== null) put(at, spot)
                  }}
                  over={next === at && <Pointer />}
                >
                  <LoadPicture load={load} />
                  {load.as === 'blocks' && <b className="seesaw-tag">{load.n}</b>}
                </Piece>
              )}
            </span>
          ))}
        </div>
      </div>
    </Scene>
  )
}

type Sum = NonNullable<Balance['sum']>
type SumProps = { sum: Sum; filled: number[]; won: boolean }

/** How wide the sign will be, in ems, so that it is as big as there is room for: 10 is wider than 5, and a gap wider still. */
const longOf = (sum: Sum): number =>
  sum.reduce<number>((long, part) => {
    const wide = part === null ? 1.15 : typeof part === 'number' ? 0.61 * String(part).length : 0.59
    return long + wide + 0.28
  }, 0.9)

/** The number sentence, hanging in the sky. What she puts on the seesaw is written into it. */
function SumSign({ sum, filled, won }: SumProps) {
  return (
    <Sign look={won ? 'right' : ''} style={{ '--long': longOf(sum).toFixed(2) } as CSSProperties}>
      {sum.map((part, i) => {
        if (part !== null) {
          return (
            <span key={i} className={typeof part === 'number' ? 'number' : 'mark'}>
              {part}
            </span>
          )
        }
        const n = filled[sum.slice(0, i).filter((other) => other === null).length]
        return (
          <span key={i} className={`gap ${n === undefined ? '' : 'filled'}`}>
            {n ?? '?'}
          </span>
        )
      })}
    </Sign>
  )
}

/** The two of them next to each other, each with its blocks in a row, and what she has added to the short row. */
function RowsSign({ rows, more }: { rows: [Rider, Rider]; more: number }) {
  const longest = Math.max(rows[0].heft, rows[1].heft + more)
  return (
    <Sign look="rows" style={{ '--longest': longest } as CSSProperties}>
      {rows.map((rider, row) => (
        <span key={rider.id} className="seesaw-row">
          <Critter id={rider.id} />
          {Array.from({ length: rider.heft + (row === 1 ? more : 0) }, (_, i) => (
            <i key={i} className={`seesaw-block ${i < rider.heft ? '' : 'more'}`} />
          ))}
        </span>
      ))}
    </Sign>
  )
}
