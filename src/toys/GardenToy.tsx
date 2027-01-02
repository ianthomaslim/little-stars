/**
 * The Garden. She puts seeds into the soil wherever she likes, waters them with the can or the rain cloud, lets the sun
 * open the buds, and picks what is ripe: flowers for the vase, and the rest for the basket. Butterflies and other small
 * animals come for what she has grown. Nothing ever wilts, nothing waits for her, and all of it is kept.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useLater, useMount } from '../lib/hooks'
import { pick as oneOf } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { useClips, useIdle, useSay } from '../lib/talk'
import { BloomArt, GardenLight } from './BloomArt'
import {
  BUD,
  dug,
  freeSpot,
  given,
  isRipe,
  isTaken,
  needOf,
  nextDeed,
  picked,
  shoneOn,
  sown,
  waitingForSun,
  watered,
  WAYS,
  type Deed,
  type Pick,
  type Plant,
  type Seed,
  type Spot,
  type Store,
} from './garden'
import { MoonArt, RainbowArt, SunFace, SunRays } from './GardenArt'
import {
  fruitsOf,
  groundOf,
  isOnSoil,
  plantAt,
  pointOf,
  scaleAt,
  spotOf,
  under,
  wetFrom,
  type Ground,
} from './gardenground'
import { COMERS } from './gardenguests'
import { Fireflies, GuestView, Land, NeedView, PlantView, Sill, WormView, type Friend } from './GardenScene'
import { GardenShow } from './gardenshow'
import type { Tool } from './gardentools'
import { Ghost, Tray } from './GardenTray'
import { GARDEN_WORDS } from './gardenwords'
import { RainCloud } from './RainCloud'
import { GREETINGS, lineOf, nextTongue, pinyinFor, TONGUE_NAMES, type Said } from './tongues'
import type { ToyProps } from './types'
import { useGarden } from './useGarden'
import { useGuests } from './useGuests'
import { GARDEN_SAYS, GIFT_SAYS, HOUSE_SAYS, PIECE_NAMES, READY_SAYS, SEED_NAMES } from './words'
import '../styles/garden.css'
import { holdOn } from '../lib/hold'

/** A finger that moves less than this has only tapped: in pixels. */
const MOVED = 7
/** Under water a plant grows one step, and the next one so long after: in milliseconds. */
const DRINK_MS = 800
const POUR_EVERY = 90
/** A tap with the can pours for so long. */
const POUR_MS = 620
/** Rain not longer ago than this, and the sun makes a rainbow. */
const WET_MS = 15000
/**
 * So long without anything happening, and she hears what she could do next. Each time it takes longer, no more often
 * than this in a visit, and never the same more than twice.
 */
const HINT_MS = 12000
const HINTS = 4
const SAME_HINTS = 2
/** More plants than this do not sway in the wind: it is enough to make the whole garden look alive. */
const MOST_SWAY = 8

const HINT_SAYS: Record<Deed, string> = {
  sow: GARDEN_SAYS.how,
  water: GARDEN_SAYS.thirsty,
  shine: GARDEN_SAYS.sun,
  pick: GARDEN_SAYS.ripe,
}
const NOTHING: ReadonlySet<Deed> = new Set()

const sleepsAtNight = (seed: Seed) => seed === 'sunflower' || seed === 'tulip' || seed === 'rose'
const isSeed = (tool: Tool | null): tool is Seed => tool !== null && tool !== 'can' && tool !== 'spade'

type Hand = { finger: number; tool: Tool }
type Press = {
  /** Where the finger came down, and where it is now, on the screen. */
  x: number
  y: number
  atX: number
  atY: number
  touch: boolean
  tool: Tool | null
  /** Taken out of the tray with this finger. */
  fromTray: boolean
  /** It is in her hand now. */
  held: boolean
  pours?: ReturnType<typeof setInterval>
}
type Flight = { key: number; pick: Pick; from: Spot; to: Spot; size: number }

/** Something that is there for a while and goes by itself. */
function usePassing<T>(ms: number) {
  const [now, setNow] = useState<{ value: T; ms: number } | null>(null)
  useEffect(() => {
    if (!now) return
    const timer = setTimeout(() => setNow(null), now.ms)
    return () => clearTimeout(timer)
  }, [now])
  const set = useCallback((value: T | null, stays = ms) => setNow(value === null ? null : { value, ms: stays }), [ms])
  return [now?.value ?? null, set] as const
}

