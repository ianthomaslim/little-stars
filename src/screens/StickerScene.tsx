/**
 * A place for her stickers. She drags them in from the tray (or taps them),
 * moves them about, makes them bigger, turns them round, and hears their
 * names. The book tells a story about whatever she has put there, acted out
 * by the stickers. Before the end it stops, and she picks what comes next.
 *
 * Nothing is won or lost here. What she makes is kept.
 */
import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { Scenery } from '../components/Scenery'
import { TopBar } from '../components/TopBar'
import { GROUPS, roleOf } from '../data/cast'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { PLACES, type PlaceId } from '../data/places'
import { namesOf } from '../games/names'
import { makeTale, NOW_YOU, whatNext, type Act, type Page } from '../games/tale'
import { playLine, stopClips } from '../lib/clips'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { go, goHome } from '../lib/router'
import {
  MOST,
  SIZES,
  UNIT,
  firstSize,
  halfOf,
  inside,
  spotFor,
  stuckAt,
  walkedTo,
  wornBy,
  type Placed,
} from '../lib/scene'
import { breakDue } from '../lib/session'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { stopSpeaking, voiceOn } from '../lib/speech'
import { getState, markGuided, needsGuide, setScene, useStore } from '../lib/store'
import { useSay } from '../lib/talk'
import { holdOn } from '../lib/hold'

/** Further than this from where it was touched (px), a sticker is being moved, not tapped. */
const DRAGGED = 9
/** A finger hides what it holds, so a sticker taken from the tray floats a little above it. */
const LIFT = 34
/** From this many stickers on, the tray is sorted into groups. */
const SORTED_FROM = 9
/** With this many in the scene there is enough for a story. */
const ENOUGH = 3
/** The name of a sticker she has just put in stays up this long... */
const NAME_MS = 2600
/** ...and with the buttons beside it until she does something else, or for this long. */
const TOOLS_MS = 20000
/** Nothing put in yet: the words again, and the hand. */
const IDLE_MS = 14000
/** The story waits for her to pick a sticker: after this long it asks again, and then again, and then lets it be. */
const ASK_AGAIN_MS = 15000
/** A sticker takes this long to walk over to another one. */
const WALK_MS = 850

/** What the magic wand does to someone's size. The same as in .stuck.grown. */
const GROWS = 1.6

const NONE: Placed[] = []
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const COLOURS: Record<PlaceId, [string, string]> = {
  farm: ['#5fb35a', '#46923f'],
  beach: ['#2ea9dc', '#1c86b3'],
  city: ['#ff8a5c', '#dd6636'],
  sea: ['#2f86c9', '#1f67a0'],
  castle: ['#b277dd', '#9055bf'],
  space: ['#6a63c9', '#4d47a6'],
  snow: ['#5b9fdc', '#3f7fb9'],
  jungle: ['#3f9a53', '#2c783d'],
  fair: ['#ff7b7b', '#d95757'],
}
/** These go up when they are ridden. */
const GOES_UP: readonly EmojiId[] = ['rocket', 'airplane', 'helicopter', 'balloon']
/** Where clothes go when the story puts them on: how far below the middle, in halves of whoever wears them. */
const WORN_AT: Partial<Record<EmojiId, number>> = { crown: -0.9, hat: -0.9, cap: -0.8, ribbon: -0.8, sunglasses: -0.1 }
const WORN_LOW = 0.75

type Spot = { x: number; y: number }
type Mood = 'hop' | 'spin' | 'wiggle' | 'walk' | 'land'
/** Where the story has taken the stickers. Their own places are not touched. */
type Acting = {
  spots: Partial<Record<EmojiId, Spot>>
  eaten: EmojiId[]
  grown: EmojiId[]
  /** Who has which clothes on. */
  worn: Partial<Record<EmojiId, EmojiId>>
}
const RESTING: Acting = { spots: {}, eaten: [], grown: [], worn: {} }

/** The page of the story that is being told. */
type Telling = {
  page: Page
  at: number
  of: number
  /** Her turn: the story has stopped. */
  hers?: boolean
  /** What she can pick from, and what happens then. */
  picks?: EmojiId[]
  after?: (id: EmojiId) => Page[]
}

type Drag = {
  /** The finger it follows. A second one does not count. */
  pointer: number
  id: EmojiId
  from: 'tray' | 'scene'
  startX: number
  startY: number
  /** From the finger to the middle of the sticker. */
  offX: number
  offY: number
  x: number
  y: number
  moved: boolean
  el: HTMLElement
  /** The clothes it has on, which come along: how far they are from its middle, as parts of the scene. */
  along: { id: EmojiId; dx: number; dy: number; el: HTMLElement }[]
}

