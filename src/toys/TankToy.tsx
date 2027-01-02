/**
 * The Fish Tank. She makes a fish just as she likes it, and there it swims: it comes for food, looks at her finger on
 * the glass, and does a somersault when she taps it. Fish never get hungry or ill, and nothing happens to them while
 * she is away. When the tank is full, one of them may swim out to the sea.
 */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { MOST_FISH, nextName, surpriseFish, type Fish } from './fish'
import { FishArt } from './FishArt'
import { keepToy, loadToy } from './keep'
import { cleanTank, FIRST_PLACE, longOf, Shoal, THINGS, type Placed, type Tank, type Thing } from './tank'
import { ThingArt } from './TankThings'
import { opens, TRICKS, WIDTH } from './tricks'
import type { ToyProps } from './types'
import { inTheTank, TANK_SAYS, THING_NAMES } from './words'
import { Workshop } from './Workshop'
import '../styles/tank.css'
import { holdOn } from '../lib/hold'

export function TankToy({ onBack }: ToyProps) {
  const [tank, setTank] = useState<Tank>(() => {
    const was = cleanTank(loadToy('tank'))
    // The first thing to do with an empty tank is to make a fish for it.
    return was.fish.length > 0 || was.draft ? was : { ...was, draft: surpriseFish(Math.random, was.next, []) }
  })
  const [making, setMaking] = useState(tank.fish.length === 0)
  const [hello, setHello] = useState<Fish | null>(null)

  const keep = (next: Tank) => {
    setTank(next)
    keepToy('tank', next)
  }

  const { draft, fish } = tank
  if (making && draft)
    return (
      <Workshop
        fish={draft}
        known={fish.some(({ id }) => id === draft.id)}
        onChange={(next) => keep({ ...tank, draft: next })}
        onRename={() =>
          nextName(
            draft.name,
            fish.filter(({ id }) => id !== draft.id).map(({ name }) => name),
          )
        }
        onSurprise={() => ({
          ...surpriseFish(
            Math.random,
            draft.id,
            fish.map(({ name }) => name),
          ),
          name: draft.name,
        })}
        // What she has begun is still there when she comes back to it.
        onBack={() => (fish.length === 0 ? onBack() : setMaking(false))}
        onDone={() => {
          const known = fish.some(({ id }) => id === draft.id)
          setHello(known ? null : draft)
          keep({
            ...tank,
            fish: known ? fish.map((one) => (one.id === draft.id ? draft : one)) : [...fish, draft],
            next: Math.max(tank.next, draft.id + 1),
            draft: null,
          })
          setMaking(false)
        }}
      />
    )
  return (
    <Water
      tank={tank}
      hello={hello}
      onKeep={keep}
      onMake={(one) => {
        const taken = fish.map(({ name }) => name)
        // A new one that was begun and not finished waits for her; a fish from the tank is changed.
        const begun = draft && !fish.some(({ id }) => id === draft.id) ? draft : null
        keep({ ...tank, draft: one ?? begun ?? surpriseFish(Math.random, tank.next, taken) })
        setMaking(true)
      }}
      onBack={onBack}
    />
  )
}

/** A finger that stays longer than this calls the fish; a shorter tap is a pinch of food. */
const CALL_MS = 280
/** ...and one that has moved this far, in pixels, is drawing them along or moving something. */
const MOVED = 9
const MOST_BUBBLES = 40
/** A fish that she has tapped stays with her this long. */
const HELD_MS = 9000
/** Something that was opened closes again. */
const OPEN_MS = 2600

type WaterProps = {
  tank: Tank
  /** The fish that has just been made: it drops in, and is welcomed. */
  hello: Fish | null
  onKeep: (tank: Tank) => void
  /** To the workshop, with this fish or a new one. */
  onMake: (fish: Fish | null) => void
  onBack: () => void
}

