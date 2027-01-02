/**
 * Bubble Pop: bubbles float up the screen and she pops the ones Twinkle asks
 * for. Three right ones finish each thing asked; five things make a round.
 * Sum Pop is the same game with sums in the bubbles: she pops every sum that
 * makes the number asked for, and the bubbles float more slowly. Somebody
 * small sits in each of those, and comes down to the grass when it pops.
 *
 * A wrong bubble does not pop: it wobbles, says what it is, and the bubbles
 * go quiet for a moment, so popping everything in sight gets nowhere fast.
 * What it is worth stays written on it, and where the numbers stand in a row
 * that row is shown, with the one to find missing.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Bath } from '../components/Bath'
import { TopBar } from '../components/TopBar'
import { emojiUrl, type EmojiId } from '../data/emoji'
import { COLORS } from '../data/shapes'
import { yes } from '../games/phrases'
import {
  POPS_EACH,
  faceName,
  isRight,
  makePopRound,
  makeSumRound,
  nextFace,
  wrongSay,
  type Face,
  type PopTarget,
} from '../games/pop'
import { calm, useAlive, useLater, useMount, whenIdle } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'

type Props = {
  game: 'pop' | 'sumpop'
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

type Bubble = {
  id: number
  face: Face
  right: boolean
  /** Where it is, as a share of the field: across, and (when bubbles keep still) down. */
  x: number
  y: number
  /** How long it stays. */
  secs: number
  tint: string
  state: 'up' | 'popped' | 'no'
  /** It was popped by mistake, and now says what it is worth. */
  told?: boolean
}

/** Somebody who sat in a bubble that popped: its place on the grass, and how far that is from where the bubble was. */
type Freed = { id: number; who: EmojiId; x: number; y: number }

/** Who sits in the bubbles of Sum Pop: for each number asked another kind. */
const RIDERS: EmojiId[] = ['chick', 'hedgehog', 'frog', 'penguin', 'turtle']
/** Where the next one stands on the grass, from 0 to 1: the three of a kind close together, the third behind the two. */
const standsAt = (i: number): number => (Math.floor(i / POPS_EACH) + [0.26, 0.74, 0.5][i % POPS_EACH]) / RIDERS.length
/** From the last pop to the next thing asked; longer when there is somebody on the grass, and longest at the very end. */
const CHEER_MS = { sky: 1300, grass: 1800, end: 2900 }

/**
 * A new bubble this often, up to this many at once, each staying about this
 * long, in this many lanes. A sum takes longer to read than a number, so
 * those bubbles are bigger, fewer and slower.
 */
const PACE = {
  pop: { spawnMs: 780, most: 7, secs: 7.5, stillSecs: 5.5, lanes: [14, 32, 50, 68, 86], idleMs: [9000, 9000, 12000] },
  // A sum takes working out: the reminder and the lit-up answers wait longer.
  sumpop: {
    spawnMs: 1250,
    most: 6,
    secs: 11,
    stillSecs: 9,
    lanes: [16, 38.7, 61.3, 84],
    idleMs: [14000, 16000, 16000],
  },
  // The longest sums (2 + 3 + 4), and rods to count, go in the biggest bubbles, with more time.
  long: { spawnMs: 1500, most: 5, secs: 13, stillSecs: 11, lanes: [20, 50, 80], idleMs: [16000, 18000, 18000] },
}
/** Bubble Pop from this level on takes working out too. */
const CALM_FROM = 8
/** After a wrong pop the bubbles go quiet for this long. */
const QUIET_MS = 900
/** This many wrong pops in a round, and it was popping whatever floats by: no stars for that. */
const WILD = 6
/** `idleMs`, with no right pop: say it again, then light up the ones to pop. */
const TINTS = ['#bfe3ff', '#ffd3e4', '#d4f5bf', '#fff0ad', '#e2d5ff', '#c4f3ee']
/** Where bubbles sit when the device asks for less movement: three rows of three. */
const PLACES = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ x: 18 + (i % 3) * 32, y: 6 + Math.floor(i / 3) * 31 }))
/** The biggest ones, on a phone lying down: two rows of four. */
const LOW_PLACES = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ x: 14 + (i % 4) * 24, y: 12 + Math.floor(i / 4) * 46 }))
/** Dots as on a dice, in a 60 × 60 box. */
const PIPS: Record<number, [number, number][]> = {
  1: [[30, 30]],
  2: [
    [19, 19],
    [41, 41],
  ],
  3: [
    [17, 17],
    [30, 30],
    [43, 43],
  ],
  4: [
    [19, 19],
    [41, 19],
    [19, 41],
    [41, 41],
  ],
  5: [
    [17, 17],
    [43, 17],
    [30, 30],
    [17, 43],
    [43, 43],
  ],
  6: [
    [19, 15],
    [41, 15],
    [19, 30],
    [41, 30],
    [19, 45],
    [41, 45],
  ],
}

