/**
 * Picture Squares: it is evening, and the friends come home. In every row of windows and in every column each of them
 * lives only once. She finds out who belongs where the light is on: she drags them there from the garden, or taps the
 * window and the friend, in any order.
 *
 * The house is alive. Everybody looks at the one she carries, and at the new neighbour. Whoever lives there already
 * says so. A row that is complete waves and hums its tone, and when the house is full all rows together are a chord.
 * Then the curtains close, one after the other.
 */
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { Hand } from '../components/Hand'
import { Mascot } from '../components/Mascot'
import { Friend } from '../components/SquaresArt'
import { paintsOf, vars } from '../components/squaresPaints'
import { Evening, Lamp, Note, Roof, SmallHouse } from '../components/SquaresScene'
import { TopBar } from '../components/TopBar'
import {
  ASLEEP,
  COLOURS,
  GOOD_NIGHT,
  HERE_ALREADY,
  MY_WINDOW,
  couldLive,
  easiest,
  guessSay,
  helloSay,
  homeSay,
  linesAt,
  lookFor,
  lookSay,
  makeSquaresRound,
  missingSay,
  mustSay,
  nameSay,
  slipsAllowed,
  startOf,
  twinOf,
  twinSay,
  waiting,
  whereSay,
  wholeSay,
  windowSay,
  type Guest,
  type House,
  type Line,
  type Step,
  type Twin,
  type Way,
} from '../games/squares'
import { calm, useAlive, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useNap, useSay } from '../lib/talk'
import { useJob, useJobs, type JobProps, type Say } from '../lib/task'
import '../styles/squares.css'
import { holdOn } from '../lib/hold'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** From the garden to the window, and back again. */
const FLY_MS = 380
/** How long somebody stays at a window that is not theirs. */
const TRIED_MS = 1500
const NAP_MS = 1500
/** How long everybody looks at the new neighbour. */
const LOOK_MS = 1700
/** What a row or a column does when it is complete, one after the other. */
const SHOW_MS = 1250
/** The whole house sings, and then the curtains close. */
const SING_MS = 1750
/** In the street: quiet, somebody who is not asleep yet, and then a last look. */
const QUIET_MS = 1900
const AWAKE_MS = 1000
const LAST_LOOK_MS = 1700
/** A tap this soon after somebody has moved in is the end of a double tap. */
const DOUBLE_TAP_MS = 450
const DRAGGED = 10
/** Somebody under a finger is held a little above it, to be seen. */
const LIFT = 38
/** Big houses take longer to think about before the question is asked again. */
const PATIENCE_MS = [13000, 19000]
/** The light goes once along all the rows, or all the columns. */
const SWEEP_MS = 1500
/** One of them blinks or looks around this often. */
const LIFE_MS = 850

/** The chords of a street, by the step of the scale that they stand on: together they end as a song does. */
const CHORDS = [1, 4, 2, 5, 6, 1]
/** The tone of each floor, from the ground up. */
const TONES = [0, 2, 4, 7, 9, 11]
/** The curtains close to a tune that goes down. */
const LULLABY = [12, 10, 8, 9, 7, 5, 6, 5, 3, 1]

