/**
 * Little Builder: a board seen from above, and wooden blocks to build with. A tap lets a piece fall where she taps, a
 * finger that is drawn along lays a whole row. Who has a roof over the blocks gets somebody to live there. In the
 * corner hangs a small picture of something to build too: an idea, and no more than that.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { keepPicture } from '../paint/wall'
import { BlockPicture, PieceArt } from './BlockArt'
import { angleOf, INK, paintSky, paintTown, placeAt, pointed, project, viewFor } from './blockpaint'
import {
  blocksIn,
  build,
  cellAt,
  COLOURFUL,
  IDEAS,
  INKS,
  keptOf,
  LARGE,
  newTown,
  planOf,
  PLACES,
  settle,
  SMALL,
  spread,
  stands,
  TOOLS,
  townOf,
  wander,
  type Ink,
  type PlaceId,
  type Tool,
  type Town,
  type Walker,
} from './blocks'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import { BLOCK_PLACES, BLOCK_SAYS, BLOCK_TOOLS, blocksNeeded, SAND_SAYS } from './words'
import '../styles/blocks.css'
import { holdOn } from '../lib/hold'

const UNDOS = 20
const KEEP_MS = 700
/** How long a piece falls, and from how high. */
const FALL_MS = 190
const FALL = 2.6
const TURN_MS = 460
const NIGHT_MS = 900
const GLOW_MS = 1900
/** Each block higher in the stack sounds higher. */
const TONES = [1, 3, 5, 6, 8]

const PLANS = IDEAS.map(planOf)
/** An idea on a board that is just big enough for it. */
const IDEA_TOWNS: readonly Town[] = PLANS.map(({ wide, deep, cells }) => {
  const side = Math.max(wide, deep)
  return {
    side,
    place: 'meadow',
    cells: spread(
      Array.from({ length: side * side }, (_, i) =>
        i % side < wide && Math.floor(i / side) < deep
          ? cells[Math.floor(i / side) * wide + (i % side)]
          : { ground: 'grass' as const, stack: [], cap: null },
      ),
      side,
      side,
    ),
  }
})
/** The next idea that does not stand on the board already. */
const nextIdea = (from: number, town: Town): number => {
  for (let i = 0; i < IDEAS.length; i++) {
    const n = (from + i) % IDEAS.length
    if (!stands(town, PLANS[n])) return n
  }
  return from % IDEAS.length
}

type Finger = { x: number; y: number; high: number; tool: Tool }

