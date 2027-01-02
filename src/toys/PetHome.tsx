/**
 * What she does with her pet, in five places: the ball in the garden, tricks, food, a bath and its bed. Where the ball
 * is, how dirty it is and what it eats is worked out in `pet.ts`.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { emojiUrl } from '../data/emoji'
import { calm, useAlive, useLater } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { PetArt } from './PetArt'
import {
  BallArt,
  BallParts,
  BowlArt,
  CareArt,
  CushionArt,
  FoodArt,
  LampArt,
  PlaceIcon,
  PuddleArt,
  Room,
  TubArt,
} from './PetPlaces'
import {
  CARES,
  Fetch,
  FOODS,
  FULL,
  likes,
  MUD_AT,
  nextWish,
  PLACES,
  scaleAt,
  showOf,
  TRICK_MS,
  TRICKS,
  Wash,
  type Care,
  type Food,
  type Kept,
  type Place,
  type Trick,
  type Wish,
} from './pet'
import type { Face, Pose } from './petlook'
import { gladOf, lullaby, LULLABY_MS, voiceOf } from './petsounds'
import { COUNTS, FOOD_SAYS, noThanks, PET_FACTS, PET_SAYS, PET_TOY_SAYS, TRICK_SAYS, WISH_SAYS } from './petwords'
import type { Said } from './tongues'
import { holdOn } from '../lib/hold'

/** The lawn in the picture: its far end and its near end, as parts of the height. */
const FAR = 0.56
const DEEP = 0.38
const groundAt = (y: number) => FAR + DEEP * y
const PLACE_NAMES: Record<Place, string> = {
  garden: 'Play with the ball',
  tricks: 'Tricks',
  kitchen: 'Food',
  bath: 'The bath',
  bed: 'Its bed',
}
/** Between her word and what it does. */
const HEARS_MS = 520
const RUB_PX = 9

type Props = {
  kept: Kept
  wash: Wash
  wish: Wish | null
  /** Says something in the language she has chosen, or in English where it is a whole sentence. */
  speak: (what: Said) => Promise<boolean>
  say: (text: string, soft?: boolean) => Promise<boolean>
  onPlace: (place: Place) => void
  onWish: (wish: Wish | null) => void
  onChoose: () => void
}