const VOICES: Record<Guest['friend'], () => void> = {
  lion: sfx.roar,
  elephant: sfx.toot,
  frog: sfx.ribbit,
  pig: sfx.oink,
  rabbit: () => sfx.squeak(1),
  monkey: sfx.chatter,
  giraffe: () => sfx.squeak(0.15),
  panda: () => sfx.squeak(0.55),
  penguin: sfx.squawk,
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const describe = (guest: Guest): string => nameSay(guest).replace('.', '')

/** Somebody blinks or looks around, one at a time. Straight on the page, as nothing has to be drawn afresh for it. */
function useLife(scene: RefObject<HTMLElement | null>, awake: boolean) {
  useEffect(() => {
    if (!awake || calm()) return
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const every = setInterval(() => {
      const all = scene.current?.querySelectorAll('.squares-friend') ?? []
      const one = all[Math.floor(Math.random() * all.length)]
      const what = ['blink', 'blink', 'blink', 'glance', 'glance-back'][Math.floor(Math.random() * 5)]
      one?.classList.add(what)
      const timer = setTimeout(
        () => {
          one?.classList.remove(what)
          timers.delete(timer)
        },
        what === 'blink' ? 150 : 1100,
      )
      timers.add(timer)
    }, LIFE_MS)
    return () => {
      clearInterval(every)
      timers.forEach(clearTimeout)
    }
  }, [scene, awake])
}

/** Somebody on the way: from the middle of one place to the middle of another, and how much bigger or smaller that is. */
type Flight = { id: number; guest: number; x: number; y: number; size: number; dx: number; dy: number; scale: number }
type Carried = {
  pointer: number
  place: number
  startX: number
  startY: number
  x: number
  y: number
  lift: number
  moved: boolean
}
/** Doing it together: the window, what to look at, and then the one who lives there. */
type Hint = Step & { guest: number; ready: boolean }

type HouseProps = JobProps & { house: House; houses: number }

/** One house of the street. */
function HouseJob({ house, houses, ...round }: HouseProps) {
  const { guests, garden, cols, rows, free } = house
  const [lives, setLives] = useState(() => startOf(house))
  /** The place in the garden of the one she has tapped or is carrying, and the window she has tapped. */
  const [picked, setPicked] = useState<number | null>(null)
  const [chosen, setChosen] = useState<number | null>(null)
  const [carried, setCarried] = useState<number | null>(null)
  /** The window where somebody would go if she let go now. */
  const [aim, setAim] = useState<number | null>(null)
  const [hint, setHint] = useState<Hint | null>(null)
  /** The light goes along the rows, the columns or the colours, while the rule is told. */
  const [sweep, setSweep] = useState<Way | null>(null)
  /** Somebody at a window that is not theirs, and who says so. */
  const [tried, setTried] = useState<{ window: number; guest: number; twin: Twin | null } | null>(null)
  /** The place in the garden that is empty while its friend is away trying a window. */
  const [away, setAway] = useState<number | null>(null)
  const [flights, setFlights] = useState<Flight[]>([])
  /** Windows that somebody is on the way to. */
  const [coming, setComing] = useState<readonly number[]>([])
  /** A line that is complete and shows itself. */
  const [show, setShow] = useState<Line | null>(null)
  const [end, setEnd] = useState<'sing' | 'shut' | null>(null)
  const [stir, setStir] = useState({ at: '', times: 0 })
  const { asleep, dozing, sleep, wake } = useNap()
  const body = useRef<HTMLElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const float = useRef<HTMLSpanElement>(null)
  const at = useRef({
    lives,
    picked: null as number | null,
    chosen: null as number | null,
    hint: null as Hint | null,
    tried: null as { window: number; place: number } | null,
    carried: null as Carried | null,
    aim: null as number | null,
    coming: [] as readonly number[],
    /** The ways of finding out that have been put into words at this house. */
    told: new Set<string>(),
    introduced: false,
    slips: 0,
    wrongs: 0,
    helps: 0,
    shows: 0,
    looks: 0,
    flights: 0,
    movedAt: 0,
    movedTo: null as number | null,
  })

  const { now, say, wait, rest, later, alive, enjoy, slip, bar } = useJob(
    {
      key: house.key,
      say: house.rules[0]?.say ?? house.say,
      guide: house.guide,
      asked: (say) =>
        void introduce(say).then(() => {
          if (!alive()) return
          wake()
          sfx.star()
          patiently()
        }),
    },
    {
      ...round,
      // In a big house something may go wrong now and then, without it being mere guessing.
      onWrong: () => {
        if (++at.current.wrongs > slipsAllowed(free.length)) round.onWrong()
      },
    },
    (say) => void together(say),
  )
  useLife(body, end !== 'shut')

  useMount(() => {
    Object.assign(now.current, { ask: wholeSay(house) })
    if (house.rules.length > 0) setSweep(house.rules[0].way)
  })

  const patiently = () => wait(0, PATIENCE_MS[house.key === 'squares:cross' || cols > 4 ? 1 : 0])
  const open = () => free.filter((window) => at.current.lives[window] === null)
  const nudge = (who: string) => setStir(({ times }) => ({ at: who, times: times + 1 }))

  const keep = (next: readonly (number | null)[]) => {
    at.current.lives = next
    setLives(next)
  }
  const pick = (place: number | null) => {
    at.current.picked = place
    setPicked(place)
  }
  const choose = (window: number | null) => {
    at.current.chosen = window
    setChosen(window)
  }
  const point = (next: Hint | null) => {
    at.current.hint = next
    setHint(next)
  }

  /** Everybody looks at this place, in windows from the top left. Their eyes are moved by the styles. */
  const lookAt = (x: number, y: number) => {
    at.current.looks++
    const { style } = wall.current ?? {}
    style?.setProperty('--look', '1')
    style?.setProperty('--gx', x.toFixed(1))
    style?.setProperty('--gy', y.toFixed(1))
  }
  const lookAway = () => wall.current?.style.setProperty('--look', '0')
  const lookAtWindow = (window: number, ms = LOOK_MS) => {
    lookAt(window % cols, Math.floor(window / cols))
    const mine = at.current.looks
    later(() => {
      if (at.current.looks === mine) lookAway()
    }, ms)
  }

  /** The rest of the rules, and the question: the light goes along what it is about. */
  async function introduce(say: Say) {
    if (at.current.introduced) return
    at.current.introduced = true
    // All of it takes a while: the reminder may not come in the middle.
    rest()
    if (house.rules.length > 0) {
      let heard = true
      // Without a voice the light still takes its time.
      if (!voiceOn()) await pause(SWEEP_MS)
      for (const rule of house.rules.slice(1)) {
        setSweep(rule.way)
        ;[heard] = await Promise.all([say(rule.say, true), pause(SWEEP_MS)])
        // Cut short by the speaker: it is telling all of it again.
        if (!heard || !alive()) break
      }
      if (heard && alive()) await say(house.say)
    }
    if (alive()) setSweep(null)
  }

  async function together(say: Say) {
    const s = now.current
    const mine = ++at.current.helps
    const going = () => alive() && !s.busy && s.coaching && at.current.helps === mine
    if (!s.firstTime && !at.current.hint) at.current.slips++
    sendBack()
    drop()
    wake()
    await introduce(say)
    if (!going()) return
    const { lives, chosen } = at.current
    const wish = chosen !== null && lives[chosen] === null ? lookFor(house, lives, chosen) : null
    const step = wish ? { window: chosen!, look: wish } : easiest(house, lives)
    if (!step) return
    const guest = house.home[step.window]
    choose(step.window)
    lookAtWindow(step.window)
    point({ ...step, guest, ready: false })
    const heard = await say(lookSay(guests[guest], step.look), true)
    if (!going()) return
    point({ ...step, guest, ready: true })
    if (heard) void say(mustSay(guests[guest]), true)
  }

  // ------------------------------------------------------------ on the way

  const boxOf = (what: string): DOMRect | undefined => body.current?.querySelector(what)?.getBoundingClientRect()

  /** Somebody goes from one place to another, and then something happens. With less movement they are there at once. */
  const fly = (guest: number, from: string, to: string, then: () => void) => {
    const [a, b, room] = [boxOf(from), boxOf(to), body.current?.getBoundingClientRect()]
    if (!a || !b || !room || calm()) {
      then()
      return
    }
    const id = ++at.current.flights
    const x = a.left + a.width / 2
    const y = a.top + a.height / 2
    const flight: Flight = {
      id,
      guest,
      x: x - room.left,
      y: y - room.top,
      size: a.width,
      dx: b.left + b.width / 2 - x,
      dy: b.top + b.height / 2 - y,
      scale: b.width / a.width,
    }
    setFlights((before) => [...before, flight])
    later(() => {
      setFlights((before) => before.filter((one) => one.id !== id))
      then()
    }, FLY_MS)
  }
  const windowMark = (window: number) => `[data-window="${window}"]`
  const placeMark = (place: number) => `[data-place="${place}"]`

  /** Whoever is at a window that is not theirs hops back into the garden. */
  function sendBack() {
    const was = at.current.tried
    if (!was) return
    at.current.tried = null
    setTried(null)
    fly(garden[was.place], windowMark(was.window), placeMark(was.place), () => setAway(null))
  }

  /** From a place in the garden to a window: flown there, unless she has carried them there herself. */
  const put = (place: number, window: number, carriedThere = false) => {
    const s = now.current
    const guest = garden[place]
    if (s.busy || at.current.tried || at.current.lives[window] !== null) return
    const { hint } = at.current
    if (s.coaching ? guest !== hint?.guest || window !== hint.window : dozing()) {
      pick(null)
      nudge(`place ${place}`)
      sfx.tap()
      return
    }
    pick(null)
    rest()
    if (house.home[window] === guest) moveIn(place, window, carriedThere)
    else notHere(place, window, carriedThere)
  }

  const moveIn = (place: number, window: number, carriedThere: boolean) => {
    const s = now.current
    const guest = garden[place]
    const look = at.current.hint?.look ?? lookFor(house, at.current.lives, window)
    at.current.movedAt = performance.now()
    at.current.movedTo = window
    at.current.coming = [...at.current.coming, window]
    setComing(at.current.coming)
    keep(at.current.lives.map((there, w) => (w === window ? guest : there)))
    // From here on she goes on by herself.
    point(null)
    choose(null)
    Object.assign(s, { coaching: false, tries: 0 })
    lookAtWindow(window)
    const arrive = () => {
      at.current.coming = at.current.coming.filter((one) => one !== window)
      setComing(at.current.coming)
      sfx.pop()
      buzz()
      later(VOICES[guests[guest].friend], 90)
      const full = (line: Line) =>
        line.windows.every((w) => at.current.lives[w] !== null && !at.current.coming.includes(w))
      if (open().length === 0) {
        if (at.current.coming.length === 0) everybodyHome(guests[guest])
        return
      }
      linesAt(house, window).filter(full).forEach(celebrate)
      // Why it was them, when it was found out in a way that is new at this house; otherwise a greeting.
      const way = look && (look.length > 1 ? 'two' : look[0].way)
      const isNew = way !== null && !at.current.told.has(way)
      if (isNew) at.current.told.add(way)
      // Time to think begins when that has been said.
      void say(isNew && look ? missingSay(guests[guest], look) : helloSay(guests[guest]), true).then(patiently)
    }
    if (carriedThere) arrive()
    else fly(guest, placeMark(place), windowMark(window), arrive)
  }

  /** It is not their window. Whoever lives there already says so, and the one she tried goes back. */
  const notHere = (place: number, window: number, carriedThere: boolean) => {
    const guest = garden[place]
    const { lives } = at.current
    const twin = twinOf(house, lives, window, guest)
    at.current.tried = { window, place }
    setAway(place)
    sleep(Infinity)
    choose(window)
    const arrive = () => {
      if (!at.current.tried) return
      setTried({ window, guest, twin })
      lookAtWindow(window, TRIED_MS)
      if (twin) {
        at.current.slips++
        later(sfx.boing, 260)
      }
      later(() => {
        sendBack()
        if (now.current.coaching) wake()
        else sleep(NAP_MS)
      }, TRIED_MS)
      const could = couldLive(house, lives, window).map((one) => guests[one])
      void slip(twin ? twinSay(guests[guest], twin) : guessSay(could))
    }
    if (carriedThere) arrive()
    else fly(guest, placeMark(place), windowMark(window), arrive)
  }

  // --------------------------------------------------------- what they do then

  const toneOf = (row: number) =>
    CHORDS[round.index + 1 === houses ? CHORDS.length - 1 : round.index] + TONES[rows - 1 - row]

  /** A row waves and hums, a column and the windows of one colour hop one after the other. What is complete at once takes turns. */
  const celebrate = (line: Line) => {
    const turn = at.current.shows++
    later(
      () => {
        if (now.current.busy) return
        setShow(line)
        if (line.way === 'row') {
          sfx.hum(toneOf(line.at), 1.1)
          lookAt((cols - 1) / 2, line.at)
        } else line.windows.forEach((_, i) => later(() => sfx.chime(1 + i * 2), i * 110))
        later(() => {
          at.current.shows--
          setShow((on) => (on === line ? null : on))
          if (line.way === 'row') lookAway()
        }, SHOW_MS - 100)
      },
      300 + turn * SHOW_MS,
    )
  }

  const shutEach = Math.max(42, Math.min(170, 1500 / lives.length))
  /** All rows together are a chord, and then the curtains close. */
  const everybodyHome = (last: Guest) => {
    Object.assign(now.current, { clean: at.current.slips <= slipsAllowed(free.length) })
    setShow(null)
    drop()
    enjoy(homeSay(house, last), SING_MS + shutEach * lives.length + 650)
    later(() => {
      setEnd('sing')
      lookAway()
      for (let row = rows - 1; row >= 0; row--)
        later(() => sfx.hum(toneOf(row), 1.5, Math.min(1, 3 / rows)), (rows - 1 - row) * 110)
    }, 380)
    later(() => {
      setEnd('shut')
      lives.forEach((_, i) => {
        // In the big house every other one rings.
        if (lives.length < 20 || i % 3 === 0)
          later(() => sfx.chime(LULLABY[Math.floor((i * LULLABY.length) / lives.length)]), i * shutEach)
      })
    }, SING_MS)
  }

  // ------------------------------------------------------------------ her finger

  const tapWindow = (window: number) => {
    const s = now.current
    unlockAudio()
    const there = at.current.lives[window]
    if (there !== null) {
      // The second half of a double tap: they have only just come in, and it is being said why.
      if (window === at.current.movedTo && performance.now() - at.current.movedAt < FLY_MS + DOUBLE_TAP_MS) return
      // Somebody is at home, and likes to be touched.
      nudge(`window ${window}`)
      VOICES[guests[there].friend]()
      if (s.busy || s.coaching || dozing() || at.current.tried) return
      lookAtWindow(window, 900)
      if (at.current.picked !== null) void say(MY_WINDOW, true)
      else void speak(nameSay(guests[there]))
      patiently()
      return
    }
    sfx.tap()
    if (s.busy || s.coaching || dozing() || at.current.tried) return
    if (at.current.picked !== null) {
      put(at.current.picked, window)
      return
    }
    choose(window)
    lookAtWindow(window, 900)
    void speak(windowSay(house))
    patiently()
  }

  const tapPlace = (place: number) => {
    const s = now.current
    if (s.busy || at.current.tried) return
    const { hint, chosen } = at.current
    if (s.coaching) {
      if (hint && garden[place] === hint.guest) put(place, hint.window)
      else {
        nudge(`place ${place}`)
        sfx.tap()
      }
      return
    }
    sfx.tap()
    if (dozing() || performance.now() - at.current.movedAt < DOUBLE_TAP_MS) {
      nudge(`place ${place}`)
      return
    }
    const empty = open()
    const window = chosen ?? (empty.length === 1 ? empty[0] : null)
    if (window !== null) {
      put(place, window)
      return
    }
    // A second tap does not put them down again: a small finger often taps twice.
    pick(place)
    void speak(whereSay(guests[garden[place]]))
    patiently()
  }

  /** The empty window nearest to where she lets go: a little beside it counts as well. */
  const nearest = (x: number, y: number): number | null => {
    let best: number | null = null
    let least = Infinity
    for (const window of open()) {
      const box = boxOf(windowMark(window))
      if (!box) continue
      const far = Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2)
      if (far < least && far < box.width * 0.85) {
        least = far
        best = window
      }
    }
    return best
  }

  /** What is carried is moved directly, so that carrying it does not draw everything afresh. */
  const follow = () => {
    const c = at.current.carried
    const room = body.current?.getBoundingClientRect()
    if (!c || !float.current || !room) return
    float.current.style.left = `${c.x - room.left}px`
    float.current.style.top = `${c.y - room.top}px`
    float.current.style.opacity = c.moved ? '1' : '0'
  }
  useEffect(follow, [carried])

  function drop() {
    at.current.carried = null
    at.current.aim = null
    setCarried(null)
    setAim(null)
    pick(null)
  }

  const grab = (e: PointerEvent<HTMLElement>, place: number) => {
    if (now.current.busy || at.current.tried || (at.current.carried && !e.isPrimary)) return
    unlockAudio()
    holdOn(e.currentTarget, e.pointerId)
    const lift = e.pointerType === 'mouse' ? 0 : LIFT
    at.current.carried = {
      pointer: e.pointerId,
      place,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY - lift,
      lift,
      moved: false,
    }
    setCarried(place)
  }

  const carry = (e: PointerEvent<HTMLElement>) => {
    const c = at.current.carried
    if (!c || c.pointer !== e.pointerId) return
    c.x = e.clientX
    c.y = e.clientY - c.lift
    if (!c.moved && Math.hypot(e.clientX - c.startX, e.clientY - c.startY) > DRAGGED) {
      c.moved = true
      pick(c.place)
      sfx.flip()
      if (!now.current.coaching && !dozing()) patiently()
    }
    follow()
    if (!c.moved) return
    const house = wall.current?.getBoundingClientRect()
    if (house) lookAt(((c.x - house.left) / house.width) * cols - 0.5, ((c.y - house.top) / house.height) * rows - 0.5)
    const over = nearest(c.x, c.y)
    if (over !== at.current.aim) {
      at.current.aim = over
      setAim(over)
    }
  }

  const letGo = (e: PointerEvent<HTMLElement>) => {
    const c = at.current.carried
    if (!c || c.pointer !== e.pointerId) return
    drop()
    if (!c.moved) {
      tapPlace(c.place)
      return
    }
    lookAway()
    const window = nearest(c.x, c.y) ?? nearest(e.clientX, e.clientY)
    if (window !== null) {
      put(c.place, window, true)
      return
    }
    // On somebody's own window: they say so.
    const taken = at.current.lives.findIndex((there, w) => {
      const box = there === null ? undefined : boxOf(windowMark(w))
      return (
        box &&
        Math.abs(c.x - box.left - box.width / 2) < box.width / 2 &&
        Math.abs(c.y - box.top - box.height / 2) < box.height / 2
      )
    })
    if (taken < 0 || now.current.coaching || dozing()) return
    nudge(`window ${taken}`)
    void say(MY_WINDOW, true)
    patiently()
  }
  const cancel = (e: PointerEvent<HTMLElement>) => {
    if (at.current.carried?.pointer !== e.pointerId) return
    drop()
    lookAway()
  }

  // ------------------------------------------------------------------- to be seen

  const still = waiting(house, lives)
  /** What has the light on it: what to look at, or the line in which somebody lives already. */
  const lit = (window: number): boolean => {
    if (tried) return tried.twin?.line.windows.includes(window) ?? false
    if (hint) return hint.look.some((line) => line.windows.includes(window))
    return chosen !== null && linesAt(house, chosen).some((line) => line.windows.includes(window))
  }
  const stirred = (who: string) => (stir.at !== who ? '' : stir.times % 2 ? 'nudge' : 'nudge too')
  const atHome = (free.length - lives.filter((there) => there === null).length) / free.length

  /** Where the words of the twin have room, without covering what it is about. */
  const bubbleSide = ({ window, line }: Twin): string => {
    const col = window % cols
    const row = Math.floor(window / cols)
    const upAndDown = line.way === 'column' || (line.way === 'block' && tried && col === tried.window % cols)
    if (upAndDown) return col < cols / 2 ? 'right' : 'left'
    return `${row > 0 || rows === 1 ? 'above' : 'below'} ${col < cols / 2 ? 'from-left' : 'from-right'}`
  }

  /** How many windows there are beside this one, on the side with more of them. */
  const aside = (window: number) => Math.max(window % cols, cols - 1 - (window % cols))

  const beside = garden.length > 3 ? 2 : 1
  const places = {
    '--cols': cols,
    '--rows': rows,
    '--places': garden.length,
    '--beside': beside,
    '--high': Math.ceil(garden.length / beside),
    '--each': `${shutEach}ms`,
  }
  const spot = (window: number) => {
    const c = window % cols
    const r = Math.floor(window / cols)
    return { '--c': c, '--r': r, '--cs': house.blocks && c > 1 ? 1 : 0, '--rs': house.blocks && r > 1 ? 1 : 0 }
  }

  return (
    <div className="screen squares">
      <TopBar
        prompt={voiceOn() ? house.text : wholeSay(house)}
        {...bar}
        onReplay={() => {
          // All of it is told in one go, and then not once more.
          at.current.introduced = true
          bar.onReplay()
        }}
      />
      <main className="squares-body" ref={body} style={vars({ '--eve': (round.index + atHome) / houses })}>
        <Evening />
        <div
          className={`squares-place ${house.blocks ? 'blocks' : ''}`}
          style={{ ...vars(places), ...paintsOf(round.index) }}
        >
          <div className={`squares-house ${end ?? ''}`}>
            <Roof />
            <div className={`squares-wall ${sweep ? `sweep-${sweep}` : ''}`} ref={wall}>
              {house.blocks &&
                COLOURS.map((colour, i) => (
                  <i key={colour} className={`squares-block squares-${colour}`} style={vars(spot([0, 2, 8, 10][i]))} />
                ))}
              {lives.map((there, window) => {
                const away = coming.includes(window)
                const guest = tried?.window === window ? tried.guest : there
                const line = show?.windows.indexOf(window) ?? -1
                const twin = tried?.twin?.window === window
                const block = linesAt(house, window).find(({ way }) => way === 'block')
                const wrong = tried?.window === window
                return (
                  <button
                    key={window}
                    data-window={window}
                    className={[
                      'squares-window',
                      there === null ? 'free' : '',
                      chosen === window ? 'chosen' : '',
                      aim === window ? 'aim' : '',
                      picked !== null && there === null ? 'asking' : '',
                      lit(window) ? 'lit' : '',
                      line >= 0 ? (show!.way === 'row' ? 'sing' : 'hop') : '',
                      twin ? 'twin' : '',
                      block ? `squares-${COLOURS[block.at]}` : '',
                    ].join(' ')}
                    style={vars({ ...spot(window), '--i': window, '--b': block?.at ?? 0, '--nth': Math.max(0, line) })}
                    onClick={() => tapWindow(window)}
                    aria-label={
                      there === null
                        ? `Empty window, row ${Math.floor(window / cols) + 1}, column ${(window % cols) + 1}`
                        : describe(guests[there])
                    }
                  >
                    <span className="squares-pane">
                      {there === null && <Lamp />}
                      {guest !== null && !away && (
                        <span
                          className={`squares-friend ${wrong ? 'shy' : free.includes(window) ? 'new' : ''} ${stirred(`window ${window}`)}`}
                        >
                          <Friend guest={guests[guest]} />
                        </span>
                      )}
                      <span className="squares-curtain" />
                      <span className="squares-curtain right" />
                    </span>
                    <i className="squares-glow" />
                    {(end === 'sing' || (line >= 0 && show!.way === 'row')) && (
                      <span className="squares-note">
                        <Note />
                      </span>
                    )}
                  </button>
                )
              })}
              {tried?.twin && (
                <span
                  className={`squares-bubble ${bubbleSide(tried.twin)}`}
                  style={vars({ ...spot(tried.twin.window), '--aside': aside(tried.twin.window) })}
                  aria-hidden="true"
                >
                  <b>{HERE_ALREADY}</b>
                </span>
              )}
            </div>
          </div>
          <div className={`squares-garden ${asleep ? 'asleep' : ''}`}>
            {garden.map((guest, place) => {
              const here = still.includes(guest) && away !== place && !end
              const pointed = hint?.ready && hint.guest === guest
              return (
                <button
                  key={place}
                  data-place={place}
                  className={`squares-waits ${here ? '' : 'gone'} ${picked === place ? 'picked' : ''} ${carried === place && picked === place ? 'carried' : ''} ${pointed ? 'pointed' : ''}`}
                  disabled={!still.includes(guest) || end !== null}
                  onClick={(e) => e.detail === 0 && tapPlace(place)}
                  onPointerDown={(e) => grab(e, place)}
                  onPointerMove={carry}
                  onPointerUp={letGo}
                  onPointerCancel={cancel}
                  aria-label={describe(guests[guest])}
                >
                  {here && (
                    <span className={`squares-friend ${stirred(`place ${place}`)}`}>
                      <Friend guest={guests[guest]} />
                    </span>
                  )}
                  {pointed && <Hand className="squares-hand" />}
                </button>
              )
            })}
          </div>
        </div>
        {flights.map(({ id, guest, x, y, size, dx, dy, scale }) => (
          <span
            key={id}
            className="squares-flight"
            style={{
              left: x,
              top: y,
              width: size,
              height: size,
              ...vars({ '--dx': `${dx}px`, '--dy': `${dy}px`, '--to': scale }),
            }}
          >
            <Friend guest={guests[guest]} />
          </span>
        ))}
        {carried !== null && (
          <span className="squares-float" ref={float}>
            <Friend guest={guests[garden[carried]]} />
          </span>
        )}
      </main>
    </div>
  )
}

