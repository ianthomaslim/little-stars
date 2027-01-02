/**
 * The Weather Maker: a valley with a windmill, a pond and somebody in it, and she makes the weather there. She taps
 * clouds, pulls the sun down behind the hills, turns it cold or hot and calls the wind; whoever stands in it puts on
 * what is right for it. What follows from what is in `weather.ts`.
 */
import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useClips, useSay } from '../lib/talk'
import { Dressed } from './DressArt'
import { cleanDressing, paintsOf, type ThingId, type Worn } from './dressup'
import type { Mood } from './dressfit'
import { keepToy, loadToy } from './keep'
import { GREETINGS, lineOf, nextTongue, pinyinFor, TONGUE_NAMES, type Said } from './tongues'
import type { ToyProps } from './types'
import {
  cleanWeather,
  HEATS,
  isSo,
  isStorm,
  nextWish,
  sizeOf,
  Weather,
  type Heat,
  type Kind,
  type Wish,
} from './weather'
import {
  BlowArt,
  CloudArt,
  FlowerArt,
  GustArt,
  HeatArt,
  HillsArt,
  HouseArt,
  KiteArt,
  OrbArt,
  PondArt,
  RainbowArt,
  TreeArt,
  WindmillArt,
  WindowLight,
  type CloudMood,
} from './WeatherArt'
import { Falling, HILLS } from './weathershow'
import { FACTS, KIND_SAYS, MORNING, WEATHER_TOY_SAYS, WISH_SAYS, type Fact } from './weatherwords'
import '../styles/weather.css'
import { holdOn } from '../lib/hold'

/** What is drawn by React: everything else moves by itself, many times a second. */
type View = {
  kind: Kind
  night: boolean
  heat: Heat
  falls: boolean
  wind: -1 | 0 | 1
  snowman: boolean
  frozen: boolean
  rising: boolean
  wet: boolean
  open: boolean
  clouds: readonly { id: number; mood: CloudMood }[]
}
const viewOf = (now: Weather): View => ({
  kind: now.kind,
  night: now.night,
  heat: now.heat,
  falls: now.raining || now.snowing,
  wind: Math.abs(now.wind) > 0.3 ? (now.wind > 0 ? 1 : -1) : 0,
  snowman: now.hasSnowman,
  frozen: now.ice > 0.9,
  rising: now.rising,
  wet: now.raining || now.puddle > 0.45,
  open: now.bloom > 0.7 && !now.night && now.heat !== 'cold' && !now.raining,
  clouds: now.clouds.map((one) => ({ id: one.id, mood: isStorm(one) ? 'storm' : one.falls ? 'falls' : 'calm' })),
})

type Outfit = 'own' | 'rain' | 'cold' | 'hot' | 'wind' | 'night'
const OUTFITS: Record<Exclude<Outfit, 'own'>, readonly ThingId[]> = {
  rain: ['tshirt', 'trousers', 'raincoat', 'boots', 'umbrella'],
  cold: ['jumper', 'trousers', 'boots', 'woolly', 'scarf', 'mittens'],
  hot: ['tshirt', 'trousers', 'sandals', 'sunhat', 'shades'],
  wind: ['jumper', 'trousers', 'trainers', 'scarf'],
  night: ['pyjamas', 'slippers', 'teddy'],
}
const outfitOf = ({ heat, falls, night, wind }: View): Outfit =>
  heat === 'cold' ? 'cold' : falls ? 'rain' : night ? 'night' : wind ? 'wind' : heat === 'hot' ? 'hot' : 'own'

const moodOf = ({ kind, snowman, night, heat }: View): Mood =>
  kind === 'rainbow' || kind === 'storm' || (snowman && !night)
    ? 'wow'
    : heat === 'cold'
      ? 'brr'
      : night
        ? 'sleepy'
        : kind === 'cloudy'
          ? 'calm'
          : 'glad'

/** The flowers: where, how high, and in which colour. */
const FLOWERS = [
  [5, 4, 1, '#ff7d6e'],
  [12, 13, 0.8, '#ffb13d'],
  [19, 3, 0.9, '#c58bff'],
  [27, 11, 0.75, '#ff8ac0'],
  [57, 2, 0.95, '#ffb13d'],
  [64, 12, 0.7, '#ff7d6e'],
  [94, 1, 0.9, '#ff8ac0'],
] as const
const PUDDLES = [
  [30, 2, 34],
  [55, 9, 22],
  [10, 9, 20],
] as const

