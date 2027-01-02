/**
 * The Marble Run. She hangs ramps, bells and other parts on a wall with pegs, taps the cloud, and a marble falls and
 * rolls through everything she has built. There is nothing to get right: whatever she builds does something and sounds
 * well, and every marble comes back to the cloud by itself. What she builds is kept.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useIdle, useSay } from '../lib/talk'
import { keepToy, loadToy } from './keep'
import { PartArt, SmallWall } from './MarbleArt'
import { KINDS, MOST_PARTS, SHAPES, type Kind, type Part } from './marbles'
import { Bath, Cloud, Duck, Lamps, Links, Marbles, PartView } from './MarbleScene'
import { geoOf, Show } from './marbleshow'
import {
  cleanKept,
  inward,
  moved,
  noteAt,
  partAt,
  placeNear,
  sizeFor,
  startOf,
  stepOf,
  turned,
  WALL_IDS,
  wallOf,
  withPart,
  without,
  type Spot,
  type Wall,
  type WallId,
} from './marblewall'
import type { ToyProps } from './types'
import { MARBLE_SAYS, PART_NAMES, WALL_NAMES } from './words'
import '../styles/marbles.css'
import { holdOn } from '../lib/hold'

/** A finger that moves less than this has only tapped. */
const MOVED = 7
/** What is in her hand is above the finger, so that it does not cover it: in pixels. */
const ABOVE_FINGER = 20
/** So long without a marble, and she hears where they come from: twice at most. */
const INVITE_MS = 9000
const INVITES = 2
/** And so long until one falls by itself on a wall that has just been hung up. */
const FIRST_MS = 1400
/** In pixels. */
const LEAST_CLOUD = 46

/** What is shown: which of the walls, as it hangs there, and how big the space for it is. */
type Shown = { at: WallId; wall: Wall; w: number; h: number }
/** A part in her hand: a new one from the tray, or one that hung on the wall and has its number. */
type Held = { finger: number; kind: Kind; turn: 0 | 1; id: number | null; pair?: number }
type Press = {
  /** Where the finger came down, and where it is now. */
  x: number
  y: number
  atX: number
  atY: number
  touch: boolean
  target: HTMLElement
  /** A part in the tray, or one on the wall. */
  kind: Kind | null
  part: Part | null
  held: Held | null
  /** It has had its answer already, and is no tap any more. */
  spent: boolean
}

/** How big each part is drawn on its button in the tray, in per cent of its width. */
const IN_TRAY: Record<Kind, number> = {
  long: 88,
  short: 82,
  curve: 68,
  bell: 70,
  drum: 68,
  trampoline: 84,
  windmill: 84,
  funnel: 92,
  tunnel: 66,
  // There is nothing at its ends.
  seesaw: 128,
  basket: 82,
  cat: 90,
}

const sizeOf = (kind: Kind) => ({
  width: `calc(var(--c) * ${SHAPES[kind].w})`,
  height: `calc(var(--c) * ${SHAPES[kind].h})`,
})