/** Rods of ten, notched, and single cubes beside them. */
function Blocks({ count }: { count: number }) {
  const tens = Math.floor(count / 10)
  const ones = count % 10
  const left = (60 - (tens * 7.4 + (ones ? 9 : 0))) / 2
  return (
    <svg className="bubble-blocks" viewBox="0 0 60 60" aria-hidden="true">
      {Array.from({ length: tens }, (_, t) =>
        Array.from({ length: 10 }, (_, i) => (
          <rect key={`${t}-${i}`} className="rod" x={left + t * 7.4} y={7 + i * 4.6} width={6} height={4.6} />
        )),
      )}
      {Array.from({ length: ones }, (_, i) => (
        <rect key={i} className="cube" x={left + tens * 7.4 + 3} y={47 - i * 6.6} width={6} height={6} rx={0.8} />
      ))}
    </svg>
  )
}

const textSize = (length: number): string =>
  length > 7 ? 'sum longest' : length > 5 ? 'sum wide' : length > 2 ? 'sum' : length > 1 ? 'long' : ''

function FaceView({ face, told }: { face: Face; told?: boolean }) {
  if (face.kind === 'colour') return null
  if (face.kind === 'blocks') {
    return (
      <>
        <Blocks count={face.count} />
        {told && <b className="bubble-told">{face.count}</b>}
      </>
    )
  }
  if (face.kind === 'text') {
    return (
      <>
        <span className={`bubble-text ${textSize(face.text.length)} ${/^[a-z]{2,}$/.test(face.text) ? 'word' : ''}`}>
          {face.text}
        </span>
        {told && face.told && <b className="bubble-told">{face.told}</b>}
      </>
    )
  }
  return (
    <svg className="bubble-dots" viewBox="0 0 60 60" aria-hidden="true">
      {PIPS[face.count].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={6.2} />
      ))}
    </svg>
  )
}

