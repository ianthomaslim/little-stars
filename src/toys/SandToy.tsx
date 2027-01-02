/**
 * Magic Sand: a box to pour into with a finger. Sand in any colour, water, snow, seeds, sunshine and stones, and each
 * does what it does in the world outside. There is nothing to get right and nothing comes to an end: she tries things
 * out, and what she makes stays there, or hangs on her wall.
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
import { keepToy, loadToy } from './keep'
import { gridFor, pour, step, SUNNY, TOOLS, type Tool } from './sand'
import { SceneArt, ToolArt } from './SandArt'
import {
  flutter,
  FRIENDS,
  grow,
  hopOf,
  jump,
  newFriend,
  paintPlant,
  walk,
  type Flier,
  type Friend,
  type FriendKind,
} from './sandlife'
import { COLOUR_IDS, COLOURS, paintBox, type SandColour } from './sandpaint'
import { keptOf, newWorld, resized, SCENE_IDS, shotOf, tipped, worldOf, type SceneId, type World } from './sandscenes'
import { EVERY, sounds } from './sandsounds'
import type { ToyProps } from './types'
import { SAND_SAYS, SAND_TOOLS, SCENE_NAMES } from './words'
import '../styles/sand.css'
import { holdOn } from '../lib/hold'

/** One step of the sand, in milliseconds, and how many at most are made up for in one picture. */
const STEP_MS = 1000 / 75
const MOST_STEPS = 4
/** A short tap pours for this many steps too. */
const TAPPED = 16
const KEEP_MS = 800
const TURN_MS = 620
const UNDOS = 12
/** How wide a friend is, in squares, and how near a finger has to come to take hold of it. */
const WIDE = 15
const NEAR = 8
/** What is drawn for the wall is bigger than the squares. */
const BIG = 5

const RAINBOW = ['#ff5a5f', '#ffb52e', '#ffe066', '#5fd38a', '#4db4ff', '#b98bff']
const inkOf = (colour: SandColour): readonly string[] => (colour === 'rainbow' ? RAINBOW : [COLOURS[colour]])

type Finger = {
  /** Where it is, and how far the pouring has followed it: in squares. */
  x: number
  y: number
  atX: number
  atY: number
  steps: number
  up: boolean
  tool: Tool
  friend: Friend | null
  moved: boolean
}

