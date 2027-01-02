/**
 * One maze. She draws the way with a finger, and the cub trots after it.
 *
 * Everything that moves is moved by one loop (`tick`) that only runs while
 * something is on its way, straight on the elements: React draws the maze and
 * what has been found, and is not asked again for every step. Measures are in
 * cells of the maze; `cell` says how many pixels that is.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { cvcPicture, cvcSounds, soundOfLetter } from '../../data/cvc'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { FUNNY, WORLDS } from '../../data/mazePlaces'
import { GAPS, soundClip } from '../../data/sounds'
import {
  comeSay,
  FIREFLY_SAY,
  FRIEND_SAY,
  HAND_SAY,
  layMaze,
  MISSING_SAY,
  needSay,
  nextPlace,
  turnPlace,
  type Laid,
  type MazeTask,
} from '../../games/maze'
import {
  bridgesOf,
  cellOf,
  cellSize,
  isFork,
  isUnder,
  middleOf,
  placesOf,
  wayTo,
  type Maze,
  type Point,
} from '../../games/mazeGrid'
import { spotAt, touch, Walker } from '../../games/mazeWalk'
import { calm } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { needsGuide } from '../../lib/store'
import { voiceOn } from '../../lib/speech'
import { useClips, useIdle } from '../../lib/talk'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { replay } from '../moles/play'
import { Around } from './Around'
import { Cheer, Firefly, Lights, NightSky } from './Bits'
import { Bridge, MazeArt } from './MazeArt'
import { Night, PRINT_EVERY, Prints } from './paint'
import { pose } from './pose'
import { AHEAD_OF_IT, BEHIND, flies, follow, Run } from './run'
import { freePlaces, soundOf, type Box } from './things'
import { WalkerArt } from './Walkers'
import { holdOn } from '../../lib/hold'

/** A cell does not get bigger than this, also on a large tablet. */
const LARGEST = 168
/** The firefly goes ahead by so many places, and waits there. */
const AHEAD = 3
/** So long she may stand still while the firefly is waiting. */
const NUDGE_MS = 9000
/** Looking into every wrong way once is part of the fun. Over so many places once more, and the firefly comes by itself. */
const lostAfter = (maze: Maze) => Math.min(40, Math.max(14, placesOf(maze).length))
/** As often a letter that is not due yet, or not in the word. */
const GUESSED = 4
/** So fast it goes at most when she sends it somewhere with a tap, in cells a second. */
const TROT = 5.5
/** The finger has to stay on the other side of a hedge for so long before the cub goes all the way around. */
const ASTRAY_MS = 380
/** Waiting, it looks around now and then, for so long. */
const LOOK_EVERY_MS = 3400
const LOOK_MS = 900
/** How long the cheering at the end takes. */
const CHEER_MS = 3000

/** How the maze lies on the screen, in pixels: in its room, and the room in the stage. */
type View = {
  laid: Laid
  cell: number
  left: number
  top: number
  width: number
  height: number
  /** On a very wide screen there is some more of it on both sides of the stage. */
  aside: number
  /** Where the things are shown that are to be found. */
  strip: Box | null
}

/** How wide a path is, out of 100: 44 pixels at least, and the hedge gets the rest. */
const wideFor = (cell: number) => Math.round(Math.min(88, Math.max(74, 4450 / cell)))

const fit = ({ cols, rows }: Maze, width: number, height: number) =>
  Math.min(LARGEST, cellSize(cols, rows, width, height))

/** How everybody who walks leaves a trace. */
const PRINT_COLOUR: Record<string, string> = {
  garden: 'rgba(122, 78, 32, 0.42)',
  burrow: 'rgba(96, 54, 24, 0.4)',
  pillows: 'rgba(226, 126, 64, 0.4)',
  snow: 'rgba(70, 120, 180, 0.42)',
  sky: 'rgba(255, 255, 255, 0.75)',
  town: 'rgba(255, 255, 255, 0.5)',
}

type Props = JobProps & { task: MazeTask }

