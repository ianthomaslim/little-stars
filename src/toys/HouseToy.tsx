/**
 * The Little House. She puts her friends wherever she likes: into bed, into the bathtub, on the swing. Things do what
 * they do at home when she taps them. Now and then somebody has a small wish, which she may grant or not. At night
 * the lamps go out one by one, and when everybody is asleep, that is a good end.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Figure } from '../books/Figure'
import { boxOf, type Who } from '../books/people'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle, useSay } from '../lib/talk'
import { loadWall } from '../paint/wall'
import { notesOf, SONGS, strike } from './band'
import { RoofArt, type PieceState } from './HouseArt'
import { HouseRoom, type Act, type Acts } from './HouseRoom'
import {
  allAsleep,
  cleanHouse,
  COLD,
  FRIENDS,
  HOT,
  landing,
  makeWish,
  MOST,
  nextClothes,
  ON_TABLE,
  onFloor,
  PIECES,
  ROOMS,
  TALL,
  WALLS,
  whoIsIn,
  type Food,
  type House,
  type PieceId,
  type Room,
  type Spot,
  type Wish,
} from './house'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import { friendName, HOUSE_SAYS, isThere, movesIn, PIECE_NAMES, WISH_SAYS } from './words'
import '../styles/house.css'
import { holdOn } from '../lib/hold'

/** A finger that moves less than this has only tapped. */
const MOVED = 7
/** Whoever is in her hand is above the finger, so that it does not cover them: in units. */
const ABOVE = 17
const WISH_MS = 9000
/** A wish that is not granted is forgotten. */
const FORGOTTEN_MS = 24_000
/** After so many wishes in one visit they all have what they want. */
const MOST_WISHES = 6
const SONG_IDS = ['lamb', 'bridge', 'joy', 'tigers', 'jasmine', 'twinkle']

type Hold = { kind: 'friend'; who: Who } | { kind: 'food'; at: number }
type Press = { pointer: number; x: number; y: number; target: HTMLElement | null; hold: Hold | null; lift: number }

const now = () => {
  const date = new Date()
  return { hours: date.getHours(), minutes: date.getMinutes() }
}

