/**
 * Dressing Up. Ten friends, a wardrobe full of things, and a pot of paint. She pulls something over to her friend or
 * taps it, and it is put on; a tap on what is worn takes it off again. Nothing is wrong here: sandals in the snow make
 * somebody shiver and giggle. The friend says what it gets, in English, Bahasa Indonesia or Mandarin. A photo of it all
 * hangs on her wall afterwards.
 */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { TopBar } from '../components/TopBar'
import { calm, useBlink, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useClips, useSay } from '../lib/talk'
import { keepPicture } from '../paint/wall'
import { Dressed, ThingArt } from './DressArt'
import { CameraArt, DiceArt, HangerArt, UndoArt, WeatherBits, WeatherWindow } from './DressBits'
import { BOXES, frameOf, type Frame, type Mood } from './dressfit'
import { DressPhoto } from './DressPhoto'
import { PlaceArt } from './DressPlaces'
import { BrushDrop, Rail, Tabs, type Side } from './DressRail'
import {
  after,
  cleanDressing,
  dyed,
  fits,
  getsWet,
  isOn,
  isOutside,
  isThing,
  painted,
  paintsOf,
  PLACES,
  putOn,
  shivers,
  surprise,
  takenOff,
  thing,
  WEATHERS,
  type Brush,
  type Colour,
  type Dressing,
  type Look,
  type Part,
  type Pattern,
  type ThingId,
  type Weather,
  type Worn,
} from './dressup'
import { COLOUR_NAMES, DRESSUP_SAYS, spoken, THING_NAMES, WEATHER_SAYS } from './dresswords'
import { keepToy, loadToy } from './keep'
import { GREETINGS, nextTongue, pinyinFor, TONGUE_NAMES, type Said } from './tongues'
import type { ToyProps } from './types'
import '../styles/dressup.css'
import { holdOn } from '../lib/hold'

/** A finger that moves less than this has only tapped: in pixels. */
const MOVED = 9
/** Under a finger a thing would be hidden: it is carried a little above it. */
const ABOVE = 34
/** So many steps can be taken back. */
const STEPS = 40
/** When she tries many things quickly, only the last one is named: after this long. */
const NAME_MS = 260
const WORD_MS = 2600
/** The photo is looked at, and then flies off to the wall. */
const PHOTO_MS = 2100
const LOOK_MS = 2900

type Act = 'hop' | 'turn' | 'stamp' | 'nod' | 'flap' | 'shiver'
const ACTS: Record<Act, { part?: string; frames: Keyframe[]; duration: number }> = {
  hop: {
    frames: ['none', 'translateY(-6%) scale(0.97, 1.04)', 'scale(1.04, 0.95)', 'none'].map((transform) => ({
      transform,
    })),
    duration: 460,
  },
  turn: {
    frames: [
      'none',
      'translateY(-3%) scaleX(0.06)',
      'translateY(-4%) scaleX(-1)',
      'translateY(-3%) scaleX(-0.06)',
      'none',
    ].map((transform) => ({ transform })),
    duration: 820,
  },
  stamp: {
    frames: ['none', 'rotate(-3deg) translateY(-2%)', 'none', 'rotate(3deg) translateY(-2%)', 'none'].map(
      (transform) => ({
        transform,
      }),
    ),
    duration: 620,
  },
  nod: {
    part: '.dressup-head',
    frames: ['none', 'translateY(-4px) rotate(-3deg)', 'translateY(-2px) rotate(3deg)', 'none'].map((transform) => ({
      transform,
    })),
    duration: 620,
  },
  flap: {
    part: '.dressup-wings',
    frames: [1, 0.62, 1, 0.62, 1, 0.7, 1].map((wide) => ({ transform: `scaleX(${wide})` })),
    duration: 900,
  },
  shiver: {
    frames: [0, -1, 1, -1, 1, -1, 1, -1, 1, 0].map((to) => ({ transform: `translateX(${to}%)` })),
    duration: 620,
  },
}
const ZIPPED: readonly ThingId[] = ['raincoat', 'hero', 'pyjamas', 'jumper', 'overalls', 'backpack', 'doctor']
const TWIRLS: readonly ThingId[] = ['dress', 'princess', 'hero', 'tutu', 'kebaya', 'cheongsam', 'skirt', 'raincoat']

