/**
 * Fireworks: she taps the night sky, and a rocket goes up and opens right there. Pulling her finger along makes
 * glitter, holding it still sends one after another, and every finger counts. The big show plays a tune by
 * itself, with a rocket to each note, and comes to an end.
 */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { FireworkSky, type SkyHandle } from '../components/FireworkSky'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { NightTown } from '../components/NightTown'
import { TopBar } from '../components/TopBar'
import { emojiUrl, type EmojiId } from '../data/emoji'
import { festiveOn, yearOf } from '../data/festive'
import { useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, playerName } from '../lib/store'
import { useSay } from '../lib/talk'
import { makeShow, SKY_COLOURS, SKY_SHAPES, type SkyPaint, type SkyShape } from './sky'
import type { ToyProps } from './types'
import { FIREWORK_SAYS, SHAPE_NAMES } from './words'
import '../styles/fireworks.css'

const SHAPE_ORDER = ['surprise', 'ball', 'heart', 'star', 'flower', 'smile', 'willow', 'ring', 'spiral'] as const
const PAINT_ORDER: SkyPaint[] = ['rainbow', 'red', 'yellow', 'green', 'blue', 'purple', 'pink', 'orange', 'white']

/** The water begins here, as a part of the height of the picture. */
const WATER = 0.86
/** Higher than this the rocket would open over the roofs. */
const LOWEST = 0.74
/** A finger held still sends another one after this long. */
const AGAIN_MS = 420
/** Closer together than this (in parts of the sky) a moving finger leaves no more glitter. */
const GLITTER_EVERY = 0.012
/** At most one bang in this time: a handful of fingers must not be loud. */
const BANG_MS = 110
const GLOW_MS = 260

/** Those who sit by the water and watch, next to Twinkle: the stickers she has won last come first. */
const CROWD: EmojiId[] = ['cat', 'panda', 'rabbit']
const CAN_WATCH = new Set<EmojiId>([
  ...['dog', 'cat', 'rabbit', 'bear', 'panda', 'koala', 'tiger', 'lion', 'cow', 'pig', 'frog', 'monkey', 'fox'],
  ...['mouse', 'hamster', 'penguin', 'chick', 'owl', 'unicorn', 'elephant', 'teddy', 'robot', 'snowman'],
] as EmojiId[])

const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

function ShapeArt({ shape }: { shape: SkyShape | 'surprise' }) {
  const dot = (x: number, y: number, r = 1.5) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} />
  const rays = (n: number, r: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2
      return dot(12 + r * Math.cos(a), 12 + r * Math.sin(a))
    })
  const line = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {shape === 'surprise' && (
        <text x={12} y={18.5} textAnchor="middle" fontSize={19} fontWeight={700}>
          ?
        </text>
      )}
      {shape === 'ball' && [...rays(10, 9.4), ...rays(6, 5), dot(12, 12)]}
      {shape === 'heart' && (
        <path
          d="M12 20C4 14 3 9.6 4.8 6.8 6.8 3.9 10.6 4.6 12 7.6c1.4-3 5.2-3.7 7.2-.8C21 9.6 20 14 12 20z"
          {...line}
        />
      )}
      {shape === 'star' && (
        <path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3-4.8-4.3 6.4-.7z" {...line} />
      )}
      {shape === 'flower' && (
        <>
          {[0, 72, 144, 216, 288].map((turn) => (
            <ellipse
              key={turn}
              cx={12}
              cy={6.2}
              rx={3}
              ry={4.2}
              {...line}
              strokeWidth={2}
              transform={`rotate(${turn} 12 12)`}
            />
          ))}
          {dot(12, 12, 2)}
        </>
      )}
      {shape === 'smile' && (
        <>
          <circle cx={12} cy={12} r={9.2} {...line} />
          <path d="M7.6 13.6q4.4 5 8.8 0" {...line} />
          {[dot(8.8, 9), dot(15.2, 9)]}
        </>
      )}
      {shape === 'willow' && (
        <path
          d="M12 20V6M12 6C8.5 3 5 5.4 4.4 15M12 6c3.5-3 7-.6 7.6 9M12 6C10 5.4 8.4 8 8.2 14M12 6c2-.6 3.6 2 3.8 8"
          {...line}
          strokeWidth={2}
        />
      )}
      {shape === 'ring' && <ellipse cx={12} cy={12} rx={10} ry={4.6} transform="rotate(-24 12 12)" {...line} />}
      {shape === 'spiral' && (
        <path d="M12 12c0-2 3.4-2 3.4.9 0 3.6-6.8 3.9-6.8-.9 0-6 11.2-6.3 11.2.7 0 5-4 7.7-8 7.7" {...line} />
      )}
    </svg>
  )
}