export function StickerScene({ place, onBreak }: { place: PlaceId; onBreak: () => void }) {
  const info = PLACES[place]
  const won = useStore((s) => s.stickers)
  const placed = useStore((s) => s.scenes[place]) ?? NONE
  const [tab, setTab] = useState('new')
  /** The sticker with its name up, and which of its names that is. */
  const [named, setNamed] = useState<{ id: EmojiId; at: number } | null>(null)
  /** The sticker with the buttons beside it. */
  const [picked, setPicked] = useState<EmojiId | null>(null)
  const [moods, setMoods] = useState<Partial<Record<EmojiId, { mood: Mood; n: number }>>>({})
  const [held, setHeld] = useState<{ id: EmojiId; size: number } | null>(null)
  const [over, setOver] = useState(false)
  const [broom, setBroom] = useState<'ready' | 'sure' | 'undo'>('ready')
  const [tale, setTale] = useState<Telling | null>(null)
  const [acting, setActing] = useState(RESTING)
  const [strolling, setStrolling] = useState(false)
  /** What the last story asked her. */
  const [turn, setTurn] = useState<string | null>(null)
  const [calls, setCalls] = useState(false)
  const [way, setWay] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null)
  const [ends, setEnds] = useState({ start: true, end: true })
  const { say, talking, caption } = useSay()
  const alive = useAlive()
  const later = useLater()

  const stage = useRef<HTMLDivElement>(null)
  const tray = useRef<HTMLDivElement>(null)
  const float = useRef<HTMLImageElement>(null)
  const now = useRef({
    drag: null as Drag | null,
    /** The click that follows a drag is not a tap. */
    dragged: false,
    acting: RESTING,
    tidied: NONE,
    n: 0,
    tag: 0,
    /** Goes up when a story begins and when one is stopped. */
    telling: 0,
    invited: false,
    idle: null as ReturnType<typeof setTimeout> | null,
  })

  const there = () => getState().scenes[place] ?? NONE
  const isThere = (id: EmojiId) => placed.some((p) => p.id === id)
  const lastPage = tale?.hers === true
  /** While a story is being told the stickers are busy. */
  const busy = tale !== null && !lastPage

  const opening = placed.length === 0 ? `Put your stickers ${info.where}!` : `What is happening ${info.where}?`
  const prompt = turn ?? opening

  const groups = GROUPS.filter((group) => won.some((id) => group.roles.includes(roleOf(id))))
  const shown = [...won].reverse().filter((id) => {
    const group = GROUPS.find((g) => g.id === tab)
    return !group || group.roles.includes(roleOf(id))
  })

  // ---------------------------------------------------------------- talking

  const tellHer = (text: string, show = false) => {
    stopClips()
    return say(text, show)
  }

  const rest = () => {
    if (now.current.idle) clearTimeout(now.current.idle)
    now.current.idle = null
    setWay(null)
  }

  const feel = (id: EmojiId, mood: Mood) => {
    const n = ++now.current.n
    setMoods((m) => ({ ...m, [id]: { mood, n } }))
  }

  const letBe = () => {
    now.current.tag++
    setPicked(null)
    setNamed(null)
  }

  /** Takes the name and the buttons away after a while, unless something has been done with them since. */
  const letBeAfter = (ms: number) => {
    const mine = ++now.current.tag
    later(() => {
      if (now.current.tag === mine) letBe()
    }, ms)
  }

  /** Says one of a sticker's names and shows how it is written. */
  const nameIt = (id: EmojiId, at: number): Promise<boolean> => {
    const name = namesOf(id)[at]
    setNamed({ id, at })
    if (name.clip) return playLine([name.clip]).then(() => false)
    return tellHer(name.say ?? name.text)
  }

  const showHand = () => {
    const box = stage.current?.getBoundingClientRect()
    const from = tray.current?.querySelector('.scene-sticker:not(.used)')?.getBoundingClientRect()
    if (!box || !from) return
    setWay({
      fx: from.left + from.width / 2,
      fy: from.top + from.height / 2,
      tx: box.left + box.width / 2,
      ty: box.top + box.height * ((info.ground[0] + info.ground[1]) / 2),
    })
    later(() => setWay(null), 5400)
  }

  // ---------------------------------------------------------------- putting in, moving, putting back

  const put = (id: EmojiId, spot?: Spot) => {
    const others = there()
    if (others.some((p) => p.id === id)) return
    if (others.length >= MOST) {
      sfx.wrong()
      void tellHer('There is no more room. Put a sticker back first!', true)
      return
    }
    rest()
    setScene(place, [
      ...others,
      { id, ...(spot ?? spotFor(place, id, others, Math.random)), size: firstSize(id), flip: false },
    ])
    setPicked(null)
    setBroom('ready')
    sfx.pop()
    buzz()
    feel(id, 'land')
    const invite = others.length + 1 >= ENOUGH && needsGuide('tale') && !now.current.invited
    if (invite) {
      now.current.invited = true
      setCalls(true)
    }
    letBeAfter(NAME_MS)
    void nameIt(id, 0).then((quiet) => {
      if (quiet && invite) void tellHer('Now tap the book. I will tell you a story!', true)
    })
  }

  const putBack = (id: EmojiId) => {
    setScene(
      place,
      there().filter((p) => p.id !== id),
    )
    letBe()
    sfx.flip()
  }

  const change = (id: EmojiId, how: (p: Placed) => Partial<Placed>) => {
    setScene(
      place,
      there().map((p) => (p.id === id ? { ...p, ...how(p) } : p)),
    )
  }

  const resize = (id: EmojiId, by: number) => {
    unlockAudio()
    sfx.hop(by > 0 ? 5 : 1)
    letBeAfter(TOOLS_MS)
    change(id, (p) => ({ size: Math.min(SIZES.length - 1, Math.max(0, p.size + by)) }))
  }

  /** A sticker in the scene was tapped: it hops and says its name, in the next language each time. */
  const tapThere = (id: EmojiId) => {
    unlockAudio()
    rest()
    sfx.tap()
    feel(id, 'hop')
    setPicked(id)
    letBeAfter(TOOLS_MS)
    void nameIt(id, named?.id === id ? (named.at + 1) % namesOf(id).length : 0)
  }

  const tidy = () => {
    unlockAudio()
    stopDrag()
    letBe()
    if (broom === 'ready') {
      sfx.tap()
      setBroom('sure')
      later(() => setBroom((b) => (b === 'sure' ? 'ready' : b)), 6000)
      void tellHer('Put all the stickers back? Then tap the broom again.', true)
    } else if (broom === 'sure') {
      now.current.tidied = there()
      setScene(place, NONE)
      setTurn(null)
      setBroom('undo')
      sfx.flip()
      void tellHer('All tidy!')
    } else {
      setScene(place, now.current.tidied)
      setBroom('ready')
      sfx.pop()
      void tellHer('Here they are again!')
    }
  }

  // ---------------------------------------------------------------- dragging

  const take = (e: PointerEvent<HTMLElement>, id: EmojiId, from: Drag['from']) => {
    const s = now.current
    // What was being dragged has gone from the screen, and took the end of the drag with it.
    if (s.drag && !s.drag.el.isConnected) stopDrag()
    if (s.drag || busy || (e.pointerType === 'mouse' && e.button !== 0)) return
    if (from === 'tray' && isThere(id)) return
    unlockAudio()
    // Without this a mouse that leaves the sticker would drop it. A finger is followed anyway.
    if (e.pointerType === 'mouse') holdOn(e.currentTarget, e.pointerId)
    const box = e.currentTarget.getBoundingClientRect()
    const lift = e.pointerType === 'mouse' ? 0 : LIFT
    s.drag = {
      pointer: e.pointerId,
      id,
      from,
      startX: e.clientX,
      startY: e.clientY,
      offX: from === 'scene' ? box.left + box.width / 2 - e.clientX : 0,
      offY: from === 'scene' ? box.top + box.height / 2 - e.clientY : -lift,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      el: e.currentTarget,
      along: from === 'scene' ? clothesOf(id) : [],
    }
  }

  const clothesOf = (id: EmojiId): Drag['along'] => {
    const area = stage.current
    const stickers = there()
    const me = stickers.find((p) => p.id === id)
    if (!area || !me) return []
    const worn = wornBy(id, stickers, area.clientWidth, area.clientHeight)
    return stickers.flatMap((p) => {
      const el = worn.includes(p.id) && area.querySelector<HTMLElement>(`[data-sticker="${p.id}"]`)
      return el ? [{ id: p.id, dx: p.x - me.x, dy: p.y - me.y, el }] : []
    })
  }

  const middle = (d: Drag) => ({ x: d.x + d.offX, y: d.y + d.offY })

  /** Moves a sticker, and the clothes it has on, to a place in the scene. */
  const moveTo = (d: Drag, { x, y }: Spot) => {
    for (const { el, dx, dy } of [{ el: d.el, dx: 0, dy: 0 }, ...d.along]) {
      el.style.left = `${(x + dx) * 100}%`
      el.style.top = `${(y + dy) * 100}%`
    }
  }

  /** What is being dragged is moved directly, so that dragging does not redraw the whole screen. */
  const follow = () => {
    const d = now.current.drag
    const box = stage.current?.getBoundingClientRect()
    if (!d || !box) return
    const at = middle(d)
    const el = d.from === 'tray' ? float.current : d.el
    if (!el) return
    if (d.from === 'tray') {
      el.style.left = `${at.x}px`
      el.style.top = `${at.y}px`
    } else {
      moveTo(d, { x: (at.x - box.left) / box.width, y: (at.y - box.top) / box.height })
    }
  }
  useLayoutEffect(() => {
    if (held) follow()
  })

  const outside = (d: Drag) => {
    const box = stage.current?.getBoundingClientRect()
    const at = middle(d)
    return !box || at.x < box.left || at.x > box.right || at.y < box.top || at.y > box.bottom
  }

  const carry = (e: PointerEvent<HTMLElement>) => {
    const d = now.current.drag
    if (d?.pointer !== e.pointerId) return
    d.x = e.clientX
    d.y = e.clientY
    if (!d.moved) {
      const dx = Math.abs(d.x - d.startX)
      const dy = Math.abs(d.y - d.startY)
      if (Math.hypot(dx, dy) < DRAGGED) return
      const list = tray.current
      if (d.from === 'tray' && list && e.pointerType !== 'mouse') {
        // Along the tray is how the tray itself is moved.
        const along = list.scrollWidth > list.clientWidth + 4 ? dx > dy : dy > dx
        if (along && Math.hypot(dx, dy) < DRAGGED * 3) return
      }
      d.moved = true
      now.current.dragged = true
      rest()
      if (lastPage) endTale()
      letBe()
      sfx.tap()
      if (d.from === 'tray') {
        const box = stage.current?.getBoundingClientRect()
        const unit = box ? Math.min(box.width, box.height) * UNIT : 60
        setHeld({ id: d.id, size: SIZES[firstSize(d.id)] * unit })
      } else {
        for (const el of [d.el, ...d.along.map((a) => a.el)]) el.classList.add('dragged')
      }
    }
    follow()
    setOver(d.from === 'scene' && outside(d))
  }

  /** Puts a sticker that was dragged about back under the care of the page. */
  const release = (d: Drag, at: Spot | null) => {
    now.current.drag = null
    setHeld(null)
    setOver(false)
    for (const el of [d.el, ...d.along.map((a) => a.el)]) el.classList.remove('dragged')
    if (d.from === 'scene' && at) moveTo(d, at)
  }

  const drop = (e: PointerEvent<HTMLElement>) => {
    const d = now.current.drag
    if (d?.pointer !== e.pointerId) return
    if (!d.moved) {
      now.current.drag = null
      return
    }
    const box = stage.current?.getBoundingClientRect()
    const at = middle(d)
    const spot = box && { x: inside((at.x - box.left) / box.width), y: inside((at.y - box.top) / box.height) }
    const gone = outside(d) || !spot
    // Put back on its own: what it had on stays where it was.
    const was = there().find((p) => p.id === d.id)
    release(d, (gone ? was : spot) ?? null)
    if (d.from === 'tray') {
      if (!gone) put(d.id, spot)
      return
    }
    if (gone) {
      putBack(d.id)
      return
    }
    // The one moved last lies on top: a hat goes on a head, whichever was there first.
    if (was) {
      const clothes = d.along.map((a) => a.id)
      const moved = there()
        .filter((p) => clothes.includes(p.id))
        .map((p) => {
          const { dx, dy } = d.along.find((a) => a.id === p.id)!
          return { ...p, x: inside(spot.x + dx), y: inside(spot.y + dy) }
        })
      const others = there().filter((p) => p !== was && !clothes.includes(p.id))
      setScene(place, [...others, { ...was, ...spot }, ...moved])
    }
    sfx.pop()
  }

  const cancel = (e: PointerEvent<HTMLElement>) => {
    if (now.current.drag?.pointer === e.pointerId) stopDrag()
  }

  const stopDrag = () => {
    const d = now.current.drag
    if (!d) return
    release(d, there().find((p) => p.id === d.id) ?? null)
  }

  // ---------------------------------------------------------------- stories

  const act = (next: Acting) => {
    now.current.acting = next
    setActing(next)
  }

  /** Moves the stickers for a page of the story. */
  const perform = (acts: Act[], live: () => boolean) => {
    const box = stage.current?.getBoundingClientRect()
    if (!box) return
    const { width: w, height: h } = box
    const stickers = there()
    // Whoever is not on this page walks back to their own place, so that they do not all end up in a heap.
    const here = new Set(acts.flatMap((a) => ('other' in a ? [a.id, a.other] : [a.id])))
    const { spots, worn } = now.current.acting
    for (const [thing, who] of Object.entries(worn)) if (here.has(who)) here.add(thing as EmojiId)
    act({
      ...now.current.acting,
      spots: Object.fromEntries(Object.entries(spots).filter(([id]) => here.has(id as EmojiId))),
    })
    const at = (id: EmojiId): Spot => now.current.acting.spots[id] ?? stickers.find((p) => p.id === id)!
    const half = (id: EmojiId) => {
      const size = halfOf(stickers.find((p) => p.id === id)!.size, w, h)
      return now.current.acting.grown.includes(id) ? size * GROWS : size
    }
    const move = (id: EmojiId, x: number, y: number) => {
      const spot = { x: inside(x / w), y: inside(y / h) }
      const from = at(id)
      const moved: Acting['spots'] = { [id]: spot }
      // What they have on goes with them.
      for (const [thing, who] of Object.entries(now.current.acting.worn) as [EmojiId, EmojiId][]) {
        if (who !== id) continue
        const it = at(thing)
        moved[thing] = { x: it.x + spot.x - from.x, y: it.y + spot.y - from.y }
      }
      act({ ...now.current.acting, spots: { ...now.current.acting.spots, ...moved } })
    }
    const when = (ms: number, what: () => void) => later(() => live() && what(), ms)
    const taken: { x: number; to: EmojiId }[] = []
    let walked = 0

    for (const a of acts) {
      if (a.do === 'wear' && now.current.acting.worn[a.other] === a.id) {
        // Already on.
        feel(a.id, 'hop')
      } else if (a.do === 'beside' || a.do === 'wear') {
        const target = at(a.other)
        const gap = (half(a.id) + half(a.other)) * 0.84
        const room = half(a.id) * 0.6
        const free = (x: number) => x > room && x < w - room && !taken.some((t) => t.to === a.other && t.x === x)
        const [near, far] = [target.x * w - gap, target.x * w + gap]
        const [first, second] = at(a.id).x <= target.x ? [near, far] : [far, near]
        const x = free(first) ? first : free(second) ? second : first
        taken.push({ x, to: a.other })
        // Standing side by side, not middle by middle.
        move(a.id, x, target.y * h + half(a.other) - half(a.id))
        feel(a.id, 'walk')
        walked = WALK_MS
        if (a.do === 'wear') {
          when(WALK_MS + 150, () => {
            const me = at(a.id)
            sfx.pop()
            act({ ...now.current.acting, worn: { ...now.current.acting.worn, [a.other]: a.id } })
            move(a.other, me.x * w, me.y * h + half(a.id) * (WORN_AT[a.other] ?? WORN_LOW))
          })
          walked += 800
        }
      } else if (a.do === 'ride') {
        const seat = at(a.other)
        move(a.id, seat.x * w, seat.y * h - half(a.other) * 0.5 - half(a.id) * 0.4)
        feel(a.id, 'walk')
        when(WALK_MS + 100, () => {
          const [me, ride] = [at(a.id), at(a.other)]
          const up = GOES_UP.includes(a.other)
          // Forwards is to the left in these pictures, unless it was turned round.
          const forwards = stickers.find((p) => p.id === a.other)!.flip ? 1 : -1
          const room = (dir: number) => (dir < 0 ? ride.x - 0.12 : 0.88 - ride.x)
          const dir = room(forwards) > 0.15 ? forwards : -forwards
          const dx = dir * Math.min(up ? 0.2 : 0.42, Math.max(0, room(dir)))
          const dy = up ? -Math.max(0, Math.min(0.34, me.y - 0.12)) : 0
          move(a.other, (ride.x + dx) * w, (ride.y + dy) * h)
          move(a.id, (me.x + dx) * w, (me.y + dy) * h)
          feel(a.other, 'wiggle')
        })
        walked = WALK_MS
      } else if (a.do === 'eaten') {
        when(walked + 500, () => {
          sfx.munch()
          act({ ...now.current.acting, eaten: [...now.current.acting.eaten, a.id] })
        })
      } else if (a.do === 'grow') {
        when(walked + 700, () => {
          sfx.star()
          const { grown, spots: was, worn: on } = now.current.acting
          const me = at(a.id)
          // A hat grows with whoever has it on, and stays on top of them.
          const clothes = (Object.keys(on) as EmojiId[]).filter((thing) => on[thing] === a.id)
          const higher = clothes.map((thing) => {
            const it = at(thing)
            return [thing, { x: me.x + (it.x - me.x) * GROWS, y: me.y + (it.y - me.y) * GROWS }] as const
          })
          act({
            ...now.current.acting,
            grown: [...grown, a.id, ...clothes],
            spots: { ...was, ...Object.fromEntries(higher) },
          })
        })
      } else {
        const mood = a.do
        when(walked, () => feel(a.id, mood))
      }
    }
  }

  /** Everyone walks back to where she put them. */
  const settle = () => {
    act(RESTING)
    setMoods({})
    later(() => setStrolling(false), WALK_MS)
  }

  const endTale = () => {
    now.current.telling++
    setTale(null)
    settle()
  }

  /** Long enough to read along, and for the stickers to get where they are going, even with no voice. */
  const tellPage = async (page: Page) => {
    const reading = voiceOn() ? 1400 + page.text.length * 26 : 1900 + page.text.length * 62
    await Promise.all([tellHer(page.text), pause(reading)])
  }

  const tell = async () => {
    unlockAudio()
    rest()
    stopDrag()
    letBe()
    setBroom('ready')
    const stickers = there()
    if (stickers.length === 0) {
      sfx.tap()
      void tellHer('Put some stickers in first. Then I will tell you a story!', true)
      showHand()
      return
    }
    sfx.flip()
    setCalls(false)
    markGuided('tale')
    const mine = ++now.current.telling
    const live = () => alive() && now.current.telling === mine
    const ids = stickers.map((p) => p.id)
    const picks = stickers.length < MOST ? whatNext(won, ids, Math.random) : []
    const { pages, after } = makeTale(place, ids, Math.random, picks.length > 0)
    // Two more pages come when she has picked.
    const of = pages.length + (picks.length > 0 ? 2 : 0)
    const area = stage.current
    const worn = Object.fromEntries(
      stickers.flatMap((p) =>
        area ? wornBy(p.id, stickers, area.clientWidth, area.clientHeight).map((thing) => [thing, p.id]) : [],
      ),
    )
    act({ ...RESTING, worn })
    setStrolling(true)
    for (const [i, page] of pages.entries()) {
      const hers = i === pages.length - 1
      setTale({ page, at: i, of, hers, ...(hers && { picks, after }) })
      setMoods({})
      if (hers) {
        // Everyone goes back to where she had put them.
        act(RESTING)
        setTurn(picks.length > 0 ? null : page.text)
      } else {
        perform(page.acts, live)
      }
      await tellPage(page)
      if (!live()) return
      await pause(450)
      if (!live()) return
    }
    if (picks.length > 0) {
      for (let again = 0; again < 2; again++) {
        await pause(ASK_AGAIN_MS)
        if (!live()) return
        void tellHer(pages.at(-1)!.text)
      }
      await pause(ASK_AGAIN_MS)
    } else await pause(5000)
    if (live()) endTale()
  }

  /** She has picked what comes next: it joins the others in the scene, and the story goes on with it. */
  const goOn = async (id: EmojiId) => {
    if (!tale?.after) return
    const { after, at, of } = tale
    unlockAudio()
    stopDrag()
    letBe()
    const mine = ++now.current.telling
    const live = () => alive() && now.current.telling === mine
    const others = there()
    setScene(place, [...others, { id, ...spotFor(place, id, others, Math.random), size: firstSize(id), flip: false }])
    sfx.pop()
    buzz()
    feel(id, 'land')
    const [next, end] = after(id)
    setTale({ page: next, at: at + 1, of })
    await pause(700)
    if (!live()) return
    perform(next.acts, live)
    await tellPage(next)
    if (!live()) return
    await pause(450)
    if (!live()) return
    setTale({ page: end, at: at + 2, of })
    setMoods({})
    perform(end.acts, live)
    sfx.star()
    await tellPage(end)
    if (!live()) return
    await pause(1200)
    if (!live()) return
    setTurn(NOW_YOU)
    endTale()
  }

  // ---------------------------------------------------------------- the screen

  useMount(() => {
    if (placed.length === 0) {
      void tellHer(`This is the ${info.name}! Put your stickers in!`)
      if (needsGuide('scene')) {
        markGuided('scene')
        later(showHand, 900)
      }
      const again = (left: number) => {
        now.current.idle = setTimeout(() => {
          void tellHer('Tap a sticker, or pull it into the picture.', true)
          showHand()
          if (left > 1) again(left - 1)
        }, IDLE_MS)
      }
      again(2)
    } else {
      const story = needsGuide('tale') && placed.length >= ENOUGH
      if (story) setCalls(true)
      void tellHer(`Welcome back to the ${info.name}!${story ? ' Tap the book to hear a story.' : ''}`)
    }
    return () => {
      if (now.current.idle) clearTimeout(now.current.idle)
      stopClips()
      stopSpeaking()
    }
  })

  /** Which ends of the tray there is more behind. */
  const lookAtEnds = () => {
    const el = tray.current
    if (!el) return
    const [at, more] = [
      el.scrollLeft + el.scrollTop,
      el.scrollWidth - el.clientWidth + (el.scrollHeight - el.clientHeight),
    ]
    const next = { start: at < 6, end: at > more - 6 }
    setEnds((old) => (old.start === next.start && old.end === next.end ? old : next))
  }
  const telling = tale !== null
  useEffect(() => {
    const el = tray.current
    if (!el) return
    lookAtEnds()
    if (typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(lookAtEnds)
    watch.observe(el)
    return () => watch.disconnect()
  }, [telling, tab, won.length])

  const slide = (dir: number) => {
    unlockAudio()
    sfx.flip()
    const el = tray.current
    el?.scrollBy({ left: dir * el.clientWidth * 0.82, top: dir * el.clientHeight * 0.82, behavior: 'smooth' })
  }

  const home = () => {
    now.current.telling++
    stopClips()
    stopSpeaking()
    if (breakDue()) onBreak()
    else goHome()
  }

  const replay = () => {
    if (busy) return
    unlockAudio()
    void tellHer(prompt)
  }

  /** A tap that is really a tap: not the end of a drag, and not in the middle of a story. */
  const tap = (e: MouseEvent, what: () => void) => {
    e.stopPropagation()
    const drag = now.current.dragged
    now.current.dragged = false
    if (drag || busy) return
    if (lastPage) endTale()
    what()
  }

  const target = named && placed.find((p) => p.id === named.id)
  const name = named && namesOf(named.id)[named.at]
  const colours = { '--game': COLOURS[place][0], '--game-shade': COLOURS[place][1] } as CSSProperties

  return (
    <div className="screen scene" style={colours}>
      <TopBar onHome={home} prompt={prompt} caption={caption} onReplay={replay} talking={talking}>
        <div className="scene-actions">
          <button className="round-btn" onClick={() => go('/stickers')} aria-label="Sticker book">
            <img src={emojiUrl('books')} alt="" draggable={false} />
          </button>
          <button
            className={`round-btn scene-broom ${broom}`}
            onClick={tidy}
            disabled={telling || (placed.length === 0 && broom !== 'undo')}
            aria-label={
              broom === 'undo'
                ? 'Bring them back'
                : broom === 'sure'
                  ? 'Yes, put them all back'
                  : 'Put all stickers back'
            }
          >
            {broom === 'undo' ? <Icon name="undo" /> : <img src={emojiUrl('broom')} alt="" draggable={false} />}
          </button>
          <button
            className={`scene-story ${calls ? 'calls' : ''}`}
            onClick={() => (busy ? endTale() : void tell())}
            aria-label={busy ? 'Stop the story' : 'Tell a story'}
          >
            <Icon name={busy ? 'close' : 'book'} />
            <span>{busy ? 'Stop' : 'Story'}</span>
          </button>
        </div>
      </TopBar>
      <main className="scene-body" onPointerDownCapture={() => (now.current.dragged = false)}>
        <div
          ref={stage}
          className={`scene-stage scenery-box ${strolling ? 'strolling' : ''}`}
          onClick={(e) => tap(e, letBe)}
          data-place={place}
        >
          <Scenery place={place} />
          {placed.map((p) => {
            const mood = moods[p.id]
            const spot = acting.spots[p.id]
            return (
              <button
                key={p.id}
                className={[
                  'stuck',
                  spot ? 'out' : '',
                  picked === p.id ? 'picked' : '',
                  acting.eaten.includes(p.id) ? 'eaten' : '',
                  acting.grown.includes(p.id) ? 'grown' : '',
                  acting.worn[p.id] ? 'on' : '',
                ].join(' ')}
                style={{ ...stuckAt(p), ...(spot && walkedTo(p, spot)) } as CSSProperties}
                onPointerDown={(e) => take(e, p.id, 'scene')}
                onPointerMove={carry}
                onPointerUp={drop}
                onPointerCancel={cancel}
                onClick={(e) => tap(e, () => tapThere(p.id))}
                aria-label={emojiName(p.id)}
                data-sticker={p.id}
              >
                <Art id={p.id} flip={p.flip} mood={mood?.mood} n={mood?.n ?? 0} />
              </button>
            )
          })}
          {target && name && !held && (
            <Tag
              sticker={target}
              text={name.text}
              small={name.pinyin}
              lang={name.lang}
              tools={picked === target.id}
              onSay={(e) => tap(e, () => tapThere(target.id))}
              onSize={(by) => resize(target.id, by)}
              onFlip={() => {
                unlockAudio()
                sfx.flip()
                letBeAfter(TOOLS_MS)
                change(target.id, (p) => ({ flip: !p.flip }))
              }}
              onBack={() => putBack(target.id)}
            />
          )}
        </div>
        <div className={`scene-dock ${over ? 'over' : ''}`}>
          {tale ? (
            <div className={tale.picks?.length ? 'scene-page asking' : 'scene-page'} aria-live="polite">
              <Mascot className="scene-teller" mood={lastPage && !tale.picks?.length ? 'think' : 'happy'} />
              <p key={tale.at}>{withNames(tale.page)}</p>
              {tale.picks && tale.picks.length > 0 && (
                <div className="scene-picks" role="group" aria-label="What comes next?">
                  {tale.picks.map((id) => (
                    <button key={id} onClick={() => void goOn(id)} aria-label={emojiName(id)}>
                      <img src={emojiUrl(id)} alt="" draggable={false} />
                    </button>
                  ))}
                </div>
              )}
              <div className="scene-dots" aria-hidden="true">
                {Array.from({ length: tale.of }, (_, i) => (
                  <i key={i} className={i <= tale.at ? 'on' : ''} />
                ))}
              </div>
            </div>
          ) : (
            <>
              {won.length >= SORTED_FROM && (
                <div className="scene-tabs" role="group" aria-label="Kinds of stickers">
                  {[{ id: 'new', name: 'All my stickers', icon: 'glowstar' as EmojiId }, ...groups].map((group) => (
                    <button
                      key={group.id}
                      className={tab === group.id ? 'on' : ''}
                      aria-pressed={tab === group.id}
                      aria-label={group.name}
                      onClick={() => {
                        unlockAudio()
                        sfx.tap()
                        stopDrag()
                        tray.current?.scrollTo({ left: 0, top: 0 })
                        setTab(group.id)
                        void tellHer(group.name)
                      }}
                    >
                      <img src={emojiUrl(group.icon)} alt="" draggable={false} />
                    </button>
                  ))}
                </div>
              )}
              <div className="scene-tray">
                {!ends.start && (
                  <button className="scene-arrow before" onClick={() => slide(-1)} aria-label="Stickers before">
                    <Icon name="back" />
                  </button>
                )}
                <div ref={tray} className="scene-list" onScroll={lookAtEnds}>
                  {shown.map((id) => (
                    <button
                      key={id}
                      className={`scene-sticker ${isThere(id) ? 'used' : ''} ${held?.id === id ? 'held' : ''}`}
                      onPointerDown={(e) => take(e, id, 'tray')}
                      onPointerMove={carry}
                      onPointerUp={drop}
                      onPointerCancel={cancel}
                      onClick={(e) =>
                        tap(e, () => {
                          unlockAudio()
                          if (isThere(id)) tapThere(id)
                          else put(id)
                        })
                      }
                      aria-label={isThere(id) ? `${emojiName(id)}, in the picture` : emojiName(id)}
                      data-tray={id}
                    >
                      <img src={emojiUrl(id)} alt="" draggable={false} />
                    </button>
                  ))}
                  {Array.from({ length: Math.max(0, 5 - won.length) }, (_, i) => (
                    <span key={i} className="scene-sticker empty" aria-hidden="true" />
                  ))}
                </div>
                {!ends.end && (
                  <button className="scene-arrow after" onClick={() => slide(1)} aria-label="More stickers">
                    <Icon name="next" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </main>
      {held && (
        <img
          ref={float}
          className="scene-float"
          src={emojiUrl(held.id)}
          alt=""
          draggable={false}
          style={{ width: held.size, height: held.size }}
        />
      )}
      {way && !held && (
        <span
          className="puzzle-hand"
          style={
            {
              '--fx': `${way.fx}px`,
              '--fy': `${way.fy}px`,
              '--tx': `${way.tx}px`,
              '--ty': `${way.ty}px`,
            } as CSSProperties
          }
        >
          <Hand />
        </span>
      )}
    </div>
  )
}

/**
 * The picture of a sticker, and how it moves on the spot. A new `n` starts the movement again, with the same picture:
 * a new one would have to be drawn first, its white edge and shadow too, and the start would stutter.
 */
const Art = memo(function Art({ id, flip, mood, n }: { id: EmojiId; flip: boolean; mood?: Mood; n: number }) {
  const art = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = art.current
    if (!el || n === 0) return
    el.style.animation = 'none'
    void el.offsetWidth
    el.style.animation = ''
  }, [n])
  return (
    <span ref={art} className={`stuck-art ${mood ?? ''}`}>
      <img className={flip ? 'flipped' : ''} src={emojiUrl(id)} alt="" draggable={false} />
    </span>
  )
})

/** The words of a page, with the stickers it is about in bold. */
function withNames({ text, acts }: Page) {
  const names = [...new Set(acts.flatMap((a) => ('other' in a ? [a.id, a.other] : [a.id])).map(emojiName))]
  if (names.length === 0) return text
  names.sort((a, b) => b.length - a.length)
  return text.split(new RegExp(`\\b(${names.join('|')})\\b`)).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))
}

