/**
 * Teddy Doctor. Somebody comes in and says what hurts, and she has a bag full of things to help with: a sponge, a cold
 * bag, tweezers, plasters, a bandage, an X-ray that shows the bones and what there was for lunch. Any of them may be
 * tried on any place. There is nothing to win, nobody gets worse, and whoever is well stays as long as she likes. They
 * speak English, Bahasa Indonesia or Mandarin.
 */
import { memo, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { FriendArt } from '../friends/FriendArt'
import type { Feeling } from '../friends/feelings'
import { calm, useLater, useMount, whenIdle } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useClips, useSay } from '../lib/talk'
import {
  beatOf,
  callIn,
  cleanSurgery,
  HEART,
  helpFor,
  LASTING,
  partAt,
  PLASTER_LOOKS,
  sore,
  TOOLS,
  treat,
  type Did,
  type Matter,
  type Patient,
  type Spot,
  type Surgery,
  type Tool,
} from './doctor'
import { Bones, Dressings, MatterArt, Sparkles, ToolArt } from './DoctorArt'
import { complaint, DOCTOR_SAYS, HELPS, MINE, THANKS, TOOL_NAMES } from './doctorwords'
import { keepToy, loadToy } from './keep'
import { GREETINGS, lineOf, nextTongue, pinyinFor, TONGUE_NAMES, type Said } from './tongues'
import type { ToyProps } from './types'
import '../styles/doctor.css'
import { holdOn } from '../lib/hold'

/** The finger stays down: so often something more is done. */
const MOMENT_MS = 140
const WALK_MS = 620
/** Nothing has happened for so long: a word about what could help. */
const THINKS_MS = 9000
/** What is said about a part is shown for so long, and then what the matter is again. */
const SHOWN_MS = 3200
const MOST_IN_THE_AIR = 36

const FEELS: Record<Matter, Feeling> = {
  scratch: 'sad',
  bump: 'crying',
  mud: 'sorry',
  splinter: 'sad',
  hot: 'tired',
  tummy: 'sad',
  bone: 'crying',
  tooth: 'sad',
  dust: 'sad',
  scared: 'scared',
  hello: 'happy',
}

const Somebody = memo(FriendArt)
const Inside = memo(Bones)

type Phase = 'coming' | 'here' | 'leaving'