const at = (left: number, bottom: number, more: Record<string, string | number> = {}): CSSProperties => ({
  left: `${left}%`,
  bottom: `${bottom}%`,
  ...more,
})

/** The land does not change from one weather to another: what does is done by its style. */
const Land = memo(function Land() {
  return (
    <>
      <div className="weather-hills is-far">
        <HillsArt near={false} snow={false} />
        <HillsArt near={false} snow />
      </div>
      <span className="weather-thing is-mill" style={at(17, 29)}>
        <WindmillArt />
      </span>
      <span className="weather-thing is-house" style={at(70, 27)}>
        <HouseArt />
        <i className="weather-smoke" />
      </span>
      <div className="weather-hills is-near">
        <HillsArt near snow={false} />
        <HillsArt near snow />
      </div>
      <span className="weather-thing is-tree" style={at(91, 18)}>
        <TreeArt />
      </span>
      {PUDDLES.map(([left, bottom, wide]) => (
        <i key={left} className="weather-puddle" style={at(left, bottom, { '--wide': `${wide}cqmin` })} />
      ))}
      {FLOWERS.map(([left, bottom, size, colour]) => (
        <span key={left} className="weather-flower" style={at(left, bottom, { '--tall': size })}>
          <FlowerArt colour={colour} />
        </span>
      ))}
    </>
  )
})

const Cloudy = memo(CloudArt)

type Grab = { what: 'orb' | 'sky' | number; x: number; y: number; dx: number; dy: number; moved: boolean; at: number }

/** So long it has to stay as it is before something is said about it. */
const SETTLED_MS = 900
const BUBBLE_MS = 4200