export function MazeJob({ task, ...round }: Props) {
  const world = WORLDS[task.world]
  const night = task.kind === 'night'
  const goalArt = night ? 'house' : task.word ? 'gift' : world.goal
  /** Into a bed and a house they go, and the bee sits down on its flower. Everything else is held up high. */
  const inside = goalArt === 'house' || goalArt === 'bed'
  const ending = inside ? 'maze-enter' : goalArt === 'blossom' ? 'maze-rest' : task.word ? 'maze-box' : ''
  const [view, setView] = useState<View | null>(null)
  const [taken, setTaken] = useState<boolean[]>([])
  const [sits, setSits] = useState(true)
  const [below, setBelow] = useState(false)
  const [over, setOver] = useState(false)
  const [leading, setLeading] = useState(false)
  /** The places that the firefly lights up, from the cub to where it waits. */
  const [lit, setLit] = useState<number[]>([])
  const lights = useMemo(() => {
    if (!view || lit.length < 2) return []
    const way = lit.map((place) => middleOf(view.laid.maze, place))
    // Two for every step, but for the last one: there is the firefly.
    return way
      .slice(1)
      .flatMap((to, i) => [{ x: (way[i].x + to.x) / 2, y: (way[i].y + to.y) / 2 }, to])
      .slice(0, -1)
  }, [view, lit])
  const [pointing, setPointing] = useState(false)
  const [glows, setGlows] = useState<number[]>([])
  const [puff, setPuff] = useState<(Point & { key: number }) | null>(null)
  const run = useRef<Run | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const room = useRef<HTMLDivElement>(null)
  const cubEl = useRef<HTMLDivElement>(null)
  const palEl = useRef<HTMLDivElement>(null)
  const flyEl = useRef<HTMLDivElement>(null)
  const lightsEl = useRef<HTMLDivElement>(null)
  const glowsEl = useRef<HTMLDivElement>(null)
  const handEl = useRef<HTMLDivElement>(null)
  const goalEl = useRef<HTMLDivElement>(null)
  const printsEl = useRef<HTMLCanvasElement>(null)
  const nightEl = useRef<HTMLCanvasElement>(null)
  const thingEls = useRef<(HTMLElement | null)[]>([])
  const slotEls = useRef<(HTMLElement | null)[]>([])
  const funnyEls = useRef<(HTMLElement | null)[]>([])
  const prints = useRef<Prints | null>(null)
  const dark = useRef<Night | null>(null)
  const [firstTime] = useState(() => needsGuide(task.guide))
  const clips = useClips()
  const nudge = useIdle()

  function lead(say: Say) {
    const s = run.current
    if (!s || s.over) return
    const first = firstTime && task.kind === 'path'
    s.leading = true
    setLeading(true)
    setPointing(first)
    showWay(true)
    clips.hush()
    void say(first ? HAND_SAY : FIREFLY_SAY, true)
    nudged(say)
  }

  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      // The word once more, sound by sound: that is what she is going to pick up.
      asked: () => {
        if (task.word) void clips.tell(cvcSounds(task.word, GAPS[0]))
      },
    },
    round,
    lead,
  )

  // ------------------------------------------------------------ what is being said

  const talking = job.bar.talking || clips.talking
  const voice = useRef(false)
  useEffect(() => {
    if (voice.current && !talking && run.current) run.current.opened = true
    voice.current = talking
  }, [talking])
  /** Little words on the way: they do not cut short what is being said. */
  const mention = (words: string) => {
    if (!voice.current) void job.say(words, true)
  }
  /** Words for something that she has just done: only the question is heard to its end. */
  const answer = (words: string) => {
    if (!run.current?.opened) return
    clips.hush()
    void job.say(words, true)
  }

  // ------------------------------------------------------------ the firefly

  /** It waits, and after a while it comes back for her: less and less often while she does nothing at all. */
  function nudged(say: Say, times = 0) {
    nudge.watch(
      () => {
        if (!run.current || run.current.over) return
        setPointing(true)
        showWay(true)
        void say(FIREFLY_SAY, true)
        nudged(say, times + 1)
      },
      NUDGE_MS * Math.min(4, 1 + times * 0.75),
    )
  }

  /** Lights up the way from the cub to what comes next, or the beginning of it. */
  function showWay(back = false) {
    const s = run.current
    if (!s) return
    const { maze } = s.laid
    const here = s.cub.at.place
    const way = wayTo(maze, here, nextPlace(s.laid, task.inOrder, s.taken, here)).slice(0, AHEAD + 1)
    if (!s.fly || back) {
      s.fly = new Walker(maze, here)
      Object.assign(s.fly, { x: s.cub.x, y: s.cub.y })
    }
    const end = way[way.length - 1]
    s.fly.goal = spotAt(end)
    s.above = end === s.laid.goal || s.laid.things.some((thing, i) => thing.place === end && !s.taken[i])
    setLit(way)
    wake()
  }

  // ------------------------------------------------------------ what happens on the way

  const took = (i: number) => {
    const s = run.current!
    const count = s.taken.filter(Boolean).length
    s.taken = s.taken.map((had, at) => had || at === i)
    setTaken(s.taken)
    Object.assign(s, { nearest: Infinity, wander: 0, guessed: 0 })
    sfx.bell(count * 2)
    fly(thingEls.current[i], slotEls.current[count])
    const { what } = s.laid.things[i]
    if (task.kind === 'friend') {
      s.pal.coming = true
      s.pal.walked = s.cub.walked - BEHIND
      sfx.giggle()
      answer(comeSay(world))
    } else if (task.word) {
      if (s.opened) void clips.tell([soundClip(soundOfLetter(what))])
    } else if (s.opened) void job.say(task.inOrder ? what : String(count + 1))
    if (s.leading) showWay()
  }

  /** A letter that is not due yet, or one that is not in the word: it only shakes its head. */
  const notYet = (i: number) => {
    const s = run.current!
    const { what } = s.laid.things[i]
    replay(thingEls.current[i], 'no')
    sfx.boop()
    s.guessed++
    if (s.guessed >= GUESSED && !s.leading) {
      job.bar.onShowMe()
      return
    }
    const due = task.items[s.taken.filter(Boolean).length]
    if (task.word) {
      if (s.opened) void clips.tell([soundClip(soundOfLetter(what))])
    } else answer(needSay(due))
  }

  const finish = () => {
    const s = run.current!
    s.over = true
    s.finger = null
    s.cub.goal = spotAt(s.laid.goal)
    nudge.rest()
    setOver(true)
    setLeading(false)
    setPointing(false)
    setLit([])
    setSits(false)
    clips.hush()
    job.enjoy(task.done, CHEER_MS)
    for (const [i, after] of [320, 640, 960].entries()) job.later(() => sfx.hop(4 + i * 3), after)
    job.later(() => (inside ? sfx.snore() : sfx.giggle()), 1500)
  }

  /** The cub has come to this place. */
  const came = (place: number) => {
    const s = run.current!
    if (s.over) return
    const { laid } = s
    job.wait()
    if (s.leading) nudged(job.say)
    const i = laid.things.findIndex((thing, at) => thing.place === place && !s.taken[at])
    const due = task.inOrder ? s.taken.filter(Boolean).length : null
    const mine = i >= 0 && laid.things[i].turn !== null && (due === null || laid.things[i].turn === due)
    if (mine) took(i)
    else if (i >= 0) notYet(i)

    const left = wayTo(laid.maze, place, nextPlace(laid, task.inOrder, s.taken, place)).length - 1
    const again = s.visited.has(place)
    if (!again) {
      s.visited.add(place)
      // A step to somewhere new rings, and the higher, the nearer she is.
      if (i < 0) sfx.chime(Math.max(0, 11 - left))
      if (night) {
        dark.current?.remember({ ...middleOf(laid.maze, place), reach: 0.75, bright: 0.42 })
        if (isFork(laid.maze, place)) setGlows((before) => [...before, place])
      }
    }
    if (left < s.nearest) {
      s.nearest = left
      s.wander = 0
    } else if (again && ++s.wander > lostAfter(laid.maze) && !s.leading) {
      s.wander = 0
      job.bar.onShowMe()
    }

    const funny = laid.funny.findIndex((one) => one.place === place)
    if (funny >= 0) laugh(funny)
    if (place === laid.goal) {
      if (laid.things.every((thing, at) => thing.turn === null || s.taken[at])) {
        finish()
        return
      }
      replay(goalEl.current, 'no')
      answer(task.kind === 'friend' ? FRIEND_SAY : MISSING_SAY)
    }
    if (s.leading) showWay()
  }

  /** What is at the end of a wrong way does its trick, and the first time there is a word for it. */
  const met = useRef(new Set<string>())
  const laugh = (i: number) => {
    const { id } = run.current!.laid.funny[i]
    replay(funnyEls.current[i], 'played')
    soundOf(id)
    if (met.current.has(id)) return
    met.current.add(id)
    job.later(() => {
      if (!run.current?.over) mention(FUNNY[id].say)
    }, 350)
  }

  // ------------------------------------------------------------ the loop

  const draw = (now: number) => {
    const s = run.current
    const size = view?.cell ?? live.current.cell
    if (!s) return
    const move = (el: HTMLElement | null, { x, y }: Point) => {
      if (el) el.style.transform = `translate3d(${(x * size).toFixed(2)}px, ${(y * size).toFixed(2)}px, 0)`
    }
    const { cub, pal, fly: light } = s
    move(cubEl.current, cub)
    if (cubEl.current) pose(cubEl.current, { dx: cub.dx, dy: cub.dy, walked: cub.walked, trot: s.trot })
    if (palEl.current) {
      move(palEl.current, pal)
      // Whoever is further down stands in front.
      palEl.current.style.zIndex = pal.y > cub.y + 0.2 ? '6' : ''
      pose(palEl.current, { dx: pal.dx, dy: pal.dy, walked: pal.steps, trot: s.palTrot })
    }
    if (light) {
      const end = middleOf(s.laid.maze, light.goal.place)
      const near = Math.max(0, 1 - Math.hypot(end.x - light.x, end.y - light.y))
      // Not so high that it is behind the bar.
      const room = light.y + live.current.top / size - 0.42
      move(flyEl.current, { x: light.x, y: light.y - (s.above ? near * Math.max(0, Math.min(0.52, room)) : 0) })
    }
    const from = (at: Point, { x, y }: Point) => Math.hypot(at.x - x, at.y - y)
    // Where the cub is, the light has been picked up, and a glow-worm comes out as soon as it has gone on.
    for (const [i, at] of lights.entries())
      lightsEl.current?.children[i]?.toggleAttribute('hidden', from(at, cub) < 0.6)
    for (const [i, place] of glows.entries())
      glowsEl.current?.children[i]?.toggleAttribute('hidden', from(middleOf(s.laid.maze, place), cub) < 0.8)
    // In the dark nobody is to be seen before the light of the lantern gets there.
    if (night)
      for (const [i, { place }] of s.laid.funny.entries()) {
        const at = middleOf(s.laid.maze, place)
        funnyEls.current[i]?.classList.toggle('lit', from(at, cub) < 2 || (light !== null && from(at, light) < 0.9))
      }
    if (dark.current) {
      dark.current.draw([
        { x: cub.x, y: cub.y, reach: 2.3, bright: 1 },
        { ...middleOf(s.laid.maze, s.laid.goal), reach: 0.9, bright: 0.8 },
        ...(light ? [{ x: light.x, y: light.y, reach: 1.1, bright: 0.8 }] : []),
      ])
    }
    s.last = now
  }

  const tick = (now: number) => {
    const s = run.current
    if (!s) return
    const seconds = Math.min(0.05, Math.max(0.001, (now - s.last) / 1000))
    const { cub, pal, trail } = s
    const going = cub.step(seconds, s.finger?.holding ? s.finger : null, (place) => latest.current.came(place))
    s.trot += ((going ? 1 : 0) - s.trot) * Math.min(1, seconds * 12)
    if (!going) {
      // Standing still it looks at her again, or along one of the paths.
      const turn = 1 - Math.exp(-6 * seconds)
      cub.dx += (s.look.x - cub.dx) * turn
      cub.dy += (s.look.y - cub.dy) * turn
    }
    trail.add(cub)
    while (cub.walked - s.printed > PRINT_EVERY) {
      s.printed += PRINT_EVERY
      const print = { x: cub.x, y: cub.y, dx: cub.dx, dy: cub.dy }
      if (isUnder(s.laid.maze, cub.at.place)) continue
      s.prints.push(print)
      prints.current?.add(print)
    }
    const walking = pal.coming && follow(s, seconds)
    const flying = s.fly !== null && flies(s.fly, seconds)
    setBelow([cub.at.place, cub.at.to].some((place) => isUnder(s.laid.maze, place)))
    draw(now)
    const turning = Math.abs(cub.dx - s.look.x) + Math.abs(cub.dy - s.look.y) + s.trot > 0.03
    if (going || walking || flying || turning) {
      s.frame = requestAnimationFrame((time) => latest.current.tick(time))
      return
    }
    s.frame = 0
    if (!s.finger && !s.over) setSits(true)
  }

  function wake() {
    const s = run.current
    if (!s || s.frame) return
    s.last = performance.now()
    s.frame = requestAnimationFrame((time) => latest.current.tick(time))
  }

  // While it sits it looks along the paths, one after the other, and then at her: this way, or that way?
  useEffect(() => {
    if (!sits || over || calm()) return
    let turn = 0
    let back: ReturnType<typeof setTimeout> | undefined
    const look = (to: Point) => {
      const s = run.current
      if (!s || s.finger) return
      s.look = to
      wake()
    }
    const timer = setInterval(() => {
      const s = run.current
      if (!s) return
      const { maze } = s.laid
      const ways = maze.open[s.cub.at.place]
      const [a, b] = [middleOf(maze, s.cub.at.place), middleOf(maze, ways[turn++ % ways.length])]
      look({ x: (b.x - a.x) * 0.9, y: (b.y - a.y) * 0.9 })
      back = setTimeout(() => look(AHEAD_OF_IT), LOOK_MS)
    }, LOOK_EVERY_MS)
    return () => {
      clearInterval(timer)
      clearTimeout(back)
      if (run.current) run.current.look = AHEAD_OF_IT
    }
  }, [sits, over])

  /** What was made with the last drawing has to run with the newest: the loop and the finger always ask here. */
  const live = useRef({ cell: 0, left: 0, top: 0 })
  const latest = useRef({ came, tick, draw })
  useLayoutEffect(() => {
    latest.current = { came, tick, draw }
  })

  // ------------------------------------------------------------ where it lies on the screen

  useLayoutEffect(() => {
    const el = room.current
    const outer = stage.current
    if (!el || !outer) return
    const measure = () => {
      const [width, height] = [el.clientWidth, el.clientHeight]
      if (width < 40 || height < 40) return
      const s = (run.current ??= new Run(layMaze(task, width, height), !voiceOn()))
      const { cols, rows } = s.laid.maze
      // Turned around it may fit much better: then it lies down with the tablet.
      if (cellSize(rows, cols, width, height) > cellSize(cols, rows, width, height) * 1.12) {
        const before = s.laid.maze
        s.turn()
        setGlows((glows) => glows.map((place) => turnPlace(before, place)))
        setLit((places) => places.map((place) => turnPlace(before, place)))
      }
      const { maze } = s.laid
      const cell = fit(maze, width, height)
      const [a, b] = [el.getBoundingClientRect(), outer.getBoundingClientRect()]
      const left = a.left - b.left + (width - maze.cols * cell) / 2
      const top = a.top - b.top + (height - maze.rows * cell) / 2
      live.current = { cell, left, top }
      setView({
        laid: s.laid,
        cell,
        left,
        top,
        width: outer.clientWidth,
        height: outer.clientHeight,
        aside: Math.max(0, b.left),
        strip: stripIn(outer),
      })
      setTaken(s.taken)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [task])

  // The canvases are painted afresh whenever the maze lies somewhere else.
  useLayoutEffect(() => {
    const s = run.current
    if (!view || !s) return
    const { maze } = view.laid
    if (printsEl.current) {
      const feet = task.world === 'sky' ? 'dots' : 'paws'
      prints.current = new Prints(printsEl.current, maze.cols, maze.rows, view.cell, PRINT_COLOUR[task.world], feet)
      for (const print of s.prints) prints.current.add(print)
    }
    if (nightEl.current) {
      dark.current = new Night(
        nightEl.current,
        view.width + 2 * view.aside,
        view.height,
        view.cell,
        view.left + view.aside,
        view.top,
      )
      for (const place of s.visited) dark.current.remember({ ...middleOf(maze, place), reach: 0.75, bright: 0.42 })
    }
    latest.current.draw(performance.now())
  }, [view, task])

  useEffect(
    () => () => {
      if (!run.current) return
      cancelAnimationFrame(run.current.frame)
      run.current.frame = 0
    },
    [],
  )

  // What has just been added is put in its place at once: the firefly begins where the cub is, and not in the corner.
  useLayoutEffect(() => {
    latest.current.draw(performance.now())
  }, [leading, lights, glows])

  // The hand draws the first bit of the way in the air, until she takes over.
  useEffect(() => {
    const el = handEl.current
    const s = run.current
    if (!pointing || !el || !s || !view) return
    const way = [{ x: s.cub.x, y: s.cub.y }, ...lit.slice(1).map((place) => middleOf(view.laid.maze, place))]
    const frames = way.map(({ x, y }) => ({ transform: `translate(${x * view.cell}px, ${y * view.cell}px)` }))
    el.style.transform = frames[0].transform
    if (calm() || frames.length < 2) return
    const moving = el.animate([frames[0], ...frames, frames[frames.length - 1]], { duration: 2400, iterations: 5 })
    return () => moving.cancel()
  }, [pointing, lit, view])

  // ------------------------------------------------------------ her finger

  /** `box` is the stage: the maze itself still grows a little while it appears. */
  const spotOn = (e: React.PointerEvent | PointerEvent, box: DOMRect): Point => ({
    x: (e.clientX - box.left - live.current.left) / live.current.cell,
    y: (e.clientY - box.top - live.current.top) / live.current.cell,
  })

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = run.current
    // A hand that rests somewhere on the glass does not count: the next finger may be the one that draws.
    if (!s || s.over || s.finger?.holding) return
    unlockAudio()
    try {
      holdOn(e.currentTarget, e.pointerId)
    } catch {
      // It is gone already.
    }
    const box = e.currentTarget.getBoundingClientRect()
    const at = spotOn(e, box)
    // What stands around the maze answers itself, but for close to the cub.
    const aside = (e.target as Element).closest('.maze-around') && Math.hypot(at.x - s.cub.x, at.y - s.cub.y) > 1.1
    const spot = aside ? null : touch(s.laid.maze, s.cub.at, at)
    s.finger = { ...at, id: e.pointerId, box, holding: spot !== null, since: e.timeStamp, from: at, moved: false }
    setPointing(false)
    job.wait()
    if (s.leading) nudged(job.say)
    if (spot) {
      s.cub.goal = spot
      // Sent somewhere with a tap it trots there. Behind a finger it can be much quicker.
      s.cub.most = TROT
      setSits(false)
      wake()
    } else missed(at, e.target)
  }

  /** The finger is over a hedge, and it is being watched whether it stays there. */
  const waiting = useRef(false)
  const moved = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = run.current
    const finger = s?.finger
    if (!s || !finger || finger.id !== e.pointerId || s.over) return
    // A quick finger sends several points at once: all of them belong to the way.
    const points = e.nativeEvent.getCoalescedEvents?.() ?? []
    let holding = false
    for (const one of points.length > 0 ? points : [e.nativeEvent]) holding = s.drag(spotOn(one, finger.box))
    if (!holding) return
    setSits(false)
    wake()
    if (s.astray() && !waiting.current) {
      waiting.current = true
      job.later(() => {
        waiting.current = false
        if (!s.astray() || s.over) return
        s.goAround()
        wake()
      }, ASTRAY_MS)
    }
  }

  const up = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = run.current
    const finger = s?.finger
    if (!s || !finger || finger.id !== e.pointerId) return
    s.finger = null
    job.wait()
    const tapped = !finger.moved && e.timeStamp - finger.since < 500
    if (tapped && Math.hypot(finger.x - s.cub.x, finger.y - s.cub.y) < 0.5 && !s.over) {
      sfx.chuckle(4)
      replay(cubEl.current, 'tickled')
    }
    wake()
  }

  /** There is no way here, or a long one: the hedge rustles, and the cub looks over. What lies there answers as well. */
  const missed = (at: Point, target: EventTarget) => {
    const s = run.current!
    const { cub, laid } = s
    const away = Math.hypot(at.x - cub.x, at.y - cub.y) || 1
    cub.dx = (at.x - cub.x) / away
    cub.dy = (at.y - cub.y) / away
    wake()
    const near = target instanceof Element ? target.closest<HTMLElement>('.maze-around') : null
    if (near) {
      replay(near, 'played')
      soundOf(near.dataset.what as EmojiId)
      return
    }
    const on = (place: number) => {
      const { x, y } = cellOf(laid.maze, place)
      return at.x >= x && at.x < x + 1 && at.y >= y && at.y < y + 1
    }
    const thing = laid.things.findIndex((one, i) => !s.taken[i] && on(one.place))
    const funny = laid.funny.findIndex((one) => on(one.place))
    if (funny >= 0 && !(night && !s.visited.has(laid.funny[funny].place))) {
      replay(funnyEls.current[funny], 'played')
      soundOf(laid.funny[funny].id)
    } else if (thing >= 0 || on(laid.goal)) {
      sfx.pop()
      replay(thing >= 0 ? thingEls.current[thing] : goalEl.current, 'hey')
    } else {
      sfx.rustle()
      setPuff({ ...at, key: performance.now() })
    }
  }

  // ------------------------------------------------------------ the picture

  const around = useMemo(() => {
    if (!view) return []
    const { laid, cell, left, top, width, height, strip } = view
    const { cols, rows } = laid.maze
    const edge = cell * 0.3
    const lies = {
      left: left - edge,
      top: top - edge,
      right: left + cols * cell + edge,
      bottom: top + rows * cell + edge,
    }
    const free = freePlaces(width, height, lies, strip)
    // A maze that is only one path leaves room in between.
    const used = new Set(placesOf(laid.maze).map((place) => place % (cols * rows)))
    for (let i = 0; i < cols * rows; i++) {
      const { x, y } = middleOf(laid.maze, i)
      if (!used.has(i)) free.push({ x: left + x * cell, y: top + y * cell, size: cell * 0.62 })
    }
    return free
  }, [view])

  const full = useMemo(() => {
    if (!view) return new Set<number>()
    const { goal, things, funny } = view.laid
    return new Set([goal, ...things.map((thing) => thing.place), ...funny.map((one) => one.place)])
  }, [view])

  const place = (at: number, dx = 0, dy = 0) => {
    const { x, y } = middleOf(view!.laid.maze, at)
    return { left: `calc(var(--cell) * ${x + dx})`, top: `calc(var(--cell) * ${y + dy})` }
  }
  /** What sits at the end of a way sits right at the back of it. */
  const back = (at: number) => {
    const { maze } = view!.laid
    const [a, b] = [middleOf(maze, at), middleOf(maze, maze.open[at][0])]
    return place(at, (a.x - b.x) * 0.13, (a.y - b.y) * 0.13)
  }
  const count = taken.filter(Boolean).length
  const wide = view ? wideFor(view.cell) : 80
  const friend = world.friend?.id
  const open = count === task.items.length
  // Right below the bar there is no room over their heads, and a friend who comes from above stands there as well: then
  // they hold it in front of them.
  const low = useMemo(() => {
    if (!view) return false
    const { maze, goal } = view.laid
    const { y } = middleOf(maze, goal)
    const friendThere = task.kind === 'friend' && middleOf(maze, maze.open[goal][0]).y < y
    return friendThere || view.top + (y - 1.8) * view.cell < 0
  }, [view, task])

  return (
    <div className="screen maze">
      <TopBar
        {...job.bar}
        onReplay={() => {
          clips.hush()
          job.bar.onReplay()
        }}
        talking={talking}
        caption={clips.talking ? clips.caption : talking || over ? job.bar.caption : null}
        prompt={task.text}
      />
      {night && <img className="maze-moon" src={emojiUrl('moon')} alt="" draggable={false} />}
      <div className="maze-body">
        <div
          ref={stage}
          className={`maze-stage ${task.world} ${night ? 'night' : ''} ${over ? 'over' : ''} ${task.items.length > 0 ? 'with-strip' : ''}`}
          onPointerDown={down}
          onPointerMove={moved}
          onPointerUp={up}
          onPointerCancel={up}
          onLostPointerCapture={up}
        >
          <div className="maze-ground" aria-hidden="true">
            {night && <NightSky />}
          </div>
          {view && <Around things={world.around} places={around} />}
          {task.items.length > 0 && (
            <div className="maze-strip" aria-hidden="true">
              {task.word && <img className="maze-wanted" src={cvcPicture(task.word)} alt="" draggable={false} />}
              {task.items.map((what, i) => (
                <div
                  key={i}
                  ref={(el) => void (slotEls.current[i] = el)}
                  className={`maze-slot ${i < count ? 'full' : ''} ${i === count ? 'next' : ''}`}
                >
                  {what === 'friend' ? (
                    <WalkerArt who={friend!} />
                  ) : task.inOrder ? (
                    (task.shown || i < count) && <span>{what}</span>
                  ) : (
                    <img src={emojiUrl(world.pick)} alt="" draggable={false} />
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="maze-room" ref={room} />
          {view && (
            <div
              className="maze-board"
              role="img"
              aria-label="Maze"
              style={
                {
                  '--cell': `${view.cell}px`,
                  left: view.left,
                  top: view.top,
                  width: view.laid.maze.cols * view.cell,
                  height: view.laid.maze.rows * view.cell,
                } as React.CSSProperties
              }
            >
              <MazeArt maze={view.laid.maze} world={task.world} wide={wide} taken={full} />
              <canvas className="maze-prints" ref={printsEl} />
              {bridgesOf(view.laid.maze).map((under) => (
                <div key={under} className={`maze-bridge ${below ? 'above' : ''}`} style={place(under)}>
                  <Bridge maze={view.laid.maze} place={under} wide={wide} />
                </div>
              ))}
              <div className="maze-home" style={place(view.laid.start)} />
              <div
                ref={goalEl}
                className={`maze-goal ${ending} ${open ? 'open' : ''} ${over ? 'done' : ''} ${low ? 'low' : ''}`}
                style={place(view.laid.goal)}
              >
                <i className="maze-halo" />
                <div className="maze-prize">
                  <img src={emojiUrl(goalArt)} alt="" draggable={false} />
                  {task.word && over && (
                    <img className="maze-inside" src={cvcPicture(task.word)} alt="" draggable={false} />
                  )}
                </div>
              </div>
              {view.laid.funny.map(({ place: at, id }, i) => (
                <div
                  key={at}
                  ref={(el) => void (funnyEls.current[i] = el)}
                  className={`maze-funny ${FUNNY[id].trick}`}
                  style={back(at)}
                >
                  <img src={emojiUrl(id)} alt="" draggable={false} />
                  {FUNNY[id].trick === 'sleep' && <b aria-hidden="true">z z</b>}
                </div>
              ))}
              {view.laid.things.map(({ place: at, what }, i) =>
                what === 'friend' ? null : (
                  <div
                    key={at}
                    ref={(el) => void (thingEls.current[i] = el)}
                    className={`maze-thing ${task.inOrder ? 'sign' : ''} ${taken[i] ? 'taken' : ''}`}
                    style={place(at)}
                  >
                    {task.inOrder ? <span>{what}</span> : <img src={emojiUrl(world.pick)} alt="" draggable={false} />}
                  </div>
                ),
              )}
              {friend && task.kind === 'friend' && (
                <div
                  className={`maze-walker pal ${count === 0 || sits ? 'sits' : ''} ${over ? `hops ${inside ? 'home' : ''}` : ''}`}
                  ref={palEl}
                >
                  <div className="maze-hop">
                    <WalkerArt who={friend} />
                  </div>
                </div>
              )}
              <div
                className={`maze-walker ${sits ? 'sits' : ''} ${over ? `hops ${inside ? 'home' : ''}` : ''}`}
                ref={cubEl}
              >
                <div className="maze-hop">
                  <WalkerArt who={world.hero} lantern={night} />
                </div>
              </div>
            </div>
          )}
          {night && (
            <canvas
              className="maze-dark"
              ref={nightEl}
              style={{ left: -(view?.aside ?? 0), width: `calc(100% + ${2 * (view?.aside ?? 0)}px)` }}
              aria-hidden="true"
            />
          )}
          {view && (
            <div
              className="maze-board over-dark"
              style={{ '--cell': `${view.cell}px`, left: view.left, top: view.top } as React.CSSProperties}
              aria-hidden="true"
            >
              <div ref={glowsEl}>
                {glows.map((at) => (
                  <i key={at} className="maze-glow" style={place(at, 0.3, -0.3)} />
                ))}
              </div>
              <div ref={lightsEl}>
                <Lights at={lights} />
              </div>
              {over && (
                <Cheer picture={night ? 'heart' : task.word ? 'star' : world.cheer} at={place(view.laid.goal)} />
              )}
              {leading && (
                <div className="maze-fly" ref={flyEl}>
                  <i>
                    <Firefly />
                  </i>
                </div>
              )}
              {pointing && (
                <div className="maze-hand" ref={handEl}>
                  <Hand />
                </div>
              )}
              {puff && (
                <div
                  key={puff.key}
                  className="maze-puff"
                  style={{ left: `calc(var(--cell) * ${puff.x})`, top: `calc(var(--cell) * ${puff.y})` }}
                >
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Where the strip lies in the stage, measured around what is in it: the strip itself is as wide as the screen. */
function stripIn(stage: HTMLElement): Box | null {
  const inside = [...stage.querySelectorAll('.maze-strip > *')].map((el) => el.getBoundingClientRect())
  if (inside.length === 0) return null
  const { left, top } = stage.getBoundingClientRect()
  return {
    left: Math.min(...inside.map((box) => box.left)) - left - 6,
    top: Math.min(...inside.map((box) => box.top)) - top - 6,
    right: Math.max(...inside.map((box) => box.right)) - left + 6,
    bottom: Math.max(...inside.map((box) => box.bottom)) - top + 6,
  }
}

/** Takes something from the maze up to its place at the top. */
function fly(el: HTMLElement | null | undefined, slot: HTMLElement | null | undefined): void {
  if (!el || !slot || calm()) return
  const [a, b] = [el.getBoundingClientRect(), slot.getBoundingClientRect()]
  const [dx, dy] = [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2]
  const size = b.width / a.width
  el.animate(
    [
      { transform: 'translate(-50%, -50%)', opacity: 1, easing: 'ease-out' },
      { transform: 'translate(-50%, -95%) scale(1.25)', opacity: 1, offset: 0.3, easing: 'ease-in-out' },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${size})`, opacity: 1 },
    ],
    { duration: 720 },
  )
}