export function FireworksToy({ onBack }: ToyProps) {
  const [shape, setShape] = useState<SkyShape | 'surprise'>('surprise')
  const [paint, setPaint] = useState<SkyPaint>('rainbow')
  const [show, setShow] = useState(false)
  const [today] = useState(() => festiveOn(new Date()))
  const [crowd] = useState(() => {
    const own = [...getState().stickers].reverse().filter((id) => CAN_WATCH.has(id))
    return [...own, ...CROWD.filter((id) => !own.includes(id))].slice(0, 3)
  })
  const { say, talking, caption } = useSay()
  const later = useLater()
  const sky = useRef<SkyHandle>(null)
  const area = useRef<HTMLDivElement>(null)
  const watching = useRef<HTMLDivElement>(null)
  const glow = useRef<HTMLDivElement>(null)
  const now = useRef({
    fingers: new Map<number, { x: number; y: number; moved: boolean; timer: ReturnType<typeof setInterval> }>(),
    bang: 0,
    glow: 0,
    hop: 0,
    show: 0,
    turn: 0,
  })

  useMount(() => {
    const { fingers } = now.current
    if (today?.id === 'newyear') sky.current?.write(String(yearOf(new Date())))
    void say(today ? `${today.title}, ${playerName(getState())}! ${FIREWORK_SAYS.tap}` : FIREWORK_SAYS.tap)
    return () => fingers.forEach(({ timer }) => clearInterval(timer))
  })

  /** One has opened: a bang, a soft light on everything, and somebody jumps for joy. */
  const opened = (x: number, y: number, colour: string) => {
    const s = now.current
    const at = performance.now()
    if (at - s.bang > BANG_MS) {
      s.bang = at
      sfx.boom()
    }
    if (still()) return
    if (at - s.glow > GLOW_MS && glow.current?.animate) {
      s.glow = at
      glow.current.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, ${colour}, transparent 62%)`
      glow.current.animate([{ opacity: 0.3 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' })
    }
    const who = watching.current?.children[s.hop++ % (crowd.length + 1)]
    who?.animate?.([{ transform: 'none' }, { transform: 'translateY(-26%) rotate(-4deg)' }, { transform: 'none' }], {
      duration: 420,
      easing: 'cubic-bezier(0.3, 0.7, 0.5, 1)',
    })
  }

  const place = (event: PointerEvent) => {
    const box = area.current!.getBoundingClientRect()
    return {
      x: Math.min(0.98, Math.max(0.02, (event.clientX - box.left) / box.width)),
      y: Math.max(0.04, (event.clientY - box.top) / box.height),
    }
  }

  /** The paint that is on the button; with the rainbow, now one that has them all and now a single one. */
  const mixed = (): SkyPaint =>
    paint === 'rainbow' && now.current.turn++ % 3 !== 0
      ? pick(Math.random, Object.keys(SKY_COLOURS) as SkyPaint[])
      : paint

  const send = (x: number, y: number, size = 1) => {
    const which = shape === 'surprise' ? pick(Math.random, SKY_SHAPES) : shape
    sfx.rocket(sky.current?.launch(x, Math.min(LOWEST, y), which, mixed(), size) ?? 0.8)
  }

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    unlockAudio()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    const { fingers } = now.current
    const at = place(event)
    send(at.x, at.y)
    const finger = {
      ...at,
      moved: false,
      timer: setInterval(() => {
        const held = fingers.get(event.pointerId)
        if (held && !held.moved) send(held.x + (Math.random() - 0.5) * 0.12, held.y + (Math.random() - 0.5) * 0.12)
      }, AGAIN_MS),
    }
    clearInterval(fingers.get(event.pointerId)?.timer)
    fingers.set(event.pointerId, finger)
  }

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const finger = now.current.fingers.get(event.pointerId)
    if (!finger) return
    const at = place(event)
    if (Math.hypot(at.x - finger.x, at.y - finger.y) < GLITTER_EVERY * (finger.moved ? 1 : 3)) return
    finger.moved = true
    finger.x = at.x
    finger.y = at.y
    sky.current?.glitter(at.x, at.y, paint)
  }

  const up = (event: PointerEvent<HTMLDivElement>) => {
    const { fingers } = now.current
    clearInterval(fingers.get(event.pointerId)?.timer)
    fingers.delete(event.pointerId)
  }

  const stop = () => {
    now.current.show++
    setShow(false)
  }

  const play = () => {
    unlockAudio()
    if (show) {
      stop()
      return
    }
    const mine = ++now.current.show
    const on = () => now.current.show === mine
    setShow(true)
    const cues = makeShow(Math.random)
    void say(FIREWORK_SAYS.show).then(() => {
      if (!on()) return
      for (const cue of cues) {
        // Each is sent off so much earlier that it opens on its note.
        later(() => {
          if (!on()) return
          const climb = sky.current?.launch(cue.x, cue.y, cue.shape, cue.paint, cue.size) ?? 0.8
          later(() => {
            if (on() && cue.note) sfx.bell(cue.note)
          }, climb * 1000)
        }, cue.at * 1000)
      }
      later(
        () => {
          if (!on()) return
          setShow(false)
          void say(FIREWORK_SAYS.end)
        },
        (cues[cues.length - 1].at + 3.4) * 1000,
      )
    })
  }

  const choose = (next: SkyShape | 'surprise') => {
    unlockAudio()
    sfx.tap()
    setShape(next)
    void say(SHAPE_NAMES[next])
  }

  return (
    <div className="screen fw">
      <TopBar
        back
        onHome={onBack}
        prompt={today ? `${today.title}!` : 'Tap the sky!'}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          void say(FIREWORK_SAYS.tap)
        }}
      >
        <button
          className={`round-btn at-end fw-show ${show ? 'on' : ''}`}
          onClick={play}
          aria-label={show ? 'Stop the show' : 'The big show'}
        >
          <Icon name={show ? 'close' : 'play'} filled={!show} />
        </button>
      </TopBar>
      <main
        className="fw-night"
        ref={area}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <NightTown water={WATER} />
        <FireworkSky ref={sky} className="fw-sky" water={WATER} onOpen={opened} />
        <div className="fw-glow" ref={glow} />
        <div className="fw-crowd" ref={watching} aria-hidden="true">
          <Mascot mood="cheer" />
          {crowd.map((id) => (
            <img key={id} src={emojiUrl(id)} alt="" draggable={false} />
          ))}
        </div>
      </main>
      <div className="fw-tools">
        <div className="fw-row" role="group" aria-label="Shapes">
          {SHAPE_ORDER.map((id) => (
            <button
              key={id}
              className={`fw-pick ${shape === id ? 'on' : ''}`}
              onClick={() => choose(id)}
              aria-label={SHAPE_NAMES[id]}
              aria-pressed={shape === id}
            >
              <ShapeArt shape={id} />
            </button>
          ))}
        </div>
        <div className="fw-row" role="group" aria-label="Colours">
          {PAINT_ORDER.map((id) => (
            <button
              key={id}
              className={`fw-pick fw-paint ${id} ${paint === id ? 'on' : ''}`}
              style={id === 'rainbow' ? undefined : ({ '--ink-of': SKY_COLOURS[id] } as CSSProperties)}
              onClick={() => {
                unlockAudio()
                sfx.tap()
                setPaint(id)
                void say(id === 'rainbow' ? 'Rainbow' : id)
              }}
              aria-label={id}
              aria-pressed={paint === id}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