export function HouseToy({ onBack }: ToyProps) {
  const [house, setHouse] = useState<House>(() => cleanHouse(loadToy('house')))
  const [held, setHeld] = useState<Hold | null>(null)
  const [acts, setActs] = useState<Acts>({})
  const [states, setStates] = useState<Partial<Record<PieceId, PieceState>>>({})
  const [wish, setWish] = useState<{ who: Who; wish: Wish } | null>(null)
  const [song, setSong] = useState<number | null>(null)
  const [pushed, setPushed] = useState(0)
  const [shelf, setShelf] = useState(false)
  const [time, setTime] = useState(now)
  const [painting] = useState(() => loadWall()[0]?.src ?? null)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()
  const alive = useAlive()
  const frame = useRef<HTMLElement>(null)
  const probe = useRef<HTMLElement>(null)
  const hand = useRef<HTMLSpanElement>(null)
  const press = useRef<Press | null>(null)
  /** The house as it is this moment, for what happens a little later. */
  const latest = useRef(house)
  const count = useRef(0)
  const wishes = useRef(0)
  const lastWish = useRef<Who | null>(null)
  const told = useRef(new Set<string>())
  const tune = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const songAt = useRef(0)

  const change = useCallback((fn: (house: House) => House) => {
    latest.current = fn(latest.current)
    setHouse(latest.current)
    keepToy('house', latest.current)
  }, [])
  const put = (who: Who, spot: Spot) =>
    change((all) => ({ ...all, living: all.living.map((one) => (one.who === who ? { ...one, spot } : one)) }))

  /** Somebody does something for a moment. */
  const act = (who: Who, is: Act, ms: number, food?: Food) => {
    const n = ++count.current
    setActs((all) => ({ ...all, [who]: { is, n, food } }))
    later(
      () =>
        setActs((all) => {
          if (all[who]?.n !== n) return all
          const { [who]: _, ...others } = all
          return others
        }),
      ms,
    )
  }
  /** A thing is open, or at work, for a moment. */
  const work = (id: PieceId, state: PieceState, ms: number) => {
    setStates((all) => ({ ...all, [id]: state }))
    later(() => setStates((all) => ({ ...all, [id]: undefined })), ms)
  }
  /** Names a thing or a place once in a visit: after that only its sound is heard. */
  const once = (words: string) => {
    if (told.current.has(words)) return false
    told.current.add(words)
    void say(words)
    return true
  }

  useMount(() => {
    void say(HOUSE_SAYS.how)
    const clock = setInterval(() => setTime(now), 15_000)
    return () => {
      clearInterval(clock)
      clearTimeout(tune.current)
    }
  })

  // ---------------------------------------------------------------- small wishes

  const somebodyWishes = () => {
    if (press.current || wish || wishes.current >= MOST_WISHES) return
    const made = makeWish(latest.current, Math.random, lastWish.current)
    if (!made) return
    wishes.current++
    lastWish.current = made.who
    setWish(made)
    sfx.pop()
    void say(WISH_SAYS[made.wish])
    later(() => setWish((one) => (one === made ? null : one)), FORGOTTEN_MS)
  }
  const wishing = useRef(somebodyWishes)
  useEffect(() => {
    wishing.current = somebodyWishes
  })
  const quiet = held === null && wish === null && song === null && !shelf
  useEffect(() => {
    if (quiet) watch(() => wishing.current(), WISH_MS)
    else rest()
    return rest
  }, [quiet, house, watch, rest])

  /** True when this was what somebody wanted. */
  const granted = (who: Who | null, what: Wish): boolean => {
    if (!wish || wish.wish !== what || (who && wish.who !== who)) return false
    const happy = wish.who
    setWish(null)
    later(() => {
      sfx.chime(4)
      if (latest.current.living.find((one) => one.who === happy)?.spot.at !== 'bunk') act(happy, 'cheer', 1300)
      void say(HOUSE_SAYS.thanks)
    }, 700)
    return true
  }

  /** At night, when the last one is asleep, the day is over. */
  const maybeGoodNight = () => {
    if (!allAsleep(latest.current) || told.current.has('night')) return
    told.current.add('night')
    later(() => {
      if (!allAsleep(latest.current)) return
      sfx.star()
      void say(HOUSE_SAYS.asleep, true)
    }, 1400)
  }

  // ---------------------------------------------------------------- putting somebody somewhere

  const arrive = (who: Who, found: ReturnType<typeof landing>, room: { wide: number }) => {
    if ('use' in found) {
      const { use } = found
      const middle = PIECES[use].x
      const beside = (units: number) => (units / room.wide) * 100
      if (use === 'slide') {
        put(who, onFloor('garden', middle - beside(28), 9))
        act(who, 'slide', 1500)
        sfx.whee(0.6)
        later(() => act(who, 'cheer', 900), 1500)
        if (!granted(who, 'slide')) once(isThere(who, 'slide'))
        return
      }
      put(who, onFloor(found.room, middle - (use === 'sink' ? beside(20) : beside(4)), 10))
      if (use === 'wardrobe') {
        work('wardrobe', { open: true }, 1700)
        sfx.flip()
        later(() => {
          sfx.chime(4)
          change((all) => ({
            ...all,
            living: all.living.map((one) => {
              if (one.who !== who) return one
              const { wears, ...rest } = one
              const next = nextClothes(wears)
              return next ? { ...rest, wears: next } : rest
            }),
          }))
          act(who, 'dress', 1500)
        }, 500)
        if (!granted(who, 'wardrobe')) void say(HOUSE_SAYS.clothes)
        return
      }
      work('sink', { on: true }, 1900)
      sfx.bubbles()
      act(who, 'wash', 1800)
      later(() => void say(HOUSE_SAYS.clean), 1500)
      return
    }
    put(who, found)
    const { at } = found
    if (!at) {
      sfx.hop(4)
      act(who, 'hop', 400)
      maybeGoodNight()
      return
    }
    if (at === 'tub' || at === 'pool') {
      sfx.splash()
      later(sfx.bubbles, 350)
    } else if (at === 'swing') {
      setPushed((n) => n + 1)
      sfx.whoosh()
    } else if (at === 'sofa') sfx.boing()
    else if (at === 'bunk') sfx.squeak(0.3)
    else sfx.tap()
    const wanted = at !== 'sofa' && granted(who, at as Wish)
    if (!wanted) once(isThere(who, at))
    if (at === 'table' && latest.current.food.length > 0) later(() => eat(who, 0), 1500)
    maybeGoodNight()
  }

  /** Somebody eats what lies on the table, if it is still there. */
  const eat = (who: Who, at: number) => {
    const food = latest.current.food[at]
    if (!food || !latest.current.living.some((one) => one.who === who)) return
    change((all) => ({ ...all, food: all.food.filter((_, i) => i !== at) }))
    act(who, 'eat', 1700, food)
    for (const ms of [150, 620, 1090]) later(sfx.munch, ms)
    if (granted(who, 'table')) return
    later(() => {
      act(who, 'cheer', 900)
      void say(HOUSE_SAYS.yum)
    }, 1700)
  }

  const served = (food: Food) => {
    if (latest.current.food.length >= ON_TABLE.length) {
      void say(HOUSE_SAYS.table)
      return
    }
    sfx.pop()
    change((all) => ({ ...all, food: [...all.food, food] }))
  }

  // ---------------------------------------------------------------- music

  const stopSong = () => {
    clearTimeout(tune.current)
    setSong(null)
  }
  const playSong = () => {
    const id = SONG_IDS[songAt.current++ % SONG_IDS.length]
    const found = SONGS.find((one) => one.id === id) ?? SONGS[0]
    const notes = notesOf(found)
    setSong(songAt.current)
    const next = (i: number) => {
      if (!alive()) return
      if (i >= notes.length) {
        setSong(null)
        return
      }
      const [step, beats] = notes[i]
      strike('xylophone', step)
      if (i % 2 === 0) strike('gamelan', step - 7)
      tune.current = setTimeout(() => next(i + 1), beats * found.beat * 1000)
    }
    tune.current = setTimeout(() => next(0), 900)
  }

  // ---------------------------------------------------------------- what things do

  const operate = (id: PieceId) => {
    const seated = PIECES[id].seats.map((_, i) => whoIsIn(latest.current.living, id, i)).filter((one) => !!one)
    if (id !== 'radio') once(PIECE_NAMES[id])
    switch (id) {
      case 'wardrobe':
        sfx.flip()
        work(id, { open: true }, 1600)
        return
      case 'tub':
        sfx.splash()
        later(sfx.bubbles, 300)
        work(id, { on: true }, 2600)
        return
      case 'sink':
        sfx.bubbles()
        work(id, { on: true }, 1800)
        return
      case 'fridge':
        sfx.flip()
        work(id, { open: true }, 1500)
        later(() => served(pick(Math.random, COLD)), 500)
        return
      case 'stove':
        if (states.stove?.on) return
        sfx.bubbles()
        later(sfx.bubbles, 900)
        work(id, { on: true }, 2400)
        later(() => {
          sfx.ding()
          served(pick(Math.random, HOT))
        }, 2300)
        return
      case 'radio':
        if (song !== null) {
          sfx.tap()
          stopSong()
          return
        }
        playSong()
        if (!granted(null, 'radio')) void say(HOUSE_SAYS.dance)
        return
      case 'swing':
        sfx.whoosh()
        setPushed((n) => n + 1)
        return
      case 'pool':
        sfx.splash()
        break
      case 'slide':
        sfx.boing()
        break
      case 'bunk':
        sfx.squeak(0.3)
        break
      default:
        sfx.tap()
    }
    for (const one of seated) if (one.spot.at !== 'bunk') act(one.who, 'cheer', 800)
  }

  const lamp = (room: Room) => {
    sfx.tap()
    if (!latest.current.night) {
      once(PIECE_NAMES.lamp)
      return
    }
    change((all) => ({ ...all, lamps: { ...all.lamps, [room]: !all.lamps[room] } }))
    maybeGoodNight()
  }

  const sky = () => {
    const night = !latest.current.night
    told.current.delete('night')
    setWish(null)
    if (night) sfx.star()
    else sfx.cheep()
    change((all) => ({
      ...all,
      night,
      lamps: Object.fromEntries(ROOMS.map((room) => [room, true])) as House['lamps'],
    }))
    void say(night ? HOUSE_SAYS.night : HOUSE_SAYS.day)
    if (night) return
    for (const { who, spot } of latest.current.living) if (spot.at !== 'bunk') act(who, 'wave', 1500)
  }

  const greet = (who: Who) => {
    const one = latest.current.living.find((other) => other.who === who)
    if (!one) return
    if (one.spot.at === 'bunk') {
      sfx.bubble()
      act(who, 'snore', 900)
      return
    }
    sfx.giggle()
    act(who, count.current % 2 ? 'wave' : 'cheer', 1000)
    once(friendName(who))
  }

  const tapped = (target: HTMLElement | null) => {
    const on = (name: string) => target?.closest<HTMLElement>(`[data-${name}]`)?.dataset[name]
    const wanted = on('wish') as Wish | undefined
    if (wanted) {
      sfx.pop()
      void say(WISH_SAYS[wanted])
      return
    }
    const food = on('food')
    if (food !== undefined) {
      const guest = [0, 1].map((i) => whoIsIn(latest.current.living, 'table', i)).find((one) => !!one)
      if (guest) eat(guest.who, Number(food))
      else sfx.boing()
      return
    }
    const who = on('who') as Who | undefined
    if (who) return greet(who)
    const room = on('lamp') as Room | undefined
    if (room) return lamp(room)
    if (target?.closest('[data-sky]')) return sky()
    if (target?.closest('[data-painting]')) {
      sfx.chime(4)
      once(PIECE_NAMES.painting)
      return
    }
    if (target?.closest('.house-clock')) {
      sfx.knock()
      once(PIECE_NAMES.clock)
      return
    }
    const piece = on('piece') as PieceId | undefined
    if (piece) return operate(piece)
    const wall = on('room') as Room | undefined
    if (!wall || wall === 'garden') return
    sfx.flip()
    change((all) => ({ ...all, walls: { ...all.walls, [wall]: (all.walls[wall] + 1) % WALLS } }))
  }

  // ---------------------------------------------------------------- the finger

  const unit = () => (probe.current?.getBoundingClientRect().width ?? 100) / 100

  const follow = (x: number, y: number) => {
    const box = frame.current?.getBoundingClientRect()
    if (box && hand.current) hand.current.style.transform = `translate(${x - box.left}px, ${y - box.top}px)`
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    if (press.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    press.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      target: event.target as HTMLElement,
      hold: null,
      lift: event.pointerType === 'mouse' ? 0 : ABOVE,
    }
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const p = press.current
    if (!p || p.pointer !== event.pointerId) return
    if (!p.hold) {
      if (Math.hypot(event.clientX - p.x, event.clientY - p.y) < MOVED || !p.target) return
      const who = p.target.closest<HTMLElement>('[data-who]')?.dataset.who as Who | undefined
      const food = p.target.closest<HTMLElement>('[data-food]')?.dataset.food
      if (who) p.hold = { kind: 'friend', who }
      else if (food !== undefined) p.hold = { kind: 'food', at: Number(food) }
      else return
      sfx.pop()
      setHeld(p.hold)
    }
    follow(event.clientX, event.clientY - p.lift * unit())
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const p = press.current
    if (!p || p.pointer !== event.pointerId) return
    press.current = null
    setHeld(null)
    if (event.type === 'pointercancel') return
    if (!p.hold) {
      if (Math.hypot(event.clientX - p.x, event.clientY - p.y) < MOVED * 2) tapped(p.target)
      return
    }
    const u = unit()
    const places = [
      { x: event.clientX, y: event.clientY - p.lift * u },
      { x: event.clientX, y: event.clientY },
    ]
    const roomAt = ({ x, y }: { x: number; y: number }) =>
      [...(frame.current?.querySelectorAll<HTMLElement>('[data-room]') ?? [])].find((one) => {
        const box = one.getBoundingClientRect()
        return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
      })
    const inside = (place: { x: number; y: number }) => {
      const element = roomAt(place)
      if (!element) return null
      const box = element.getBoundingClientRect()
      return {
        room: element.dataset.room as Room,
        x: (place.x - box.left) / u,
        y: (box.bottom - place.y) / u,
        wide: box.width / u,
      }
    }
    const spots = places.map(inside).filter((one) => !!one)
    if (p.hold.kind === 'food') {
      feed(p.hold.at, spots)
      return
    }
    const { who } = p.hold
    if (spots.length === 0) {
      sfx.boing()
      return
    }
    // First what is under the figure itself, then what is under the finger; and if nothing is there, the floor.
    const tries = spots.map((one) => ({
      one,
      found: landing(latest.current.living, who, one.room, one.x, one.y, one.wide),
    }))
    const best = tries.find(({ found }) => 'use' in found || found.at) ?? tries[0]
    arrive(who, best.found, best.one)
  }

  /** Food is let go of: whoever is there eats it. */
  const feed = (at: number, spots: { room: Room; x: number; y: number; wide: number }[]) => {
    for (const { room, x, y, wide } of spots) {
      const near = latest.current.living
        .filter(({ spot }) => spot.room === room && spot.at !== 'bunk')
        .map(({ who, spot }) => {
          const seat = spot.at ? PIECES[spot.at].seats[spot.seat] : null
          const middle = spot.at && seat ? (PIECES[spot.at].x / 100) * wide + seat.dx : ((spot.x ?? 50) / 100) * wide
          const foot = seat ? seat.y : (spot.y ?? 0)
          return { who, far: Math.hypot(middle - x, foot + TALL * 0.6 - y) }
        })
        .sort((a, b) => a.far - b.far)[0]
      if (near && near.far < 30) {
        eat(near.who, at)
        return
      }
    }
    sfx.boing()
  }

  // ---------------------------------------------------------------- who lives here

  const invite = (who: Who) => {
    unlockAudio()
    const { living } = latest.current
    if (living.some((one) => one.who === who)) {
      sfx.flip()
      if (wish?.who === who) setWish(null)
      change((all) => ({ ...all, living: all.living.filter((one) => one.who !== who) }))
      void say(HOUSE_SAYS.bye)
      return
    }
    if (living.length >= MOST) {
      sfx.wrong()
      void say(HOUSE_SAYS.full)
      return
    }
    sfx.pop()
    const taken = living.filter(({ spot }) => spot.room === 'garden' && !spot.at).map(({ spot }) => spot.x ?? 0)
    const x = [38, 60, 48, 70, 30, 54, 64, 44].find((one) => taken.every((other) => Math.abs(other - one) > 7)) ?? 50
    change((all) => ({ ...all, living: [...all.living, { who, spot: onFloor('garden', x, 6) }] }))
    act(who, 'wave', 1600)
    void say(movesIn(who))
  }

  const holding = held?.kind === 'friend' ? house.living.find(({ who }) => who === held.who) : undefined
  const [hangWide, hangHigh] = boxOf('hang').map((n) => (n * TALL) / 150)

  return (
    <div className="screen house-screen">
      <TopBar
        back
        onHome={onBack}
        prompt={shelf ? HOUSE_SAYS.who : HOUSE_SAYS.how}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(shelf ? HOUSE_SAYS.who : HOUSE_SAYS.how)
        }}
      >
        <button
          className={`round-btn at-end house-door ${shelf ? 'on' : ''}`}
          onClick={() => {
            unlockAudio()
            sfx.tap()
            setShelf(!shelf)
            if (!shelf) void say(HOUSE_SAYS.who)
          }}
          aria-label={HOUSE_SAYS.who}
          aria-pressed={shelf}
        >
          <img src={emojiUrl('rabbit')} alt="" draggable={false} />
        </button>
      </TopBar>
      <div className="house-place">
        <main
          ref={frame}
          className={`house-frame ${house.night ? 'night' : ''}`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <i ref={probe} className="house-probe" />
          <div className="house-sky">
            <i className="house-cloud" />
            <i className="house-cloud two" />
          </div>
          <div className="house">
            <div className="house-roof">
              <RoofArt />
            </div>
            {ROOMS.map((room) => (
              <HouseRoom
                key={room}
                room={room}
                house={house}
                held={held?.kind === 'friend' ? held.who : null}
                heldFood={held?.kind === 'food' ? held.at : null}
                states={{ ...states, radio: { on: song !== null } }}
                acts={acts}
                wish={wish}
                dancing={song !== null}
                pushed={pushed}
                painting={painting}
                time={time}
              />
            ))}
            <span className="house-star" data-sky>
              <img src={emojiUrl(house.night ? 'moon' : 'sun')} alt={house.night ? 'Moon' : 'Sun'} draggable={false} />
            </span>
          </div>
          <span ref={hand} className="house-hand">
            {holding && (
              <span
                className="house-held"
                style={{
                  width: `calc(var(--u) * ${hangWide.toFixed(2)})`,
                  height: `calc(var(--u) * ${hangHigh.toFixed(2)})`,
                }}
              >
                <Figure who={holding.who} pose="hang" wears={holding.wears} />
              </span>
            )}
            {held?.kind === 'food' && house.food[held.at] && (
              <img className="house-held food" src={emojiUrl(house.food[held.at])} alt="" draggable={false} />
            )}
          </span>
        </main>
        {shelf && (
          <div className="house-shelf" role="group" aria-label={HOUSE_SAYS.who}>
            {FRIENDS.map((who) => {
              const there = house.living.some((one) => one.who === who)
              return (
                <button
                  key={who}
                  className={`house-face ${there ? 'on' : ''}`}
                  onClick={() => invite(who)}
                  aria-label={friendName(who)}
                  aria-pressed={there}
                >
                  <img src={emojiUrl(who)} alt="" draggable={false} />
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