export function PopGame({ game, onFinish, onHome }: Props) {
  const level = getState().games[game].level
  const [round] = useState<PopTarget[]>(() =>
    game === 'sumpop'
      ? makeSumRound(getState().games.sumpop.level, Math.random, itemWeight)
      : makePopRound(getState().games.pop.level, Math.random, voiceOn(), itemWeight),
  )
  const [long] = useState(() =>
    round.some(({ face }) => face.kind === 'blocks' || (face.kind === 'text' && face.text.length > 7)),
  )
  const pace = long ? PACE.long : game === 'sumpop' || level >= CALM_FROM ? PACE.sumpop : PACE.pop
  const [still] = useState(calm)
  const [index, setIndex] = useState(0)
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [popped, setPopped] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [glow, setGlow] = useState(false)
  const [quiet, setQuiet] = useState(false)
  /** Help was wanted: the row of numbers is shown, where there is one. */
  const [helped, setHelped] = useState(false)
  const [talking, setTalking] = useState(false)
  const [caption, setCaption] = useState<string | null>(null)
  const [freed, setFreed] = useState<Freed[]>([])
  const [dancing, setDancing] = useState(false)
  const field = useRef<HTMLElement>(null)
  const later = useLater()
  const alive = useAlive()

  // What the timers need to know when they fire.
  const now = useRef({
    index: 0,
    popped: 0,
    clean: true,
    firstTime: false,
    /** Between one thing asked and the next: nothing can be popped. */
    changing: true,
    done: false,
    quietUntil: 0,
    bubbles: [] as Bubble[],
    marks: round.map(() => null) as (boolean | null)[],
    nextId: 1,
    lanes: [] as number[],
    /** Bubbles sent since the last one to pop. */
    othersInARow: 2,
    wrong: 0,
  })
  const voice = useRef(0)
  const idle = useRef<(() => void) | null>(null)

  const say = (text: string, shown = false) => {
    const mine = ++voice.current
    setTalking(true)
    setCaption(shown ? text : null)
    return speak(text).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  const keep = (next: Bubble[]) => {
    now.current.bubbles = next
    setBubbles(next)
  }
  const remove = (id: number) => keep(now.current.bubbles.filter((b) => b.id !== id))
  const change = (id: number, state: Bubble['state']) =>
    keep(now.current.bubbles.map((b) => (b.id === id ? { ...b, state } : b)))

  const rest = () => {
    idle.current?.()
    idle.current = null
  }

  /** Waits for a right pop. First the words again, then the bubbles to pop light up. */
  const watch = (stage = 0) => {
    rest()
    idle.current = whenIdle(
      () => {
        idle.current = null
        const s = now.current
        if (!alive() || s.done || s.changing) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
          setHelped(true)
        }
        void say(round[s.index].say)
        watch(stage + 1)
      },
      pace.idleMs[Math.min(stage, pace.idleMs.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.popped = 0
    s.clean = true
    s.changing = false
    s.othersInARow = 2
    s.firstTime = needsGuide(round[i].guide ?? game)
    setIndex(i)
    setPopped(0)
    setGlow(s.firstTime)
    setHelped(s.firstTime)
    setDancing(false)
    void say(round[i].say)
    watch()
  }

  /** Somebody comes down from the bubble that popped, to the next place on the grass. */
  const free = (bubble: Bubble, at: HTMLElement) => {
    const sky = field.current?.getBoundingClientRect()
    if (!sky) return
    const from = at.getBoundingClientRect()
    const who = RIDERS[now.current.index % RIDERS.length]
    setFreed((all) => {
      const x = from.left + from.width / 2 - sky.left - standsAt(all.length) * sky.width
      return [...all, { id: bubble.id, who, x, y: from.bottom - sky.bottom }]
    })
  }

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(round.length, clean),
      // The sticker is for three in five with no wrong pop, and never for popping whatever floats by.
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  /** Three right ones popped: cheer, clear the sky, and ask for the next thing. */
  const complete = () => {
    const s = now.current
    s.changing = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(round[s.index].guide ?? game)
    } else {
      recordItem(round[s.index].key, !s.clean)
    }
    sfx.correct()
    setGlow(false)
    void say(yes(Math.random))
    later(() => keep([]), 450)
    const last = s.index + 1 >= round.length
    // The last one has to be down before everybody dances.
    later(() => setDancing(true), 750)
    if (game === 'pop') later(() => sfx.splash(), 250)
    if (last) later(sfx.giggle, 1500)
    later(
      () => {
        if (last) finish()
        else start(s.index + 1)
      },
      last ? CHEER_MS.end : game === 'pop' ? CHEER_MS.sky : CHEER_MS.grass,
    )
  }

  const spawn = () => {
    const s = now.current
    if (s.done || s.changing || s.bubbles.length >= (still ? 6 : pace.most)) return
    const target = round[s.index]
    const face = nextFace(target, s.othersInARow, Math.random)
    const right = isRight(target, face)
    s.othersInARow = right ? 0 : s.othersInARow + 1
    let x: number
    let y = 0
    if (still) {
      const taken = new Set(s.bubbles.map((b) => `${b.x}:${b.y}`))
      const places = long && window.innerHeight < 480 ? LOW_PLACES : PLACES
      const free = places.filter((p) => !taken.has(`${p.x}:${p.y}`))
      if (free.length === 0) return
      const place = free[Math.floor(Math.random() * free.length)]
      x = place.x
      y = place.y
    } else {
      // Not one of the two lanes used last, so bubbles do not ride on each other.
      const lanes = pace.lanes.map((_, l) => l).filter((l) => !s.lanes.includes(l))
      const lane = lanes[Math.floor(Math.random() * lanes.length)]
      s.lanes = [...s.lanes, lane].slice(-2)
      x = pace.lanes[lane]
    }
    const bubble: Bubble = {
      id: s.nextId++,
      face,
      right,
      x,
      y,
      secs: still ? pace.stillSecs : pace.secs + Math.random() * 2,
      tint: face.kind === 'colour' ? COLORS[face.color] : TINTS[Math.floor(Math.random() * TINTS.length)],
      state: 'up',
    }
    keep([...s.bubbles, bubble])
    later(() => remove(bubble.id), bubble.secs * 1000)
  }

  useMount(() => {
    start(0)
    const timer = setInterval(spawn, pace.spawnMs)
    return () => {
      clearInterval(timer)
      rest()
    }
  })

  const pop = (bubble: Bubble, at: HTMLElement) => {
    const s = now.current
    if (s.done || s.changing || bubble.state !== 'up') return
    unlockAudio()
    if (performance.now() < s.quietUntil) return
    if (bubble.right) {
      change(bubble.id, 'popped')
      later(() => remove(bubble.id), 260)
      if (game === 'sumpop') free(bubble, at)
      sfx.pop()
      buzz()
      s.popped++
      setPopped(s.popped)
      if (s.popped >= POPS_EACH) complete()
      else watch()
      return
    }
    // Not that one: it stays, says what it is, and everything goes quiet for a moment.
    if (!s.firstTime) s.clean = false
    s.wrong++
    s.quietUntil = performance.now() + QUIET_MS
    keep(s.bubbles.map((b) => (b.id === bubble.id ? { ...b, state: 'no', told: true } : b)))
    later(() => change(bubble.id, 'up'), 420)
    setHelped(true)
    setQuiet(true)
    later(() => setQuiet(false), QUIET_MS)
    sfx.wrong()
    void say(`${wrongSay(bubble.face)} ${round[s.index].say}`, true)
    watch()
  }

  const replay = () => {
    if (now.current.done) return
    unlockAudio()
    void say(round[now.current.index].say)
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.changing) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    setHelped(true)
    void say(round[s.index].say)
    watch(1)
  }

  const target = round[index]
  return (
    <div className={`screen pop pop-${game} ${long ? 'pop-long' : level >= CALM_FROM ? 'pop-calm' : ''}`}>
      <TopBar
        onHome={onHome}
        prompt={target.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className={`pop-field ${quiet ? 'quiet' : ''}`} ref={field}>
        {game === 'pop' && <Bath friends={marks.filter((mark) => mark !== null).length} glad={dancing} />}
        {freed.length > 0 && (
          <div className={`pop-grass ${dancing ? 'dancing' : ''}`} aria-hidden="true">
            {freed.map(({ id, who, x, y }, i) => (
              <span
                key={id}
                className={i % POPS_EACH === POPS_EACH - 1 ? 'behind' : ''}
                style={
                  {
                    left: `${standsAt(i) * 100}%`,
                    '--from-x': `${x}px`,
                    '--from-y': `${y}px`,
                  } as CSSProperties
                }
              >
                <img src={emojiUrl(who)} alt="" draggable={false} style={{ animationDelay: `${(i % 5) * 90}ms` }} />
              </span>
            ))}
          </div>
        )}
        <div className="pop-count" role="img" aria-label={`${popped} of ${POPS_EACH} popped`}>
          {Array.from({ length: POPS_EACH }, (_, i) => (
            <i key={i} className={i < popped ? 'on' : ''} />
          ))}
        </div>
        {helped && target.strip && (
          <div className="pop-strip" role="img" aria-label={target.strip.join(', ')}>
            {target.strip.map((n, i) => (
              <b key={i} className={n === '?' ? 'gap' : ''}>
                {n}
              </b>
            ))}
          </div>
        )}
        {bubbles.map((b) => (
          <div
            key={b.id}
            className={still ? 'bubble-lift still' : 'bubble-lift rising'}
            style={
              {
                left: `${b.x}%`,
                top: still ? `${b.y}%` : undefined,
                '--secs': `${b.secs}s`,
                '--tint': b.tint,
              } as CSSProperties
            }
          >
            <button
              className={`bubble ${b.face.kind} ${b.state} ${glow && b.right ? 'glow' : ''}`}
              onPointerDown={(e) => pop(b, e.currentTarget)}
              aria-label={faceName(b.face)}
            >
              <FaceView face={b.face} told={b.told} />
            </button>
          </div>
        ))}
      </main>
    </div>
  )
}