type TagProps = {
  sticker: Placed
  text: string
  small?: string
  lang: 'en' | 'id' | 'zh'
  tools: boolean
  onSay: (e: MouseEvent) => void
  onSize: (by: number) => void
  onFlip: () => void
  onBack: () => void
}

/** The name of a sticker, and what can be done with it, above or below it: wherever there is more room. */
function Tag({ sticker, text, small, lang, tools, onSay, onSize, onFlip, onBack }: TagProps) {
  const half = SIZES[sticker.size] * UNIT * 50
  const below = sticker.y < 0.46
  const edge = `${sticker.y * 100}% ${below ? '+' : '-'} ${half}cqmin`
  // However long the name is, all of it stays inside the picture.
  const tag = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const box = tag.current
    if (box) box.style.setProperty('--half', `${box.offsetWidth / 2 + 4}px`)
  }, [text, small, lang, tools])
  return (
    <div
      ref={tag}
      className={`scene-tag ${below ? 'below' : 'above'} ${tools ? 'with-tools' : ''}`}
      style={{ '--x': `${sticker.x * 100}%`, '--y': `calc(${edge})` } as CSSProperties}
      onClick={(e) => e.stopPropagation()}
    >
      <button className={`scene-name ${lang}`} onClick={onSay} lang={lang}>
        {text}
        {small && <small>{small}</small>}
      </button>
      {tools && (
        <div className="scene-tools">
          <button onClick={() => onSize(-1)} disabled={sticker.size === 0} aria-label="Smaller">
            <Icon name="minus" />
          </button>
          <button onClick={() => onSize(1)} disabled={sticker.size === SIZES.length - 1} aria-label="Bigger">
            <Icon name="plus" />
          </button>
          <button onClick={onFlip} aria-label="Turn round">
            <Icon name="flip" />
          </button>
          <button className="back" onClick={onBack} aria-label="Put it back">
            <Icon name="putback" />
          </button>
        </div>
      )}
    </div>
  )
}