export function MarblesToy({ onBack }: ToyProps) {
  const [shown, setShown] = useState<Shown | null>(null)
  const [held, setHeld] = useState<Held[]>([])
  const [chosen, setChosen] = useState<Kind | null>(null)
  /** The walls to choose from, while she chooses. */
  const [shelf, setShelf] = useState<Record<WallId, Wall> | null>(null)
  /** What hung there before the wall was swept: it can come back. */
  const [swept, setSwept] = useState<Wall | null>(null)
  const [falling, setFalling] = useState<{ parts: readonly Part[]; n: number } | null>(null)
  const [show] = useState(() => new Show())
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()
  const place = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLElement>(null)
  const ghosts = useRef(new Map<number, HTMLElement>())
  const marks = useRef(new Map<number, HTMLElement>())
  const presses = useRef(new Map<number, Press>())
  const kept = useRef(cleanKept(loadToy('marbles')))
  const size = useRef({ cols: 0, rows: 0 })
  /** The wall as it is this moment, for what happens between two drawings. */
  const latest = useRef<Wall | null>(null)
  const told = useRef(new Set<string>())
  const invited = useRef(0)
  const column = useRef(0)

  // ---------------------------------------------------------------- the wall on this screen

  useLayoutEffect(() => {
    const element = stage.current!
    const measure = () => {
      const { width: w, height: h } = element.getBoundingClientRect()
      if (!w || !h) return
      const now = sizeFor(w, h)
      if (!latest.current || now.cols !== size.current.cols || now.rows !== size.current.rows) {
        size.current = now
        latest.current = wallOf(kept.current, kept.current.at, now)
      }
      setShown({ at: kept.current.at, wall: latest.current, w, h })
    }
    measure()
    const see = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    see?.observe(element)
    return () => see?.disconnect()
  }, [])

  const put = (wall: Wall) => {
    latest.current = wall
    setShown((was) => was && { ...was, at: kept.current.at, wall })
  }
  /** She has changed the wall: it is hers now, and kept. */
  const change = (wall: Wall) => {
    kept.current.walls[kept.current.at] = wall
    keepToy('marbles', kept.current)
    put(wall)
  }

  // What she holds in her hand does not hang on the wall.
  useLayoutEffect(() => {
    if (!shown) return
    const { wall } = shown
    const there = wall.parts.filter(({ id }) => !held.some((one) => one.id === id))
    show.arrange(stage.current!, { ...wall, parts: there }, geoOf(wall, shown))
  }, [shown, held, show])

  // ---------------------------------------------------------------- what is said

  /** Said once in a visit. */
  const once = useCallback(
    (words: string) => {
      if (told.current.has(words)) return
      told.current.add(words)
      void say(words)
    },
    [say],
  )
  /** A word by the way: only if nothing else is being said. */
  const remark = useCallback(
    (words: string) => {
      if (!talking) once(words)
    },
    [talking, once],
  )

  /** One falls by itself, where there is something for it to do: that says more than words. */
  const demonstrate = useCallback(() => {
    const at = latest.current && startOf(latest.current)
    if (at !== null && show.running === 0) show.drop(at)
  }, [show])

  useMount(() => {
    void say(MARBLE_SAYS.how)
    later(() => !presses.current.size && demonstrate(), FIRST_MS)
  })
  useEffect(() => show.start(), [show])
  useEffect(() => show.tune(remark, !!shelf), [show, remark, shelf])
  useEffect(() => {
    if (shelf || held.length > 0) return
    const wait = () =>
      watch(() => {
        if (show.running === 0) {
          if (invited.current++ >= INVITES) return
          show.beckon()
          void say(MARBLE_SAYS.drop)
          demonstrate()
        }
        wait()
      }, INVITE_MS)
    wait()
    return rest
  }, [shelf, held, shown, show, watch, rest, say, demonstrate])
  /** Once she has let one fall herself, she knows. */
  const found = () => {
    invited.current = INVITES
  }

  // ---------------------------------------------------------------- hanging parts on the wall

  /** In cells, from the first peg. */
  const cellAt = (x: number, y: number): Spot => {
    const { left, top } = stage.current!.getBoundingClientRect()
    return { x: (x - left - show.geo.left) / show.geo.cell, y: (y - top - show.geo.top) / show.geo.cell }
  }

  const hungUp = (kind: Kind, { x, y }: Spot) => {
    if (kind === 'bell') sfx.tinkle(stepOf(noteAt(x, y)))
    else sfx.tock(1)
  }

  /** Hangs up a new one. False where there is no room for it. */
  const hang = (kind: Kind, turn: 0 | 1, spot: Spot | null): boolean => {
    const wall = latest.current!
    const next = spot && withPart(wall, kind, turn, spot.x, spot.y)
    if (!spot || !next) {
      sfx.boing()
      // With a place and yet no room, there are too many already.
      if (spot || wall.parts.length >= MOST_PARTS) void say(MARBLE_SAYS.full)
      return false
    }
    change(next)
    hungUp(kind, spot)
    if (SHAPES[kind].turns) later(() => remark(MARBLE_SAYS.turn), 1600)
    return true
  }

  /** Where what she holds would hang: where the picture is, or else where her finger is. `off` is off the wall. */
  const aim = ({ kind, turn, id }: Held, { atX, atY }: Press, x: number, y: number) => {
    const wall = latest.current!
    const { w, h } = SHAPES[kind]
    const tray = place.current!.querySelector('.mar-tray')!.getBoundingClientRect()
    if (atX >= tray.left && atX <= tray.right && atY >= tray.top && atY <= tray.bottom) return { spot: null, off: true }
    const places = [cellAt(x, y), cellAt(atX, atY)].filter(
      (one) => one.x > -0.8 && one.x < wall.cols + 0.8 && one.y > -0.7 && one.y < wall.rows + 0.6,
    )
    let spot: Spot | null = null
    for (const one of places) spot ??= placeNear(wall, kind, turn, one.x - w / 2, one.y - h / 2, id ?? undefined)
    return { spot, off: places.length === 0 }
  }

  /** What is in her hand goes where the finger goes, and the wall shows where it would hang. */
  const follow = (press: Press) => {
    const { held: mine, touch, atX, atY } = press
    if (!mine) return null
    const { cell } = show.geo
    const { w, h } = SHAPES[mine.kind]
    const y = atY - (touch ? (h / 2) * cell + ABOVE_FINGER : 0)
    if (mine.id === null) mine.turn = inward(latest.current!, mine.kind, cellAt(atX, y).x - w / 2)
    const found = aim(mine, press, atX, y)
    const ghost = ghosts.current.get(mine.finger)
    if (ghost) {
      const all = place.current!.getBoundingClientRect()
      ghost.style.transform = `translate(${atX - all.left - (w * cell) / 2}px, ${y - all.top - (h * cell) / 2}px)`
      ghost.classList.toggle('off', found.off && mine.id !== null)
      ghost.firstElementChild?.classList.toggle('turned', mine.turn === 1)
    }
    const mark = marks.current.get(mine.finger)
    if (mark) {
      mark.style.opacity = found.spot ? '1' : '0'
      if (found.spot) mark.style.transform = `translate(${found.spot.x * cell}px, ${found.spot.y * cell}px)`
    }
    return found
  }
  // What has just been taken is in her hand before it is seen for the first time.
  useLayoutEffect(() => {
    for (const press of presses.current.values()) if (press.held) follow(press)
  })

  // ---------------------------------------------------------------- tapping

  const choose = (kind: Kind) => {
    unlockAudio()
    if (chosen === kind) {
      sfx.flip()
      setChosen(null)
      return
    }
    sfx.pop()
    setChosen(kind)
    once(PART_NAMES[kind])
  }

  const tapped = ({ kind, part, target, atX, atY }: Press) => {
    if (kind) return choose(kind)
    if (!target.closest('.mar-wall')) return
    const wall = latest.current!
    const spot = cellAt(atX, atY)
    if (!chosen && show.poke(spot, !!target.closest('.mar-duck'))) return
    const there = part && wall.parts.find(({ id }) => id === part.id)
    if (there) {
      if (!SHAPES[there.kind].turns) return show.play(there)
      const next = turned(wall, there)
      if (next) {
        sfx.flip()
        change(next)
      } else {
        sfx.boing()
        show.shake(there.id)
      }
    } else if (chosen) {
      const [x, y] = [spot.x - SHAPES[chosen].w / 2, spot.y - SHAPES[chosen].h / 2]
      const turn = inward(wall, chosen, x)
      if (hang(chosen, turn, placeNear(wall, chosen, turn, x, y))) setChosen(null)
    } else show.pluck(spot)
  }

  // ---------------------------------------------------------------- the fingers, as many as there are

  const down = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX: x, clientY: y } = event
    if (shelf || !latest.current || presses.current.has(finger)) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    unlockAudio()
    holdOn(event.currentTarget, finger)
    const target = event.target as HTMLElement
    const kind = (target.closest<HTMLElement>('[data-kind]')?.dataset.kind as Kind | undefined) ?? null
    const touch = event.pointerType !== 'mouse'
    const press: Press = { x, y, atX: x, atY: y, touch, target, kind, part: null, held: null, spent: false }
    presses.current.set(finger, press)
    if (kind || !target.closest('.mar-wall')) return
    const spot = cellAt(x, y)
    if (show.burst(spot)) press.spent = true
    // The cloud is never too low for a finger, also on a small screen.
    else if (spot.y < 0.05 || spot.y * show.geo.cell + show.geo.top < LEAST_CLOUD) {
      press.spent = true
      found()
      show.pour(finger, spot.x)
    } else press.part = partAt(latest.current, spot.x, spot.y) ?? null
  }

  /** It has moved far enough: a part is taken out of the tray, or off the wall. */
  const take = (finger: number, { kind, part }: Press): Held | null => {
    if (kind) {
      once(PART_NAMES[kind])
      return { finger, kind, turn: 0, id: null }
    }
    // It may be gone by now, or in another finger's hand.
    const there = latest.current?.parts.find(({ id }) => id === part?.id)
    if (!there || [...presses.current.values()].some((other) => other.held?.id === there.id)) return null
    return { finger, kind: there.kind, turn: there.turn, id: there.id, pair: there.pair }
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX, clientY } = event
    const press = presses.current.get(finger)
    if (!press) return
    press.atX = clientX
    press.atY = clientY
    if (press.spent) {
      show.follow(finger, cellAt(clientX, clientY).x)
      return
    }
    if (!press.held) {
      if (Math.hypot(clientX - press.x, clientY - press.y) < MOVED) return
      const mine = take(finger, press)
      if (!mine) return
      press.held = mine
      sfx.pop()
      setChosen(null)
      setHeld((all) => [...all, mine])
    }
    follow(press)
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX, clientY } = event
    const press = presses.current.get(finger)
    if (!press) return
    const whole = event.type !== 'pointercancel'
    if (whole) [press.atX, press.atY] = [clientX, clientY]
    const found = whole ? follow(press) : null
    presses.current.delete(finger)
    show.stop(finger)
    const { held: mine } = press
    if (!mine) {
      if (whole && !press.spent && Math.hypot(clientX - press.x, clientY - press.y) < MOVED * 2) tapped(press)
      return
    }
    setHeld((all) => all.filter((one) => one !== mine))
    if (!found) return
    if (mine.id === null) {
      if (found.off) sfx.flip()
      else hang(mine.kind, mine.turn, found.spot)
    } else if (found.off) {
      sfx.puff()
      change(without(latest.current!, mine.id))
    } else if (found.spot) {
      change(moved(latest.current!, mine.id, found.spot))
      hungUp(mine.kind, found.spot)
    } else sfx.boing()
  }

  // ---------------------------------------------------------------- the buttons

  const sweep = () => {
    unlockAudio()
    const wall = latest.current
    if (!wall || wall.parts.length === 0) {
      sfx.boing()
      return
    }
    sfx.patter()
    setSwept(wall)
    setChosen(null)
    if (!calm()) {
      const gone = { parts: wall.parts, n: performance.now() }
      setFalling(gone)
      later(() => setFalling((now) => (now === gone ? null : now)), 1100)
    }
    change({ ...wall, parts: [] })
    void say(MARBLE_SAYS.clear)
  }
  /** What was there before comes back, and what is there now can come back in its turn. */
  const undo = () => {
    unlockAudio()
    const wall = latest.current
    if (!wall || !swept) return
    sfx.chime(5)
    setFalling(null)
    setSwept(wall.parts.length > 0 ? wall : null)
    change(swept)
    void say(MARBLE_SAYS.back)
  }

  const openShelf = () => {
    unlockAudio()
    sfx.tap()
    if (shelf || !shown) {
      setShelf(null)
      return
    }
    const all = WALL_IDS.map((id) => [id, id === shown.at ? shown.wall : wallOf(kept.current, id, size.current)])
    setShelf(Object.fromEntries(all) as Record<WallId, Wall>)
    void say(MARBLE_SAYS.walls)
  }
  const pick = (id: WallId) => {
    unlockAudio()
    sfx.pop()
    setShelf(null)
    setSwept(null)
    setFalling(null)
    setChosen(null)
    kept.current.at = id
    keepToy('marbles', kept.current)
    const wall = wallOf(kept.current, id, size.current)
    put(wall)
    void say(wall.parts.length > 0 ? MARBLE_SAYS.drop : MARBLE_SAYS.empty)
    later(demonstrate, FIRST_MS / 2)
  }

  const geo = shown && geoOf(shown.wall, shown)
  const prompt = shelf ? MARBLE_SAYS.walls : MARBLE_SAYS.how
  const hanging = shown?.wall.parts.filter(({ id }) => !held.some((one) => one.id === id)) ?? []

  return (
    <div className="screen mar-screen">
      <TopBar
        back
        onHome={onBack}
        prompt={prompt}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(prompt)
        }}
      >
        <div className="mar-acts">
          {swept && (
            <button className="round-btn" onClick={undo} aria-label="Bring it back">
              <Icon name="undo" />
            </button>
          )}
          <button
            className={`round-btn ${shown?.wall.parts.length ? '' : 'mar-dim'}`}
            onClick={sweep}
            aria-label="Take everything down"
          >
            <img src={emojiUrl('broom')} alt="" draggable={false} />
          </button>
          <button
            className={`round-btn mar-walls ${shelf ? 'on' : ''}`}
            onClick={openShelf}
            aria-label={MARBLE_SAYS.walls}
            aria-pressed={!!shelf}
          >
            <Icon name="frame" />
          </button>
        </div>
      </TopBar>
      <div
        ref={place}
        className="mar-place"
        style={geo ? { ['--c' as string]: `${geo.cell}px` } : undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <main
          ref={stage}
          className={`mar-wall ${chosen || held.length > 0 ? 'building' : ''}`}
          style={{
            ['--l' as string]: `${geo?.left ?? 0}px`,
            ['--t' as string]: `${geo?.top ?? 0}px`,
            ['--rows' as string]: shown?.wall.rows ?? 1,
          }}
        >
          {shown && geo && (
            <>
              <Lamps cols={shown.wall.cols} />
              <Links wall={shown.wall} hidden={held.map(({ pair }) => pair)} />
              <div className="mar-parts">
                {held.map(({ finger, kind }) => (
                  <i
                    key={finger}
                    ref={(mark) => {
                      if (mark) marks.current.set(finger, mark)
                      else marks.current.delete(finger)
                    }}
                    className="mar-mark"
                    style={sizeOf(kind)}
                  />
                ))}
                {hanging.map((part) => (
                  <PartView key={part.id} part={part} hold={show.hold} />
                ))}
                {falling?.parts.map((part) => (
                  <PartView key={`${falling.n} ${part.id}`} part={part} falls />
                ))}
              </div>
              <Cloud
                wide={shown.w / geo.cell}
                high={geo.top / geo.cell}
                onDrop={() => {
                  unlockAudio()
                  found()
                  show.drop(column.current + 0.5)
                  column.current = (column.current + 1) % shown.wall.cols
                }}
              />
              <span className="mar-bird">
                <img src={emojiUrl('bird')} alt="" draggable={false} />
              </span>
              <Marbles />
              <div className="mar-parts">
                {hanging.map(
                  (part) => part.kind === 'basket' && <PartView key={part.id} part={part} hold={show.hold} front />,
                )}
              </div>
              <Bath wide={shown.w / geo.cell} />
              <Duck />
              <div className="mar-air" />
            </>
          )}
        </main>
        <div className="mar-tray" role="group" aria-label="Parts">
          {KINDS.map((kind) => (
            <button
              key={kind}
              className={`mar-pick ${chosen === kind ? 'on' : ''}`}
              data-kind={kind}
              aria-label={PART_NAMES[kind]}
              aria-pressed={chosen === kind}
              // A finger or a mouse is dealt with above; this is for the keyboard.
              onClick={({ detail }) => detail === 0 && choose(kind)}
            >
              <span style={{ width: `${IN_TRAY[kind]}%`, aspectRatio: `${SHAPES[kind].w} / ${SHAPES[kind].h}` }}>
                <PartArt kind={kind} x={2} whole />
              </span>
            </button>
          ))}
        </div>
        <div className="mar-hand">
          {held.map(({ finger, kind, turn, pair }) => (
            <span
              key={finger}
              ref={(ghost) => {
                if (ghost) ghosts.current.set(finger, ghost)
                else ghosts.current.delete(finger)
              }}
              className="mar-ghost"
              style={sizeOf(kind)}
            >
              <span className={`mar-flip ${turn ? 'turned' : ''}`}>
                <PartArt kind={kind} pair={pair} x={2} whole />
              </span>
            </span>
          ))}
        </div>
        {shelf && (
          <div className="mar-shelf" role="group" aria-label={MARBLE_SAYS.walls}>
            {WALL_IDS.map((id) => (
              <button
                key={id}
                className={`mar-tile is-${id} ${id === shown?.at ? 'on' : ''}`}
                onClick={() => pick(id)}
                aria-label={WALL_NAMES[id]}
                aria-pressed={id === shown?.at}
              >
                {shelf[id].parts.length > 0 ? <SmallWall wall={shelf[id]} /> : <Icon name="plus" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
