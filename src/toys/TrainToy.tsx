/**
 * The Little Railway. She draws rails across a meadow with her finger, and a train drives on them with animals on board.
 * There is nothing to get right: wherever the rails lead, the train finds its way, and whatever she builds is kept.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle } from '../lib/talk'
import { keepToy, loadToy } from './keep'
import {
  ABOVE,
  BELOW,
  byTheRails,
  cellOf,
  drawn,
  emptyLand,
  finished,
  groundAt,
  hasRails,
  HILL,
  inside,
  isFree,
  isPlace,
  isPoints,
  movedThing,
  painted,
  placeFor,
  railsAt,
  rubbed,
  sizeFor,
  strokeFrom,
  switched,
  thingAt,
  WATER,
  waysOf,
  wayOut,
  withoutThing,
  withThing,
  type Land,
  type Side,
  type Spot,
  type Stroke,
  type Thing,
} from './train'
import { Cars, GroundArt, Lights, RiderView, Sign, Things } from './TrainLand'
import { cleanKept, LAND_IDS, landOf, MOST_WAGONS, type LandId, type Wagon } from './trainlands'
import { exchange, newcomer, passed, settled, stationsOf, unhooked, wantsStop, type Rider } from './trainpeople'
import { TrainShow, type Geo, type Told } from './trainshow'
import { isPick, pickName, signSpot, usualWay, type Drawer, type Lever, type Pick, type Tool } from './trainlook'
import { DrawerView, PickArt, Shelf, Tray } from './TrainTray'
import { FUN, PLACE_NAMES, THANKS, WISHES } from './trainwords'
import { GREETINGS, nextTongue, TONGUE_NAMES } from './tongues'
import type { ToyProps } from './types'
import { useTrainTalk } from './useTrainTalk'
import { PICK_NAMES, TRAIN_SAYS } from './words'
import '../styles/train.css'
import { holdOn } from '../lib/hold'

/** A finger that moves less than this has only tapped, and one that rests for so long has not tapped at all. */
const MOVED = 7
const TAP_MS = 700
/** A hand that rests on the glass moves a little, too: after that time only this much counts, in cells. */
const RESTING = 0.6
/** What is in her hand is above the finger, so that it does not cover it: in pixels. */
const ABOVE_FINGER = 34
const MOST_UNDO = 20
/** So long without a touch, and she hears what she can do: twice at most. */
const INVITE_MS = 14000
const INVITES = 2
/** When an animal has gone, the next one comes after so long. */
const NEXT_MS = 6000
/** So long somebody waves who has got off. */
const WAVES_MS = 2100
/** The notes of the rails as they are laid, up and down. */
const TUNE = [1, 2, 3, 5, 6, 8, 9, 10, 9, 8, 6, 5, 3, 2] as const

/** What is shown: which of the lands, as it is now, and how big the space for it is. */
type Shown = { at: LandId; land: Land; w: number; h: number }
/** In her hand: something new from a drawer, or something that stood on the land and has its number. */
type Held = { pick: Pick; id: number | null }
type Press = {
  /** Where the finger came down, and where it is now. */
  x: number
  y: number
  atX: number
  atY: number
  since: number
  touch: boolean
  target: HTMLElement
  /** Something in a drawer. */
  pick: Pick | null
  held: Held | null
  /** She draws rails... */
  stroke: Stroke | null
  /** ...or rubs out, or paints water or hills: each cell only once. */
  cells: Set<number> | null
  /** The engine is in her hand. */
  lifts: boolean
  /** The land as it was before. */
  before: Land | null
}

const geoOf = ({ cols, rows }: Land, { w, h }: { w: number; h: number }): Geo => {
  const cell = Math.min(w / cols, h / (rows + ABOVE + BELOW))
  return { cell, left: (w - cols * cell) / 2, top: (h - (rows + ABOVE + BELOW) * cell) / 2 + ABOVE * cell, w, h }
}
const isBrush = (tool: Tool) => tool === 'rubber' || tool === 'water' || tool === 'hill'
const brushed = (land: Land, spot: Spot, tool: Tool) =>
  tool === 'rubber' ? rubbed(land, spot) : painted(land, spot, tool === 'water' ? WATER : HILL)
const wholeOf = ({ x, y }: Spot): Spot => ({ x: Math.floor(x), y: Math.floor(y) })