export function BlocksToy({ onBack }: ToyProps) {
  const [tool, setTool] = useState<Tool>('block')
  const [ink, setInk] = useState<Ink>('red')
  const [place, setPlace] = useState<PlaceId>('meadow')
  const [undos, setUndos] = useState(0)
  const [night, setNight] = useState(false)
  const [shelf, setShelf] = useState(false)
  const [idea, setIdea] = useState(0)
  const [card, setCard] = useState(false)
  const [guide, setGuide] = useState(false)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const stage = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const s = useRef({
    town: null as Town | null,
    shots: [] as Town[],
    walkers: [] as Walker[],
    fingers: new Map<number, Finger>(),
    told: new Set<string>(),
    /** When each falling piece began to fall. */
    falls: new Map<string, number>(),
    glow: null as { spots: { x: number; y: number }[]; since: number } | null,
    turn: 0,
    angle: angleOf(0),
    turning: null as { from: number; since: number } | null,
    night: false,
    dark: 0,
    idea: 0,
    width: 0,
    height: 0,
    fresh: true,
    still: false,
    last: 0,
    saving: undefined as ReturnType<typeof setTimeout> | undefined,
  })
  const now = useRef({ talking, open: shelf || card })
  useEffect(() => {
    now.current = { talking, open: shelf || card }
  })

  // ---------------------------------------------------------------- what is kept and said

  const save = () => {
    const at = s.current
    if (at.town) keepToy('blocks', keptOf(at.town, at.night, at.turn, at.idea))
  }
  const keep = () => {
    clearTimeout(s.current.saving)
    s.current.saving = setTimeout(save, KEEP_MS)
  }
  /** Said once in a visit, and only when nobody else is talking. */
  const remark = (which: keyof typeof BLOCK_SAYS) => {
    const at = s.current
    if (at.told.has(which) || now.current.talking) return
    at.told.add(which)
    now.current.talking = true
    void say(BLOCK_SAYS[which], true)
  }
  const wish = (n: number) => {
    s.current.idea = n
    setIdea(n)
  }

  const show = (town: Town) => {
    const at = s.current
    at.town = town
    at.falls.clear()
    at.glow = null
    at.fresh = true
    setPlace(town.place)
    settle(town, at.walkers, Math.random)
  }

  // ---------------------------------------------------------------- the picture

  const view = () => {
    const at = s.current
    return viewFor(at.width, at.height, at.town!.side, at.angle)
  }

  useEffect(() => {
    const at = s.current
    at.still = calm()
    const el = stage.current!
    const cv = canvas.current!
    const fit = () => {
      const { width, height } = el.getBoundingClientRect()
      if (!width || !height) return
      at.width = width
      at.height = height
      const sharp = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(width * sharp)
      cv.height = Math.round(height * sharp)
      at.fresh = true
      if (at.town) return
      const side = Math.min(window.innerWidth, window.innerHeight) < 600 ? SMALL : LARGE
      const kept = townOf(loadToy('blocks'), side)
      if (kept) {
        at.night = kept.night
        at.dark = kept.night ? 1 : 0
        at.turn = kept.turn
        at.angle = angleOf(kept.turn)
        setNight(kept.night)
      }
      show(kept?.town ?? newTown('meadow', side))
      wish(nextIdea(kept?.idea ?? 0, at.town!))
    }
    fit()
    const watcher = new ResizeObserver(fit)
    watcher.observe(el)
    let frame = 0
    const go = (time: number) => {
      frame = requestAnimationFrame(go)
      const { town } = at
      if (!town || !at.width) return
      const ms = Math.min(60, time - (at.last || time))
      at.last = time
      if (now.current.open) return
      const want = at.night ? 1 : 0
      const fading = at.dark !== want
      if (fading)
        at.dark = at.still
          ? want
          : at.dark + Math.sign(want - at.dark) * Math.min(Math.abs(want - at.dark), ms / NIGHT_MS)
      if (at.turning) {
        const t = Math.min(1, (time - at.turning.since) / TURN_MS)
        const to = angleOf(at.turn)
        at.angle = at.turning.from + (to - at.turning.from) * (1 - (1 - t) ** 3)
        if (t === 1) at.turning = null
        at.fresh = true
      }
      for (const [key, since] of at.falls) if (time - since > FALL_MS) at.falls.delete(key)
      if (at.glow && time - at.glow.since > GLOW_MS) {
        at.glow = null
        at.fresh = true
      }
      const awake = at.dark < 0.5 ? at.walkers : at.walkers.filter(({ who }) => who === 'duck')
      if (!at.still) wander(town, awake, ms, Math.random)
      const moves = awake.length || town.cells.some(({ ground, cap }) => ground === 'water' || cap)
      // A still picture is not painted again.
      if (!at.fresh && !fading && !at.falls.size && !at.glow && (at.still || !moves)) return
      at.fresh = at.falls.size > 0
      const ctx = cv.getContext('2d')
      if (!ctx) return
      const sharp = cv.width / at.width
      ctx.setTransform(sharp, 0, 0, sharp, 0, 0)
      paintSky(ctx, at.width, at.height, town.place, at.dark)
      paintTown(ctx, view(), {
        town,
        dark: at.dark,
        time: at.still ? 0 : time,
        walkers: awake,
        glow: at.glow && time > at.glow.since ? { spots: at.glow.spots, part: (time - at.glow.since) / GLOW_MS } : null,
        lift: (x, y, level) => {
          const since = at.falls.get(`${x},${y},${level}`)
          if (since === undefined) return 0
          const left = 1 - Math.max(0, time - since) / FALL_MS
          return left > 0 ? FALL * (1 - (1 - left) ** 2) : 0
        },
      })
    }
    frame = requestAnimationFrame(go)
    return () => {
      cancelAnimationFrame(frame)
      watcher.disconnect()
      clearTimeout(at.saving)
      save()
    }
    // Set up once: everything it needs is in refs.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  useMount(() => {
    setGuide(needsGuide('toy-blocks'))
    void say(BLOCK_SAYS.how)
  })

  // ---------------------------------------------------------------- building

  const put = (x: number, y: number, with_: Tool): boolean => {
    const at = s.current
    const before = at.town!
    const [town, done] = build(before, x, y, with_, ink)
    if (done === 'full') {
      sfx.boing()
      remark('full')
      return false
    }
    if (!done) return false
    at.town = town
    at.fresh = true
    const cell = cellAt(town, x, y)!
    const high = cell.stack.length
    if (done === 'taken') {
      sfx.tock(0.5)
      sfx.puff()
    } else if (with_ === 'water') sfx.splash()
    else if (with_ === 'path') sfx.dig()
    else {
      const since = performance.now()
      const solid = with_ === 'block' || with_ === 'window' || with_ === 'door'
      if (!at.still) {
        if (solid) at.falls.set(`${x},${y},${high - 1}`, since)
        if (!solid || cell.cap) at.falls.set(`${x},${y},-1`, since)
      }
      sfx.marimba([{ ms: at.still ? 0 : FALL_MS - 30, step: TONES[Math.max(0, high - 1)] + (solid ? 0 : 7) }])
      if (done === 'grown') remark('grown')
    }
    const fresh = settle(town, at.walkers, Math.random)
    if (fresh.length) {
      later(() => (fresh.includes('duck') ? sfx.quack() : sfx.squeak(0.4)), 260)
      remark(fresh.includes('duck') ? 'duck' : 'home')
    }
    const spots = stands(town, PLANS[at.idea])
    if (spots) {
      const made = at.idea
      // The stars fly as soon as the last block has landed.
      at.glow = { spots, since: performance.now() + FALL_MS }
      later(() => sfx.star(), 240)
      now.current.talking = true
      void say(BLOCK_SAYS.built)
      wish(nextIdea(made + 1, town))
    }
    keep()
    return true
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    const at = s.current
    if (!at.town || shelf || card || at.turning || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    if (guide) {
      setGuide(false)
      markGuided('toy-blocks')
    }
    const { left, top } = stage.current!.getBoundingClientRect()
    const [px, py] = [event.clientX - left, event.clientY - top]
    const from = view()
    // Somebody who is tapped jumps.
    const friend =
      at.dark < 0.5 &&
      at.walkers.find((one) => {
        const high = cellAt(at.town!, one.toX, one.toY)?.stack.length ?? 0
        const [x, y] = project(
          from,
          one.x + (one.toX - one.x) * one.way + 0.5,
          one.y + (one.toY - one.y) * one.way + 0.5,
          high,
        )
        return Math.hypot(px - x, py - (y - 0.45 * from.k)) < Math.max(18, 0.42 * from.k)
      })
    if (friend) {
      friend.jump = 500
      at.fresh = true
      if (friend.who === 'duck') sfx.quack()
      else sfx.squeak(0.5)
      return
    }
    const spot = pointed(from, at.town, px, py)
    if (!spot) return
    const cell = cellAt(at.town, spot.x, spot.y)!
    const shot = at.town
    const finger = { ...spot, high: cell.stack.length, tool }
    if (put(spot.x, spot.y, tool)) {
      at.shots = [...at.shots, shot].slice(-UNDOS)
      setUndos(at.shots.length)
    }
    at.fingers.set(event.pointerId, finger)
  }

  /** A finger that is drawn along lays a row, all at the height where it began. */
  const move = (event: PointerEvent<HTMLElement>) => {
    const at = s.current
    const finger = at.fingers.get(event.pointerId)
    if (!finger || !at.town) return
    const { left, top } = stage.current!.getBoundingClientRect()
    const [x, y] = placeAt(view(), event.clientX - left, event.clientY - top, finger.high).map(Math.floor)
    if (x === finger.x && y === finger.y) return
    finger.x = x
    finger.y = y
    const cell = cellAt(at.town, x, y)
    if (!cell || cell.stack.length !== finger.high) return
    const shot = at.town
    if (put(x, y, finger.tool) && !at.shots.length) {
      at.shots = [shot]
      setUndos(1)
    }
  }
  const up = (event: PointerEvent<HTMLElement>) => void s.current.fingers.delete(event.pointerId)

  // ---------------------------------------------------------------- the buttons

  const undo = () => {
    unlockAudio()
    const at = s.current
    const last = at.shots.pop()
    if (!last) return
    sfx.flip()
    setUndos(at.shots.length)
    show(last)
    keep()
  }
  const turn = () => {
    unlockAudio()
    const at = s.current
    if (!at.town || at.turning || shelf || card) return
    sfx.whoosh()
    remark('turn')
    const from = at.angle
    at.turn = (at.turn + 1) % 4
    at.fresh = true
    if (at.still) at.angle = angleOf(at.turn)
    else at.turning = { from: at.turn === 0 ? from - Math.PI * 2 : from, since: performance.now() }
    keep()
  }
  const sleep = () => {
    unlockAudio()
    const at = s.current
    at.night = !at.night
    at.fresh = true
    setNight(at.night)
    sfx.chime(at.night ? 1 : 5)
    void say(at.night ? BLOCK_SAYS.night : BLOCK_SAYS.day)
    keep()
  }
  const open = () => {
    unlockAudio()
    sfx.tap()
    setCard(false)
    setShelf(!shelf)
    if (!shelf) void say(BLOCK_SAYS.worlds)
  }
  const choose = (id: PlaceId) => {
    unlockAudio()
    sfx.pop()
    const at = s.current
    setShelf(false)
    if (!at.town) return
    at.shots = [...at.shots, at.town].slice(-UNDOS)
    setUndos(at.shots.length)
    at.walkers = []
    show(newTown(id, at.town.side))
    wish(nextIdea(at.idea, at.town))
    void say(BLOCK_PLACES[id])
    keep()
  }
  const look = (n: number) => {
    unlockAudio()
    sfx.flip()
    wish(n)
    setCard(true)
    void say(`${BLOCK_SAYS.idea} ${blocksNeeded(blocksIn(PLANS[n]))}`)
  }
  const take = (id: Tool) => {
    unlockAudio()
    sfx.tap()
    setTool(id)
    void say(BLOCK_TOOLS[id])
  }
  const dip = (id: Ink) => {
    unlockAudio()
    sfx.tap()
    setInk(id)
    if (!COLOURFUL.includes(tool)) setTool('block')
  }

  /** The town as a picture, with everybody in it. */
  const hang = () => {
    unlockAudio()
    const at = s.current
    if (!at.town) return
    const out = document.createElement('canvas')
    out.width = 900
    out.height = 700
    const ctx = out.getContext('2d')
    if (!ctx) return
    paintSky(ctx, out.width, out.height, at.town.place, at.dark)
    paintTown(ctx, viewFor(out.width, out.height, at.town.side, at.angle), {
      town: at.town,
      dark: at.dark,
      time: 0,
      walkers: at.dark < 0.5 ? at.walkers : [],
    })
    void keepPicture(out.toDataURL('image/png'), Date.now())
    sfx.star()
    void say(SAND_SAYS.hung, true)
  }

  const needed = blocksNeeded(blocksIn(PLANS[idea]))
  return (
    <div className="screen building">
      <TopBar
        back
        onHome={onBack}
        prompt={shelf ? BLOCK_SAYS.worlds : card ? BLOCK_SAYS.idea : 'Little builder'}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(shelf ? BLOCK_SAYS.worlds : card ? `${BLOCK_SAYS.idea} ${needed}` : BLOCK_SAYS.how)
        }}
      >
        <div className="blok-acts">
          <button className={`round-btn ${undos === 0 ? 'blok-dim' : ''}`} onClick={undo} aria-label="Undo">
            <Icon name="undo" />
          </button>
          <button className="round-btn" onClick={turn} aria-label="Turn the board">
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 9.5C18.600 6.800 15.600 5.600 12 5.600 7.300 5.600 3.500 8.200 3.500 11.800S7.300 18 12 18c1.500 0 2.900-.300 4.100-.800M20.500 4.800V9.800H15.500" />
            </svg>
          </button>
          <button
            className={`round-btn ${night ? 'on' : ''}`}
            onClick={sleep}
            aria-label={night ? 'Day' : 'Night'}
            aria-pressed={night}
          >
            <Icon name={night ? 'sun' : 'moon'} />
          </button>
          <button className="round-btn" onClick={hang} aria-label="Hang it on my wall">
            <Icon name="frame" />
          </button>
          <button
            className={`round-btn ${shelf ? 'on' : ''}`}
            onClick={open}
            aria-label={BLOCK_SAYS.worlds}
            aria-pressed={shelf}
          >
            <Icon name="page" />
          </button>
        </div>
      </TopBar>
      <main
        ref={stage}
        className={`blok-stage in-${place}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {!shelf && !card && (
          <button
            className="blok-idea"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => look(idea)}
            aria-label={BLOCK_SAYS.idea}
          >
            <BlockPicture key={idea} town={IDEA_TOWNS[idea]} bare />
          </button>
        )}
        {guide && !shelf && !card && <Hand className="blok-hand" />}
        {card && (
          <div className="blok-cover">
            <div className="blok-card">
              <BlockPicture key={idea} town={IDEA_TOWNS[idea]} bare big />
              <p>{needed}</p>
              <div>
                <button className="blok-try" onClick={() => setCard(false)} aria-label="Build it">
                  <Icon name="check" />
                </button>
                <button
                  className="blok-other"
                  onClick={() => look(nextIdea(idea + 1, s.current.town!))}
                  aria-label="Another picture"
                >
                  <Icon name="next" />
                </button>
              </div>
            </div>
          </div>
        )}
        {shelf && (
          <div className="blok-shelf" role="group" aria-label={BLOCK_SAYS.worlds}>
            {PLACES.map((id) => (
              <button
                key={id}
                className={`blok-tile ${id === place ? 'on' : ''}`}
                onClick={() => choose(id)}
                aria-label={BLOCK_PLACES[id]}
              >
                <BlockPicture town={newTown(id, SMALL)} big />
              </button>
            ))}
          </div>
        )}
      </main>
      <div className="blok-tools">
        <div className="blok-row blok-kinds" role="group" aria-label="What to build with">
          {TOOLS.map((id) => (
            <button
              key={id}
              className={`blok-pick ${tool === id ? 'on' : ''}`}
              onClick={() => take(id)}
              aria-label={BLOCK_TOOLS[id]}
              aria-pressed={tool === id}
            >
              {id === 'hammer' ? (
                <img src={emojiUrl('hammer')} alt="" draggable={false} />
              ) : (
                <PieceArt tool={id} ink={ink} />
              )}
            </button>
          ))}
        </div>
        <div
          className={`blok-row blok-inks ${COLOURFUL.includes(tool) ? '' : 'quiet'}`}
          role="group"
          aria-label="Colours"
        >
          {INKS.map((id) => (
            <button
              key={id}
              className={`blok-pick blok-ink ${ink === id ? 'on' : ''}`}
              style={{ '--ink-of': INK[id] } as CSSProperties}
              onClick={() => dip(id)}
              aria-label={id}
              aria-pressed={ink === id}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