function Water({ tank, hello, onKeep, onMake, onBack }: WaterProps) {
  const { fish, things, night } = tank
  const [chosen, setChosen] = useState<number | null>(null)
  const [asked, setAsked] = useState(false)
  const [leaving, setLeaving] = useState<Fish[]>([])
  const [shelf, setShelf] = useState(false)
  const [open, setOpen] = useState<Thing | null>(null)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const glass = useRef<HTMLElement>(null)
  const food = useRef<HTMLDivElement>(null)
  const air = useRef<HTMLDivElement>(null)
  const bodies = useRef(new Map<number, HTMLElement>())
  const shoal = useRef<Shoal | null>(null)
  const unit = useRef(1)
  const press = useRef<{
    pointer: number
    x: number
    y: number
    thing: Thing | null
    moved: boolean
    timer: ReturnType<typeof setTimeout> | undefined
  } | null>(null)

  /** The fish are put in, and the tank is measured, before anything is seen. */
  useLayoutEffect(() => {
    const box = glass.current!
    const measure = () => {
      const { width, height } = box.getBoundingClientRect()
      if (!width || !height) return
      unit.current = Math.min(width, height)
      box.style.setProperty('--u', `${unit.current / 100}px`)
      const [wide, high] = [width / unit.current, height / unit.current]
      if (shoal.current) shoal.current.resize(wide, high)
      else shoal.current = new Shoal(wide, high, Math.random)
    }
    measure()
    const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    watch?.observe(box)
    return () => watch?.disconnect()
  }, [])

  const [entering] = useState(hello?.id ?? null)
  useLayoutEffect(() => {
    const all = shoal.current
    if (!all) return
    const fresh = fish.find(({ id }) => id === entering)
    // The others are there already; the new one jumps in from above.
    if (all.swimmers.length === 0) all.keep(fish.filter((one) => one !== fresh))
    all.keep(fish, true)
  }, [fish, entering])

  useLayoutEffect(() => {
    if (shoal.current) shoal.current.pace = night ? 0.45 : 1
  }, [night])

  /** Bubbles rise from a place in the tank, given in shares of its width and height. */
  const bubblesAt = (x: number, y: number, many: number) => {
    const room = air.current
    if (!room || !('animate' in room)) return
    for (let i = 0; i < many && room.childElementCount < MOST_BUBBLES; i++) {
      const bubble = document.createElement('i')
      const size = 1.6 + Math.random() * 3.4
      bubble.style.width = bubble.style.height = `calc(var(--u) * ${size})`
      bubble.style.left = `${x * 100 + (Math.random() - 0.5) * 5}%`
      bubble.style.top = `${y * 100}%`
      room.append(bubble)
      const up = (y * room.clientHeight * (0.8 + Math.random() * 0.3)) | 0
      const sway = (Math.random() - 0.5) * 34
      const rise = bubble.animate(
        [
          { transform: 'scale(0.3)', opacity: 0 },
          { transform: `translate(${sway}px, ${-up * 0.35}px)`, opacity: 0.9, offset: 0.35 },
          { transform: `translate(${-sway}px, ${-up * 0.7}px)`, opacity: 0.8, offset: 0.7 },
          { transform: `translate(${sway / 2}px, ${-up}px) scale(1.15)`, opacity: 0 },
        ],
        { duration: 1500 + y * 2200 + Math.random() * 900, delay: i * 110, easing: 'linear', fill: 'both' },
      )
      rise.onfinish = rise.oncancel = () => bubble.remove()
    }
  }
  useMount(() => {
    if (!hello) {
      void say(TANK_SAYS.how)
      return
    }
    later(() => {
      sfx.splash()
      bubblesAt(0.5, 0.2, 9)
    }, 260)
    void say(`${TANK_SAYS.welcome}, ${hello.name}! ${inTheTank(fish.length)}`, true)
  })

  const bubbles = useRef(bubblesAt)
  useEffect(() => {
    bubbles.current = bubblesAt
  })

  /** Everything that moves, sixty times a second. */
  useEffect(() => {
    let frame = 0
    let last = 0
    let idle = 2
    const flakes = new Map<number, HTMLElement>()
    const slower = calm() ? 0.7 : 1
    const tick = (time: number) => {
      frame = requestAnimationFrame(tick)
      const all = shoal.current
      const box = food.current
      if (!all || !box) return
      const seconds = last ? (time - last) / 1000 : 0
      last = time
      const events = all.step(seconds * slower)
      const u = unit.current
      for (const one of all.swimmers) {
        const body = bodies.current.get(one.id)
        if (!body) continue
        const side = Math.sign(one.turn) * Math.max(0.12, Math.abs(one.turn))
        const tilt = Math.max(-28, Math.min(28, (one.vy / (Math.abs(one.vx) + 0.07)) * 34))
        const size = one.held ? 1.45 : 1
        body.style.transform = `translate(${one.x * u}px, ${one.y * u}px) scale(${side * size}, ${size}) rotate(${tilt}deg)`
        body.style.zIndex = one.held ? '2' : ''
        const tail = body.querySelector<SVGElement>('.tank-tail')
        if (tail)
          tail.style.transform = `scaleX(${(0.8 + 0.2 * Math.sin(one.wag)).toFixed(3)}) skewY(${(6 * Math.sin(one.wag * 0.5)).toFixed(2)}deg)`
      }
      for (const flake of all.flakes) {
        let bit = flakes.get(flake.id)
        if (!bit) {
          bit = document.createElement('i')
          box.append(bit)
          flakes.set(flake.id, bit)
        }
        bit.style.transform = `translate(${flake.x * u}px, ${flake.y * u}px) rotate(${flake.sway * 57 + flake.y * 300}deg)`
      }
      for (const [id, bit] of flakes) {
        if (all.flakes.some((flake) => flake.id === id)) continue
        bit.remove()
        flakes.delete(id)
      }
      for (const event of events) {
        if (event.is === 'gone') {
          setLeaving((list) => list.filter(({ id }) => id !== event.fish))
          continue
        }
        sfx.munch()
        bodies.current
          .get(event.fish)
          ?.firstElementChild?.animate?.(
            [{ transform: 'none' }, { transform: 'scale(1.14, 0.9)' }, { transform: 'none' }],
            {
              duration: 260,
            },
          )
      }
      // Now and then somebody breathes out.
      idle -= seconds
      if (idle <= 0) {
        idle = 2.5 + Math.random() * 4
        const one = all.swimmers[Math.floor(Math.random() * all.swimmers.length)]
        if (one && one.y > 0) bubbles.current((one.x + one.turn * one.long * 0.4) / all.wide, one.y / all.high, 1)
      }
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      flakes.forEach((bit) => bit.remove())
    }
  }, [])

  // ---------------------------------------------------------------- a finger on the glass

  const place = (event: PointerEvent) => {
    const box = glass.current!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top, w: box.width, h: box.height }
  }

  const letGo = () => {
    setChosen(null)
    setAsked(false)
    shoal.current?.hold(null)
  }

  const choose = (id: number) => {
    const one = fish.find((other) => other.id === id)
    const all = shoal.current
    if (!one || !all) return
    setChosen(id)
    setAsked(false)
    all.hold(id)
    sfx.bubbles()
    // A somersault, for joy.
    bodies.current.get(id)?.firstElementChild?.animate?.([{ transform: 'none' }, { transform: 'rotate(-360deg)' }], {
      duration: 900,
      easing: 'cubic-bezier(0.4, 0, 0.3, 1)',
    })
    const swimmer = all.swimmers.find((other) => other.id === id)
    if (swimmer) bubblesAt(swimmer.x / all.wide, swimmer.y / all.high, 5)
    void say(`${one.name}!`, true)
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    if (press.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-thing]')
    holdOn(event.currentTarget, event.pointerId)
    const { x, y } = place(event)
    press.current = {
      pointer: event.pointerId,
      x,
      y,
      thing: (target?.dataset.thing as Thing | undefined) ?? null,
      moved: false,
      timer: target
        ? undefined
        : setTimeout(() => {
            const all = shoal.current
            if (!press.current || !all) return
            press.current.moved = true
            all.finger = { x: press.current.x / unit.current, y: press.current.y / unit.current }
          }, CALL_MS),
    }
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const p = press.current
    if (!p || p.pointer !== event.pointerId) return
    const { x, y, w, h } = place(event)
    if (!p.moved && Math.hypot(x - p.x, y - p.y) < MOVED) return
    p.moved = true
    if (p.thing) {
      const id = p.thing
      const spot = { x: Math.min(0.97, Math.max(0.03, x / w)), y: Math.min(1, Math.max(0, (y / h - 0.76) / 0.2)) }
      onKeep({ ...tank, things: things.map((one) => (one.id === id ? { id, ...spot } : one)) })
      return
    }
    ;[p.x, p.y] = [x, y]
    if (shoal.current) shoal.current.finger = { x: x / unit.current, y: y / unit.current }
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const p = press.current
    if (!p || p.pointer !== event.pointerId) return
    press.current = null
    clearTimeout(p.timer)
    const all = shoal.current
    if (!all) return
    all.finger = null
    if (event.type === 'pointercancel') return
    if (p.moved) {
      if (p.thing) sfx.tap()
      return
    }
    const { x, y, w, h } = place(event)
    const under = all.at(x / unit.current, y / unit.current)
    if (under !== null) {
      if (under === chosen) letGo()
      else choose(under)
      return
    }
    if (chosen !== null) letGo()
    if (p.thing) {
      trick(p.thing)
      return
    }
    sfx.pop()
    all.feed(x / unit.current, y / unit.current)
    bubblesAt(x / w, y / h, 1)
  }

  const trick = (id: Thing) => {
    const { frames, ms, bubbles: many, sound } = TRICKS[id]
    const thing = glass.current?.querySelector<HTMLElement>(`[data-thing="${id}"]`)
    sound()
    thing?.firstElementChild?.animate?.(frames, { duration: ms, easing: 'ease-in-out' })
    if (thing && glass.current) {
      const [a, b] = [thing.getBoundingClientRect(), glass.current.getBoundingClientRect()]
      bubblesAt((a.left + a.width / 2 - b.left) / b.width, (a.top + a.height * 0.25 - b.top) / b.height, many)
    }
    if (!opens(id)) return
    setOpen(id)
    later(() => setOpen((now) => (now === id ? null : now)), OPEN_MS)
  }

  // ---------------------------------------------------------------- the buttons

  const chosenFish = fish.find(({ id }) => id === chosen)
  // Left alone, it swims off again.
  const release = useRef(letGo)
  useEffect(() => {
    release.current = letGo
  })
  useEffect(() => {
    if (chosen === null) return
    const timer = setTimeout(() => release.current(), HELD_MS)
    return () => clearTimeout(timer)
  }, [chosen, asked])

  const goodbye = () => {
    if (!chosenFish) return
    unlockAudio()
    if (!asked) {
      sfx.tap()
      setAsked(true)
      void say(chosenFish.body === 'axolotl' ? TANK_SAYS.lake : TANK_SAYS.sea, true)
      return
    }
    sfx.splash()
    void say(`${TANK_SAYS.bye}, ${chosenFish.name}!`, true)
    setLeaving((list) => [...list, chosenFish])
    letGo()
    shoal.current?.leave(chosenFish.id)
    onKeep({ ...tank, fish: fish.filter(({ id }) => id !== chosenFish.id) })
  }

  const another = () => {
    unlockAudio()
    if (fish.length >= MOST_FISH) {
      sfx.wrong()
      void say(TANK_SAYS.full, true)
      return
    }
    sfx.tap()
    onMake(null)
  }

  const putIn = (id: Thing) => {
    unlockAudio()
    if (things.some((one) => one.id === id)) {
      sfx.flip()
      onKeep({ ...tank, things: things.filter((one) => one.id !== id) })
      return
    }
    sfx.splash()
    onKeep({ ...tank, things: [...things, { id, ...FIRST_PLACE[id] }] })
    void say(THING_NAMES[id])
  }

  const shown = [...fish, ...leaving.filter(({ id }) => !fish.some((one) => one.id === id))]
  const standing = (front: boolean) =>
    things
      .filter(({ y }) => y >= 0.5 === front)
      .sort((a, b) => a.y - b.y)
      .map((one) => <Standing key={one.id} placed={one} open={open === one.id} />)

  return (
    <div className="screen tank-screen">
      <TopBar
        back
        onHome={onBack}
        prompt={shelf ? TANK_SAYS.things : TANK_SAYS.how}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(shelf ? TANK_SAYS.things : TANK_SAYS.how)
        }}
      >
        <div className="mirror-acts">
          <button
            className="round-btn"
            onClick={() => {
              unlockAudio()
              sfx.flip()
              onKeep({ ...tank, night: !night })
              void say(night ? TANK_SAYS.day : TANK_SAYS.night)
            }}
            aria-label={night ? 'Daytime' : 'Night-time'}
          >
            <Icon name={night ? 'sun' : 'moon'} />
          </button>
          <button
            className={`round-btn tank-shop ${shelf ? 'on' : ''}`}
            onClick={() => {
              unlockAudio()
              sfx.tap()
              setShelf(!shelf)
              if (!shelf) void say(TANK_SAYS.things)
            }}
            aria-label="Things for the tank"
            aria-pressed={shelf}
          >
            <img src={emojiUrl('castle')} alt="" draggable={false} />
          </button>
        </div>
      </TopBar>
      <div className="tank-frame">
        <main
          ref={glass}
          className={`tank ${night ? 'night' : ''}`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <i className="tank-ray" />
          <i className="tank-ray two" />
          <div className="tank-floor" />
          <div className="tank-things">{standing(false)}</div>
          <div className="tank-swim">
            {shown.map((one) => (
              <div
                key={one.id}
                ref={(body) => {
                  if (body) bodies.current.set(one.id, body)
                  else bodies.current.delete(one.id)
                }}
                className="tank-swimmer"
                style={{ width: `calc(var(--u) * ${(longOf(one.body, fish.length) * 126).toFixed(1)})` }}
              >
                <FishArt fish={one} />
              </div>
            ))}
          </div>
          <div className="tank-food" ref={food} />
          <div className="tank-things">{standing(true)}</div>
          <div className="tank-air" ref={air} />
          <div className="tank-dark">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </main>
        {chosenFish ? (
          <div className="tank-tag">
            <button className="tank-name" onClick={() => void say(`${chosenFish.name}!`)}>
              {chosenFish.name}
            </button>
            <button
              className="round-btn"
              onClick={() => {
                unlockAudio()
                sfx.tap()
                onMake(chosenFish)
              }}
              aria-label={`Change ${chosenFish.name}`}
            >
              <Icon name="brush" />
            </button>
            <button className={`round-btn ${asked ? 'asked' : ''}`} onClick={goodbye} aria-label="Out to the sea">
              <img src={emojiUrl('wave')} alt="" draggable={false} />
            </button>
          </div>
        ) : (
          !shelf && (
            <button className="tank-new" onClick={another} aria-label="A new fish">
              <Icon name="plus" />
              <img src={emojiUrl('fish')} alt="" draggable={false} />
            </button>
          )
        )}
      </div>
      {shelf && (
        <div className="tank-shelf" role="group" aria-label="Things for the tank">
          {THINGS.map((id) => {
            const there = things.some((one) => one.id === id)
            return (
              <button
                key={id}
                className={`tank-pick ${there ? 'on' : ''}`}
                onClick={() => putIn(id)}
                aria-label={THING_NAMES[id]}
                aria-pressed={there}
              >
                <ThingArt id={id} />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Standing({ placed: { id, x, y }, open }: { placed: Placed; open: boolean }) {
  return (
    <div
      className={`tank-thing is-${id}`}
      data-thing={id}
      style={{
        left: `${(x * 100).toFixed(2)}%`,
        top: `${(78 + y * 19).toFixed(2)}%`,
        width: `calc(var(--u) * ${(WIDTH[id] * (0.82 + 0.26 * y)).toFixed(2)})`,
      }}
    >
      <span>
        <ThingArt id={id} open={open} />
      </span>
    </div>
  )
}
