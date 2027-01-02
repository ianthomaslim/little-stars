/**
 * Clay Pots: clay on a turning wheel, which gives way to her finger. She paints it while it turns, or while it
 * stands still, and bakes it in the kiln. Whatever it has become, a vase, a bowl, a cup, it is put to use at once,
 * and it stands on her shelf until she gives it to a friend. There is no wrong pot.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useLater, useMount } from '../lib/hooks'
import { hiss, sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { keepToy, loadToy } from './keep'
import { drawDoor, drawKiln, FITS } from './potkiln'
import {
  drawMark,
  drawPot,
  drawShadow,
  drawWheel,
  filling,
  makeSkin,
  paintSkin,
  refresh,
  touched,
  type Look,
  type Place,
  type Skin,
} from './potpaint'
import { PotIcon, Workshop } from './PotsArt'
import { PotsShelf } from './PotsShelf'
import {
  cleanPot,
  forKeeping,
  GLAZE_IDS,
  GLAZES,
  isBrush,
  isStamp,
  kindOf,
  lump,
  MOST_POINTS,
  PLACES,
  pointsOf,
  press,
  pull,
  REACH,
  simpler,
  TOOLS,
  widthAt,
  type Glaze,
  type Mark,
  type Pot,
  type Tool,
} from './pots'
import { roomFor } from './potroom'
import { GIFT_SAYS, GLAZE_NAMES, KIND_SAYS, LOOK_SAYS, POT_SAYS, TOOL_NAMES } from './potwords'
import type { ToyProps } from './types'
import { usePictures } from './usePictures'
import '../styles/pots.css'
import { holdOn } from '../lib/hold'

type Stage = 'shape' | 'paint' | 'bake' | 'done' | 'shelf' | 'look' | 'gift'
const AT_THE_WHEEL: readonly Stage[] = ['shape', 'paint', 'bake', 'done', 'look', 'gift']
/** Times round in a second. */
const SPIN = { shape: 0.62, paint: 0.42, done: 0.12 }
const CALM = 0.35
/** One in the measure of the wheel is never more dots than this: a pot has to be drawn in time on a small device. */
const FINEST = 330
const UNDOS = 30
const KEEP_MS = 600
/** What happens in the kiln, and when, in milliseconds. */
const SHUTS = 700
const HOT = 1300
const READY = 5200
const OPENS = 650
/** If she only watches, the door opens by itself. */
const PATIENCE = 9000
const FRIENDS = ['rabbit', 'bear', 'cat', 'panda', 'mouse', 'fox', 'koala', 'frog'] as const

type Finger = {
  pointer: number
  x: number
  y: number
  /** At the clay: on which side it is, how far beside it, and how high up it was last. */
  side: number
  beside: number
  up: number
  rim: boolean
  /** With paint: what it has painted since it came down. */
  mark: Mark | null
  from: number
  felt: number
}

const ease = (t: number) => {
  const n = Math.min(1, Math.max(0, t))
  return n * n * (3 - 2 * n)
}
const lookOf = (stage: Stage): Look =>
  stage === 'shape' ? 'wet' : stage === 'paint' || stage === 'bake' ? 'dry' : 'fired'