type Carried = { one: Worn } | { brush: Brush }
type Press = {
  x: number
  y: number
  /** Where the finger is now. */
  at: readonly [x: number, y: number]
  touch: boolean
  button: HTMLButtonElement | null
  /** What goes along when the finger moves. */
  what: Carried | null
  from: 'rail' | 'friend'
  held: boolean
}
type Photo = { key: number; who: Dressing['who']; look: Look; place: Dressing['place']; weather: Weather }

const onTop = (x: number, y: number, box?: DOMRect) =>
  !!box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom

export function DressToy({ onBack }: ToyProps) {
  const [dressing, setDressing] = useState<Dressing>(() => cleanDressing(loadToy('dressup')))
  const [past, setPast] = useState<readonly Dressing[]>([])
  const [side, setSide] = useState<Side>('body')
  const [brush, setBrush] = useState<Brush>({ colour: 'pink' })
  const [mood, setMood] = useState<Mood | null>(null)
  const [word, setWord] = useState<{ words: Said; key: number; low: boolean } | null>(null)
  const [photo, setPhoto] = useState<Photo | null>(null)
  /** What is carried by each finger, and how big it is there: as big as on the friend. */
  const [carried, setCarried] = useState<readonly { finger: number; what: Carried; scale: number }[]>([])
  const { say, talking, caption } = useSay()
  const clips = useClips()
  const later = useLater()
  const eyes = useBlink()
  const stage = useRef<HTMLElement>(null)
  const figure = useRef<HTMLDivElement>(null)
  const art = useRef<SVGSVGElement>(null)
  const rail = useRef<HTMLElement>(null)
  const photoArt = useRef<SVGSVGElement>(null)
  const presses = useRef(new Map<number, Press>())
  const ghosts = useRef(new Map<number, HTMLElement>())
  const s = useRef({ dressing, past, named: 0, moods: 0, photos: 0, hung: '', finger: false, lifted: -Infinity })

  const { who, looks, weather, place, tongue } = dressing
  const look = looks[who]
  const frame = frameOf(who, look.worn)

  // ---------------------------------------------------------------- what she has made

  const change = (to: Partial<Dressing>, step = true) => {
    const now = s.current
    if (step) {
      now.past = [...now.past.slice(1 - STEPS), now.dressing]
      setPast(now.past)
    }
    now.dressing = { ...now.dressing, ...to }
    setDressing(now.dressing)
    keepToy('dressup', now.dressing)
  }
  const current = () => s.current.dressing.looks[s.current.dressing.who]
  const wear = (to: Look, more: Partial<Dressing> = {}, step = true) => {
    const { looks: all, who: one } = s.current.dressing
    change({ ...more, looks: { ...all, [one]: to } }, step)
  }

  // ---------------------------------------------------------------- what is said

  const call = (words: Said, low = true) => {
    const key = ++s.current.named
    setWord({ words, key, low })
    later(() => s.current.named === key && setWord(null), WORD_MS)
    const { tongue: now } = s.current.dressing
    void (now === 'en' ? say(words.en) : clips.tell(spoken(words, now), null))
  }
  const callSoon = (words: Said, low = true) => {
    const key = ++s.current.named
    later(() => s.current.named === key && call(words, low), NAME_MS)
  }
  useMount(() => later(() => s.current.named === 0 && void say(DRESSUP_SAYS.how, true), 500))

  // ---------------------------------------------------------------- how the friend takes it

  const act = (...acts: Act[]) => {
    if (calm()) return
    for (const one of acts) {
      const { part, frames, duration } = ACTS[one]
      const el = part ? figure.current?.querySelector(part) : figure.current
      el?.animate(frames, { duration, easing: 'ease-in-out' })
    }
  }
  const feel = (how: Mood, ms = 1300) => {
    const mine = ++s.current.moods
    setMood(how)
    later(() => s.current.moods === mine && setMood(null), ms)
  }
  /** Cold, and it is funny too. */
  const shiver = () => {
    const mine = ++s.current.moods
    setMood('brr')
    act('shiver')
    later(() => {
      if (s.current.moods !== mine) return
      sfx.giggle()
      feel('glad')
    }, 800)
  }
  /** The eyes go where something is, and back again. */
  const lookAt = (x = 0, y = 0) => {
    const style = figure.current?.style
    style?.setProperty('--look-x', `${x}px`)
    style?.setProperty('--look-y', `${y}px`)
  }
  const lookTo = (clientX: number, clientY: number) => {
    const box = figure.current?.getBoundingClientRect()
    if (!box) return
    const [dx, dy] = [clientX - box.left - box.width / 2, clientY - box.top - box.height * 0.3]
    const far = Math.hypot(dx, dy) || 1
    lookAt((dx / far) * 3.4, (dy / far) * 3)
  }
  const welcome = (id: ThingId) => {
    const { tab } = thing(id)
    if (s.current.dressing.weather === 'snow' && fits(id, 'sun')) return shiver()
    if (tab === 'head' || tab === 'feet') {
      // Eyes up to the new hat, or down to the new boots.
      feel('wow')
      lookAt(0, tab === 'head' ? -3.5 : 4)
      later(() => lookAt(), 1100)
    } else feel('glad')
    if (id === 'wings') act('hop', 'flap')
    else if (TWIRLS.includes(id)) act('turn')
    else if (tab === 'feet') act('stamp')
    else if (tab === 'head' || tab === 'extras') act('nod')
    else act('hop')
  }

  useEffect(() => {
    if (calm()) return
    const places = [0, 3, 0, -3, 0, 0, 2, -2]
    let at = 0
    const around = setInterval(() => {
      if (![...presses.current.values()].some(({ held }) => held)) lookAt(places[++at % places.length])
    }, LOOK_MS)
    return () => clearInterval(around)
  }, [])

  const scaleOf = ({ width, height }: Frame) => {
    const { clientWidth, clientHeight } = figure.current ?? { clientWidth: 0, clientHeight: 0 }
    return Math.min(clientWidth / width, clientHeight / height) || 1
  }
  /** With a high hat or wings everybody stands a little further away: the step is a soft one. */
  const seen = useRef(frame)
  useLayoutEffect(() => {
    const [before, now] = [scaleOf(seen.current), scaleOf(frame)]
    seen.current = frame
    if (calm() || Math.abs(before / now - 1) < 0.01) return
    art.current?.animate([{ transform: `scale(${before / now})` }, { transform: 'none' }], {
      duration: 260,
      easing: 'ease-out',
    })
  })

  // ---------------------------------------------------------------- putting on, taking off, painting

  const sound = (id: ThingId) => {
    if (ZIPPED.includes(id)) sfx.zip()
    else if (thing(id).tab === 'body' || id === 'scarf' || id === 'hijab') sfx.swish()
    else sfx.pop()
  }
  const dress = (one: Worn, step = true) => {
    sound(one.id)
    wear(putOn(current(), one), {}, step)
    welcome(one.id)
    callSoon(THING_NAMES[one.id], thing(one.id).tab !== 'feet')
  }
  const undress = (id: ThingId) => {
    sfx.flip()
    wear(takenOff(current(), id))
  }
  const choose = (id: ThingId) => {
    if (isOn(current(), id)) return undress(id)
    dress({ id, ...paintsOf(s.current.dressing.dyes, id) })
  }
  const paint = (id: ThingId, part: Part, how: Brush) => {
    const one = current().worn.find((other) => other.id === id)
    if (!one) return
    sfx.drop()
    wear(dyed(current(), id, part, how), {
      dyes: { ...s.current.dressing.dyes, [id]: painted(one, part, how) },
    })
    feel('glad', 900)
    if ('colour' in how) callSoon(COLOUR_NAMES[how.colour], thing(id).tab !== 'feet')
    else act('nod')
  }

  const takeBrush = (to: Brush) => {
    sfx.pop()
    setBrush(to)
    // Without a finger there is no pointing at a dress: what was put on last gets the colour.
    const last = current().worn.at(-1)
    if (!s.current.finger && last) paint(last.id, 'a', to)
  }

  const undo = () => {
    const to = s.current.past.at(-1)
    if (!to) return
    sfx.flip()
    s.current.past = s.current.past.slice(0, -1)
    setPast(s.current.past)
    change({ who: to.who, looks: to.looks, dyes: to.dyes }, false)
  }
  const allOff = () => {
    if (!current().worn.length) return
    sfx.whoosh()
    wear({ ...current(), worn: [] })
    act('hop')
  }
  const anything = () => {
    sfx.spring()
    wear(surprise(current(), s.current.dressing.who, Math.random))
    s.current.named++
    setWord(null)
    void say(DRESSUP_SAYS.surprise)
    feel('glad')
    act('turn')
  }

  // ---------------------------------------------------------------- the weather, the place, the photo

  const nextWeather = () => {
    const to = after(WEATHERS, s.current.dressing.weather)
    change({ weather: to }, false)
    if (to === 'sun') sfx.chime(6)
    else if (to === 'rain') sfx.rain()
    else if (to === 'snow') sfx.tinkle(4)
    else if (to === 'wind') sfx.whoosh()
    else sfx.hoot()
    callSoon(WEATHER_SAYS[to])
    if (shivers(current(), to)) shiver()
    else if (getsWet(current(), to) && isOutside(s.current.dressing.place)) {
      // All wet: shake it off.
      feel('wow')
      act('shiver')
      later(sfx.giggle, 700)
    } else if (to === 'night') feel('sleepy', 2200)
    else feel(to === 'rain' ? 'wow' : 'glad')
    // What is right for it looks out of the wardrobe: the first of it comes into sight.
    later(() => {
      const list = rail.current
      const first = list?.querySelector<HTMLElement>('.fits')
      if (!list || !first) return
      list.scrollTo({
        left: first.offsetLeft - list.clientWidth / 3,
        top: first.offsetTop - list.clientHeight / 3,
        behavior: calm() ? 'auto' : 'smooth',
      })
    }, 50)
  }
  const nextPlace = () => {
    sfx.whoosh()
    change({ place: after(PLACES, s.current.dressing.place) }, false)
    act('hop')
  }
  const click = () => {
    if (photo) return
    sfx.shutter()
    const now = s.current
    const { who: one, place: where, weather: how } = now.dressing
    const key = ++now.photos
    setPhoto({ key, who: one, look: current(), place: where, weather: how })
    later(() => setPhoto((seen) => (seen?.key === key ? null : seen)), PHOTO_MS)
  }
  useEffect(() => {
    const svg = photoArt.current
    if (!photo || !svg) return
    // The same photo twice would only push another picture off the wall.
    const same = JSON.stringify({ ...photo, key: 0 })
    if (same === s.current.hung) return
    s.current.hung = same
    const text = new XMLSerializer().serializeToString(svg)
    void keepPicture(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`, Date.now())
    later(() => {
      sfx.star()
      s.current.named++
      void say(DRESSUP_SAYS.hung, true)
    }, 500)
  }, [photo, later, say])

  // ---------------------------------------------------------------- fingers

  /** What is carried goes where the finger is. */
  const follow = (finger: number) => {
    const press = presses.current.get(finger)
    const el = ghosts.current.get(finger)
    if (!press || !el) return
    const [x, y] = press.at
    el.style.transform = `translate(${x}px, ${y - (press.touch ? ABOVE : 0)}px) translate(-50%, -50%)`
  }
  /** What is under a finger on the friend: a thing that is worn, and which part of it. */
  const wornAt = (target: Element | null): { id: ThingId; part: Part } | null => {
    const id = target?.closest<SVGElement>('[data-worn]')?.dataset.worn
    if (!isThing(id) || !figure.current?.contains(target)) return null
    return { id, part: target?.closest<SVGElement>('[data-part]')?.dataset.part === 'b' ? 'b' : 'a' }
  }
  const aimAt = (x: number, y: number, touch: boolean) =>
    wornAt(document.elementFromPoint(x, y - (touch ? ABOVE : 0))) ?? wornAt(document.elementFromPoint(x, y))

  const carriedBy = (button: HTMLButtonElement | null): Carried | null => {
    const { thing: id, colour, pattern } = button?.dataset ?? {}
    if (isThing(id)) return { one: { id, ...paintsOf(s.current.dressing.dyes, id) } }
    if (colour) return { brush: { colour: colour as Colour } }
    if (pattern) return { brush: { pattern: pattern as Pattern } }
    return null
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX: x, clientY: y } = event
    if (presses.current.has(finger) || (event.pointerType === 'mouse' && event.button !== 0)) return
    const target = event.target as Element
    const button = target.closest('button')
    const worn = button ? null : wornAt(target)
    if (!button && !figure.current?.contains(target)) return
    unlockAudio()
    holdOn(event.currentTarget, finger)
    const one = worn && side !== 'paint' && current().worn.find(({ id }) => id === worn.id)
    presses.current.set(finger, {
      x,
      y,
      at: [x, y],
      touch: event.pointerType !== 'mouse',
      button,
      what: button ? carriedBy(button) : one ? { one } : null,
      from: button ? 'rail' : 'friend',
      held: false,
    })
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX: x, clientY: y } = event
    const press = presses.current.get(finger)
    if (!press?.what) return
    press.at = [x, y]
    if (!press.held) {
      const [dx, dy] = [Math.abs(x - press.x), Math.abs(y - press.y)]
      if (Math.hypot(dx, dy) < MOVED) return
      // Along the rail a finger only looks through what hangs there.
      const list = press.touch && press.from === 'rail' && rail.current
      if (
        list &&
        (list.scrollWidth > list.clientWidth + 4 ? dx > dy : dy > dx && list.scrollHeight > list.clientHeight + 4)
      )
        return
      press.held = true
      sfx.pop()
      // It is in her hand now, and not on the friend any more.
      if (press.from === 'friend' && 'one' in press.what) wear(takenOff(current(), press.what.one.id))
      const { what } = press
      const scale = scaleOf(frameOf(who, current().worn))
      setCarried((all) => [...all.filter((other) => other.finger !== finger), { finger, what, scale }])
    }
    follow(finger)
    lookTo(x, y)
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const { pointerId: finger, clientX: x, clientY: y } = event
    const press = presses.current.get(finger)
    if (!press) return
    presses.current.delete(finger)
    s.current.lifted = event.timeStamp
    const whole = event.type !== 'pointercancel'
    if (press.held) {
      ghosts.current.delete(finger)
      setCarried((all) => all.filter((other) => other.finger !== finger))
      lookAt()
      const { what } = press
      if (!what) return
      if ('brush' in what) {
        setBrush(what.brush)
        const aim = whole && aimAt(x, y, press.touch)
        if (aim) paint(aim.id, aim.part, what.brush)
        return
      }
      const friend = press.from === 'friend'
      const near = onTop(x, y, (friend ? art : stage).current?.getBoundingClientRect())
      // Taking it in her hand was a step already.
      if (friend ? near || !whole : near && whole) dress(what.one, !friend)
      else sfx.flip()
      return
    }
    if (!whole || Math.hypot(x - press.x, y - press.y) > MOVED * 2) return
    if (press.button) {
      s.current.finger = true
      press.button.click()
      s.current.finger = false
      return
    }
    const worn = wornAt(event.target as Element) ?? aimAt(press.x, press.y, false)
    if (!worn) {
      // A tickle.
      sfx.giggle()
      feel('glad')
      act('hop')
    } else if (side === 'paint') paint(worn.id, worn.part, brush)
    else undress(worn.id)
  }

  const sleepy = weather === 'night' && look.worn.some(({ id }) => fits(id, 'night') || id === 'teddy')
  const feels = mood ?? (sleepy ? 'sleepy' : 'calm')
  const outside = isOutside(place)
  const names = look.worn.map(({ id }) => THING_NAMES[id].en.replace('!', '').toLowerCase())

  return (
    <div className="screen dressup">
      <TopBar
        back
        onHome={onBack}
        prompt="Dressing up"
        caption={caption}
        talking={talking || clips.talking}
        onReplay={() => {
          unlockAudio()
          void say(DRESSUP_SAYS.how, true)
        }}
      >
        <button
          className="dressup-tongue"
          onClick={() => {
            unlockAudio()
            sfx.flip()
            change({ tongue: nextTongue(tongue) }, false)
          }}
          aria-label={`The friends speak ${TONGUE_NAMES[tongue]}. Another language`}
        >
          <span lang={tongue}>{GREETINGS[tongue]}</span>
        </button>
      </TopBar>
      <main
        className="dressup-hall"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        // A finger has been followed from the beginning to the end, see above: the click that comes after it is over.
        onClickCapture={(event) => {
          if (event.detail > 0 && event.timeStamp - s.current.lifted < 500) event.stopPropagation()
        }}
      >
        <section ref={stage} className={`dressup-stage ${outside ? weather : ''}`}>
          <svg className="dressup-place" viewBox="0 0 600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <PlaceArt place={place} weather={weather} />
          </svg>
          {outside && <WeatherBits weather={weather} />}
          <div className="dressup-figure" ref={figure}>
            <svg
              ref={art}
              viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
              preserveAspectRatio="xMidYMax meet"
              role="img"
              aria-label={names.length ? `The ${who}, with ${names.join(', ')}` : `The ${who}`}
            >
              <Dressed who={who} {...look} mood={feels} cheers={feels === 'glad'} eyes={eyes} />
            </svg>
          </div>
          <div className="dressup-side">
            <button
              className="dressup-round window"
              onClick={nextWeather}
              aria-label={`${WEATHER_SAYS[weather].en} Other weather`}
            >
              <WeatherWindow weather={weather} />
            </button>
            <button className="dressup-round place" onClick={nextPlace} aria-label="Another place">
              <svg viewBox="100 90 400 400" aria-hidden="true">
                <PlaceArt place={after(PLACES, place)} weather="sun" />
              </svg>
            </button>
            <button className="dressup-round camera" onClick={click} aria-label="Take a photo">
              <CameraArt />
            </button>
          </div>
          <div className="dressup-side right">
            <button className="dressup-round dice" onClick={anything} aria-label="Surprise!">
              <DiceArt />
            </button>
            <button className="dressup-round" onClick={undo} disabled={!past.length} aria-label="Take a step back">
              <UndoArt />
            </button>
            <button
              className="dressup-round"
              onClick={allOff}
              disabled={!look.worn.length}
              aria-label="Take everything off"
            >
              <HangerArt />
            </button>
          </div>
          {word && (
            <p key={word.key} className={`dressup-word ${word.low ? 'low' : ''}`} lang={tongue}>
              {word.words[tongue]}
              {tongue === 'zh' && <small>{pinyinFor(word.words)}</small>}
            </p>
          )}
          {photo && (
            <div key={photo.key} className="dressup-photo">
              <i className="dressup-flash" />
              <span>
                <DressPhoto
                  who={photo.who}
                  look={photo.look}
                  place={photo.place}
                  weather={photo.weather}
                  mood="glad"
                  ref={photoArt}
                />
              </span>
            </div>
          )}
        </section>
        <Tabs
          side={side}
          dressing={dressing}
          onSide={(to) => {
            sfx.tap()
            setSide(to)
            rail.current?.scrollTo({ left: 0, top: 0 })
          }}
        />
        <section ref={rail} className={`dressup-rail ${side}`}>
          <Rail
            side={side}
            dressing={dressing}
            brush={brush}
            onThing={choose}
            onFriend={(to) => {
              sfx.pop()
              if (to !== who) change({ who: to })
              feel('glad')
              act('hop')
            }}
            onLook={(to) => {
              sfx.pop()
              wear({ ...current(), ...to })
            }}
            onBrush={takeBrush}
          />
        </section>
      </main>
      {carried.map(({ finger, what, scale }) => (
        <div
          key={finger}
          className="dressup-ghost"
          aria-hidden="true"
          ref={(el) => {
            if (!el) return
            ghosts.current.set(finger, el)
            follow(finger)
          }}
          style={'one' in what ? { width: BOXES[what.one.id][2] * scale } : undefined}
        >
          {'one' in what ? <ThingArt one={what.one} /> : <BrushDrop brush={what.brush} />}
        </div>
      ))}
    </div>
  )
}