export function GardenToy({ onBack }: ToyProps) {
  const { garden, latest, change, rooted, takeBack, canTakeBack } = useGarden()
  const [ground, setGround] = useState<Ground | null>(null)
  /** What she has chosen by tapping it: the next tap in the garden uses it. */
  const [armed, setArmed] = useState<Tool | null>(null)
  const [hands, setHands] = useState<readonly Hand[]>([])
  const [flights, setFlights] = useState<readonly Flight[]>([])
  /** The plant that shows what it waits for. */
  const [needs, setNeeds] = usePassing<number>(2200)
  const [worm, setWorm] = usePassing<Spot & { key: number }>(2000)
  const [friend, setFriend] = usePassing<Friend>(8000)
  const [rainbow, setRainbow] = usePassing<number>(7000)
  const [sunny, setSunny] = usePassing<number>(1700)
  const [bright, setBright] = usePassing<boolean>(2600)
  const [sure, setSure] = usePassing<boolean>(6000)
  const [show] = useState(() => new GardenShow())
  const english = useSay()
  const clips = useClips()
  const [word, setWord] = usePassing<Said>(2600)
  const { watch, rest } = useIdle()
  const later = useLater()

  const place = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLElement>(null)
  const ghosts = useRef(new Map<number, HTMLElement>())
  const marks = useRef(new Map<number, HTMLElement>())
  const presses = useRef(new Map<number, Press>())
  const drank = useRef(new Map<number, number>())
  const told = useRef(new Set<string>())
  /** What she has done by herself: no hints are needed for that any more. */
  const known = useRef(new Set<Deed>())
  const hinted = useRef<Deed[]>([])
  const counts = useRef({ key: 1, rained: -Infinity, hissed: 0 })

  const keyed = () => ++counts.current.key

  useLayoutEffect(() => {
    const element = scene.current!
    const measure = () => {
      const { width, height } = element.getBoundingClientRect()
      if (width && height) setGround(groundOf(width, height))
    }
    measure()
    const see = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    see?.observe(element)
    return () => see?.disconnect()
  }, [])

  // ---------------------------------------------------------------- what is said

  const sayEnglish = english.say
  const { tell } = clips
  /** What has a name in the language she has chosen is said in it, and written into the sky; the rest is English. */
  const say = useCallback(
    (words: string, shown?: boolean) => {
      const { tongue } = latest.current
      const other = tongue === 'en' ? undefined : GARDEN_WORDS.get(words)
      setWord(other ?? null)
      return other && tongue !== 'en' ? tell(lineOf(other, tongue), null) : sayEnglish(words, shown)
    },
    [latest, setWord, tell, sayEnglish],
  )
  const talking = english.talking || clips.talking
  const { caption } = english

  /** Said once in a visit, or once for each `reason`. */
  const once = useCallback(
    (words: string, reason = words) => {
      if (told.current.has(reason)) return
      told.current.add(reason)
      void say(words)
    },
    [say],
  )
  /** A word by the way: only if nothing else is being said. */
  const quietly = useRef(once)
  useEffect(() => {
    quietly.current = (words) => {
      if (!talking) once(words)
    }
  }, [talking, once])
  const remark = useCallback((words: string) => quietly.current(words), [])

  /** What she could use next gives a little hop. */
  const point = useCallback(
    (deed: Deed) => {
      const { plants } = latest.current
      if (deed === 'shine') return show.nudge(scene.current?.querySelector('.gar-sun > span'))
      if (deed === 'pick') {
        const ripe = plants.find(isRipe)
        return ripe && show.move(ripe.id, 'wiggle')
      }
      for (const tool of place.current?.querySelectorAll<HTMLElement>('[data-tool]') ?? [])
        if (deed === 'water' ? tool.dataset.tool === 'can' : isSeed(tool.dataset.tool as Tool))
          show.nudge(tool.firstElementChild)
      const thirsty = deed === 'water' && plants.find((plant) => needOf(plant) === 'water')
      if (thirsty) setNeeds(thirsty.id)
    },
    [latest, show, setNeeds],
  )

  useMount(() => {
    void say(GARDEN_SAYS.how)
  })
  const quiet = hands.length === 0 && !friend
  useEffect(() => {
    if (!quiet) return
    const isOld = (deed: Deed) => hinted.current.filter((one) => one === deed).length >= SAME_HINTS
    const wait = () =>
      watch(
        () => {
          const deed = nextDeed(latest.current, new Set([...known.current, ...hinted.current.filter(isOld)]))
          if (!deed || isOld(deed) || hinted.current.length >= HINTS) return
          hinted.current.push(deed)
          void say(HINT_SAYS[deed])
          point(deed)
          wait()
        },
        HINT_MS * (hinted.current.length + 1),
      )
    wait()
    return rest
  }, [quiet, garden, latest, armed, watch, rest, say, point])

  // ---------------------------------------------------------------- where things are

  /** On the picture, in pixels. */
  const local = (x: number, y: number): Spot => {
    const { left, top } = scene.current!.getBoundingClientRect()
    return { x: x - left, y: y - top }
  }
  const middleOf = (selector: string): Spot => {
    const box = scene.current!.querySelector(selector)!.getBoundingClientRect()
    return local(box.left + box.width / 2, box.top + box.height / 2)
  }
  /** Where the next flower or fruit of a plant hangs. */
  const fruitPoint = (plant: Plant): Spot => {
    const foot = pointOf(ground!, plant)
    const unit = (ground!.size / 100) * scaleAt(plant.y)
    const all = fruitsOf(plant.seed, plant.gift)
    const { x, y } = all[Math.max(0, all.length - plant.left)]
    return { x: foot.x + x * unit, y: foot.y + y * unit }
  }
  const plantUnder = (at: Spot, ripeFirst: boolean) => plantAt(ground!, latest.current.plants, at, ripeFirst)

  // ---------------------------------------------------------------- growing

  /** It has just grown a step: seen, heard, and now and then said. */
  const grown = ({ id, seed, stage }: Plant) => {
    show.move(id, 'stretch')
    sfx.grow(stage * 2 + (id % 3))
    rooted(id)
    if (stage === 1) remark(GARDEN_SAYS.sprout)
    else if (stage === 2) remark(GARDEN_SAYS.leaves)
    else if (stage === BUD) {
      if (latest.current.night) return remark(GARDEN_SAYS.waits)
      const plain = seed === 'carrot' || seed === 'corn'
      once(WAYS[seed].into === 'vase' ? GARDEN_SAYS.bud : plain ? GARDEN_SAYS.nearly : GARDEN_SAYS.blossom)
      if (!known.current.has('shine')) point('shine')
    }
  }

  const drink = (plants: readonly Plant[]) => {
    const now = performance.now()
    known.current.add('water')
    for (const { id } of plants) {
      if (now - (drank.current.get(id) ?? -Infinity) < DRINK_MS) continue
      drank.current.set(id, now)
      const next = watered(latest.current, id)
      if (next) {
        change(next)
        grown(next.plants.find((plant) => plant.id === id)!)
      } else show.move(id, 'sink')
    }
  }

  const shine = () => {
    unlockAudio()
    known.current.add('shine')
    setSunny(keyed())
    sfx.chime(5)
    const all = waitingForSun(latest.current)
    for (const { id, stage } of latest.current.plants) if (stage !== BUD) show.move(id, 'dance')
    if (performance.now() - counts.current.rained < WET_MS) {
      setRainbow(keyed())
      later(() => remark(GARDEN_SAYS.rainbow), all.length > 0 ? 3400 : 500)
    } else if (all.length === 0) remark(PIECE_NAMES.sun)
    // One after the other, and never for long.
    const gap = Math.min(130, 900 / all.length)
    const open = ({ id, seed, gift }: Plant, i: number) => {
      const next = shoneOn(latest.current, id)
      if (!next) return
      change(next)
      show.move(id, 'stretch')
      show.sparks(fruitPoint(next.plants.find((plant) => plant.id === id)!), ground!.size * 0.3, 5)
      sfx.tinkle(1 + (i % 8))
      if (i === 0) void say(gift ? GIFT_SAYS[gift] : READY_SAYS[seed as Exclude<Seed, 'magic'>])
    }
    all.forEach((plant, i) => later(() => open(plant, i), 260 + i * gap))
  }

  // ---------------------------------------------------------------- planting, picking and digging

  const sow = (seed: Seed, { x, y }: Spot) => {
    const next = sown(latest.current, seed, x, y, Math.random)
    if (!next) {
      sfx.boing()
      return void say(GARDEN_SAYS.full)
    }
    const plant = next.plants[next.plants.length - 1]
    change(next, { did: 'sow', id: plant.id })
    known.current.add('sow')
    sfx.dig()
    show.sparks(pointOf(ground!, plant), ground!.size * 0.2, 6, 'crumb')
    later(() => show.move(plant.id, 'sink'), 30)
    if (!known.current.has('water')) later(() => point('water'), 900)
  }

  /** Flies to the vase or into the basket. */
  const fly = (pick: Pick, from: Spot, into: Store) => {
    if (calm()) return
    const flight = { key: keyed(), pick, from, to: middleOf(`.gar-store.${into}`), size: ground!.size * 0.5 }
    setFlights((all) => [...all.slice(-8), flight])
  }

  const pluck = (plant: Plant) => {
    const from = fruitPoint(plant)
    const done = picked(latest.current, plant.id, Math.random)
    if (!done) {
      // It stays where it is: the vase or the basket has no room for more.
      show.move(plant.id, 'wiggle')
      sfx.boing()
      return void say(GARDEN_SAYS[WAYS[plant.seed].into])
    }
    const { garden: next, got, into } = done
    change(next, { did: 'pick', plant, into })
    known.current.add('pick')
    show.move(plant.id, 'twang')
    show.sparks(from, ground!.size * 0.22, 4)
    if (plant.seed === 'carrot') sfx.spring()
    else sfx.pop()
    later(() => sfx.tinkle(1 + (next[into].length % 12)), 480)
    fly(got, from, into)
    // What the packet said, now that it is real. The surprise has been said already.
    if (plant.seed !== 'magic') once(SEED_NAMES[plant.seed], `picked ${plant.seed}`)
  }

  const dig = (plant: Plant) => {
    const { garden: next, plants } = dug(latest.current, [plant.id])
    change(next, { did: 'dig', plants })
    sfx.dig()
    show.sparks(pointOf(ground!, plant), ground!.size * 0.3, 8, 'crumb')
  }

  /** A tap on a plant: what is ripe is picked, and the others show what they wait for. */
  const touch = (plant: Plant) => {
    const { night } = latest.current
    if (isRipe(plant)) {
      if (!night || !sleepsAtNight(plant.seed)) return pluck(plant)
      show.move(plant.id, 'sink')
      sfx.hum(1, 0.5)
      return once(GARDEN_SAYS.asleep)
    }
    show.move(plant.id, 'wiggle')
    sfx.rustle()
    setNeeds(plant.id)
    if (needOf(plant) === 'sun') return once(night ? GARDEN_SAYS.waits : GARDEN_SAYS.sun)
    once(GARDEN_SAYS.thirsty)
    if (!known.current.has('water')) point('water')
  }

  const undo = () => {
    unlockAudio()
    setFriend(null)
    if (takeBack()) sfx.chime(5)
    else sfx.boing()
  }

  const empty = () => {
    unlockAudio()
    const { plants } = latest.current
    if (plants.length === 0) return sfx.boing()
    if (!sure) {
      sfx.tap()
      setSure(true)
      return void say(GARDEN_SAYS.clear)
    }
    setSure(null)
    const ids = plants.map(({ id }) => id)
    sfx.patter()
    for (const plant of plants.slice(0, 10)) show.sparks(pointOf(ground!, plant), ground!.size * 0.3, 5, 'crumb')
    change(dug(latest.current, ids).garden, { did: 'dig', plants })
    void say(GARDEN_SAYS.fresh)
  }

  /** The vase or the basket: a friend comes for it, and gets it with the second tap. */
  const openStore = (store: Store) => {
    unlockAudio()
    const picks = latest.current[store]
    if (friend?.at === store && friend.got) return sfx.giggle()
    if (picks.length === 0) {
      sfx.tap()
      return void say(GARDEN_SAYS.empty)
    }
    if (friend?.at !== store) {
      sfx.peekaboo()
      const others = COMERS.filter((who) => who !== friend?.who)
      setFriend({ who: oneOf(Math.random, others), at: store, got: null })
      return void say(GARDEN_SAYS.ask)
    }
    change(given(latest.current, store).garden, { did: 'give', from: store, picks })
    setFriend({ ...friend, got: picks }, 3000)
    sfx.correct()
    show.sparks(middleOf('.gar-friend'), 62, 9, 'heart')
    void say(store === 'vase' ? HOUSE_SAYS.thanks : HOUSE_SAYS.yum)
  }

  const { guests, eater, play, byId } = useGuests({
    garden,
    latest,
    show,
    onEat: (carrot) => {
      const { garden: next, plants } = dug(latest.current, [carrot.id])
      change(next, { did: 'dig', plants })
    },
    onSay: (words) => void say(words),
    onName: once,
  })

  // ---------------------------------------------------------------- day, night and rain

  const turnDay = () => {
    unlockAudio()
    const { night } = latest.current
    sfx.chime(night ? 5 : 1)
    change({ ...latest.current, night: !night })
    setRainbow(null)
    void say(night ? GARDEN_SAYS.day : GARDEN_SAYS.night)
  }
  const lightFlies = () => {
    unlockAudio()
    for (const [i, step] of [8, 10, 12, 15].entries()) later(() => sfx.chime(step), i * 150)
    setBright(true)
    once(GARDEN_SAYS.flies)
  }

  const rain = useRef((_x: number, _half: number) => {})
  useEffect(() => {
    rain.current = (x, half) => {
      if (!ground) return
      counts.current.rained = performance.now()
      const y = ground.back + Math.random() * (ground.front - ground.back)
      show.damp({ x: x + (Math.random() - 0.5) * 1.6 * half, y }, 46)
      drink(under(ground, latest.current.plants, x, half))
    }
  })
  const onRain = useCallback((x: number, half: number) => rain.current(x, half), [])

  // ---------------------------------------------------------------- the can

  /** The spout is this high over what it waters. */
  const lift = () => Math.max(44, (ground?.size ?? 0) * 0.5)

  const pourAt = (at: Spot, from = at) => {
    if (!ground) return
    show.drops({ x: at.x, y: at.y - lift() }, at)
    const now = performance.now()
    if (now - counts.current.hissed > 330) {
      counts.current.hissed = now
      sfx.sprinkle()
    }
    if (isOnSoil(spotOf(ground, at))) show.damp(at, Math.max(40, ground.size * 0.55))
    drink(wetFrom(ground, latest.current.plants, from, at))
  }
  const over = ({ atX, atY }: Press) => {
    const { left, right, top, bottom } = scene.current!.getBoundingClientRect()
    return atX >= left && atX <= right && atY >= top && atY <= bottom
  }
  const startPouring = (press: Press) => {
    // Every new touch is a new drink, also soon after the last one.
    drank.current.clear()
    let from: Spot | null = null
    const pour = () => {
      if (!over(press)) {
        from = null
        return
      }
      const at = local(press.atX, press.atY)
      pourAt(at, from ?? at)
      from = at
    }
    pour()
    press.pours = setInterval(pour, POUR_EVERY)
  }
  useEffect(() => {
    const all = presses.current
    return () => all.forEach(({ pours }) => clearInterval(pours))
  }, [])

  // ---------------------------------------------------------------- the fingers, as many as there are

  const choose = (tool: Tool) => {
    unlockAudio()
    if (armed === tool) {
      sfx.flip()
      return setArmed(null)
    }
    sfx.pop()
    setArmed(tool)
    if (tool === 'spade') return once(GARDEN_SAYS.spade)
    if (!isSeed(tool)) return
    // The first time she hears what to do with it, and not what it is.
    if (known.current.has('sow') || told.current.has(GARDEN_SAYS.soil)) once(SEED_NAMES[tool])
    else once(GARDEN_SAYS.soil)
  }

  /** What is in her hand goes where the finger goes, and the garden shows where it will have its effect. */
  const follow = (finger: number, { tool, atX, atY, touch: byFinger }: Press) => {
    const ghost = ghosts.current.get(finger)
    if (!ground || !tool) return
    if (ghost) {
      const all = place.current!.getBoundingClientRect()
      const { offsetWidth: w, offsetHeight: h } = ghost
      // The can pours at its left side, and the spade digs with its point; a packet is over the finger.
      const [x, y] =
        tool === 'can'
          ? [atX - w * 0.02, atY - lift() - h * 0.62]
          : tool === 'spade'
            ? [atX - w / 2, atY - h]
            : [atX - w / 2, atY - h / 2 - (byFinger ? h * 0.75 : 0)]
      ghost.style.transform = `translate(${x - all.left}px, ${y - all.top}px)`
    }
    const mark = marks.current.get(finger)
    if (!mark) return
    const at = local(atX, atY)
    const { x, y } = spotOf(ground, at)
    const spot =
      tool === 'spade'
        ? plantUnder(at, false)
        : isOnSoil({ x, y }) && at.x > 0 && at.x < ground.w
          ? freeSpot(latest.current.plants, x, y)
          : null
    mark.style.opacity = spot ? '1' : '0'
    if (!spot) return
    const to = pointOf(ground, spot)
    mark.style.transform = `translate(${to.x}px, ${to.y}px) scale(${scaleAt(spot.y)})`
  }
  // What has just been taken is in her hand before it is seen for the first time.
  useLayoutEffect(() => {
    for (const [finger, press] of presses.current) if (press.held) follow(finger, press)
  })

  const take = (finger: number, press: Press) => {
    if (press.held || !press.tool) return
    press.held = true
    const hand: Hand = { finger, tool: press.tool }
    setHands((all) => [...all.filter((one) => one.finger !== finger), hand])
    if (press.tool === 'can') startPouring(press)
  }
  const release = (finger: number) => setHands((all) => all.filter((one) => one.finger !== finger))

  /** A tap in the garden that is not for what she has chosen. */
  const tap = (x: number, y: number) => {
    const at = local(x, y)
    const plant = plantUnder(at, true)
    const ripe = !!plant && isRipe(plant)
    // Beside something ripe an animal is meant only by a tap right on it.
    const guest = byId(show.guestAt(x, y, ripe ? 0 : undefined))
    if (guest) {
      const plays = play(guest)
      // Whoever sits on a ripe flower flies up, and the flower is picked all the same.
      if (!ripe || (plays && !('on' in guest.at))) return
    }
    if (plant) return touch(plant)
    if (latest.current.night && show.isNear('.gar-flies > i', x, y, scene.current)) return lightFlies()
    if (isOnSoil(spotOf(ground!, at))) {
      setWorm({ ...at, key: keyed() })
      sfx.burrow(3)
      once(GARDEN_SAYS.worm)
      if (!known.current.has('sow')) point('sow')
    } else {
      sfx.chime(8)
      show.sparks(at, 26, 5)
    }
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX: x, clientY: y } = event
    if (!ground || presses.current.has(finger)) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const target = event.target as HTMLElement
    const packet = target.closest<HTMLElement>('[data-tool]')
    // Sun, cloud, vase, basket and a friend look after themselves.
    if (!packet && (!target.closest('.gar-scene') || target.closest('.gar-own, .gar-sill'))) return
    unlockAudio()
    holdOn(event.currentTarget, finger)
    const press: Press = {
      x,
      y,
      atX: x,
      atY: y,
      touch: event.pointerType !== 'mouse',
      tool: packet ? (packet.dataset.tool as Tool) : armed,
      fromTray: !!packet,
      held: false,
    }
    presses.current.set(finger, press)
    if (packet) return
    const at = local(x, y)
    const under = plantUnder(at, true)
    // What is ripe is picked, whatever she holds: only the spade means something else.
    const means = press.tool !== 'spade' && !!under && isRipe(under)
    if (means || !press.tool || (isSeed(press.tool) && isTaken(latest.current.plants, spotOf(ground, at)))) {
      // With the can, the same finger may go on and water the others.
      if (press.tool !== 'can') press.tool = null
      tap(x, y)
    } else take(finger, press)
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const press = presses.current.get(event.pointerId)
    if (!press?.tool) return
    press.atX = event.clientX
    press.atY = event.clientY
    if (!press.held) {
      if (Math.hypot(press.atX - press.x, press.atY - press.y) < MOVED) return
      if (press.fromTray) {
        sfx.pop()
        if (armed !== press.tool) setArmed(null)
        if (isSeed(press.tool)) once(SEED_NAMES[press.tool])
      }
      take(event.pointerId, press)
    }
    follow(event.pointerId, press)
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, type, clientX, clientY } = event
    const press = presses.current.get(finger)
    if (!press) return
    presses.current.delete(finger)
    const whole = type !== 'pointercancel'
    if (whole) [press.atX, press.atY] = [clientX, clientY]
    const { tool, held, fromTray } = press
    if (!held) {
      if (whole && fromTray && tool) choose(tool)
      return
    }
    if (tool === 'can') {
      // A short tap still pours long enough to be seen.
      const tapped = whole && !fromTray && Math.hypot(clientX - press.x, clientY - press.y) < MOVED
      const stop = () => {
        clearInterval(press.pours)
        if (!presses.current.has(finger)) release(finger)
      }
      return tapped ? later(stop, POUR_MS) : stop()
    }
    release(finger)
    if (!whole) return
    const at = local(clientX, clientY)
    const spot = spotOf(ground!, at)
    const plant = tool === 'spade' && over(press) && plantUnder(at, false)
    if (plant) dig(plant)
    else if (isSeed(tool) && over(press) && isOnSoil(spot)) sow(tool, spot)
    // Anywhere else it goes back into the tray.
    else sfx.flip()
  }

  // ---------------------------------------------------------------- the keyboard

  const keys = useRef({ plant: (_id: number) => {}, guest: (_id: number) => {} })
  useEffect(() => {
    keys.current = {
      plant: (id) => {
        unlockAudio()
        const plant = latest.current.plants.find((one) => one.id === id)
        if (!plant) return
        if (armed === 'spade') return dig(plant)
        if (armed !== 'can' || isRipe(plant)) return touch(plant)
        drank.current.clear()
        pourAt(pointOf(ground!, plant))
      },
      guest: (id) => {
        unlockAudio()
        const guest = byId(id)
        if (guest) play(guest)
      },
    }
  })
  const onPlantKey = useCallback((id: number) => keys.current.plant(id), [])
  const onGuestKey = useCallback((id: number) => keys.current.guest(id), [])
  const onSoilKey = () => {
    unlockAudio()
    if (isSeed(armed)) sow(armed, { x: 0.08 + 0.84 * Math.random(), y: 0.1 + 0.8 * Math.random() })
    else point('sow')
  }

  // ---------------------------------------------------------------- the picture

  const { plants, night, tongue } = garden
  const swaying = useMemo(() => {
    const leafy = plants.filter(({ stage }) => stage >= 2).sort((a, b) => b.y - a.y)
    return new Set(leafy.slice(0, MOST_SWAY).map(({ id }) => id))
  }, [plants])
  const waiting = needs === null ? undefined : plants.find(({ id }) => id === needs)

  return (
    <div className="screen gar-screen">
      <GardenLight />
      <TopBar
        back
        onHome={onBack}
        prompt={GARDEN_SAYS.how}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          const deed = nextDeed(latest.current, NOTHING) ?? 'sow'
          void say(HINT_SAYS[deed], true)
          point(deed)
        }}
      >
        <div className="gar-acts">
          <button
            className="round-btn gar-tongue"
            onClick={() => {
              unlockAudio()
              sfx.flip()
              told.current.clear()
              change({ ...latest.current, tongue: nextTongue(tongue) })
              setWord(null)
            }}
            aria-label={`Things are called by their names in ${TONGUE_NAMES[tongue]}. Another language`}
          >
            <span lang={tongue}>{GREETINGS[tongue]}</span>
          </button>
          <button className="round-btn" onClick={undo} aria-label="Undo" disabled={!canTakeBack}>
            <Icon name="undo" />
          </button>
          <button
            className={`round-btn ${plants.length > 0 ? '' : 'gar-dim'} ${sure ? 'gar-sure' : ''}`}
            onClick={empty}
            aria-label={sure ? 'Yes, empty the garden' : 'Empty the garden'}
          >
            <img src={emojiUrl('broom')} alt="" draggable={false} />
          </button>
          <button className="round-btn" onClick={turnDay} aria-label={night ? 'Make it day' : 'Make it night'}>
            <Icon name={night ? 'sun' : 'moon'} />
          </button>
        </div>
      </TopBar>
      <div
        ref={place}
        className="gar-place"
        style={{ ['--p' as string]: `${(ground?.size ?? 80).toFixed(1)}px` }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <main ref={scene} className={`gar-scene ${night ? 'night' : ''}`}>
          {ground && (
            <>
              <i className="gar-stars" />
              {word && tongue !== 'en' && (
                <p key={word.en} className="gar-word" lang={tongue}>
                  {word[tongue]}
                  {tongue === 'zh' && <small>{pinyinFor(word)}</small>}
                </p>
              )}
              {rainbow !== null && (
                <span key={rainbow} className="gar-rainbow" style={{ height: `${ground.back}px` }}>
                  <RainbowArt />
                </span>
              )}
              <button
                className="gar-sun gar-own"
                onClick={night ? lightFlies : shine}
                aria-label={night ? 'The moon' : 'The sun'}
              >
                <span key={sunny} className={sunny === null ? '' : 'shines'}>
                  {night ? (
                    <MoonArt />
                  ) : (
                    <>
                      <SunRays />
                      <SunFace />
                    </>
                  )}
                </span>
              </button>
              <Land ground={ground} />
              <button
                className="gar-earth"
                aria-label="The soil"
                style={{ top: `${ground.back}px`, height: `${ground.front - ground.back}px` }}
                // A finger or a mouse is dealt with by the whole garden; this is for the keyboard.
                onClick={({ detail }) => detail === 0 && onSoilKey()}
              />
              <div ref={show.holdSoil} className="gar-damp" />
              {hands.map(
                ({ finger, tool }) =>
                  tool !== 'can' && (
                    <i
                      key={finger}
                      ref={(mark) => {
                        if (mark) marks.current.set(finger, mark)
                        else marks.current.delete(finger)
                      }}
                      className={`gar-mark ${tool === 'spade' ? 'spade' : ''}`}
                    />
                  ),
              )}
              <i className="gar-shade" />
              {sunny !== null && !night && <i key={sunny} className="gar-glow" />}
              <div className="gar-grows">
                {worm && <WormView key={worm.key} at={worm} ground={ground} />}
                {plants.map((plant) => (
                  <PlantView
                    key={plant.id}
                    plant={plant}
                    ground={ground}
                    night={night}
                    sways={swaying.has(plant.id)}
                    hold={show.holdPlant}
                    onKey={onPlantKey}
                  />
                ))}
                {guests.map((guest) => (
                  <GuestView
                    key={guest.id}
                    guest={guest}
                    garden={garden}
                    ground={ground}
                    eats={eater === guest.id}
                    hold={show.holdGuest}
                    arrive={show.arrive}
                    onKey={onGuestKey}
                  />
                ))}
              </div>
              {waiting && <NeedView plant={waiting} ground={ground} />}
              {night && <Fireflies bright={!!bright} />}
              <RainCloud ground={ground} onRain={onRain} />
              <Sill garden={garden} ground={ground} friend={friend} onStore={openStore} />
              {flights.map(({ key, pick, from, to, size }) => (
                <span
                  key={key}
                  className="gar-flight"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    ['--x0' as string]: `${from.x - size / 2}px`,
                    ['--y0' as string]: `${from.y - size / 2}px`,
                    ['--x1' as string]: `${to.x - size / 2}px`,
                    ['--y1' as string]: `${to.y - size * 0.8}px`,
                  }}
                  onAnimationEnd={() => setFlights((all) => all.filter((one) => one.key !== key))}
                >
                  <BloomArt {...pick} />
                </span>
              ))}
              <div ref={show.holdAir} className="gar-air" />
            </>
          )}
        </main>
        <Tray armed={armed} onKey={choose} />
        <div className="gar-hand">
          {hands.map(({ finger, tool }) => (
            <Ghost
              key={finger}
              tool={tool}
              hold={(ghost) => {
                if (ghost) ghosts.current.set(finger, ghost)
                else ghosts.current.delete(finger)
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