export function PotsToy({ onBack }: ToyProps) {
  const [stage, setStage] = useState<Stage>('shape')
  const [tool, setTool] = useState<Tool>('thick')
  const [glaze, setGlaze] = useState<Glaze>('blue')
  const [turns, setTurns] = useState(true)
  const [shelf, setShelf] = useState<Pot[]>([])
  const [undos, setUndos] = useState(0)
  const [worked, setWorked] = useState(false)
  const [ready, setReady] = useState(false)
  const [guide, setGuide] = useState<'shape' | 'paint' | 'door' | null>(null)
  const [chosen, setChosen] = useState(-1)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const pictures = usePictures()
  const canvas = useRef<HTMLCanvasElement>(null)
  const s = useRef({
    pot: lump(),
    skin: null as Skin | null,
    shown: null as Pot | null,
    look: 'wet' as Look,
    turn: 0,
    /** Where the standing pot is being turned to. */
    goal: null as number | null,
    past: [] as Pot[],
    finger: null as Finger | null,
    place: { x: 0, y: 0, unit: 1 } as Place,
    last: 0,
    since: 0,
    opened: 0,
    dip: null as { c: Glaze; at: number } | null,
    asked: false,
    /** What she was doing when she went to the shelf. */
    left: 'shape' as 'shape' | 'paint',
    saving: undefined as ReturnType<typeof setTimeout> | undefined,
  })
  const now = useRef({ stage, tool, glaze, turns, shelf, pictures, worked })
  useEffect(() => {
    now.current = { stage, tool, glaze, turns, shelf, pictures, worked }
  })
  /** The one on the wheel, while another is being looked at. */
  const held = useRef<Pot | null>(null)

  // ---------------------------------------------------------------- what is kept

  const keepNow = () => {
    const { stage: at, shelf: pots, worked: begun } = now.current
    // While she looks at one from the shelf, the one on the wheel waits.
    const own = at === 'look' || at === 'gift' ? held.current : begun ? s.current.pot : null
    const on = at === 'shelf' || at === 'look' || at === 'gift' ? s.current.left : at
    // What is in the kiln comes out of it, even if she left meanwhile.
    keepToy('pots', { stage: on === 'bake' ? 'done' : on, pot: own && forKeeping(own), shelf: pots.map(forKeeping) })
  }
  const keep = () => {
    clearTimeout(s.current.saving)
    s.current.saving = setTimeout(keepNow, KEEP_MS)
  }

  useMount(() => {
    const kept = loadToy('pots') as { stage?: unknown; pot?: unknown; shelf?: unknown } | null
    const pots = (Array.isArray(kept?.shelf) ? kept.shelf : []).map(cleanPot).filter((pot) => pot !== null)
    const pot = cleanPot(kept?.pot)
    const standing = pots.slice(0, PLACES)
    setShelf(standing)
    if (pot) {
      s.current.pot = pot
      s.current.past = [lump()]
      setUndos(1)
      setWorked(true)
    }
    const on: Stage =
      !pot && standing.length >= PLACES
        ? 'shelf'
        : pot && kept?.stage === 'paint'
          ? 'paint'
          : pot && kept?.stage === 'done'
            ? 'done'
            : 'shape'
    setStage(on)
    // Known at once: were she to leave this very moment, all of it must still be there.
    now.current = { ...now.current, stage: on, shelf: standing, worked: pot !== null }
    s.current.since = performance.now()
    if (on === 'shape' && needsGuide('toy-pots')) setGuide('shape')
    void say(
      on === 'shelf'
        ? POT_SAYS.full
        : on === 'paint'
          ? POT_SAYS.paint
          : on === 'done'
            ? KIND_SAYS[kindOf(pot!)]
            : POT_SAYS.how,
    )
    return () => {
      clearTimeout(s.current.saving)
      keepNow()
    }
  })

  // ---------------------------------------------------------------- what her finger does

  const spotOf = (event: { clientX: number; clientY: number }): [number, number] => {
    const box = canvas.current!.getBoundingClientRect()
    const scale = canvas.current!.width / Math.max(1, box.width)
    return [(event.clientX - box.left) * scale, (event.clientY - box.top) * scale]
  }

  const remember = () => {
    const at = s.current
    at.past = [...at.past, at.pot].slice(-UNDOS)
    setUndos(at.past.length)
    setWorked(true)
    keep()
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    const at = s.current
    const { stage: on, tool: holding, glaze: c } = now.current
    if (event.pointerType === 'mouse' && event.button !== 0) return
    unlockAudio()
    if (on === 'bake') {
      openDoor()
      return
    }
    if (at.finger || at.dip || (on !== 'shape' && on !== 'paint')) return
    const [x, y] = spotOf(event)
    const spot = touched(at.pot, at.place, at.turn, [x, y])
    const near = Math.abs(spot.across) - spot.width < 0.09 && spot.up > -0.16 && spot.up < at.pot.h + 0.22
    if (on === 'shape' ? !near : spot.beside || spot.v < -0.04 || spot.v > 1.04) return
    if (guide) {
      markGuided(on === 'shape' ? 'toy-pots' : 'toy-pots-paint')
      setGuide(null)
    }
    holdOn(event.currentTarget, event.pointerId)
    remember()
    if (on === 'paint' && holding === 'dip') {
      at.dip = { c, at: performance.now() }
      sfx.splash()
      return
    }
    at.finger = {
      pointer: event.pointerId,
      x,
      y,
      side: spot.across < 0 ? -1 : 1,
      beside: spot.width - Math.abs(spot.across),
      up: spot.up,
      rim: spot.v > 0.8,
      mark: on === 'paint' ? { c, t: holding, p: [] } : null,
      from: 0,
      felt: 0,
    }
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const { finger } = s.current
    if (finger?.pointer !== event.pointerId) return
    ;[finger.x, finger.y] = spotOf(event)
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const at = s.current
    const { finger } = at
    if (finger?.pointer !== event.pointerId) return
    // A short tap may come and go between two pictures.
    if (finger.mark && finger.mark.p.length === 0) paintOn(at.pot, finger, performance.now())
    at.finger = null
    lift(finger)
    keep()
  }

  /** What was painted in one go belongs to the pot now. */
  const lift = (finger: Finger) => {
    const at = s.current
    const { mark } = finger
    if (!mark || mark.p.length === 0) return
    finger.mark = null
    const done: Mark = isBrush(mark.t) ? { ...mark, p: simpler(mark.p) } : mark
    let paint = [...at.pot.paint, done]
    while (paint.length > 1 && pointsOf(paint) > MOST_POINTS) paint = paint.toSpliced(paint[0].t === 'dip' ? 1 : 0, 1)
    at.pot = { ...at.pot, paint }
    at.shown = at.pot
  }

  const mould = (finger: Finger, at: number, seconds: number) => {
    const state = s.current
    const { place } = state
    let { pot } = state
    const spot = touched(pot, place, 0, [finger.x, finger.y])
    const risen = spot.up - finger.up
    finger.up = spot.up
    if (finger.rim || spot.up > pot.h) {
      if (Math.abs(risen) > 0.0004) pot = pull(pot, pot.h + risen)
    } else if (risen > 0) pot = pull(pot, pot.h + risen * 0.4)
    const width = finger.side * spot.across + finger.beside
    pot = press(pot, Math.min(1, Math.max(0.02, spot.v)), width, 1 - Math.exp(-seconds / 0.085))
    const felt = Math.abs(pot.h - state.pot.h) + Math.max(...pot.r.map((r, i) => Math.abs(r - state.pot.r[i])))
    state.pot = pot
    if (felt > 0.0012 && at - finger.felt > 120) {
      finger.felt = at
      hiss([{ freq: 420 + 500 * pot.h, to: 300 + 260 * pot.h, dur: 0.2, gain: 0.03, tight: 0.9 }])
    }
  }

  const paintOn = (pot: Pot, finger: Finger, at: number) => {
    const { skin, place, turn } = s.current
    const spot = touched(pot, place, turn, [finger.x, finger.y])
    if (spot.beside || spot.v < -0.06 || spot.v > 1.06) {
      // Off the pot, and perhaps back onto it: that is another stroke.
      if (finger.mark && isBrush(finger.mark.t) && finger.mark.p.length > 0) {
        const { c, t } = finger.mark
        lift(finger)
        finger.mark = { c, t, p: [] }
      }
      return
    }
    const { mark } = finger
    if (!mark || !skin) return
    const v = Math.min(1, Math.max(0, spot.v))
    const { p } = mark
    const round = Math.PI * 2 * widthAt(pot.r, v)
    if (p.length > 0) {
      const [dx, dy] = [(spot.turn - p[p.length - 2]) * round, (v - p[p.length - 1]) * pot.h]
      const far = Math.hypot(dx, dy)
      if (isStamp(mark.t)) {
        // Stamps in a ring meet again where they began, with the same room between all of them.
        const reach = REACH[mark.t as Exclude<Tool, 'dip'>]
        const many = Math.max(3, Math.floor(round / (reach * 2.5)))
        if (far < (round / many) * 0.999) return
        const whole = Math.abs(spot.turn - p[0]) > 1 - 0.6 / many && Math.abs(v - p[1]) * pot.h < reach
        if (whole) return
      } else if (far < 0.004) return
    }
    if (pointsOf([mark]) >= MOST_POINTS) return
    p.push(spot.turn, v)
    drawMark(skin, pot, mark, p.length - 2)
    refresh(skin)
    if (isStamp(mark.t)) sfx.pop()
    else if (at - finger.felt > 190) {
      finger.felt = at
      sfx.brushing(0.25)
    }
  }

  const openDoor = () => {
    const at = s.current
    if (at.opened > 0 || performance.now() - at.since < READY) return
    at.opened = performance.now()
    setReady(false)
    setGuide(null)
    sfx.whoosh()
    later(() => {
      if (now.current.stage !== 'bake') return
      begin('done')
      sfx.star()
      void say(KIND_SAYS[kindOf(s.current.pot)], true)
    }, OPENS + 500)
  }

  // ---------------------------------------------------------------- what is seen

  const wheel = AT_THE_WHEEL.includes(stage)
  useEffect(() => {
    if (!wheel) return
    const still = calm()
    s.current.last = 0
    let frame = requestAnimationFrame(function draw(at) {
      frame = requestAnimationFrame(draw)
      const cv = canvas.current
      const ctx = cv?.getContext('2d')
      if (!cv || !ctx) return
      const state = s.current
      const { stage: on, turns: spinning, pictures: seen } = now.current
      const box = cv.getBoundingClientRect()
      if (box.width < 2 || box.height < 2) return
      const room = on === 'bake' ? 'kiln' : on === 'shape' || on === 'paint' ? 'wheel' : 'table'
      const plain = roomFor(room, box.width, box.height, state.pot)
      const scale = Math.min(window.devicePixelRatio || 1, FINEST / plain.unit)
      const [w, h] = [Math.round(box.width * scale), Math.round(box.height * scale)]
      if (cv.width !== w || cv.height !== h) [cv.width, cv.height] = [w, h]
      const place = { x: plain.x * scale, y: plain.y * scale, unit: plain.unit * scale }
      state.place = place
      const seconds = state.last === 0 ? 0 : Math.min(0.05, (at - state.last) / 1000)
      state.last = at

      // The turning.
      const pace = (still ? CALM : 1) * (on === 'shape' ? SPIN.shape : on === 'paint' ? SPIN.paint : SPIN.done)
      if (on === 'paint' && !spinning) {
        if (state.goal !== null) {
          state.turn += (state.goal - state.turn) * (1 - Math.exp(-seconds / 0.12))
          if (Math.abs(state.goal - state.turn) < 0.0005) state.goal = null
        }
      } else if (on !== 'bake') state.turn += pace * seconds

      // The finger.
      if (state.finger && seconds > 0) {
        if (on === 'shape') mould(state.finger, at, seconds)
        else if (on === 'paint') paintOn(state.pot, state.finger, at)
      }

      // The skin, when it is not what it was.
      const inKiln = at - state.since
      const look: Look = on === 'bake' ? (inKiln > HOT + 500 ? 'fired' : 'dry') : lookOf(on)
      state.skin ??= makeSkin(1024, 512)
      const { skin } = state
      if (!skin) return
      // While it is only being shaped its skin stays as it is: paint and lines move with the clay.
      if (
        state.shown?.paint !== state.pot.paint ||
        state.look !== look ||
        (state.pot.paint.length > 0 && state.shown !== state.pot)
      ) {
        paintSkin(skin, state.pot, look)
        state.look = look
        state.shown = state.pot
      }
      if (state.dip) {
        const part = ease((at - state.dip.at) / 620)
        const { ctx: ink, w: sw, h: sh } = skin
        ink.setTransform(1, 0, 0, 1, 0, 0)
        ink.fillStyle = GLAZES[state.dip.c]
        ink.fillRect(0, sh * (1 - part), sw, sh)
        refresh(skin)
        if (part >= 1) {
          state.pot = { ...state.pot, paint: [{ c: state.dip.c, t: 'dip', p: [] }] }
          state.shown = state.pot
          state.dip = null
          keep()
        }
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, w, h)
      if (on === 'bake') {
        const closing = ease((inKiln - SHUTS) / 550)
        const closed = state.opened > 0 ? 1 - ease((at - state.opened) / OPENS) : closing
        const cools = ease((inKiln - READY + 700) / 700)
        const heat = ease((inKiln - HOT) / 900) * (1 - 0.72 * cools)
        drawKiln(ctx, place, heat, at)
        const lift = still ? 0 : (1 - ease(inKiln / 600)) * 0.16
        drawPot(
          ctx,
          state.pot,
          skin,
          { ...place, y: place.y - lift * place.unit, unit: place.unit * FITS },
          state.turn,
          look,
        )
        drawDoor(ctx, place, closed, heat, at)
        if (inKiln > READY && !state.asked) {
          state.asked = true
          setReady(true)
          sfx.ding()
          void say(POT_SAYS.open, true)
          if (needsGuide('toy-pots-door')) setGuide('door')
        }
        if (inKiln > READY + PATIENCE) openDoor()
        return
      }
      if (room === 'wheel') drawWheel(ctx, place, state.turn)
      else drawShadow(ctx, state.pot, place)
      const out = room === 'table' ? (still ? 1 : ease((at - state.since - 250) / 700)) : 0
      drawPot(
        ctx,
        state.pot,
        skin,
        place,
        state.turn,
        look,
        room === 'table' ? filling(state.pot, seen, out, still ? 0 : at) : undefined,
      )
    })
    return () => cancelAnimationFrame(frame)
    // The loop reads everything from refs, and stops only when there is no pot to be seen.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [wheel])

  // ---------------------------------------------------------------- from one thing to the next

  const begin = (next: Stage) => {
    const at = s.current
    at.since = performance.now()
    at.opened = 0
    at.asked = false
    at.finger = null
    at.goal = null
    now.current.stage = next
    setReady(false)
    setGuide(null)
    setStage(next)
    keep()
  }

  const choose = (next: 'shape' | 'paint' | 'bake') => () => {
    if (next === stage) return
    unlockAudio()
    sfx.flip()
    begin(next)
    if (next === 'paint' && needsGuide('toy-pots-paint')) setGuide('paint')
    if (next === 'bake') later(() => sfx.thump(0.5), SHUTS + 420)
    void say(next === 'shape' ? POT_SAYS.how : next === 'paint' ? POT_SAYS.paint : POT_SAYS.bake, next === 'bake')
  }

  const undo = () => {
    const at = s.current
    const before = at.past.at(-1)
    if (!before || at.finger || at.dip) return
    unlockAudio()
    sfx.flip()
    at.pot = before
    at.past = at.past.slice(0, -1)
    setUndos(at.past.length)
    setWorked(at.past.length > 0)
    keep()
  }

  const fresh = () => {
    unlockAudio()
    sfx.flip()
    remember()
    s.current.pot = lump()
    setWorked(false)
    begin('shape')
    void say(POT_SAYS.fresh)
  }

  const toShelf = () => {
    unlockAudio()
    sfx.flip()
    s.current.left = stage === 'paint' ? 'paint' : 'shape'
    begin('shelf')
    void say(shelf.length === 0 ? POT_SAYS.first : shelf.length >= PLACES && !worked ? POT_SAYS.full : POT_SAYS.shelf)
  }

  /** It is baked, and gets its place. On the wheel there is new clay. */
  const putUp = () => {
    unlockAudio()
    const at = s.current
    const pots = [...shelf, at.pot].slice(-PLACES)
    setShelf(pots)
    now.current.shelf = pots
    clearWheel()
    begin('shelf')
    sfx.thump(0.4)
    void say(pots.length >= PLACES ? POT_SAYS.full : POT_SAYS.kept)
  }

  const clearWheel = () => {
    const at = s.current
    at.pot = lump()
    at.past = []
    at.left = 'shape'
    now.current.worked = false
    setUndos(0)
    setWorked(false)
  }

  /** One from the shelf, seen from close by. What is on the wheel waits. */
  const take = (n: number) => {
    unlockAudio()
    sfx.tap()
    const at = s.current
    held.current = worked ? at.pot : null
    setChosen(n)
    at.pot = shelf[n]
    begin('look')
    void say(LOOK_SAYS[kindOf(shelf[n])])
  }

  const putBack = () => {
    unlockAudio()
    sfx.flip()
    s.current.pot = held.current ?? lump()
    held.current = null
    setChosen(-1)
    begin('shelf')
  }

  const give = () => {
    unlockAudio()
    sfx.giggle()
    const pot = s.current.pot
    begin('gift')
    void say(GIFT_SAYS[kindOf(pot)], true).then((through) => {
      later(
        () => {
          if (now.current.stage !== 'gift') return
          const pots = shelf.filter((_, n) => n !== chosen)
          setShelf(pots)
          now.current.shelf = pots
          putBack()
        },
        through ? 700 : 2400,
      )
    })
  }

  const toWheel = () => {
    unlockAudio()
    sfx.flip()
    const { left } = s.current
    begin(left)
    void say(left === 'paint' ? POT_SAYS.paint : worked ? POT_SAYS.how : POT_SAYS.fresh)
  }

  const turnBy = (by: number) => () => {
    const at = s.current
    unlockAudio()
    sfx.tap()
    at.goal = (at.goal ?? at.turn) + by
  }

  const friend = FRIENDS[(chosen + shelf.length) % FRIENDS.length]
  const making = stage === 'shape' || stage === 'paint'
  return (
    <div className={`screen pots at-${stage}`}>
      <TopBar
        back
        onHome={onBack}
        prompt="Clay pots"
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(
            stage === 'shape'
              ? POT_SAYS.how
              : stage === 'paint'
                ? POT_SAYS.paint
                : stage === 'bake'
                  ? ready
                    ? POT_SAYS.open
                    : POT_SAYS.bake
                  : stage === 'shelf'
                    ? shelf.length >= PLACES
                      ? POT_SAYS.full
                      : shelf.length === 0
                        ? POT_SAYS.first
                        : POT_SAYS.shelf
                    : KIND_SAYS[kindOf(s.current.pot)],
          )
        }}
      >
        <div className="pots-acts">
          {making && (
            <>
              <button className="round-btn" onClick={undo} disabled={undos === 0} aria-label="Undo">
                <Icon name="undo" />
              </button>
              <button className="round-btn" onClick={fresh} disabled={!worked} aria-label="New clay">
                <PotIcon name="clay" />
              </button>
              <button className="round-btn" onClick={toShelf} aria-label="My shelf">
                <PotIcon name="shelf" />
              </button>
            </>
          )}
        </div>
      </TopBar>
      {stage === 'shelf' ? (
        <PotsShelf pots={shelf} pictures={pictures} going={worked} onTake={take} onWheel={toWheel} />
      ) : (
        <main className={`pots-stage ${ready ? 'is-ready' : ''}`}>
          <Workshop kiln={stage === 'bake'} table={!making && stage !== 'bake'} />
          <canvas
            ref={canvas}
            className="pots-canvas"
            data-draw
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          />
          {guide && <Hand className={`pots-hand on-${guide}`} />}
          {stage === 'paint' && (
            <div className="pots-turning">
              {!turns && (
                <button className="round-btn" onClick={turnBy(1 / 6)} aria-label="Turn it to the left">
                  <PotIcon name="left" />
                </button>
              )}
              <button
                className={`round-btn pots-wheel ${turns ? 'on' : ''}`}
                onClick={() => {
                  unlockAudio()
                  sfx.tap()
                  setTurns(!turns)
                  void say(turns ? POT_SAYS.still : POT_SAYS.turns)
                }}
                aria-pressed={turns}
                aria-label="Let it turn"
              >
                <PotIcon name="turn" />
              </button>
              {!turns && (
                <button className="round-btn" onClick={turnBy(-1 / 6)} aria-label="Turn it to the right">
                  <PotIcon name="right" />
                </button>
              )}
            </div>
          )}
          {stage === 'gift' && (
            <div className="pots-friend" aria-hidden="true">
              <img src={emojiUrl(friend)} alt="" draggable={false} />
              {[0, 1, 2].map((n) => (
                <i key={n}>
                  <PotIcon name="heart" />
                </i>
              ))}
            </div>
          )}
          {stage === 'done' && (
            <div className="pots-next">
              <button className="big-btn" onClick={putUp} aria-label="Put it on my shelf">
                <PotIcon name="shelf" />
                <Icon name="check" />
              </button>
            </div>
          )}
          {stage === 'look' && (
            <div className="pots-next">
              <button className="big-btn is-back" onClick={putBack} aria-label="Put it back on my shelf">
                <PotIcon name="shelf" />
              </button>
              <button className="big-btn is-gift" onClick={give} aria-label="Give it to a friend">
                <PotIcon name="gift" />
              </button>
            </div>
          )}
        </main>
      )}
      {stage === 'paint' && (
        <div className="pots-tools">
          <div className="pots-row" role="group" aria-label="Brushes and stamps">
            {TOOLS.map((id) => (
              <button
                key={id}
                className={`pots-pick ${tool === id ? 'on' : ''}`}
                style={{ '--ink-of': GLAZES[glaze] } as CSSProperties}
                onClick={() => {
                  unlockAudio()
                  sfx.tap()
                  setTool(id)
                  void say(TOOL_NAMES[id])
                }}
                aria-label={TOOL_NAMES[id]}
                aria-pressed={tool === id}
              >
                <PotIcon name={id} />
              </button>
            ))}
          </div>
          <div className="pots-row is-glazes" role="group" aria-label="Colours">
            {GLAZE_IDS.map((id) => (
              <button
                key={id}
                className={`pots-pick is-glaze ${glaze === id ? 'on' : ''}`}
                style={{ '--ink-of': GLAZES[id] } as CSSProperties}
                onClick={() => {
                  unlockAudio()
                  sfx.tap()
                  setGlaze(id)
                  void say(GLAZE_NAMES[id])
                }}
                aria-label={GLAZE_NAMES[id]}
                aria-pressed={glaze === id}
              >
                <i />
              </button>
            ))}
          </div>
        </div>
      )}
      {making && (
        <nav className="pots-steps" aria-label="What next?">
          {(['shape', 'paint', 'bake'] as const).map((id) => (
            <button
              key={id}
              className={`pots-step is-${id} ${stage === id ? 'on' : ''} ${
                worked && !guide && ((stage === 'shape' && id === 'paint') || (stage === 'paint' && id === 'bake'))
                  ? 'next'
                  : ''
              }`}
              onClick={choose(id)}
              aria-label={{ shape: 'Shape the clay', paint: 'Paint the pot', bake: 'Bake it' }[id]}
              aria-pressed={stage === id}
            >
              <PotIcon name={id} />
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