/** The end: all the houses are dark, and everybody is asleep. Well, nearly everybody. */
function Street({
  street,
  marks,
  onHome,
  onDone,
}: {
  street: readonly House[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}) {
  const { say, talking, caption } = useSay()
  const alive = useAlive()
  const body = useRef<HTMLElement>(null)
  const [phase, setPhase] = useState<'quiet' | 'up' | 'asleep'>('quiet')
  const [stir, setStir] = useState(0)
  /** Houses where somebody has put the light on again, because she has touched them. */
  const [lit, setLit] = useState<readonly number[]>([])
  const last = street[street.length - 1]
  const guest = last.guests[last.home[last.free[0]]]
  useLife(body, phase === 'up')

  useMount(() => {
    sfx.hum(1, 2)
    sfx.hum(5, 2)
    const goodNight = async () => {
      await Promise.all([say(ASLEEP, true), pause(QUIET_MS)])
      if (!alive()) return
      setPhase('up')
      VOICES[guest.friend]()
      await pause(AWAKE_MS)
      if (!alive()) return
      await Promise.all([say(GOOD_NIGHT, true), pause(AWAKE_MS)])
      if (!alive()) return
      setPhase('asleep')
      sfx.chime(1)
      await pause(LAST_LOOK_MS)
      if (alive()) onDone()
    }
    void goodNight()
  })

  return (
    <div className="screen squares">
      <TopBar
        onHome={onHome}
        prompt={ASLEEP}
        caption={caption}
        talking={talking}
        onReplay={() => void say(ASLEEP, true)}
        marks={marks}
        current={street.length}
      />
      <main className="squares-body" ref={body} style={vars({ '--eve': 1 })}>
        <Evening />
        <Mascot className="squares-star" mood={phase === 'up' ? 'happy' : 'sleep'} />
        <div className={`squares-street of-${street.length}`}>
          {street.map((house, i) => (
            <button
              key={i}
              className={lit.includes(i) ? 'lit' : ''}
              tabIndex={-1}
              aria-label="A house"
              onClick={() => {
                unlockAudio()
                sfx.chime(1 + i * 2)
                setLit((before) => (before.includes(i) ? before.filter((one) => one !== i) : [...before, i]))
              }}
            >
              <SmallHouse house={house} nth={i} />
            </button>
          ))}
        </div>
        <button
          className={`squares-peeker ${phase}`}
          tabIndex={-1}
          aria-label={describe(guest)}
          onClick={() => {
            unlockAudio()
            VOICES[guest.friend]()
            setStir((times) => times + 1)
          }}
        >
          <span className={`squares-friend ${phase} ${stir === 0 ? '' : stir % 2 ? 'nudge' : 'nudge too'}`}>
            <Friend guest={guest} />
          </span>
          {phase === 'asleep' && (
            <span className="squares-snore" aria-hidden="true">
              <b>z</b>
              <b>z</b>
              <b>z</b>
            </span>
          )}
        </button>
        <div className="squares-bush" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </main>
    </div>
  )
}

export function SquaresGame({ onFinish, onHome }: Props) {
  const [street] = useState(() => makeSquaresRound(getState().games.squares.level, Math.random, itemWeight))
  const [over, setOver] = useState(false)
  const result = useRef<RoundResult | null>(null)
  const jobs = useJobs(street.length, onHome, (done) => {
    result.current = done
    setOver(true)
  })
  /** Once only: the street is still to be seen behind the celebration. Going home from it is the end of a round that is over. */
  const done = () => {
    if (!result.current) return
    onFinish(result.current)
    result.current = null
  }
  if (over) return <Street street={street} marks={jobs.marks} onHome={done} onDone={done} />
  return <HouseJob key={jobs.index} house={street[jobs.index]} houses={street.length} {...jobs} />
}