export function DoctorToy({ onBack }: ToyProps) {
  const [room, setRoom] = useState(() => cleanSurgery(loadToy('doctor'), Math.random))
  const [tool, setTool] = useState<Tool>('hand')
  const [plasterNo, setPlasterNo] = useState(0)
  const [phase, setPhase] = useState<Phase>('coming')
  /** For a moment they feel something else than they otherwise would. */
  const [passing, setPassing] = useState<Feeling | null>(null)
  const [words, setWords] = useState<Said | null>(null)
  const [reading, setReading] = useState<number | null>(null)
  const [hint, setHint] = useState<Tool | null>(null)
  const [mended, setMended] = useState(0)
  const [touches, setTouches] = useState(0)
  const { say, talking, caption } = useSay()
  const clips = useClips()
  const later = useLater()

  const desk = useRef<HTMLElement>(null)
  const body = useRef<SVGSVGElement>(null)
  const held = useRef<HTMLDivElement>(null)
  const air = useRef<HTMLDivElement>(null)
  const heart = useRef<SVGGElement>(null)
  const lens = useRef<SVGGElement>(null)
  const clip = useRef<SVGRectElement>(null)
  const s = useRef({
    room,
    /** Counts what somebody feels or says for a moment, so that an older one does not end a newer one. */
    mood: 0,
    told: 0,
    heartAt: 0,
    beating: false,
    /** What the star has said about this visit already. */
    said: new Set<Did>(),
    hints: 0,
    press: null as null | {
      pointer: number
      tool: Tool
      /** Where it began: in the bag, or on somebody. */
      bag: boolean
      begun: boolean
      x: number
      y: number
      timer: ReturnType<typeof setInterval> | undefined
    },
  })

  const { visit, bench, tongue } = room
  const look = PLASTER_LOOKS[plasterNo % PLASTER_LOOKS.length]

  const keep = (next: Surgery) => {
    s.current.room = next
    setRoom(next)
    keepToy('doctor', next)
  }

  // ---------------------------------------------------------------- talking

  const show = (what: Said | null) => {
    const mine = ++s.current.told
    setWords(what)
    return mine
  }
  const speakAs = (what: Said, as = s.current.room.tongue) =>
    as === 'en' ? say(what.en) : clips.tell(lineOf(what, as), null)

  /** What somebody says about a part; afterwards it is what hurts that is to be read again. */
  const mention = (what: Said) => {
    const mine = show(what)
    later(
      () => s.current.told === mine && setWords(s.current.room.visit.well ? null : complaint(s.current.room.visit)),
      SHOWN_MS,
    )
    return speakAs(what)
  }
  const complain = () => {
    const now = s.current.room.visit
    const what = now.well ? THANKS : complaint(now)
    show(what)
    return speakAs(what)
  }

  const feel = (how: Feeling, ms: number) => {
    const mine = ++s.current.mood
    setPassing(how)
    later(() => s.current.mood === mine && setPassing(null), ms)
  }

  /** The first time in a visit only: once is enough. */
  const remark = (did: Did, text: string) => {
    if (s.current.said.has(did)) return
    s.current.said.add(did)
    void say(text, true)
  }

  // ---------------------------------------------------------------- coming and going

  const arrive = () => {
    setPhase('coming')
    sfx.patter()
    later(() => {
      setPhase('here')
      void complain()
    }, WALK_MS)
  }

  useMount(() => {
    sfx.patter()
    later(() => setPhase('here'), WALK_MS)
    show(room.visit.well ? null : complaint(room.visit))
    void say(DOCTOR_SAYS.how, true).then((heard) => heard && void complain())
  })

  const next = (called?: Patient) => {
    if (phase !== 'here') return
    unlockAudio()
    endPress()
    sfx.ding()
    setPhase('leaving')
    setPassing('glad')
    show(null)
    setReading(null)
    setHint(null)
    s.current.said.clear()
    s.current.hints = 0
    void say(DOCTOR_SAYS.next, true)
    later(() => {
      keep(callIn(Math.random, s.current.room, called))
      s.current.mood++
      setPassing(null)
      arrive()
    }, WALK_MS + 250)
  }

  // ---------------------------------------------------------------- what flies about

  const fly = (kind: 'foam' | 'heart' | 'cold', x: number, y: number, many: number) => {
    const box = air.current
    if (!box || !('animate' in box) || calm()) return
    for (let i = 0; i < many && box.childElementCount < MOST_IN_THE_AIR; i++) {
      const bit = document.createElement(kind === 'heart' ? 'img' : 'i')
      bit.className = `doctor-bit ${kind}`
      if (bit instanceof HTMLImageElement) {
        bit.src = emojiUrl('heart')
        bit.alt = ''
      }
      const size = kind === 'heart' ? 7 + Math.random() * 6 : 2.5 + Math.random() * 5
      bit.style.width = bit.style.height = `${size}%`
      bit.style.left = `${x + (Math.random() - 0.5) * (kind === 'heart' ? 46 : 16)}%`
      bit.style.top = `${(y / 150) * 100 + (Math.random() - 0.5) * 8}%`
      box.append(bit)
      const away = (Math.random() - 0.5) * 60
      const up = kind === 'heart' ? -130 - Math.random() * 90 : -24 - Math.random() * 50
      const flight = bit.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.2)', opacity: 0 },
          {
            transform: `translate(calc(-50% + ${away * 0.4}px), calc(-50% + ${up * 0.4}px)) scale(1)`,
            opacity: 1,
            offset: 0.3,
          },
          { transform: `translate(calc(-50% + ${away}px), calc(-50% + ${up}px)) scale(0.9)`, opacity: 0 },
        ],
        {
          duration: kind === 'heart' ? 1500 : 800,
          delay: i * (kind === 'heart' ? 90 : 30),
          easing: 'ease-out',
          fill: 'both',
        },
      )
      flight.onfinish = flight.oncancel = () => bit.remove()
    }
  }

  const beat = () => {
    const now = s.current
    if (!now.press || performance.now() - now.heartAt > 500) {
      now.beating = false
      return
    }
    now.beating = true
    sfx.drumming([
      { ms: 0, deep: 0.8 },
      { ms: 170, deep: 0.8, soft: true },
    ])
    heart.current?.animate?.(
      [
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(1.35)', opacity: 1, offset: 0.16 },
        { transform: 'scale(1.05)', opacity: 1, offset: 0.34 },
        { transform: 'scale(1.2)', opacity: 1, offset: 0.46 },
        { transform: 'scale(1)', opacity: 0 },
      ],
      { duration: 620, easing: 'ease-out' },
    )
    later(beat, beatOf(now.room.visit.who))
  }

  // ---------------------------------------------------------------- helping

  const act = (with_: Tool, x: number, y: number, on: boolean) => {
    const now = s.current
    const was = now.room.visit
    const { visit: is, did } = treat(was, with_, x, y, on, look)
    if (did === 'nothing') return
    setHint(null)
    setTouches((n) => n + 1)
    if (is !== was) keep({ ...now.room, visit: is })
    switch (did) {
      case 'named': {
        sfx.boop()
        const part = partAt(was.who, x, y)
        if (part) void mention(MINE[part])
        break
      }
      case 'rubbed':
        sfx.brushing(0.4)
        feel('calm', 900)
        break
      case 'heart':
        now.heartAt = performance.now()
        if (!now.beating) beat()
        if (on) remark(did, DOCTOR_SAYS.heart)
        break
      case 'gurgle':
        if (!on) sfx.bubbles()
        break
      case 'hot':
      case 'right':
        sfx.ding()
        setReading(did === 'hot' ? 39 : 37)
        void say(did === 'hot' ? DOCTOR_SAYS.hot : DOCTOR_SAYS.right, true)
        later(() => setReading(null), 3600)
        break
      case 'seen':
        if (!on) sfx.whoosh()
        remark(did, DOCTOR_SAYS.bones)
        break
      case 'crack':
      case 'cookies':
        sfx.ding()
        void say(did === 'crack' ? DOCTOR_SAYS.crack : DOCTOR_SAYS.cookies, true)
        break
      case 'foam':
      case 'cleaner':
        if (!on) sfx.bubbles()
        else sfx.brushing(0.3)
        fly('foam', x, y, on ? 2 : 5)
        break
      case 'brushed':
        sfx.brushing(0.4)
        fly('foam', x, y, 2)
        break
      case 'tickled':
        if (on) break
        sfx.giggle()
        feel('glad', 1100)
        break
      case 'cold':
        if (!on) sfx.tinkle(6)
        fly('cold', x, y, on ? 1 : 4)
        feel('surprised', 600)
        break
      case 'pulled':
        sfx.plop()
        break
      case 'plaster':
        sfx.pop()
        setPlasterNo((n) => n + 1)
        break
      case 'band':
        sfx.swish()
        break
      case 'bandOff':
        sfx.flip()
        break
      case 'hugged':
        sfx.chuckle(2)
        fly('heart', 50, 70, 9)
        feel('glad', 1800)
        break
      case 'eaten':
        sfx.munch()
        feel('glad', 1200)
        break
      case 'full':
        sfx.boop()
        void say(DOCTOR_SAYS.full, true)
        break
    }
    if (is.well && !was.well) well()
  }

  const well = () => {
    setMended((n) => n + 1)
    feel('glad', 4200)
    endPress()
    later(() => sfx.correct(), 120)
    show(THANKS)
    later(() => {
      void Promise.resolve(speakAs(THANKS)).then((heard) => {
        if (heard && s.current.room.visit.well) void say(DOCTOR_SAYS.better, true)
      })
    }, 650)
    later(() => s.current.room.visit.well && show(null), 5200)
  }

  /** A word about what could help, when she does nothing for a while. Twice at most for one thing. */
  useEffect(() => {
    const wants = helpFor(visit)
    if (!wants || phase !== 'here' || talking || clips.talking || s.current.hints >= 3) return
    return whenIdle(() => {
      s.current.hints++
      const [first, then] = HELPS[visit.matter]
      setHint(wants)
      void say(visit.known && then ? then : first, true)
      later(() => setHint((now) => (now === wants ? null : now)), 6000)
    }, THINKS_MS)
  }, [visit, phase, talking, clips.talking, touches, later, say])

  // ---------------------------------------------------------------- the finger

  const placeOf = (event: { clientX: number; clientY: number }): Spot => {
    const box = body.current!.getBoundingClientRect()
    return [((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 150]
  }
  const over = ([x, y]: Spot) => x > -14 && x < 114 && y > -12 && y < 154

  const carry = (event: { clientX: number; clientY: number } | null) => {
    const one = held.current
    if (!one) return
    one.classList.toggle('on', !!event)
    if (!event) return
    const box = desk.current!.getBoundingClientRect()
    one.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top}px)`
  }
  /** The glass of the X-ray, its middle at a place. */
  const moveLens = ([x, y]: Spot) => {
    const [left, top] = [Math.min(76, Math.max(-30, x - 27)), Math.min(112, Math.max(-14, y - 25))]
    lens.current?.setAttribute('transform', `translate(${left} ${top})`)
    clip.current?.setAttribute('x', String(left))
    clip.current?.setAttribute('y', String(top))
  }

  function endPress() {
    const { press } = s.current
    if (press) clearInterval(press.timer)
    s.current.press = null
    carry(null)
  }
  useEffect(() => {
    const now = s.current
    return () => clearInterval(now.press?.timer)
  }, [])

  const choose = (one: Tool) => {
    unlockAudio()
    if (one !== tool) {
      sfx.tap()
      setTool(one)
      if (one === 'xray') requestAnimationFrame(() => moveLens([50, 62]))
    }
    setHint(null)
    void say(TOOL_NAMES[one])
  }

  const begin = (spot: Spot) => {
    const { press } = s.current
    if (!press || press.begun || phase !== 'here') return
    press.begun = true
    act(press.tool, spot[0], spot[1], false)
    if (!LASTING.includes(press.tool)) return
    press.timer = setInterval(() => {
      const now = s.current.press
      if (now) act(now.tool, now.x, now.y, true)
    }, MOMENT_MS)
  }

  const down = (event: PointerEvent<HTMLElement>) => {
    if (s.current.press || (event.pointerType === 'mouse' && event.button !== 0)) return
    const target = event.target as HTMLElement
    const picked = target.closest<HTMLElement>('[data-tool]')?.dataset.tool as Tool | undefined
    if (!picked && target.closest('button:not(.doctor-body)')) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    if (picked) choose(picked)
    const [x, y] = placeOf(event)
    s.current.press = {
      pointer: event.pointerId,
      tool: picked ?? tool,
      bag: !!picked,
      begun: false,
      x,
      y,
      timer: undefined,
    }
    if (picked || !over([x, y])) return
    if (tool === 'xray') moveLens([x, y])
    else if (tool !== 'hand') carry(event)
    begin([x, y])
  }

  const move = (event: PointerEvent<HTMLElement>) => {
    const { press } = s.current
    if (!press || press.pointer !== event.pointerId) return
    const spot = placeOf(event)
    press.x = spot[0]
    press.y = spot[1]
    if (press.tool === 'xray') moveLens(spot)
    else if (press.tool !== 'hand' && (press.begun || press.bag)) carry(event)
    // Something that is carried over from the bag begins to work where it gets to; a plaster waits to be let go.
    if (press.bag && LASTING.includes(press.tool) && over(spot) && partAt(visit.who, ...spot)) begin(spot)
  }

  const up = (event: PointerEvent<HTMLElement>) => {
    const { press } = s.current
    if (!press || press.pointer !== event.pointerId) return
    if (press.bag && !press.begun && !LASTING.includes(press.tool) && partAt(visit.who, press.x, press.y))
      begin([press.x, press.y])
    endPress()
  }

  // ---------------------------------------------------------------- what is to be seen

  const base: Feeling = visit.well ? 'happy' : visit.left < 0.5 ? 'calm' : FEELS[visit.matter]
  const [sx, sy] = sore(visit)
  return (
    <div className="screen doctor">
      <TopBar
        back
        onHome={onBack}
        prompt="Teddy doctor"
        caption={caption}
        talking={talking || clips.talking}
        onReplay={() => {
          unlockAudio()
          void complain()
        }}
      >
        <button
          className="doctor-tongue"
          onClick={() => {
            unlockAudio()
            sfx.flip()
            keep({ ...room, tongue: nextTongue(tongue) })
            void complain()
          }}
          aria-label={`They speak ${TONGUE_NAMES[tongue]}. Another language`}
        >
          <span lang={tongue}>{GREETINGS[tongue]}</span>
        </button>
      </TopBar>
      <main
        ref={desk}
        className="doctor-desk"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={endPress}
      >
        <section className="doctor-room">
          <Wall />
          <div className="doctor-bench" role="group" aria-label="Who is waiting">
            {bench.map((who) => (
              <button key={who} onClick={() => next(who)} aria-label={`The ${who} is waiting`}>
                <img src={emojiUrl(who)} alt="" draggable={false} />
              </button>
            ))}
          </div>
          <button
            className={`doctor-body ${phase}`}
            // A finger and a mouse come in above; this is for the keyboard.
            onClick={(event) => {
              if (event.detail === 0 && phase === 'here') act(tool, ...sore(visit), false)
            }}
            aria-label={`The ${visit.who}. ${complaint(visit).en}`}
          >
            <span key={mended} className={`doctor-figure ${mended > 0 && visit.well ? 'hops' : ''}`}>
              <i className="doctor-rug" />
              <Somebody who={visit.who} pose="stand" feels={passing ?? base} />
              <svg ref={body} viewBox="0 0 100 150" aria-hidden="true">
                <MatterArt visit={visit} />
                <Dressings who={visit.who} plasters={visit.plasters} bands={visit.bands} />
                {mended > 0 && visit.well && <Sparkles x={sx} y={sy} />}
                <g ref={heart} className="doctor-heart" style={{ transformOrigin: `${HEART[0]}px ${HEART[1]}px` }}>
                  <path
                    d="M55 90C38 78 46 67 55 74.500 64 67 72 78 55 90z"
                    fill="#ff5d7a"
                    stroke="#fff"
                    strokeWidth={1.4}
                  />
                </g>
                {tool === 'xray' && phase === 'here' && (
                  <>
                    <clipPath id="doctor-glass">
                      <rect ref={clip} x={23} y={37} width={54} height={50} rx={6} />
                    </clipPath>
                    <g clipPath="url(#doctor-glass)">
                      <rect x={-60} y={-60} width={220} height={260} fill="#1d4488" />
                      <Inside visit={visit} />
                    </g>
                    <g ref={lens} transform="translate(23 37)" className="doctor-lens">
                      <rect width={54} height={50} rx={6} fill="none" stroke="#8a97b8" strokeWidth={3.4} />
                      <rect width={54} height={50} rx={6} fill="none" stroke="#dfe6f5" strokeWidth={1.1} />
                      <path
                        d="M6 9q2 -4 7 -4"
                        stroke="#fff"
                        strokeWidth={1.6}
                        strokeLinecap="round"
                        fill="none"
                        opacity={0.6}
                      />
                    </g>
                  </>
                )}
              </svg>
              <div ref={air} className="doctor-air" aria-hidden="true" />
            </span>
          </button>
          {words && phase === 'here' && (
            <p key={words.en} className="doctor-words" lang={tongue}>
              {words[tongue]}
              {tongue === 'zh' && <small>{pinyinFor(words)}</small>}
            </p>
          )}
          {reading !== null && (
            <p className={`doctor-reading ${reading > 38 ? 'hot' : ''}`}>
              <i style={{ ['--up' as string]: (reading - 34) / 7 }} />
              <b>{reading}°</b>
            </p>
          )}
          <button
            className={`doctor-next ${visit.well ? 'glow' : ''}`}
            onClick={() => next()}
            disabled={phase !== 'here'}
            aria-label={DOCTOR_SAYS.next}
          >
            <Icon name="play" filled />
          </button>
        </section>
        <div className="doctor-bag" role="group" aria-label="The doctor’s bag">
          {TOOLS.map((one) => (
            <button
              key={one}
              data-tool={one}
              className={`doctor-tool ${tool === one ? 'on' : ''} ${hint === one ? 'hint' : ''}`}
              onClick={(event) => event.detail === 0 && choose(one)}
              aria-label={TOOL_NAMES[one]}
              aria-pressed={tool === one}
            >
              <ToolArt tool={one} look={look} visit={visit} />
            </button>
          ))}
        </div>
        <div ref={held} className={`doctor-held ${tool}`} aria-hidden="true">
          <ToolArt tool={tool} look={look} visit={visit} />
        </div>
      </main>
    </div>
  )
}

/** The room: a window, and a giraffe to be measured at. Both hang where there is room for them. */
const Wall = memo(function Wall() {
  return (
    <>
      <svg className="doctor-window" viewBox="0 0 100 90" aria-hidden="true">
        <rect x={3} y={3} width={94} height={80} rx={8} fill="#fff" />
        <rect x={9} y={9} width={82} height={68} rx={4} fill="#aee2fb" />
        <circle cx={72} cy={26} r={9} fill="#ffd34d" />
        <path d="M9 66Q30 48 52 62T91 58V73a4 4 0 0 1 -4 4H13a4 4 0 0 1 -4 -4z" fill="#8fd07f" />
        <path d="M22 32a6 6 0 0 1 11 -3 5 5 0 0 1 7 5H20z" fill="#fff" />
        <path d="M50 9V77M9 43H91" stroke="#fff" strokeWidth={4} />
        <rect x={0} y={80} width={100} height={8} rx={4} fill="#ffe2b0" />
      </svg>
      <svg className="doctor-giraffe" viewBox="0 0 60 210" aria-hidden="true">
        <rect x={20} y={40} width={22} height={170} rx={6} fill="#ffd873" />
        <g fill="#e09a3c">
          <path d="M24 62l7 -3 4 7 -6 5zM33 88l6 -2v10l-7 -1zM23 108l8 1 1 9 -9 -1zM34 132l5 -4v12l-6 -1zM24 152l8 -2 2 9 -9 2zM33 176l6 -2v11l-7 -1z" />
        </g>
        <g stroke="#a8712a" strokeWidth={1.6} strokeLinecap="round">
          {Array.from({ length: 15 }, (_, i) => (
            <path key={i} d={`M42 ${200 - i * 10}h${i % 5 === 0 ? -11 : -6}`} />
          ))}
        </g>
        <g fontSize={9} fontWeight={700} fill="#a8712a" textAnchor="end">
          {[50, 100, 150].map((n, i) => (
            <text key={n} x={29} y={203 - i * 50}>
              {n}
            </text>
          ))}
        </g>
        <image href={emojiUrl('giraffe')} x={0} y={0} width={56} height={56} />
      </svg>
    </>
  )
})