/** What is there at a place, in cells. What stands up reaches over the edge of its cell. */
function touched(land: Land, at: Spot): Thing | undefined {
  const spot = wholeOf(at)
  const there = thingAt(land, spot)
  if (there || railsAt(land, spot) > 0 || at.y - spot.y < 0.8) return there
  const below = thingAt(land, { x: spot.x, y: spot.y + 1 })
  return below?.kind === 'gate' ? undefined : below
}

/** Three cells side by side with nothing on them: there is room to show how rails are drawn. */
function roomFor(land: Land): Spot | null {
  for (let y = land.rows - 1; y >= 0; y--)
    for (let x = 0; x + 2 < land.cols; x++) if ([0, 1, 2].every((n) => isFree(land, { x: x + n, y }))) return { x, y }
  return null
}

export function TrainToy({ onBack }: ToyProps) {
  const [found] = useState(() => cleanKept(loadToy('train')))
  const kept = useRef(found)
  const [shown, setShown] = useState<Shown | null>(null)
  const [wagons, setWagons] = useState<readonly Wagon[]>(found.wagons)
  const [lever, setLever] = useState<Lever>(found.speed)
  const [night, setNight] = useState(found.night)
  const [tongue, setTongue] = useState(found.tongue)
  const [riders, setRiders] = useState<readonly Rider[]>([])
  const [entries, setEntries] = useState<ReadonlyMap<number, Side>>(new Map())
  const [tool, setTool] = useState<Tool>('rails')
  const [drawer, setDrawer] = useState<Drawer | null>(null)
  const [held, setHeld] = useState<Held | null>(null)
  const [drawing, setDrawing] = useState(false)
  const [past, setPast] = useState<readonly Land[]>([])
  /** The railways to choose from, while she chooses. */
  const [shelf, setShelf] = useState<Record<LandId, Land> | null>(null)
  const [hint, setHint] = useState<Spot | null>(null)
  const [show] = useState(() => new TrainShow())
  const talk = useTrainTalk(tongue)
  const { line, star } = talk
  const { watch, rest } = useIdle()
  const later = useLater()
  const place = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLElement>(null)
  const ghost = useRef<HTMLSpanElement>(null)
  const mark = useRef<HTMLElement>(null)
  const presses = useRef(new Map<number, Press>())
  /** The one finger that draws or carries something. */
  const busy = useRef<number | null>(null)
  const size = useRef({ cols: 0, rows: 0 })
  /** Everything as it is this moment, for what happens between two drawings. */
  const latest = useRef<Land | null>(null)
  const people = useRef<readonly Rider[]>([])
  const train = useRef<readonly Wagon[]>(found.wagons)
  const left = useRef(new Map<number, number>())
  const built = useRef('')
  const invited = useRef(0)
  const has = useRef({ drawn: false, met: false })

  // ---------------------------------------------------------------- the land on this screen

  useLayoutEffect(() => {
    const element = stage.current!
    const measure = () => {
      const { width: w, height: h } = element.getBoundingClientRect()
      if (!w || !h) return
      const now = sizeFor(w, h)
      if (!latest.current || now.cols !== size.current.cols || now.rows !== size.current.rows) {
        size.current = now
        latest.current = landOf(kept.current, kept.current.at, now)
        setPast([])
      }
      setShown({ at: kept.current.at, land: latest.current, w, h })
    }
    measure()
    const see = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    see?.observe(element)
    return () => see?.disconnect()
  }, [])

  const seat = useCallback((next: readonly Rider[]) => {
    people.current = next
    setRiders(next)
  }, [])
  /** Shows the land as it is now, also in the middle of a line. */
  const put = (land: Land) => {
    latest.current = land
    setShown((was) => was && { ...was, at: kept.current.at, land })
    const now = settled(people.current, land, train.current)
    if (now.length !== people.current.length) seat(now)
  }
  const keep = () => keepToy('train', kept.current)
  /** She has changed the land: it is hers now, and kept. */
  const change = (land: Land, before: Land) => {
    if (land !== before) {
      kept.current.lands[kept.current.at] = land
      keep()
      setPast((all) => [...all.slice(1 - MOST_UNDO), before])
    }
    put(land)
  }

  /** From which side the train will come to each of the points, so that the arrows tell the truth. */
  const lookAhead = useCallback(() => {
    const land = latest.current
    if (!land || !show.drive || !land.rails.some(isPoints)) return
    const now = show.drive.entries()
    setEntries((was) => (was.size === now.size && [...now].every(([cell, from]) => was.get(cell) === from) ? was : now))
  }, [show])

  // What she holds in her hand does not stand on the land.
  useLayoutEffect(() => {
    if (!shown) return
    const { at, land } = shown
    const which = `${at} ${land.cols} ${land.rows}`
    show.build(land, train.current.length, built.current !== which, drawing)
    built.current = which
    const { drive } = show
    drive?.ask((station) =>
      wantsStop(people.current, latest.current!, train.current, drive.order.slice(0, drive.out), station),
    )
    show.arrange(stage.current!, geoOf(land, shown), riders, night)
    lookAhead()
  }, [shown, riders, wagons, held, drawing, night, show, lookAhead])

  // ---------------------------------------------------------------- who gets on and off

  /** Somebody comes to a station where nobody waits. */
  const comeTo = (station: number): boolean => {
    const land = latest.current!
    const one = newcomer(people.current, land, station, Math.random)
    if (one) seat([...people.current, one])
    return !!one
  }
  /** To every station by the rails where nobody has been for a while. */
  const arrive = () => {
    const now = performance.now()
    const land = latest.current
    if (!land) return
    for (const station of stationsOf(land)) {
      if (!byTheRails(land, station) || now - (left.current.get(station.id) ?? -NEXT_MS) < NEXT_MS) continue
      if (people.current.some((rider) => rider.station === station.id)) continue
      if (comeTo(station.id)) return
    }
  }
  const board = (stations: readonly number[]) => {
    const { drive } = show
    const land = latest.current
    if (!drive || !land) return
    for (const station of stations) {
      const out = drive.order.slice(0, drive.out)
      const { riders: next, off, on } = exchange(people.current, land, train.current, out, station)
      if (off.length + on.length === 0) continue
      has.current.met = true
      seat(next)
      left.current.set(station, performance.now())
      sfx.hop(off.length > 0 ? 2 : 4)
      for (const { id, to, done } of off) {
        line({ what: done === 'here' ? THANKS[to] : FUN, rider: id })
        later(() => {
          left.current.set(station, performance.now())
          seat(people.current.filter((rider) => rider.id !== id))
        }, WAVES_MS)
      }
      for (const { id, to } of on) line({ what: WISHES[to], rider: id })
      drive.hold(on.length + off.length > 1 ? 2.6 : 2.1)
    }
  }

  const told: Told = {
    stop: board,
    end: (stations) => {
      board(stations)
      talk.remark(TRAIN_SAYS.end)
    },
    by: () => seat(passed(people.current)),
    step: (over) => {
      lookAhead()
      if (over === 'bridge') talk.remark(TRAIN_SAYS.bridge)
      if (over === 'tunnel') talk.remark(TRAIN_SAYS.tunnel)
    },
    tick: () => {
      if (!presses.current.size) arrive()
    },
  }
  useEffect(() => show.tune(told, !!shelf))
  useEffect(() => show.start(), [show])

  // ---------------------------------------------------------------- the star helps

  useMount(() => {
    star(TRAIN_SAYS.how)
    if (latest.current) for (const { id } of stationsOf(latest.current)) comeTo(id)
  })
  useEffect(() => {
    if (shelf || held || drawing) return
    const wait = () =>
      watch(() => {
        if (invited.current >= INVITES) return
        invited.current++
        if (has.current.drawn) star(TRAIN_SAYS.stop)
        else {
          setHint(latest.current && roomFor(latest.current))
          star(TRAIN_SAYS.how)
        }
        wait()
      }, INVITE_MS)
    wait()
    return rest
    // Whatever she does begins the wait afresh.
  }, [shelf, held, drawing, past, tool, drawer, lever, watch, rest, star])

  // ---------------------------------------------------------------- placing things

  /** In cells, from the upper left corner of the land. */
  const cellAt = (x: number, y: number): Spot => {
    const { left: l, top: t } = stage.current!.getBoundingClientRect()
    return { x: (x - l - show.geo.left) / show.geo.cell, y: (y - t - show.geo.top) / show.geo.cell }
  }
  const middle = ({ x, y }: Spot): Spot => ({ x: x - 0.5, y: y - 0.5 })

  const setDown = (pick: Pick, spot: Spot) => {
    sfx.tock(1)
    later(() => show.jump(`[data-thing="${thingAt(latest.current!, spot)?.id}"] > span`), 30)
    if (pick === 'water') sfx.plop()
    if (!isPlace(pick)) return
    if (!byTheRails(latest.current!, spot)) talk.remark(TRAIN_SAYS.beside)
    else talk.remark(TRAIN_SAYS.waiting)
  }
  /** Something new comes onto the land. */
  const build = (pick: Pick, at: Spot): boolean => {
    const land = latest.current!
    if (pick === 'water' || pick === 'hill') {
      const spot = wholeOf(at)
      if (!inside(land, spot)) return false
      change(painted(land, spot, pick === 'water' ? WATER : HILL), land)
      setDown(pick, spot)
      return true
    }
    const next = withThing(land, pick, middle(at))
    if (!next) {
      sfx.boing()
      return false
    }
    change(next.land, land)
    setDown(pick, next.thing)
    if (isPlace(pick)) left.current.delete(next.thing.id)
    return true
  }

  /** Where what she holds would stand: `off` is off the land, where it goes back into the drawer. */
  const aim = ({ pick, id }: Held, { atX, atY, touch }: Press): { at: Spot; spot: Spot | null; off: boolean } => {
    const land = latest.current!
    const all = stage.current!.getBoundingClientRect()
    const over = atX >= all.left && atX <= all.right && atY >= all.top && atY <= all.bottom + 4
    const at = cellAt(atX, atY - (touch ? ABOVE_FINGER : 0))
    const clamped = {
      x: Math.min(land.cols - 0.01, Math.max(0, at.x)),
      y: Math.min(land.rows - 0.01, Math.max(0, at.y)),
    }
    if (!over) return { at: clamped, spot: null, off: true }
    if (pick === 'water' || pick === 'hill') return { at: clamped, spot: wholeOf(clamped), off: false }
    const old = id ?? land.things.find(({ kind }) => isPlace(kind) && kind === pick)?.id
    const rest = old === undefined ? land : withoutThing(land, old)
    return { at: clamped, spot: placeFor(rest, pick, middle(clamped)), off: false }
  }
  const showMark = (spot: Spot | null) => {
    const element = mark.current
    if (!element) return
    const { cell, left: l, top: t } = show.geo
    element.style.opacity = spot ? '1' : '0'
    if (spot) element.style.transform = `translate(${l + spot.x * cell}px, ${t + spot.y * cell}px)`
  }
  /** What is in her hand goes where the finger goes, and the land shows where it would stand. */
  const follow = (press: Press) => {
    if (!press.held) return null
    const found = aim(press.held, press)
    const element = ghost.current
    if (element) {
      const all = place.current!.getBoundingClientRect()
      const y = press.atY - all.top - (press.touch ? ABOVE_FINGER : 0)
      element.style.transform = `translate(${press.atX - all.left}px, ${y}px)`
      element.classList.toggle('off', found.off)
    }
    showMark(found.spot)
    return found
  }
  // What has just been taken is in her hand before it is seen for the first time.
  useLayoutEffect(() => {
    for (const press of presses.current.values()) if (press.held) follow(press)
  })

  // ---------------------------------------------------------------- drawing

  const brush = (press: Press, from: Spot, to: Spot) => {
    const parts = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 0.2))
    for (let i = 0; i <= parts; i++) {
      const land = latest.current!
      const spot = wholeOf({ x: from.x + ((to.x - from.x) * i) / parts, y: from.y + ((to.y - from.y) * i) / parts })
      const cell = cellOf(land, spot)
      if (!inside(land, spot) || press.cells!.has(cell)) continue
      press.cells!.add(cell)
      const next = brushed(land, spot, tool)
      if (next === land) continue
      if (tool === 'rubber') sfx.swish()
      else if (tool === 'water') sfx.plop()
      else sfx.tock(0.5)
      put(next)
    }
  }
  const draw = (press: Press, from: Spot, to: Spot) => {
    const land = latest.current!
    const next = drawn(land, press.stroke!, from, to)
    const many = next.stroke.path.length
    if (many > press.stroke!.path.length) sfx.plank(TUNE[(many - 2) % TUNE.length])
    press.stroke = next.stroke
    showMark(many === 1 ? next.stroke.path[0] : null)
    if (next.land !== land) put(next.land)
  }

  /** The finger has moved far enough, and something begins: it draws, or takes what was under it. */
  const begin = (finger: number, press: Press) => {
    const land = latest.current!
    const at = cellAt(press.x, press.y)
    busy.current = finger
    has.current.drawn ||= !press.pick
    setHint(null)
    const take = (mine: Held) => {
      press.held = mine
      sfx.pop()
      setHeld(mine)
    }
    if (press.pick) {
      setTool('rails')
      return take({ pick: press.pick, id: null })
    }
    press.before = land
    if (isBrush(tool)) {
      press.cells = new Set()
      setDrawing(true)
      return
    }
    const spot = wholeOf(at)
    const there = touched(land, at)
    // At the end of a line she wants to go on with it, whatever stands there.
    const atEnd = inside(land, spot) && waysOf(railsAt(land, spot)) === 1
    if (there && !atEnd) {
      setTool('rails')
      return take({ pick: there.kind, id: there.id })
    }
    if (!atEnd && show.drive?.phase !== 'parked' && show.carAt(at) === 0) {
      press.lifts = true
      sfx.pop()
      return
    }
    if (tool !== 'rails') setTool('rails')
    press.stroke = strokeFrom(land, at)
    setDrawing(true)
  }

  // ---------------------------------------------------------------- tapping

  const toggle = () => {
    const next = lever === 'stop' ? kept.current.speed : 'stop'
    show.steer(next)
    sfx.chime(next === 'stop' ? 5 : 8)
    setLever(next)
  }
  const turn = (cell: number) => {
    const land = latest.current!
    sfx.flip()
    sfx.tock(0.6)
    const next = switched(land, cell)
    kept.current.lands[kept.current.at] = next
    keep()
    put(next)
  }
  /** What stands there has something to show. */
  const play = (thing: Thing) => {
    const { id, kind } = thing
    const on = `[data-thing="${id}"] > span`
    const spot = { x: thing.x + 0.5, y: thing.y + 0.4 }
    if (isPlace(kind)) {
      sfx.chime(3)
      show.jump(on)
      return talk.now({ what: PLACE_NAMES[kind] })
    }
    switch (kind) {
      case 'tree':
        sfx.rustle()
        show.spray(spot, 'grass', 5)
        return show.bounce(on)
      case 'flowers':
        sfx.tinkle(5 + (id % 4))
        show.spray(spot, 'petal', 6)
        return show.bounce(on)
      case 'house':
        sfx.knock()
        return show.jump(on)
      case 'cow':
      case 'sheep':
        sfx.hop(kind === 'cow' ? 1 : 4)
        return show.jump(on)
      case 'gate':
        sfx.chime(3)
    }
  }

  const tapped = (press: Press) => {
    const { atX, atY, target, pick } = press
    const land = latest.current!
    if (pick) return arm(pick)
    const at = cellAt(atX, atY)
    const spot = wholeOf(at)
    const sign = target.closest<HTMLElement>('.rail-sign')
    if (isBrush(tool)) {
      if (!inside(land, spot)) return
      const before = land
      press.cells = new Set()
      brush(press, at, at)
      if (latest.current !== before) change(latest.current!, before)
      return
    }
    if (sign) return turn(Number(sign.dataset.cell))
    // A road goes over the rails, also where the train is just now.
    const car = tool === 'gate' ? undefined : show.carAt(at)
    if (car !== undefined) {
      toggle()
      show.jump(`[data-car="${car}"] > .rail-hop`)
      const wagon = car > 0 ? train.current[car - 1] : undefined
      if (wagon === 'piano') for (const [i, step] of [1, 3, 5, 8].entries()) later(() => sfx.tinkle(step), 130 * i)
      return
    }
    const id = show.riderAt(at)
    const rider = people.current.find((one) => one.id === id)
    if (rider && !isPick(tool)) {
      show.jump(`[data-rider="${rider.id}"] > div`)
      return rider.done ? undefined : talk.now({ what: WISHES[rider.to], rider: rider.id })
    }
    if (tool !== 'gate' && inside(land, spot) && isPoints(railsAt(land, spot))) return turn(cellOf(land, spot))
    if (isPick(tool)) {
      // There is one station of each kind, but a whole wood of trees.
      if (build(tool, at) && (isPlace(tool) || tool === 'gate')) setTool('rails')
      return
    }
    const there = touched(land, at)
    if (there) return play(there)
    if (railsAt(land, spot) > 0) return sfx.clack(groundAt(land, spot) === WATER)
    if (groundAt(land, spot) === WATER) {
      sfx.plop()
      show.spray(at, 'drop')
    } else {
      sfx.rustle()
      show.spray(at, 'grass')
    }
  }

  // ---------------------------------------------------------------- the fingers

  const down = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX: x, clientY: y } = event
    if (shelf || !latest.current || presses.current.has(finger)) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const target = event.target as HTMLElement
    const pick = (target.closest<HTMLElement>('[data-pick]')?.dataset.pick as Pick | undefined) ?? null
    if (!pick && !target.closest('.rail-land')) return
    unlockAudio()
    holdOn(event.currentTarget, finger)
    const touch = event.pointerType !== 'mouse'
    const at = { x, y, atX: x, atY: y, since: performance.now() }
    presses.current.set(finger, { ...at, touch, target, pick, held: null, stroke: null, cells: null, lifts: false, before: null }) // prettier-ignore
    setHint(null)
    if (!pick) setDrawer(null)
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX, clientY } = event
    const press = presses.current.get(finger)
    if (!press) return
    const from = cellAt(press.atX, press.atY)
    press.atX = clientX
    press.atY = clientY
    if (busy.current === null) {
      const far = Math.hypot(clientX - press.x, clientY - press.y)
      const rested = performance.now() - press.since > TAP_MS
      if (far < (rested ? Math.max(MOVED, RESTING * show.geo.cell) : MOVED)) return
      begin(finger, press)
    } else if (busy.current !== finger) return
    const to = cellAt(clientX, clientY)
    if (press.held) follow(press)
    else if (press.stroke) draw(press, press.stroke.path.length === 1 ? cellAt(press.x, press.y) : from, to)
    else if (press.cells) brush(press, press.cells.size === 0 ? cellAt(press.x, press.y) : from, to)
    else if (press.lifts) show.lift({ x: to.x, y: to.y - (press.touch ? 0.3 : 0) })
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX, clientY } = event
    const press = presses.current.get(finger)
    if (!press) return
    const whole = event.type !== 'pointercancel'
    if (busy.current !== finger) {
      presses.current.delete(finger)
      const still = Math.hypot(clientX - press.x, clientY - press.y) < MOVED * 2
      if (whole && still && busy.current === null && performance.now() - press.since < TAP_MS) tapped(press)
      return
    }
    busy.current = null
    const found = whole ? follow(press) : null
    presses.current.delete(finger)
    showMark(null)
    const land = latest.current!
    if (press.stroke) {
      setDrawing(false)
      const done = finished(land, press.stroke)
      if (press.stroke.path.length > 1) sfx.chime(done.rails.some((rails) => waysOf(rails) === 1) ? 5 : 8)
      change(done, press.before!)
      if (done.rails.some(isPoints)) later(() => talk.remark(TRAIN_SAYS.arrow), 900)
    } else if (press.cells) {
      setDrawing(false)
      change(land, press.before!)
    } else if (press.lifts) {
      show.drop()
      sfx.chime(5)
      lookAhead()
    }
    const { held: mine } = press
    if (!mine) return
    setHeld(null)
    if (!found) return
    if (mine.id === null) {
      if (found.off) sfx.flip()
      else build(mine.pick, found.at)
    } else if (found.off) {
      sfx.puff()
      change(withoutThing(land, mine.id), land)
    } else if (found.spot) {
      change(movedThing(land, mine.id, middle(found.at)), land)
      setDown(mine.pick, found.spot)
    } else sfx.boing()
  }

  // ---------------------------------------------------------------- the buttons

  const arm = (pick: Pick) => {
    unlockAudio()
    sfx.pop()
    setTool(pick)
    setDrawer(null)
    if (isPlace(pick)) line({ what: PLACE_NAMES[pick] })
    else star(pickName(pick))
  }
  const choose = (next: 'rails' | 'rubber') => {
    unlockAudio()
    sfx.tap()
    setDrawer(null)
    setTool(next)
  }
  const open = (which: Drawer) => {
    unlockAudio()
    sfx.tap()
    setDrawer((was) => (was === which ? null : which))
  }
  const pull = () => {
    unlockAudio()
    const next: Lever = lever === 'slow' ? 'fast' : lever === 'fast' ? 'stop' : 'slow'
    show.steer(next)
    if (next !== 'stop') kept.current.speed = next
    sfx.chime(next === 'stop' ? 3 : next === 'slow' ? 5 : 8)
    setLever(next)
    keep()
  }
  const couple = (next: readonly Wagon[]) => {
    train.current = next
    kept.current.wagons = [...next]
    keep()
    setWagons(next)
  }
  const hang = (wagon: Wagon) => {
    unlockAudio()
    if (wagons.length >= MOST_WAGONS) return
    sfx.tock(0.8)
    sfx.chime(wagons.length + 1)
    show.drive?.hang(wagons.length + 1)
    couple([...wagons, wagon])
    star(wagons.length + 1 === MOST_WAGONS ? TRAIN_SAYS.long : PICK_NAMES[wagon])
  }
  const unhook = (n: number) => {
    unlockAudio()
    sfx.pop()
    show.drive?.unhook(n)
    const next = wagons.filter((_, i) => i !== n)
    seat(settled(unhooked(people.current, n), latest.current!, next))
    couple(next)
  }
  const undo = () => {
    unlockAudio()
    const before = past[past.length - 1]
    if (!before || busy.current !== null) {
      sfx.boing()
      return
    }
    sfx.flip()
    setPast(past.slice(0, -1))
    kept.current.lands[kept.current.at] = before
    keep()
    put(before)
  }
  const clear = () => {
    unlockAudio()
    const land = latest.current!
    if (!hasRails(land) && land.things.length === 0 && land.ground.every((ground) => ground === 0)) {
      sfx.boing()
      return
    }
    sfx.patter()
    change(emptyLand(land), land)
    setTool('rails')
    star(TRAIN_SAYS.clear)
  }
  const sleep = () => {
    unlockAudio()
    sfx.chime(night ? 8 : 1)
    setNight(!night)
    kept.current.night = !night
    keep()
    star(night ? TRAIN_SAYS.morning : TRAIN_SAYS.night)
  }
  const learn = () => {
    unlockAudio()
    sfx.pop()
    const next = nextTongue(tongue)
    setTongue(next)
    kept.current.tongue = next
    keep()
    // Whoever waits says it again in the new language, and so does a station where nobody is.
    const waits = people.current.find((rider) => rider.station !== undefined && !rider.done)
    const [station] = latest.current ? stationsOf(latest.current) : []
    const what = waits ? WISHES[waits.to] : station && PLACE_NAMES[station.kind]
    if (what) talk.now({ what, rider: waits?.id }, next)
  }
  const openShelf = () => {
    unlockAudio()
    sfx.tap()
    setDrawer(null)
    setHint(null)
    if (shelf || !shown) {
      setShelf(null)
      return
    }
    const all = LAND_IDS.map((id) => [id, id === shown.at ? shown.land : landOf(kept.current, id, size.current)])
    setShelf(Object.fromEntries(all) as Record<LandId, Land>)
    star(TRAIN_SAYS.lands)
  }
  const pick = (id: LandId) => {
    unlockAudio()
    sfx.pop()
    setShelf(null)
    if (id === shown?.at) return
    setPast([])
    setTool('rails')
    left.current.clear()
    seat([])
    kept.current.at = id
    keep()
    const land = landOf(kept.current, id, size.current)
    put(land)
    for (const station of stationsOf(land)) comeTo(station.id)
    star(hasRails(land) ? TRAIN_SAYS.stop : TRAIN_SAYS.empty)
  }

  const geo = shown && geoOf(shown.land, shown)
  const prompt = shelf ? TRAIN_SAYS.lands : TRAIN_SAYS.how
  const view = geo && {
    left: Math.floor((-geo.left / geo.cell) * 100),
    top: Math.floor((-geo.top / geo.cell) * 100),
    right: Math.ceil(((geo.w - geo.left) / geo.cell) * 100),
    bottom: Math.ceil(((geo.h - geo.top) / geo.cell) * 100),
  }
  const land = shown?.land

  return (
    <div className="screen rail-screen">
      <TopBar
        back
        onHome={onBack}
        prompt={prompt}
        caption={talk.caption}
        talking={talk.talking}
        onReplay={() => {
          unlockAudio()
          star(prompt)
        }}
      >
        <div className="rail-acts">
          <button
            className={`rail-tongue ${tongue === 'zh' ? 'kai' : ''}`}
            onClick={learn}
            aria-label={`The animals speak ${TONGUE_NAMES[tongue]}. Another language`}
          >
            {GREETINGS[tongue]}
          </button>
          <button className="round-btn" onClick={sleep} aria-label={night ? 'Day' : 'Night'}>
            <Icon name={night ? 'sun' : 'moon'} />
          </button>
          <button className={`round-btn ${past.length > 0 ? '' : 'rail-dim'}`} onClick={undo} aria-label="Undo">
            <Icon name="undo" />
          </button>
          <button
            className={`round-btn rail-lands ${shelf ? 'on' : ''}`}
            onClick={openShelf}
            aria-label={TRAIN_SAYS.lands}
            aria-pressed={!!shelf}
          >
            <Icon name="frame" />
          </button>
        </div>
      </TopBar>
      <div
        ref={place}
        className={`rail-place ${night ? 'night' : ''}`}
        style={geo ? { ['--c' as string]: `${geo.cell}px` } : undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <main
          ref={stage}
          className={`rail-land ${held || isPick(tool) ? 'placing' : ''}`}
          style={{ ['--l' as string]: `${geo?.left ?? 0}px`, ['--t' as string]: `${geo?.top ?? 0}px` }}
        >
          {shown && land && geo && view && (
            <>
              <svg
                className="rail-ground"
                viewBox={`${(-geo.left / geo.cell) * 100} ${(-geo.top / geo.cell) * 100} ${(geo.w / geo.cell) * 100} ${(geo.h / geo.cell) * 100}`}
                aria-hidden="true"
              >
                <GroundArt land={land} all={view} />
              </svg>
              <i ref={mark} className={`rail-mark ${held ? 'set' : ''}`} />
              <Things land={land} hidden={held?.id ?? undefined} />
              <Cars wagons={wagons} />
              {riders
                .filter(({ station }) => station === undefined || station !== held?.id)
                .map((rider) => (
                  <RiderView key={rider.id} rider={rider} speaks={talk.spoken?.rider === rider.id} />
                ))}
              <div className="rail-air" />
              <div className="rail-night" />
              {night && (
                <>
                  <Lights land={land} />
                  <i className="rail-beam" />
                </>
              )}
              {land.rails.map((rails, cell) => {
                if (!isPoints(rails) || land.ground[cell] === HILL) return null
                const known = entries.get(cell)
                const from = known !== undefined && rails & (1 << known) ? known : usualWay(rails)
                return (
                  <Sign
                    key={cell}
                    cell={cell}
                    {...signSpot(land, cell)}
                    from={from}
                    to={wayOut(land, cell, from)!}
                    onTurn={turn}
                  />
                )
              })}
              {hint && (
                <span
                  className="rail-hint"
                  style={{ left: geo.left + (hint.x + 0.5) * geo.cell, top: geo.top + (hint.y + 0.5) * geo.cell }}
                  onAnimationEnd={({ target, currentTarget }) => target === currentTarget.lastChild && setHint(null)}
                >
                  <i />
                  <Hand />
                </span>
              )}
            </>
          )}
        </main>
        <div className="rail-tools">
          <Tray tool={tool} drawer={drawer} lever={lever} onTool={choose} onDrawer={open} onLever={pull} />
          {land && drawer && (
            <DrawerView
              which={drawer}
              away={!!held}
              tool={tool}
              land={land}
              wagons={wagons}
              onPick={arm}
              onHang={hang}
              onUnhook={unhook}
            />
          )}
          {tool === 'rubber' && !drawer && (
            <button className="round-btn rail-broom" onClick={clear} aria-label="Clear the whole meadow">
              <img src={emojiUrl('broom')} alt="" draggable={false} />
            </button>
          )}
        </div>
        {held && (
          <span ref={ghost} className="rail-ghost">
            <PickArt pick={held.pick} />
          </span>
        )}
        {shelf && shown && <Shelf lands={shelf} at={shown.at} says={TRAIN_SAYS.lands} onPick={pick} />}
      </div>
    </div>
  )
}