export function WeatherToy({ onBack }: ToyProps) {
  const [kept] = useState(() => cleanWeather(loadToy('weather')))
  const [now] = useState(() => {
    const made = new Weather(Math.random, kept)
    if (made.clouds.length === 0) made.newCloud()
    return made
  })
  const [view, setView] = useState(() => viewOf(now))
  const [tongue, setTongue] = useState(kept?.tongue ?? 'en')
  const [bubble, setBubble] = useState<Said | null>(null)
  const [wish, setWish] = useState<Wish | null>(null)
  const [cheers, setCheers] = useState(0)
  const [guide, setGuide] = useState(() => needsGuide('weather'))
  const { say, talking, caption } = useSay()
  const clips = useClips()
  const later = useLater()
  const alive = useAlive()

  const scene = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const orb = useRef<HTMLButtonElement>(null)
  const shapes = useRef(new Map<number, HTMLElement>())
  const s = useRef({
    grabs: new Map<number, Grab>(),
    told: new Set<Fact>(),
    /** The weather that was last spoken about, and since when it has been another one. */
    said: now.kind as Kind,
    since: 0,
    turn: 0,
    way: 1,
    last: null as Wish | null,
    wish,
    tongue,
    heard: 0,
  })

  // ---------------------------------------------------------------- talking

  const speak = async (what: Said): Promise<boolean> => {
    const mine = ++s.current.turn
    setBubble(what)
    later(() => s.current.turn === mine && setBubble(null), BUBBLE_MS)
    const { tongue } = s.current
    return tongue === 'en' ? say(what.en) : clips.tell(lineOf(what, tongue), null)
  }
  /** Something to know, the first time. Only in English: in the other languages it is the words that count. */
  const fact = (what: Fact) => {
    if (s.current.told.has(what) || s.current.tongue !== 'en' || s.current.wish) return
    s.current.told.add(what)
    void say(FACTS[what], true)
  }
  const tell = async (what: Said, about?: Fact) => {
    const mine = s.current.turn + 1
    if ((await speak(what)) && about && alive() && s.current.turn === mine) fact(about)
  }
  const ABOUT: Partial<Record<Kind, Fact>> = { rainbow: 'rainbow', snow: 'snow', storm: 'storm', wind: 'wind' }

  /** It has become something else, and stays so for a moment: what is it called? */
  const notice = (time: number) => {
    const { said, since } = s.current
    const kind = now.kind
    if (kind === said) s.current.since = 0
    else if (!since) s.current.since = time
    else if (time - since > SETTLED_MS) {
      Object.assign(s.current, { said: kind, since: 0 })
      // That it has stopped raining needs no words, and night and morning have been said.
      if (kind !== 'night' && !(kind === 'sun' && said === 'night')) void tell(KIND_SAYS[kind], ABOUT[kind])
    }
  }

  const fulfilled = () => {
    setWish(null)
    s.current.wish = null
    sfx.star()
    setCheers((n) => n + 1)
    const { kind } = now
    Object.assign(s.current, { said: kind, since: 0 })
    s.current.turn++
    setBubble(null)
    void say(WEATHER_TOY_SAYS.done, true)
  }

  // ---------------------------------------------------------------- every picture

  const live = useRef({ notice, fulfilled, fact, tell })
  useEffect(() => {
    live.current = { notice, fulfilled, fact, tell }
    s.current.wish = wish
    s.current.tongue = tongue
  })

  useEffect(() => {
    const box = scene.current!
    const paper = canvas.current!
    const ctx = paper.getContext('2d')
    const falling = new Falling()
    const mine = s.current
    const sails = box.querySelector<SVGElement>('.weather-sails')
    const still = calm()
    const styles = new Map<string, string>()
    const style = (name: string, value: number) => {
      const text = value.toFixed(2)
      if (styles.get(name) === text) return
      styles.set(name, text)
      box.style.setProperty(name, text)
    }
    let [w, h, signature, turned, frame, last, wished] = [0, 0, '', 0, 0, 0, 0]
    const measure = () => {
      ;[w, h] = [box.clientWidth, box.clientHeight]
      const sharp = Math.min(2, window.devicePixelRatio || 1)
      paper.width = Math.round(w * sharp)
      paper.height = Math.round(h * sharp)
      ctx?.setTransform(sharp, 0, 0, sharp, 0, 0)
    }
    measure()
    const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    watch?.observe(box)

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick)
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 0
      last = time
      for (const event of now.step(dt)) {
        if (event === 'thunder') {
          sfx.boom()
          box.animate?.(
            [0, -0.5, 0.5, -0.3, 0].map((x) => ({ transform: `translateX(${still ? 0 : x}%)` })),
            420,
          )
        } else if (event === 'night' || event === 'morning') {
          // The one that comes up is not in her hand: otherwise it would be pulled down as well.
          for (const [finger, grab] of mine.grabs) if (grab.what === 'orb') mine.grabs.delete(finger)
          if (event === 'night') sfx.hoot()
          else sfx.tweet()
          void live.current.tell(event === 'night' ? KIND_SAYS.night : MORNING, event === 'night' ? 'night' : undefined)
        } else if (event === 'grown') {
          sfx.puff()
          live.current.fact('grown')
        } else if (event === 'snowman') {
          sfx.grow(4)
          live.current.fact('snowman')
        } else if (event === 'frozen') {
          sfx.clink(0.6)
          live.current.fact('frozen')
        } else live.current.fact('bloomed')
      }
      if (now.raining && time - s.current.heard > 560) {
        s.current.heard = time
        sfx.rain()
      }

      // The sky and the land.
      const low = Math.max(0, 1 - Math.abs(now.orb.y - 0.86) / 0.34)
      const dark = now.clouds.reduce((sum, one) => sum + (one.falls ? 0.22 : 0) + (isStorm(one) ? 0.3 : 0.04), 0)
      style('--light', now.light)
      style('--dusk', low * (now.night ? 0.25 : 1))
      style('--gloom', Math.min(0.75, dark))
      style('--snow', Math.min(1, now.snow * 1.6))
      style('--puddle', now.heat === 'cold' ? 0 : now.puddle)
      style('--ice', now.ice)
      style('--bloom', 0.25 + 0.75 * now.bloom)
      style('--rainbow', now.rainbow)
      style('--side', now.orb.x > 0.5 ? -1 : 1)
      style('--flash', now.flash < 0.5 ? (now.flash < 0.12 || (now.flash > 0.2 && now.flash < 0.3) ? 1 : 0) : 0)
      turned += now.wind * dt * (still ? 90 : 320) + dt * (still ? 0 : 9)
      // Straight to the sails: as a variable it would have the whole valley looked through at every picture.
      if (sails) sails.style.transform = `rotate(${turned.toFixed(1)}deg)`
      if (orb.current)
        orb.current.style.transform = `translate(${now.orb.x * w}px, ${now.orb.y * HILLS * h}px) translate(-50%, -50%)`
      for (const one of now.clouds) {
        const shape = shapes.current.get(one.id)
        if (!shape) continue
        shape.style.transform = `translate(${one.x * w}px, ${one.y * HILLS * h}px) translate(-50%, -50%) scale(${sizeOf(one).toFixed(3)})`
        shape.style.setProperty('--dark', Math.max(0, Math.min(1, (one.water - 0.7) / 0.4)).toFixed(2))
      }
      if (ctx) falling.draw(ctx, w, h, now, dt, still)

      const next = viewOf(now)
      const sign = JSON.stringify(next)
      if (sign !== signature) {
        signature = sign
        setView(next)
      }
      live.current.notice(time)
      // An idea that has come true, and not only for a blink.
      wished = s.current.wish && isSo(now, s.current.wish) ? wished + dt : 0
      if (wished > 0.7) {
        wished = 0
        live.current.fulfilled()
      }
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      watch?.disconnect()
      keepToy('weather', now.keep(mine.tongue))
    }
  }, [now])

  useMount(() => void say(WEATHER_TOY_SAYS.how))

  // ---------------------------------------------------------------- her fingers

  const guided = () => {
    if (!guide) return
    markGuided('weather')
    setGuide(false)
  }
  const place = (event: PointerEvent): [number, number] => {
    const box = scene.current!.getBoundingClientRect()
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / (box.height * HILLS)]
  }
  const tapCloud = (id: number) => {
    unlockAudio()
    guided()
    const did = now.tap(id)
    if (did === 'falls') sfx.drop()
    else if (did === 'lightning') sfx.crackle()
    else sfx.pop()
    keepToy('weather', now.keep(tongue))
  }
  const sink = () => {
    unlockAudio()
    sfx.tinkle(now.night ? 3 : 7)
    now.sink()
  }
  const blow = (way: number) => {
    unlockAudio()
    sfx.whoosh()
    now.blow(way)
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    unlockAudio()
    const target = (event.target as Element).closest<HTMLElement>('[data-grab]')
    if (!target && (event.target as Element).closest('button')) return
    const what = target ? (target.dataset.grab === 'orb' ? 'orb' : Number(target.dataset.grab)) : 'sky'
    const [x, y] = place(event)
    const held = what === 'orb' ? now.orb : what === 'sky' ? { x, y } : now.cloud(what)
    if (!held || [...s.current.grabs.values()].some((one) => one.what === what && what !== 'sky')) return
    holdOn(event.currentTarget, event.pointerId)
    s.current.grabs.set(event.pointerId, {
      what,
      x,
      y,
      dx: held.x - x,
      dy: held.y - y,
      moved: false,
      at: event.timeStamp,
    })
  }
  const move = (event: PointerEvent) => {
    const grab = s.current.grabs.get(event.pointerId)
    if (!grab) return
    const [x, y] = place(event)
    const box = scene.current!.getBoundingClientRect()
    if (!grab.moved && Math.hypot((x - grab.x) * box.width, (y - grab.y) * box.height * HILLS) < 9) return
    grab.moved = true
    if (grab.what === 'orb') {
      now.pull(x + grab.dx, y + grab.dy)
    } else if (grab.what !== 'sky') now.drag(grab.what, x + grab.dx, y + grab.dy)
    else if (Math.abs(x - grab.x) > 0.22 && event.timeStamp - grab.at < 700) {
      s.current.grabs.delete(event.pointerId)
      blow(x > grab.x ? 1 : -1)
    }
  }
  const up = (event: PointerEvent) => {
    const grab = s.current.grabs.get(event.pointerId)
    if (!grab) return
    s.current.grabs.delete(event.pointerId)
    if (grab.what === 'orb') {
      now.letGo()
      if (!grab.moved) sink()
    } else if (grab.what !== 'sky') {
      if (!grab.moved) {
        now.release(grab.what)
        tapCloud(grab.what)
      } else if (now.drop(grab.what) === 'joined') {
        sfx.boing()
        const big = now.cloud(grab.what)
        if (!wish) void say(big && isStorm(big) ? WEATHER_TOY_SAYS.storm : WEATHER_TOY_SAYS.joined, true)
      }
    }
  }

  const addCloud = () => {
    unlockAudio()
    guided()
    if (now.newCloud()) {
      sfx.puff()
      if (!s.current.told.size && now.clouds.length < 3 && !wish) void say(WEATHER_TOY_SAYS.cloud, true)
    } else {
      sfx.boop()
      void say(WEATHER_TOY_SAYS.full, true)
    }
  }
  const warmer = (heat: Heat) => {
    unlockAudio()
    if (heat === now.heat) return sfx.tap()
    if (heat === 'cold') sfx.tinkle(9)
    else if (heat === 'hot') sfx.crackle()
    else sfx.flip()
    const melts = heat !== 'cold' && now.snow > 0.3
    now.turn(heat)
    if (melts) later(() => live.current.fact('melted'), 1200)
  }
  const idea = () => {
    unlockAudio()
    sfx.tap()
    guided()
    const next = nextWish(Math.random, now, s.current.last)
    s.current.last = next
    s.current.wish = next
    setWish(next)
    void say(WISH_SAYS[next], true)
  }
  const poke = () => {
    unlockAudio()
    if (now.puddle > 0.2 && now.heat !== 'cold') sfx.splash()
    else sfx.boing()
    setCheers((n) => n + 1)
    void speak(KIND_SAYS[now.kind])
  }

  // ---------------------------------------------------------------- whoever is there

  const [dressing] = useState(() => cleanDressing(loadToy('dressup')))
  const { who } = dressing
  const look = dressing.looks[who]
  const outfit = outfitOf(view)
  const worn = useMemo<readonly Worn[]>(() => {
    if (outfit === 'own') return look.worn
    const covered = look.worn.filter(({ id }) => id === 'hijab')
    const things = OUTFITS[outfit].filter((id) => !(covered.length && (id === 'sunhat' || id === 'woolly')))
    return [...covered, ...things.map((id) => ({ id, ...paintsOf(dressing.dyes, id) }))]
  }, [outfit, look, dressing])

  const prompt = wish ? WISH_SAYS[wish] : WEATHER_TOY_SAYS.how

  return (
    <div className="screen weather">
      <TopBar
        back
        onHome={onBack}
        prompt={prompt}
        caption={caption}
        talking={talking || clips.talking}
        onReplay={() => {
          unlockAudio()
          void say(prompt)
        }}
      >
        <button
          className="weather-tongue"
          onClick={() => {
            unlockAudio()
            sfx.flip()
            const next = nextTongue(tongue)
            s.current.tongue = next
            setTongue(next)
            void speak(KIND_SAYS[now.kind])
          }}
          aria-label={`They speak ${TONGUE_NAMES[tongue]}. Another language`}
        >
          <span lang={tongue}>{GREETINGS[tongue]}</span>
        </button>
      </TopBar>
      <main
        ref={scene}
        className={`weather-scene is-${view.heat} ${view.night ? 'is-night' : ''} ${view.wind ? 'is-windy' : ''}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <i className="weather-sky is-dusk" />
        <i className="weather-sky is-gloom" />
        <i className="weather-sky is-night">
          {Array.from({ length: 16 }, (_, i) => (
            <b key={i} style={{ left: `${(i * 37 + 5) % 97}%`, top: `${(i * 23 + 7) % 58}%` }} />
          ))}
        </i>
        <span className="weather-rainbow">
          <RainbowArt />
        </span>
        <button
          ref={orb}
          className="weather-orb"
          data-grab="orb"
          onClick={(event) => event.detail === 0 && sink()}
          aria-label={view.night ? 'The moon' : 'The sun'}
        >
          <OrbArt night={view.night} />
        </button>
        <Land />
        <span className="weather-thing is-pond" style={at(77, 3)}>
          <PondArt />
          <button
            className={`weather-duck ${view.frozen ? 'slides' : ''}`}
            onClick={() => {
              unlockAudio()
              sfx.quack()
            }}
            aria-label="The duck"
          >
            <img src={emojiUrl('duck')} alt="" draggable={false} />
          </button>
          {view.rising && (
            <span className="weather-steam">
              <i />
              <i />
              <i />
            </span>
          )}
        </span>
        {view.snowman && (
          <span className="weather-thing is-snowman" style={at(12, 6)}>
            <img src={emojiUrl('snowman')} alt="" draggable={false} />
          </span>
        )}
        {view.wet && view.heat !== 'cold' && (
          <span className="weather-thing is-snail" style={at(13, 1)}>
            <img src={emojiUrl('snail')} alt="" draggable={false} />
          </span>
        )}
        {view.open && (
          <span className="weather-thing is-butterfly" style={at(20, 20)}>
            <img src={emojiUrl('butterfly')} alt="" draggable={false} />
          </span>
        )}
        <i className="weather-dark" />
        <span className="weather-thing is-house is-light" style={at(70, 27)}>
          <WindowLight />
        </span>
        {view.night && (
          <button
            className="weather-thing is-owl"
            style={at(86, 37)}
            onClick={() => {
              unlockAudio()
              sfx.hoot()
            }}
            aria-label="The owl"
          >
            <img src={emojiUrl('owl')} alt="" draggable={false} />
          </button>
        )}
        {view.wind !== 0 && (
          <span className={`weather-gusts ${view.wind < 0 ? 'to-left' : ''}`}>
            <GustArt />
            <GustArt />
            <GustArt />
          </span>
        )}
        {view.clouds.map(({ id, mood }, i) => (
          <button
            key={id}
            ref={(shape) => {
              if (shape) shapes.current.set(id, shape)
              else shapes.current.delete(id)
            }}
            className="weather-cloud"
            data-grab={id}
            onClick={(event) => event.detail === 0 && tapCloud(id)}
            aria-label={mood === 'storm' ? 'A big dark cloud' : mood === 'falls' ? 'A cloud, and it falls' : 'A cloud'}
          >
            <span className={`is-${mood}`}>
              <Cloudy mood={mood} />
            </span>
            {guide && i === 0 && <Hand className="weather-hand" />}
          </button>
        ))}
        <button className="weather-friend" style={at(37, 2)} onClick={poke} aria-label={KIND_SAYS[view.kind].en}>
          {view.wind !== 0 && view.heat !== 'cold' && !view.falls && !view.night && (
            <span className={`weather-kite ${view.wind < 0 ? 'to-left' : ''}`}>
              <KiteArt />
            </span>
          )}
          <span key={`${outfit}${cheers}`} className={cheers ? 'hops' : ''}>
            <svg viewBox="-132 -70 264 380" aria-hidden="true">
              <Dressed who={who} {...look} worn={worn} mood={moodOf(view)} />
            </svg>
          </span>
        </button>
        <canvas ref={canvas} className="weather-falling" aria-hidden="true" />
        <i className="weather-flash" />
        {bubble && (
          <p key={bubble.en} className="weather-words" lang={tongue}>
            {bubble[tongue]}
            {tongue === 'zh' && <small>{pinyinFor(bubble)}</small>}
          </p>
        )}
      </main>
      <div className="weather-tools">
        <button className="weather-btn" onClick={addCloud} aria-label="Another cloud">
          <CloudArt mood="calm" />
          <b>+</b>
        </button>
        <button
          className="weather-btn"
          onClick={() => {
            blow(s.current.way)
            s.current.way *= -1
          }}
          aria-label="Call the wind"
        >
          <BlowArt />
        </button>
        <div className="weather-heat" role="group" aria-label="How warm is it?">
          {HEATS.map((heat) => (
            <button
              key={heat}
              className={view.heat === heat ? 'on' : ''}
              onClick={() => warmer(heat)}
              aria-label={`Make it ${heat}`}
              aria-pressed={view.heat === heat}
            >
              <HeatArt heat={heat} />
            </button>
          ))}
        </div>
        <button className={`weather-btn ${wish ? 'on' : ''}`} onClick={idea} aria-label="An idea">
          <img src={emojiUrl('bulb')} alt="" draggable={false} />
        </button>
      </div>
    </div>
  )
}