export function PetHome({ kept, wash, wish, speak, say, onPlace, onWish, onChoose }: Props) {
  const { pet, tongue } = kept
  const look = kept.looks[pet]
  const [place, setPlace] = useState<Place>('garden')
  const [pose, setPose] = useState<Pose>('sit')
  const [face, setFace] = useState<Face>('glad')
  const [busy, setBusy] = useState(false)
  const [guide, setGuide] = useState(() => needsGuide('pet'))
  const [hearts, setHearts] = useState<readonly { id: number; x: number; y: number }[]>([])

  const [game] = useState(() => new Fetch())
  const [holds, setHolds] = useState(false)
  const [count, setCount] = useState(0)

  const [bath, setBath] = useState(() => ({
    mud: [...wash.mud],
    foam: [...wash.foam],
    wet: wash.wet,
    needs: wash.needs,
  }))
  const [care, setCare] = useState<Care | null>(null)
  const [fluffy, setFluffy] = useState(0)

  const [bowl, setBowl] = useState<{ food: Food; left: number } | null>(null)
  const [dark, setDark] = useState(false)
  const [singing, setSinging] = useState(false)

  const later = useLater()
  const alive = useAlive()
  const stage = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLElement>(null)
  const mover = useRef<HTMLButtonElement>(null)
  const hopper = useRef<HTMLSpanElement>(null)
  const ball = useRef<HTMLButtonElement>(null)
  const shade = useRef<HTMLElement>(null)
  const tool = useRef<HTMLElement>(null)
  const s = useRef({
    place: 'garden' as Place,
    turn: 0,
    frame: 0,
    last: 0,
    grab: null as null | {
      id: number
      what: 'ball' | 'lawn' | 'pet' | 'care'
      x: number
      y: number
      moved: boolean
      trail: [number, number, number][]
      rubbed: number
    },
    stroked: 0,
    rubs: 0,
    heart: 0,
    noise: 0,
    told: new Set<string>(),
    done: [] as Trick[],
    wanted: 0,
    lastWish: null as Wish | null,
    eaten: 0,
    sing: null as null | (() => void),
    asleep: false,
  })

  // ---------------------------------------------------------------- talking and feeling

  const once = (what: string, text: string) => {
    if (s.current.told.has(what) || tongue !== 'en') return
    s.current.told.add(what)
    void say(text, true)
  }
  /** For so long it does this, and then it sits again, unless it has begun something else. */
  const act = (next: Pose, feels: Face, ms: number, after?: () => void) => {
    const mine = ++s.current.turn
    setPose(next)
    setFace(feels)
    later(() => {
      if (s.current.turn !== mine) return
      setPose('sit')
      setFace('glad')
      after?.()
    }, ms)
  }
  const deed = (what: Wish) => {
    if (wish !== what) return
    if (what === 'fetch' && ++s.current.wanted < 3) return
    if (what === 'feed' && ++s.current.wanted < 2) return
    onWish(null)
    later(() => {
      sfx.star()
      void say(PET_TOY_SAYS.done, true)
    }, 900)
  }
  const love = (x: number, y: number) => {
    const id = ++s.current.heart
    setHearts((all) => [...all.slice(-9), { id, x, y }])
    later(() => setHearts((all) => all.filter((one) => one.id !== id)), 1100)
  }

  // ---------------------------------------------------------------- the ball

  const draw = useCallback(() => {
    const box = scene.current
    if (!box || s.current.place !== 'garden') return
    const [w, h] = [box.clientWidth, box.clientHeight]
    const { pet: at, ball: thing, phase } = game
    const still = calm()
    if (mover.current) {
      mover.current.style.transform = `translate(${at.x * w}px, ${groundAt(at.y) * h}px) translate(-50%, -100%) scale(${scaleAt(at.y).toFixed(3)})`
      mover.current.style.zIndex = `${10 + Math.round(at.y * 50)}`
    }
    if (hopper.current) {
      const hop = phase === 'waits' || still ? 0 : Math.abs(Math.sin(game.steps * 21))
      const lean = phase === 'waits' ? 0 : game.face * 7
      hopper.current.style.transform = `translateY(${(-hop * 16).toFixed(1)}%) rotate(${lean}deg) scale(${(1 + (0.5 - hop) * 0.05 * (phase === 'waits' ? 0 : 1)).toFixed(3)}, ${(1 - (0.5 - hop) * 0.07 * (phase === 'waits' ? 0 : 1)).toFixed(3)})`
    }
    if (ball.current) {
      const size = scaleAt(thing.y)
      ball.current.style.transform = `translate(${thing.x * w}px, ${groundAt(thing.y) * h - thing.z * h}px) translate(-50%, -100%) scale(${size.toFixed(3)}) rotate(${Math.round(thing.x * 900)}deg)`
      ball.current.style.zIndex = `${11 + Math.round(thing.y * 50)}`
    }
    if (shade.current)
      shade.current.style.transform = `translate(${thing.x * w}px, ${groundAt(thing.y) * h}px) translate(-50%, -60%) scale(${(scaleAt(thing.y) * (1 - Math.min(0.5, thing.z))).toFixed(3)})`
  }, [game])

  const rinse = () => setBath({ mud: [...wash.mud], foam: [...wash.foam], wet: wash.wet, needs: wash.needs })

  /** It is back, and the ball lies there again. */
  const back = (muddied: boolean) => {
    setHolds(false)
    setPose('sit')
    setFace('glad')
    const n = count >= COUNTS.length ? 1 : count + 1
    setCount(n)
    voiceOf[pet]()
    later(() => {
      if (!alive()) return
      void speak(COUNTS[n - 1]).then((ended) => {
        if (!ended || !alive()) return
        if (muddied) void speak(PET_SAYS.dirty)
        else if (n === COUNTS.length) void say(PET_TOY_SAYS.ten, true)
        else if (n === 2)
          once('glad', pet === 'bunny' ? PET_FACTS.hop : pet === 'puppy' ? PET_FACTS.wag : PET_FACTS.purr)
      })
    }, 320)
    deed('fetch')
    if (muddied) deed('mud')
  }

  const live = useRef({ back })
  useEffect(() => {
    live.current = { back }
  })

  const play = () => {
    const mine = s.current
    let muddied = false
    mine.last = 0
    cancelAnimationFrame(mine.frame)
    const tick = (time: number) => {
      const dt = mine.last ? Math.min(0.06, (time - mine.last) / 1000) : 0
      mine.last = time
      for (const event of game.step(dt)) {
        if (event === 'bounce') sfx.boing()
        else if (event === 'splash') sfx.splash()
        else if (event === 'caught') {
          sfx.pop()
          setHolds(true)
        } else if (event === 'muddy') {
          sfx.splash()
          wash.dirty(Math.random)
          muddied = true
          rinse()
        } else live.current.back(muddied)
      }
      draw()
      if (game.phase !== 'waits' && mine.place === 'garden') mine.frame = requestAnimationFrame(tick)
    }
    mine.frame = requestAnimationFrame(tick)
  }
  const guided = () => {
    if (!guide) return
    markGuided('pet')
    setGuide(false)
  }
  const throwTo = (x: number, y: number) => {
    if (!game.throwTo(x, y)) return
    guided()
    s.current.turn++
    sfx.fling()
    setPose('walk')
    setFace('wow')
    play()
  }
  const throwAnywhere = () => throwTo(0.1 + Math.random() * 0.8, Math.random() * 0.9)

  useEffect(() => {
    const box = scene.current
    const mine = s.current
    draw()
    const watch = typeof ResizeObserver === 'function' && box ? new ResizeObserver(draw) : null
    if (box) watch?.observe(box)
    return () => {
      watch?.disconnect()
      cancelAnimationFrame(mine.frame)
    }
  }, [draw, place])
  // The ball is there again after it was in its mouth: it has to be put where it lies, before anybody sees it.
  useLayoutEffect(draw, [draw, holds])
  useEffect(() => {
    const mine = s.current
    return () => mine.sing?.()
  }, [])

  // ---------------------------------------------------------------- her finger

  /** Where it is in the scene, as parts of its width and height. */
  const inScene = (event: PointerEvent): [number, number] => {
    const box = scene.current!.getBoundingClientRect()
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]
  }
  const onLawn = (x: number, y: number): [number, number] => [x, (y - FAR) / DEEP]
  /** Where it is in the drawing of the pet. */
  const onPet = (event: PointerEvent): [number, number] => {
    const box = mover.current!.querySelector('svg')!.getBoundingClientRect()
    return [((event.clientX - box.left) / box.width) * 200, ((event.clientY - box.top) / box.height) * 204]
  }

  const lead = (event: PointerEvent) => {
    const box = scene.current!.getBoundingClientRect()
    if (tool.current)
      tool.current.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top}px) translate(-50%, -50%)`
  }
  const rub = (event: PointerEvent, with_: Care) => {
    const [x, y] = onPet(event)
    const before = wash.muddy
    const did = wash.rub(with_, x, y, Math.random)
    if (!did) return
    if (event.timeStamp - s.current.noise > (with_ === 'shower' ? 420 : 190)) {
      s.current.noise = event.timeStamp
      if (with_ === 'soap') sfx.brushing(0.7)
      else if (with_ === 'shower') sfx.rain()
      else sfx.rustle()
    }
    if (did === 'foamy first') once('rinse', PET_TOY_SAYS.rinse)
    else if (did === 'not wet') once('dry', PET_TOY_SAYS.dry)
    else if (did === 'fluffy') {
      setCare(null)
      setFluffy((n) => n + 1)
      sfx.splash()
      act('shake', 'cosy', 1300, () => {
        sfx.win()
        void speak(PET_SAYS.clean).then((ended) => ended && alive() && once('shake', PET_FACTS.shake))
      })
      deed('bath')
    }
    if (before && !wash.muddy) sfx.tinkle(6)
    rinse()
  }

  const stroke = (event: PointerEvent, far: number) => {
    const mine = s.current
    mine.stroked += far
    if (mine.stroked < 46) return
    mine.stroked = 0
    const [x, y] = inScene(event)
    love(x, y)
    if (event.timeStamp - mine.noise > 900) {
      mine.noise = event.timeStamp
      gladOf[pet]()
    }
    if (!mine.asleep && pose === 'sit') act('sit', 'cosy', 900)
    if (++mine.rubs % 7 === 0) {
      void speak(PET_SAYS.love)
      deed('stroke')
    }
  }

  const poke = () => {
    unlockAudio()
    const box = scene.current!.getBoundingClientRect()
    const own = mover.current!.getBoundingClientRect()
    love((own.left + own.width / 2 - box.left) / box.width, (own.top - box.top) / box.height + 0.06)
    if (s.current.asleep) {
      sfx.snore()
      void say(PET_TOY_SAYS.sleeps, true)
    } else {
      voiceOf[pet]()
      if (pose === 'sit' && !busy) act('speak', 'wow', 520)
    }
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    if ((event.pointerType === 'mouse' && event.button !== 0) || s.current.grab) return
    unlockAudio()
    const at = event.target as Element
    const careful = at.closest<HTMLElement>('[data-care]')?.dataset.care as Care | undefined
    const what = careful
      ? 'care'
      : at.closest('.pet-ball')
        ? 'ball'
        : at.closest('.pet-mover')
          ? place === 'bath' && care
            ? 'care'
            : 'pet'
          : at.closest('button') || !at.closest('.pet-scene')
            ? null
            : place === 'garden'
              ? 'lawn'
              : place === 'bath' && care
                ? 'care'
                : null
    if (!what) return
    if (careful && careful !== care) {
      setCare(careful)
      void speak(PET_SAYS[careful])
    }
    const [x, y] = inScene(event)
    s.current.grab = {
      id: event.pointerId,
      what,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      trail: [[x, y, event.timeStamp]],
      rubbed: 0,
    }
    holdOn(stage.current, event.pointerId)
    if (what === 'care') {
      lead(event)
      if (!careful && care) rub(event, care)
    }
  }
  const move = (event: PointerEvent) => {
    const { grab } = s.current
    if (!grab || grab.id !== event.pointerId) return
    const [x, y] = inScene(event)
    const far = Math.hypot(event.clientX - grab.x, event.clientY - grab.y)
    if (!grab.moved && far < RUB_PX) return
    grab.moved = true
    grab.trail = [...grab.trail.slice(-5), [x, y, event.timeStamp]]
    if (grab.what === 'ball') {
      game.hold(...onLawn(x, y))
      draw()
    } else if (grab.what === 'care') {
      lead(event)
      if (far >= RUB_PX && care) {
        ;[grab.x, grab.y] = [event.clientX, event.clientY]
        rub(event, care)
      }
    } else if (grab.what === 'pet') {
      ;[grab.x, grab.y] = [event.clientX, event.clientY]
      stroke(event, far)
    }
  }
  const up = (event: PointerEvent) => {
    const { grab } = s.current
    if (!grab || grab.id !== event.pointerId) return
    s.current.grab = null
    const [x, y] = inScene(event)
    if (grab.what === 'ball') {
      if (!grab.moved) return throwAnywhere()
      // As fast as her finger went, so far it flies.
      const [fromX, fromY, since] = grab.trail[0]
      const seconds = Math.max(0.03, (event.timeStamp - since) / 1000)
      const reach = Math.min(0.34, seconds > 0.4 ? 0 : 0.2)
      const [lx, ly] = onLawn(x + ((x - fromX) / seconds) * reach, y + ((y - fromY) / seconds) * reach)
      throwTo(lx, ly)
    } else if (grab.what === 'lawn') {
      if (!grab.moved) throwTo(...onLawn(x, y))
    } else if (grab.what === 'pet' && !grab.moved) poke()
  }

  // ---------------------------------------------------------------- tricks, food, and its bed

  const does = (trick: Trick) => {
    if (trick === 'speak') voiceOf[pet]()
    else if (trick === 'jump') sfx.boing()
    else if (trick === 'spin' || trick === 'roll') sfx.whoosh()
    else if (trick === 'up') sfx.whee(0.4)
    else sfx.hop(trick === 'paw' ? 4 : 1)
    act(trick, trick === 'paw' || trick === 'down' || trick === 'sit' ? 'glad' : 'wow', TRICK_MS[trick])
  }
  const ask = (trick: Trick) => {
    unlockAudio()
    if (busy) return
    setBusy(true)
    void speak(TRICK_SAYS[trick])
    later(() => does(trick), HEARS_MS)
    later(() => setBusy(false), HEARS_MS + TRICK_MS[trick] * 0.7)
    const mine = s.current
    mine.done = [...mine.done.slice(-11), trick]
    if (trick === 'roll' || trick === 'paw' || trick === 'speak') deed(trick)
    else if (mine.done.length % 4 === 0) later(() => alive() && void speak(PET_SAYS.good), HEARS_MS + TRICK_MS[trick])
  }
  const show = async () => {
    unlockAudio()
    if (busy) return
    setBusy(true)
    sfx.drums()
    const mine = ++s.current.turn
    const going = () => alive() && s.current.place === 'tricks' && mine <= s.current.turn
    const wait = (ms: number) => new Promise<void>((done) => later(done, ms))
    await say(PET_TOY_SAYS.show, true)
    await wait(300)
    for (const trick of showOf(s.current.done)) {
      if (!going()) break
      void speak(TRICK_SAYS[trick])
      await wait(HEARS_MS)
      if (!going()) break
      does(trick)
      await wait(TRICK_MS[trick] + 200)
    }
    if (going()) {
      sfx.win()
      for (let i = 0; i < 6; i++) love(0.2 + 0.12 * i, 0.3 + 0.1 * (i % 2))
      act('up', 'cosy', 1500)
      void say(PET_TOY_SAYS.bravo, true)
      deed('show')
    }
    setBusy(false)
  }

  const feed = (food: Food) => {
    unlockAudio()
    if (busy) return
    const mine = s.current
    setBusy(true)
    sfx.plop()
    const isFull = mine.eaten >= FULL
    const good = likes(pet, food) && !isFull
    setBowl({ food, left: 1 })
    void speak(FOOD_SAYS[food])
    const wet = food === 'water'
    if (good) {
      later(() => act('eat', 'eats', 1700), 620)
      for (const n of [1, 2, 3])
        later(
          () => {
            if (wet) sfx.bubble()
            else sfx.munch()
            setBowl((now) => now && { ...now, left: 1 - n / 3 })
          },
          500 + n * 480,
        )
      mine.eaten++
      later(() => {
        setBusy(false)
        setBowl(null)
        void speak(PET_SAYS.yum)
        love(0.5, 0.42)
      }, 2420)
      deed('feed')
    } else {
      later(() => {
        sfx.boop()
        act('no', 'no', 1000)
        void say(isFull ? PET_TOY_SAYS.full : noThanks(pet, food), true)
      }, 1100)
      later(() => {
        setBusy(false)
        setBowl(null)
      }, 2300)
    }
  }

  const hushSong = () => {
    s.current.sing?.()
    s.current.sing = null
    setSinging(false)
  }
  const lamp = () => {
    unlockAudio()
    sfx.tap()
    const mine = s.current
    const turn = ++mine.turn
    if (mine.asleep || dark) {
      mine.asleep = false
      setDark(false)
      hushSong()
      act('up', 'cosy', 1300)
      void speak(PET_SAYS.morning)
      return
    }
    setDark(true)
    setFace('eats')
    void speak(PET_SAYS.night)
    later(() => {
      if (mine.turn !== turn) return
      setPose('down')
      setFace('cosy')
    }, 1100)
    later(() => {
      if (mine.turn !== turn) return
      mine.asleep = true
      setPose('sleep')
      setFace('asleep')
      sfx.snore()
      deed('sleep')
      later(() => mine.asleep && wish !== 'sleep' && once('sleep', PET_FACTS.sleep[pet]), 1500)
    }, 2200)
  }
  const sing = () => {
    unlockAudio()
    if (singing) return hushSong()
    setSinging(true)
    s.current.sing = lullaby()
    later(() => setSinging(false), LULLABY_MS)
  }

  // ---------------------------------------------------------------- where it is

  const goTo = (next: Place) => {
    unlockAudio()
    if (next === place) return
    sfx.flip()
    const mine = s.current
    cancelAnimationFrame(mine.frame)
    hushSong()
    Object.assign(game, new Fetch())
    Object.assign(mine, { place: next, asleep: false, eaten: 0, grab: null })
    mine.turn++
    for (const part of [mover.current, hopper.current]) part?.removeAttribute('style')
    setPlace(next)
    setPose('sit')
    setFace('glad')
    setBusy(false)
    setHolds(false)
    setDark(false)
    setBowl(null)
    setCare(null)
    setCount(0)
    onPlace(next)
  }
  const idea = () => {
    unlockAudio()
    sfx.tap()
    guided()
    const next = nextWish(Math.random, s.current.lastWish, wash.muddy)
    Object.assign(s.current, { lastWish: next, wanted: 0 })
    onWish(next)
    void say(WISH_SAYS[next], true)
  }

  const held = useMemo(() => (holds ? <BallParts pet={pet} /> : undefined), [holds, pet])
  const words = (said: Said) => <span lang={tongue}>{said[tongue].replace(/[!！.]/g, '')}</span>

  return (
    <div
      ref={stage}
      className={`pet-stage at-${place} ${dark ? 'is-dark' : ''}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <main ref={scene} className="pet-scene">
        <div className="pet-room">
          <Room place={place} pet={pet} />
        </div>
        {place === 'garden' && (
          <span
            className="pet-puddle"
            style={{
              left: `${MUD_AT.x * 100}%`,
              top: `${groundAt(MUD_AT.y) * 100}%`,
              width: `${MUD_AT.wide * 200}%`,
              height: `${MUD_AT.deep * DEEP * 200}%`,
            }}
          >
            <PuddleArt />
          </span>
        )}
        {place === 'bed' && (
          <>
            <button className="pet-lamp" onClick={lamp} aria-label={dark ? 'Turn on the light' : 'Turn off the light'}>
              <LampArt on={!dark} />
            </button>
            <span className="pet-cushion">
              <CushionArt pet={pet} />
            </span>
          </>
        )}
        {place === 'bed' && <i className="pet-night" />}
        {place === 'garden' && <i ref={shade} className="pet-shade" />}
        <button
          ref={mover}
          className={`pet-mover ${fluffy && place === 'bath' && !bath.wet ? 'is-fluffy' : ''}`}
          onClick={(event) => event.detail === 0 && poke()}
          aria-label={look.name}
        >
          <span ref={hopper} className="pet-hopper">
            <PetArt pet={pet} coat={look.coat} extra={look.extra} pose={pose} face={face} mud={bath.mud} holds={held} />
            {(bath.foam.length > 0 || bath.wet > 0.02) && (
              <svg className="pet-foam" viewBox="0 0 200 204" aria-hidden="true">
                {bath.foam.map(({ id, x, y, r }) => (
                  <g key={id}>
                    <circle cx={x} cy={y} r={r} fill="#fff" stroke="#b9def0" strokeWidth={1.6} />
                    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.24} fill="#d8f1ff" />
                  </g>
                ))}
                {WET.map(([x, y], i) => (
                  <path
                    key={x}
                    d={`M${x} ${y}q5 8 0 11q-5 -3 0 -11Z`}
                    fill="#58b9ee"
                    opacity={bath.wet > i / WET.length ? 0.9 : 0}
                  />
                ))}
              </svg>
            )}
            {dark && pose === 'sleep' && (
              <span className="pet-zzz" aria-hidden="true">
                <b>z</b>
                <b>z</b>
                <b>z</b>
              </span>
            )}
          </span>
        </button>
        {place === 'garden' && !holds && (
          <button
            ref={ball}
            className="pet-ball"
            onClick={(event) => event.detail === 0 && throwAnywhere()}
            aria-label="The ball"
          >
            <BallArt pet={pet} />
            {guide && <Hand className="pet-hand" />}
          </button>
        )}
        {place === 'bath' && (
          <span className="pet-tub">
            <TubArt />
          </span>
        )}
        {place === 'kitchen' && (
          <span className="pet-bowl">
            <BowlArt pet={pet} food={bowl?.food ?? null} left={bowl?.left ?? 0} />
          </span>
        )}
        {place === 'bath' && care && (
          <i ref={tool} className={`pet-tool is-${care}`}>
            <CareArt care={care} />
          </i>
        )}
        {hearts.map(({ id, x, y }) => (
          <img
            key={id}
            className="pet-heart"
            src={emojiUrl('heart')}
            alt=""
            style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
          />
        ))}
        {fluffy > 0 && place === 'bath' && pose !== 'shake' && !bath.wet && (
          <span key={fluffy} className="pet-shine" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} />
            ))}
          </span>
        )}
        <button className="pet-corner is-look" onClick={onChoose} aria-label="Another pet, or another look">
          <Icon name="brush" />
        </button>
        <button className={`pet-corner is-idea ${wish ? 'on' : ''}`} onClick={idea} aria-label="An idea">
          <img src={emojiUrl('bulb')} alt="" draggable={false} />
        </button>
        {place === 'tricks' && (
          <button className="pet-show" onClick={() => void show()} disabled={busy} aria-label="The big show">
            <img src={emojiUrl('drum')} alt="" draggable={false} />
          </button>
        )}
      </main>

      <div className="pet-tray">
        {place === 'garden' && (
          <ol className="pet-count" aria-label={`Caught ${count} times`}>
            {COUNTS.map((_, i) => (
              <li key={i} className={i < count ? 'on' : ''}>
                <PawPrint />
              </li>
            ))}
          </ol>
        )}
        {place === 'tricks' &&
          TRICKS.map((trick) => (
            <button
              key={trick}
              className="pet-card"
              onClick={() => ask(trick)}
              disabled={busy}
              aria-label={TRICK_SAYS[trick].en}
            >
              <PetArt pet={pet} coat={look.coat} pose={trick} face={trick === 'speak' ? 'wow' : 'glad'} still />
              {trick === 'roll' || trick === 'spin' || trick === 'jump' ? <Arrow trick={trick} /> : null}
              {words(TRICK_SAYS[trick])}
            </button>
          ))}
        {place === 'kitchen' &&
          FOODS.map((food) => (
            <button
              key={food}
              className="pet-card is-food"
              onClick={() => feed(food)}
              disabled={busy}
              aria-label={FOOD_SAYS[food].en}
            >
              <FoodArt food={food} />
            </button>
          ))}
        {place === 'bath' &&
          CARES.map((one) => (
            <button
              key={one}
              className={`pet-card is-care ${care === one ? 'on' : ''} ${bath.needs === one && care !== one ? 'is-next' : ''}`}
              data-care={one}
              onClick={(event) => {
                if (event.detail === 0) setCare(one)
              }}
              aria-label={PET_SAYS[one].en}
              aria-pressed={care === one}
            >
              <CareArt care={one} />
              {words(PET_SAYS[one])}
            </button>
          ))}
        {place === 'bed' && (
          <>
            <button className="pet-card is-care" onClick={lamp} aria-label={dark ? 'Wake it up' : 'Good night'}>
              <Icon name={dark ? 'sun' : 'moon'} />
              {words(dark ? PET_SAYS.morning : PET_SAYS.night)}
            </button>
            <button
              className={`pet-card is-care ${singing ? 'on' : ''}`}
              onClick={sing}
              aria-label="A lullaby"
              aria-pressed={singing}
            >
              <Icon name="music" />
            </button>
          </>
        )}
      </div>

      <nav className="pet-places">
        {PLACES.map((one) => (
          <button
            key={one}
            className={one === place ? 'on' : ''}
            onClick={() => goTo(one)}
            aria-label={PLACE_NAMES[one]}
            aria-pressed={one === place}
          >
            <PlaceIcon place={one} pet={pet} />
          </button>
        ))}
      </nav>
    </div>
  )
}

/** Where the drops hang when it is wet. */
const WET = [
  [52, 92],
  [148, 96],
  [70, 128],
  [132, 132],
  [60, 166],
  [140, 168],
  [88, 118],
  [112, 176],
] as const

const PawPrint = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M20 18C28 18 33 26 31 31C29 36 24 33 20 33C16 33 11 36 9 31C7 26 12 18 20 18Z" />
    <ellipse cx={8} cy={17} rx={4} ry={5.4} />
    <ellipse cx={32} cy={17} rx={4} ry={5.4} />
    <ellipse cx={15} cy={9} rx={4} ry={5.6} />
    <ellipse cx={25} cy={9} rx={4} ry={5.6} />
  </svg>
)

const Arrow = ({ trick }: { trick: 'roll' | 'spin' | 'jump' }) => (
  <svg className="pet-arrow" viewBox="0 0 40 40" aria-hidden="true">
    <path
      d={
        trick === 'jump'
          ? 'M20 34V8M9 18L20 7L31 18'
          : trick === 'roll'
            ? 'M32 24A13 13 0 1 1 31 13M33 4V14H23'
            : 'M31 12C22 5 6 10 6 20C6 30 24 35 33 27M33 27L24 24M33 27L31 36'
      }
    />
  </svg>
)