export function SandToy({ onBack }: ToyProps) {
  const [tool, setTool] = useState<Tool>('sand')
  const [colour, setColour] = useState<SandColour>('rainbow')
  const [scene, setScene] = useState<SceneId>('beach')
  const [crowd, setCrowd] = useState<FriendKind[]>([])
  const [visitors, setVisitors] = useState(0)
  const [shelf, setShelf] = useState(false)
  const [turning, setTurning] = useState(false)
  const [undos, setUndos] = useState(0)
  const [guide, setGuide] = useState(false)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const stage = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const sprites = useRef(new Map<string, HTMLElement>())
  const sun = useRef<HTMLDivElement>(null)
  const s = useRef({
    world: null as World | null,
    image: null as ImageData | null,
    shots: [] as ReturnType<typeof shotOf>[],
    fingers: new Map<number, Finger>(),
    fliers: [] as Flier[],
    told: new Set<string>(),
    blooms: 0,
    heard: 0,
    left: 0,
    last: 0,
    /** The size of a square on the screen. */
    side: 4,
    still: false,
    busy: false,
    saving: undefined as ReturnType<typeof setTimeout> | undefined,
  })
  /** What the loop needs to know of this moment. */
  const now = useRef({ tool, colour, talking, shelf })
  useEffect(() => {
    now.current = { tool, colour, talking, shelf }
  })

  // ---------------------------------------------------------------- what is kept

  const keep = () => {
    const at = s.current
    clearTimeout(at.saving)
    at.saving = setTimeout(() => at.world && keepToy('sand', keptOf(at.world)), KEEP_MS)
  }
  const shoot = () => {
    const at = s.current
    if (!at.world) return
    at.shots = [...at.shots, shotOf(at.world)].slice(-UNDOS)
    setUndos(at.shots.length)
  }
  const show = (world: World) => {
    const at = s.current
    at.world = world
    at.fliers = []
    setScene(world.scene)
    setVisitors(0)
    setCrowd(world.friends.map(({ kind }) => kind))
  }

  // ---------------------------------------------------------------- what is said

  /** Said once in a visit, and only when nobody else is talking: what she has just found out. */
  const remark = (which: keyof typeof SAND_SAYS) => {
    const at = s.current
    if (at.told.has(which) || now.current.talking || now.current.shelf) return
    at.told.add(which)
    now.current.talking = true
    void say(SAND_SAYS[which], true)
  }

  // ---------------------------------------------------------------- the loop

  const sunny = (x: number, y: number): boolean => {
    for (const one of s.current.fingers.values()) {
      if (one.tool === 'sun' && Math.hypot(one.x - x, one.y - y) < SUNNY + 3) return true
    }
    return false
  }

  /** What the fingers do in one step. */
  const handle = (world: World): void => {
    const { box } = world
    for (const [id, one] of s.current.fingers) {
      one.steps++
      if (one.up && (one.steps > TAPPED || one.friend)) {
        s.current.fingers.delete(id)
        continue
      }
      if (one.friend) {
        if (!one.moved) continue
        one.friend.x = Math.min(box.w - 2, Math.max(1, one.x))
        one.friend.y = Math.min(box.h - 1, Math.max(4, Math.round(one.y + WIDE / 3)))
        one.friend.swims = false
        continue
      }
      // A quick finger leaves no gaps.
      const far = Math.hypot(one.x - one.atX, one.y - one.atY)
      const parts = Math.min(40, Math.max(1, Math.ceil(far / 2.5)))
      const [fromX, fromY] = [one.atX, one.atY]
      for (let n = 1; n <= parts; n++) {
        pour(
          box,
          one.tool,
          now.current.colour,
          fromX + ((one.x - fromX) * n) / parts,
          fromY + ((one.y - fromY) * n) / parts,
          Math.random,
        )
      }
      one.atX = one.x
      one.atY = one.y
      if (one.tool === 'broom') {
        world.plants = world.plants.filter((plant) => {
          const gone = Math.abs(plant.x - one.x) < 6 && one.y > plant.y - plant.grown - 5 && one.y < plant.y + 5
          if (gone) sfx.puff()
          return !gone
        })
      }
    }
  }

  const tick = (world: World) => {
    const at = s.current
    handle(world)
    step(world.box, Math.random)
    const before = world.plants.length
    for (const plant of grow(world.box, world.plants, sunny, Math.random)) {
      sounds.bloom(at.blooms++ + plant.hue)
      remark('blooms')
    }
    if (world.plants.length > before) remark('sprouts')
    for (const one of world.friends) if (walk(world.box, one, Math.random)) remark('swims')
    for (const event of world.box.happened) remark(event)
    world.box.happened.clear()
    // Somebody comes to see the flowers.
    const open = world.plants.filter((plant) => plant.open === 3).length
    const want = open >= 5 ? 2 : open >= 1 ? 1 : 0
    if (want > at.fliers.length) {
      at.fliers.push({ x: Math.random() < 0.5 ? -6 : world.box.w + 6, y: world.box.h * 0.2, way: 1, at: null, wait: 0 })
      setVisitors(at.fliers.length)
      remark('visit')
    }
    for (const one of at.fliers) flutter(world.box, one, world.plants, Math.random)
  }

  const draw = (world: World) => {
    const at = s.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const { w, h } = world.box
    if (cv.width !== w || cv.height !== h || !at.image) {
      cv.width = w
      cv.height = h
      at.image = ctx.createImageData(w, h)
    }
    paintBox(world.box, at.image.data, at.still)
    for (const plant of world.plants) paintPlant(plant, at.image.data, w, h)
    ctx.putImageData(at.image, 0, 0)
    world.friends.forEach((one, n) => {
      const el = sprites.current.get(`friend${n}`)
      if (!el) return
      const deep = one.swims ? 3.4 : -0.6
      const bob = one.swims ? Math.sin(world.box.time / 16 + n) * 0.5 : 0
      const waddle = one.rest === 0 && !one.swims ? Math.sin(world.box.time / 5) * 4 : 0
      el.style.transform = `translate(${(one.x - WIDE / 2) * at.side}px, ${(one.y - WIDE + 1 + deep + bob - hopOf(one)) * at.side}px) rotate(${waddle}deg) scaleX(${-one.way})`
    })
    at.fliers.forEach((one, n) => {
      const el = sprites.current.get(`flier${n}`)
      if (el)
        el.style.transform = `translate(${(one.x - 5) * at.side}px, ${(one.y - 6) * at.side}px) scaleX(${-one.way})`
    })
    const shining = [...at.fingers.values()].find((one) => one.tool === 'sun')
    if (sun.current) {
      sun.current.style.opacity = shining ? '1' : '0'
      if (shining) sun.current.style.transform = `translate(${shining.x * at.side}px, ${shining.y * at.side}px)`
    }
  }

  const sound = (time: number) => {
    const at = s.current
    const one = [...at.fingers.values()].find(({ friend, up }) => !friend && !up)
    if (!one || time - at.heard < EVERY[one.tool]) return
    at.heard = time
    sounds.pouring(one.tool)
  }

  useEffect(() => {
    const at = s.current
    at.still = calm()
    const el = stage.current!
    const fit = () => {
      const { width, height } = el.getBoundingClientRect()
      if (!width || !height) return
      const { w, h } = gridFor(width, height)
      at.side = width / w
      el.style.setProperty('--square', `${at.side}px`)
      if (at.world) at.world = resized(at.world, w, h)
      else {
        const kept = worldOf(loadToy('sand'))
        show(kept ? resized(kept, w, h) : newWorld('beach', w, h))
      }
    }
    fit()
    const watcher = new ResizeObserver(fit)
    watcher.observe(el)
    let frame = 0
    const go = (time: number) => {
      frame = requestAnimationFrame(go)
      const { world } = at
      if (!world) return
      at.left = Math.min(at.left + time - (at.last || time), STEP_MS * MOST_STEPS)
      at.last = time
      if (!at.busy && !now.current.shelf) {
        while (at.left >= STEP_MS) {
          at.left -= STEP_MS
          tick(world)
        }
        sound(time)
      } else at.left = 0
      draw(world)
    }
    frame = requestAnimationFrame(go)
    return () => {
      cancelAnimationFrame(frame)
      watcher.disconnect()
      clearTimeout(at.saving)
      if (at.world) keepToy('sand', keptOf(at.world))
    }
    // Set up once: everything it needs is in refs.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  useMount(() => {
    setGuide(needsGuide('toy-sand'))
    void say(SAND_SAYS.how)
  })

  // ---------------------------------------------------------------- the fingers, as many as there are

  const place = (event: PointerEvent<HTMLElement>): [number, number] => {
    const { left, top } = stage.current!.getBoundingClientRect()
    return [(event.clientX - left) / s.current.side, (event.clientY - top) / s.current.side]
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    const at = s.current
    const { world } = at
    if (!world || at.busy || shelf || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    if (guide) {
      setGuide(false)
      markGuided('toy-sand')
    }
    const [x, y] = place(event)
    const friend = world.friends.find((one) => Math.hypot(one.x - x, one.y - WIDE / 2 - y) < NEAR) ?? null
    const finger: Finger = { x, y, atX: x, atY: y, steps: 0, up: false, tool, friend, moved: false }
    if (friend && tool !== 'broom') {
      jump(friend)
      sounds.friend(friend.kind)
      at.fingers.set(event.pointerId, finger)
      return
    }
    finger.friend = null
    if (at.fingers.size === 0) shoot()
    if (tool === 'friend') {
      bring(world, x, y)
      return
    }
    at.fingers.set(event.pointerId, finger)
  }

  /** The next friend comes, right where she tapped. When all are there, the first goes there. */
  const bring = (world: World, x: number, y: number) => {
    const kind = FRIENDS[world.friends.length % FRIENDS.length]
    const one =
      world.friends.length < FRIENDS.length
        ? newFriend(nextFriend(world.friends) ?? kind, x, Math.round(y))
        : world.friends.shift()!
    one.x = x
    one.y = Math.round(Math.min(world.box.h - 1, y + WIDE / 2))
    world.friends = [...world.friends, one]
    setCrowd(world.friends.map((each) => each.kind))
    sounds.friend(one.kind)
    keep()
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const one = s.current.fingers.get(event.pointerId)
    if (!one || one.up) return
    const [x, y] = place(event)
    if (Math.hypot(x - one.x, y - one.y) > 0.5) one.moved = true
    one.x = x
    one.y = y
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const one = s.current.fingers.get(event.pointerId)
    if (!one) return
    one.up = true
    // The number of this finger can come again at once.
    s.current.fingers.delete(event.pointerId)
    s.current.fingers.set(-1 - event.pointerId - Math.round(event.timeStamp), one)
    keep()
  }

  // ---------------------------------------------------------------- the buttons

  const undo = () => {
    unlockAudio()
    const at = s.current
    const last = at.shots.pop()
    if (!last || !at.world || at.busy) return
    sfx.flip()
    setUndos(at.shots.length)
    const { w, h } = at.world.box
    show(resized(last, w, h))
    keep()
  }

  const turn = () => {
    unlockAudio()
    const at = s.current
    if (!at.world || at.busy || shelf) return
    shoot()
    sfx.whoosh()
    void say(SAND_SAYS.over)
    const over = () => {
      tipped(at.world!)
      at.fliers = []
      setVisitors(0)
      at.busy = false
      setTurning(false)
      keep()
    }
    if (at.still) return over()
    at.busy = true
    at.fingers.clear()
    setTurning(true)
    later(over, TURN_MS)
  }

  const open = () => {
    unlockAudio()
    sfx.tap()
    setShelf(!shelf)
    if (!shelf) void say(SAND_SAYS.boxes)
  }
  const choose = (id: SceneId) => {
    unlockAudio()
    sfx.pop()
    const at = s.current
    setShelf(false)
    if (!at.world) return
    shoot()
    const { w, h } = at.world.box
    show(newWorld(id, w, h))
    void say(SCENE_NAMES[id])
    keep()
  }

  const take = (id: Tool) => {
    unlockAudio()
    sfx.tap()
    setTool(id)
    void say(SAND_TOOLS[id])
  }
  const dip = (id: SandColour) => {
    unlockAudio()
    sfx.tap()
    setColour(id)
    setTool('sand')
  }

  /** The box as a picture, with the sky behind it and everybody in it. */
  const hang = () => {
    unlockAudio()
    const { world } = s.current
    const cv = canvas.current
    if (!world || !cv || !stage.current) return
    const { w, h } = world.box
    const out = document.createElement('canvas')
    out.width = w * BIG
    out.height = h * BIG
    const ctx = out.getContext('2d')
    if (!ctx) return
    const sky = ctx.createLinearGradient(0, 0, 0, out.height)
    const look = getComputedStyle(stage.current)
    sky.addColorStop(0, look.getPropertyValue('--sand-sky').trim() || '#bfe6fb')
    sky.addColorStop(1, look.getPropertyValue('--sand-low').trim() || '#fff3dc')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, out.width, out.height)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(cv, 0, 0, out.width, out.height)
    ctx.imageSmoothingEnabled = true
    world.friends.forEach((one, n) => {
      const img = sprites.current.get(`friend${n}`)?.querySelector('img')
      if (!img?.complete || !img.naturalWidth) return
      ctx.save()
      ctx.translate(one.x * BIG, (one.y + 1 + (one.swims ? 3.4 : -0.6) - WIDE / 2) * BIG)
      ctx.scale(-one.way, 1)
      ctx.drawImage(img, (-WIDE / 2) * BIG, (-WIDE / 2) * BIG, WIDE * BIG, WIDE * BIG)
      ctx.restore()
    })
    void keepPicture(out.toDataURL('image/png'), Date.now())
    sfx.star()
    void say(SAND_SAYS.hung, true)
  }

  const hold = (name: string) => (el: HTMLElement | null) => {
    if (el) sprites.current.set(name, el)
    else sprites.current.delete(name)
  }
  const coming = FRIENDS.find((kind) => !crowd.includes(kind)) ?? crowd[0] ?? 'duck'

  return (
    <div className="screen sand">
      <TopBar
        back
        onHome={onBack}
        prompt={shelf ? SAND_SAYS.boxes : 'Magic sand'}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(shelf ? SAND_SAYS.boxes : SAND_SAYS.how)
        }}
      >
        <div className="sand-acts">
          <button className={`round-btn ${undos === 0 ? 'sand-dim' : ''}`} onClick={undo} aria-label="Undo">
            <Icon name="undo" />
          </button>
          <button className="round-btn" onClick={turn} aria-label="Turn the box over">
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
              <path d="M8 4v15M8 4 4.4 7.8M8 4l3.6 3.8M16 20V5M16 20l-3.6-3.8M16 20l3.6-3.8" />
            </svg>
          </button>
          <button className="round-btn" onClick={hang} aria-label="Hang it on my wall">
            <Icon name="frame" />
          </button>
          <button
            className={`round-btn sand-boxes ${shelf ? 'on' : ''}`}
            onClick={open}
            aria-label={SAND_SAYS.boxes}
            aria-pressed={shelf}
          >
            <Icon name="page" />
          </button>
        </div>
      </TopBar>
      <main
        ref={stage}
        className={`sand-stage in-${scene} with-${tool}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div className={`sand-box ${turning ? 'turning' : ''}`}>
          <canvas ref={canvas} aria-hidden="true" />
          {crowd.map((kind, n) => (
            <span key={kind} ref={hold(`friend${n}`)} className="sand-friend">
              <img src={emojiUrl(kind)} alt="" draggable={false} />
            </span>
          ))}
          {Array.from({ length: visitors }, (_, n) => (
            <span key={`flier${n}`} ref={hold(`flier${n}`)} className="sand-flier">
              <img src={emojiUrl('butterfly')} alt="" draggable={false} />
            </span>
          ))}
        </div>
        <div ref={sun} className="sand-sun" aria-hidden="true">
          <img src={emojiUrl('sun')} alt="" draggable={false} />
        </div>
        {guide && !shelf && <Hand className="sand-hand" />}
        {shelf && (
          <div className="sand-shelf" role="group" aria-label={SAND_SAYS.boxes}>
            {SCENE_IDS.map((id) => (
              <button
                key={id}
                className={`sand-tile ${id === scene ? 'on' : ''}`}
                onClick={() => choose(id)}
                aria-label={SCENE_NAMES[id]}
              >
                <SceneArt scene={id} />
              </button>
            ))}
          </div>
        )}
      </main>
      <div className="sand-tools">
        <div className="sand-row" role="group" aria-label="What to pour">
          {TOOLS.map((id) => (
            <button
              key={id}
              className={`sand-pick ${tool === id ? 'on' : ''}`}
              onClick={() => take(id)}
              aria-label={SAND_TOOLS[id]}
              aria-pressed={tool === id}
            >
              <ToolArt tool={id} ink={inkOf(colour)} friend={coming} />
            </button>
          ))}
        </div>
        <div
          className={`sand-row sand-colours ${tool === 'sand' ? '' : 'quiet'}`}
          role="group"
          aria-label="Colours of the sand"
        >
          {COLOUR_IDS.map((id) => (
            <button
              key={id}
              className={`sand-pick sand-ink is-${id} ${colour === id ? 'on' : ''}`}
              style={id === 'rainbow' ? undefined : ({ '--ink-of': COLOURS[id] } as CSSProperties)}
              onClick={() => dip(id)}
              aria-label={id}
              aria-pressed={colour === id}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const nextFriend = (there: readonly Friend[]): FriendKind | undefined =>
  FRIENDS.find((kind) => !there.some((one) => one.kind === kind))
