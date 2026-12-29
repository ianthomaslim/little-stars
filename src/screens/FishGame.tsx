/**
 * Sound Fishing: Twinkle sits in a boat, fish with letters on them swim by,
 * and she catches the ones that make the sound she hears. Two catches for
 * each sound, five sounds a round. A sound she has not met before is shown to
 * her first, with a picture that has it.
 *
 * A wrong fish is not caught: it says its own sound, and the fish go quiet
 * for a moment, so tapping every fish gets nowhere fast.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl } from '../data/emoji'
import { phraseClip, soundClip, type PhraseId } from '../data/sounds'
import {
  CATCHES_EACH,
  WAYS_LEVEL,
  isCapital,
  makeFishRound,
  meetLine,
  nextFish,
  onFish,
  spelling,
  twice,
  wrongLine,
  type FishTarget,
} from '../games/fishing'
import { clipsOn, loadLines } from '../lib/clips'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

type Fish = {
  id: number
  letters: string
  /** Which lane it swims in, top to bottom, or its place when the fish keep still. */
  lane: number
  x: number
  y: number
  secs: number
  tint: string
  state: 'swim' | 'no'
}

/** A fish on its way up to the boat. */
type Reel = { id: number; letters: string; tint: string; flip: boolean; style: CSSProperties }

const GUIDE = 'fishing'
/** The first time two different fish are right. */
const GUIDE_WAYS = 'fishing-ways'
const SPAWN_MS = 950
const MOST = 6
const SECS = 9.5
/** A lane rests this long after a fish, which is then well clear of the edge: none swims over another. */
const LANE_MS = 2700
/** How far down each lane is, as a share of the water. Fish in a lane all swim the same way. */
const LANES = [3, 27, 51, 75]
/** A phone on its side has room for three. */
const LANES_LOW = [3, 35, 67]
const LOW_PX = 330
const PLACES = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 6 + (i % 3) * 32, y: 8 + Math.floor(i / 3) * 44 }))
const IDLE_MS = [9000, 10000, 13000]
/** After a wrong fish the others go quiet for this long. */
const QUIET_MS = 1100
/** This many wrong fish in a round, and it was tapping whatever swims by: no stars for that. */
const WILD = 6
const REEL_MS = 700
const TINTS: [body: string, fin: string][] = [
  ['#FF9F6B', '#F0763B'],
  ['#FFD166', '#EBAE2B'],
  ['#8ED6A8', '#55B37A'],
  ['#F9A8CF', '#E873AC'],
  ['#C3B1F7', '#9A80E6'],
]
const FIN = Object.fromEntries(TINTS)
const PRAISE: PhraseId[] = ['yes', 'well', 'gotit', 'brilliant', 'right']

/** The letters of a sound. The a and the e of cake stand apart, with a line where another letter goes. */
function Letters({ letters }: { letters: string }) {
  const [first, last] = letters.split('_')
  if (last === undefined) return letters
  return (
    <>
      {first}
      <i className="letter-gap" />
      {last}
    </>
  )
}

function FishBody({ letters, tint, flip }: { letters: string; tint: string; flip: boolean }) {
  return (
    <>
      <span className={flip ? 'fish-art flip' : 'fish-art'} aria-hidden="true">
        {/* A drawing of its own: a part that moves inside a drawing has all of it drawn afresh for every frame. */}
        <svg className="fish-tail" viewBox="0 0 140 96">
          <path d="M34 48C20 30 8 22 4 26c-4 6 4 14 4 22s-8 16-4 22c4 4 16-4 30-22z" fill={FIN[tint]} />
        </svg>
        <svg viewBox="0 0 140 96">
          <path d="M66 16C74 2 92 2 98 14z" fill={FIN[tint]} />
          <path d="M70 82c4 10 18 12 24 2z" fill={FIN[tint]} />
          <ellipse cx={82} cy={48} rx={54} ry={37} fill={tint} />
          <ellipse cx={72} cy={49} rx={31} ry={29} fill="#fff" />
          <circle cx={117} cy={40} r={7.5} fill="#fff" />
          <circle cx={119} cy={41} r={4} fill="#2b2a4c" />
          <path d="M122 58q6 1 9-4" fill="none" stroke="#2b2a4c" strokeWidth={3} strokeLinecap="round" />
        </svg>
      </span>
      <b className={`fish-letters of-${letters.length} ${flip ? 'flip' : ''}`}>
        <Letters letters={letters} />
      </b>
    </>
  )
}

export function FishGame({ onFinish, onHome }: Props) {
  const [level] = useState(() => getState().games.fishing.level)
  const [round] = useState<FishTarget[]>(() => makeFishRound(level, Math.random, clipsOn(), itemWeight))
  const guide = level >= WAYS_LEVEL ? GUIDE_WAYS : GUIDE
  const [still] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  const [index, setIndex] = useState(0)
  const [fish, setFish] = useState<Fish[]>([])
  const [reels, setReels] = useState<Reel[]>([])
  const [caught, setCaught] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [meeting, setMeeting] = useState(false)
  const [glow, setGlow] = useState(false)
  const [quiet, setQuiet] = useState(false)
  const [cheer, setCheer] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()
  const alive = useAlive()
  const sea = useRef<HTMLElement>(null)
  const rod = useRef<SVGCircleElement>(null)

  // What the timers need to know when they fire.
  const now = useRef({
    /** The new word was asked for once more. */
    again: false,
    index: 0,
    caught: 0,
    /** The letters caught for this sound. */
    names: [] as string[],
    clean: true,
    firstTime: false,
    /** Between one sound and the next, or while a new one is shown: nothing can be caught. */
    changing: true,
    done: false,
    quietUntil: 0,
    fish: [] as Fish[],
    marks: round.map(() => null) as (boolean | null)[],
    nextId: 1,
    /** When each lane last let a fish in. */
    lanes: [] as number[],
    othersInARow: 2,
    wrong: 0,
  })

  const keep = (next: Fish[]) => {
    now.current.fish = next
    setFish(next)
  }
  const remove = (id: number) => keep(now.current.fish.filter((f) => f.id !== id))
  const change = (id: number, state: Fish['state']) =>
    keep(now.current.fish.map((f) => (f.id === id ? { ...f, state } : f)))

  /** Waits for a right catch: the sound again, then the fish to catch light up. */
  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (!alive() || s.done || s.changing) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void tell(round[s.index].line)
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const spawn = () => {
    const s = now.current
    const low = (sea.current?.clientHeight ?? 1000) < LOW_PX
    if (s.done || s.changing || s.fish.length >= MOST) return
    const target = round[s.index]
    const letters = nextFish(target, s.othersInARow, Math.random, s.names)
    let lane: number
    let place = { x: 0, y: 0 }
    if (still) {
      const free = PLACES.map((_, i) => i).filter((i) => !s.fish.some((f) => f.lane === i))
      if (free.length === 0) return
      lane = pick(Math.random, free)
      place = PLACES[lane]
    } else {
      const lanes = low ? LANES_LOW : LANES
      const time = performance.now()
      const free = lanes.map((_, i) => i).filter((i) => time - (s.lanes[i] ?? -LANE_MS) >= LANE_MS)
      if (free.length === 0) return
      lane = pick(Math.random, free)
      s.lanes[lane] = time
      place = { x: 0, y: lanes[lane] }
    }
    s.othersInARow = target.rights.includes(letters) ? 0 : s.othersInARow + 1
    const one: Fish = {
      id: s.nextId++,
      letters,
      lane,
      ...place,
      secs: still ? 8 : SECS,
      tint: pick(Math.random, TINTS)[0],
      state: 'swim',
    }
    keep([...s.fish, one])
    later(() => remove(one.id), one.secs * 1000)
  }

  const cast = () => {
    const s = now.current
    s.changing = false
    setMeeting(false)
    setGlow(s.firstTime)
    const lead = s.firstTime && guide === GUIDE_WAYS ? [phraseClip('twoways'), 350] : []
    void tell([...lead, ...round[s.index].line])
    // The first fish comes with the question, not some time after it.
    spawn()
    wait()
  }

  /** "Here is a new sound. s... s... sun." It stays until it has been heard to the end. */
  const meet = () => {
    const { letters } = round[now.current.index]
    const { picture } = onFish(letters)
    void tell(meetLine(letters), clipsOn() ? null : `${spelling(letters)}, as in ${emojiName(picture)}`).then(
      (current) => {
        if (current) later(cast, 500)
      },
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.again = false
    s.caught = 0
    s.names = []
    s.clean = true
    s.othersInARow = 2
    setIndex(i)
    setCaught(0)
    setCheer(false)
    setGlow(false)
    if (round[i].meet) {
      setMeeting(true)
      meet()
    } else {
      cast()
    }
  }

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    hush()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  const complete = () => {
    const s = now.current
    s.changing = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(guide)
      s.firstTime = false
    } else {
      recordItem(round[s.index].key, !s.clean)
    }
    setGlow(false)
    setCheer(true)
    later(() => sfx.correct(), 250)
    const line = [soundClip(onFish(round[s.index].letters).sound), 420, phraseClip(pick(Math.random, PRAISE))]
    const told = tell(line)
    later(() => keep([]), 700)
    later(() => {
      void told.then(() => {
        if (!alive()) return
        if (s.index + 1 < round.length) start(s.index + 1)
        else finish()
      })
    }, 1500)
  }

  useMount(() => {
    now.current.firstTime = needsGuide(guide)
    loadLines(round.flatMap((t) => [t.line, meetLine(t.letters), ...t.others.map((o) => wrongLine(o, t.letters))]))
    loadLines([PRAISE.map(phraseClip), ...(now.current.firstTime ? [[phraseClip('twoways')]] : [])])
    start(0)
    const timer = setInterval(spawn, SPAWN_MS)
    return () => clearInterval(timer)
  })

  /** The line goes down to the fish and pulls it up to the boat. */
  const reelIn = (one: Fish, button: HTMLElement) => {
    if (!sea.current || !rod.current) return
    const box = sea.current.getBoundingClientRect()
    const from = button.getBoundingClientRect()
    const tip = rod.current.getBoundingClientRect()
    const [x, y] = [from.left - box.left, from.top - box.top]
    const [tx, ty] = [tip.left + tip.width / 2 - box.left, tip.top + tip.height / 2 - box.top]
    const [dx, dy] = [x + from.width / 2 - tx, y + from.height / 2 - ty]
    const reel: Reel = {
      id: one.id,
      letters: one.letters,
      tint: one.tint,
      flip: !still && one.lane % 2 === 1,
      style: {
        '--x': `${x}px`,
        '--y': `${y}px`,
        '--w': `${from.width}px`,
        '--h': `${from.height}px`,
        '--tx': `${tx}px`,
        '--ty': `${ty}px`,
        '--len': `${Math.hypot(dx, dy)}px`,
        '--turn': `${-Math.atan2(dx, dy)}rad`,
      } as CSSProperties,
    }
    setReels((was) => [...was, reel])
    later(() => setReels((was) => was.filter((r) => r.id !== reel.id)), REEL_MS)
  }

  const hook = (one: Fish, button: HTMLElement) => {
    const s = now.current
    if (s.done || s.changing || one.state !== 'swim') return
    unlockAudio()
    if (performance.now() < s.quietUntil) return
    const target = round[s.index]
    if (target.rights.includes(one.letters)) {
      reelIn(one, button)
      remove(one.id)
      sfx.pop()
      buzz()
      s.caught++
      s.names = [...s.names, one.letters]
      setCaught(s.caught)
      if (s.caught >= CATCHES_EACH) {
        complete()
      } else {
        void tell([soundClip(onFish(target.letters).sound)])
        wait()
      }
      return
    }
    // Not that one: it stays, says its own sound, and the fish go quiet for a moment.
    if (!s.firstTime) s.clean = false
    s.wrong++
    s.quietUntil = performance.now() + QUIET_MS
    change(one.id, 'no')
    later(() => change(one.id, 'swim'), 450)
    setQuiet(true)
    later(() => setQuiet(false), QUIET_MS)
    sfx.wrong()
    void tell(wrongLine(one.letters, target.letters), clipsOn() ? null : `That is ${spelling(one.letters)}`)
    wait()
  }

  const replay = () => {
    const s = now.current
    if (s.done) return
    unlockAudio()
    if (meeting) {
      // Once more is fine, but tapping on and on must not keep her here.
      if (!s.again) meet()
      s.again = true
    } else if (!s.changing) void tell(twice(onFish(round[s.index].letters).sound))
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.changing) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void tell(round[s.index].line)
    wait(1)
  }

  const target = round[index]
  const met = onFish(target.letters)
  return (
    <div className="screen fishing">
      <TopBar
        onHome={onHome}
        prompt={!meeting ? target.text : isCapital(target.letters) ? 'A capital letter' : 'A new sound'}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main ref={sea} className={`fish-sea ${quiet ? 'quiet' : ''}`}>
        <div className="fish-sky">
          <div className="fish-boat">
            <Mascot mood={cheer ? 'cheer' : 'happy'} className="fish-captain" />
            <svg viewBox="0 0 200 90" aria-hidden="true">
              <path d="M112 44 176 6" stroke="#8a5a2b" strokeWidth={5} strokeLinecap="round" />
              <circle ref={rod} cx={178} cy={5} r={3} fill="#2b2a4c" />
              <path d="M14 46h150c-6 26-22 38-44 38H56C34 84 20 72 14 46z" fill="#E2574C" />
              <path d="M14 46h150l-3 11H17z" fill="#fff" />
              <path d="M22 66h134" stroke="#B83A31" strokeWidth={4} opacity={0.5} />
            </svg>
          </div>
          <div className="pop-count" role="img" aria-label={`${caught} of ${CATCHES_EACH} caught`}>
            {Array.from({ length: CATCHES_EACH }, (_, i) => (
              <i key={i} className={i < caught ? 'on' : ''} />
            ))}
          </div>
        </div>
        <div className="fish-water">
          <svg className="fish-weed" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 60V46q50-14 110-4t130-4 160 6v16z" fill="#E9D8A6" />
          </svg>
          {fish.map((f) => {
            const flip = !still && f.lane % 2 === 1
            return (
              <div
                key={f.id}
                className={`fish-lane ${still ? 'still' : flip ? 'to-left' : 'to-right'}`}
                style={{ top: `${f.y}%`, ['--secs' as string]: `${f.secs}s`, ['--at' as string]: `${f.x}%` }}
              >
                <button
                  className={`fish ${f.state} ${glow && target.rights.includes(f.letters) ? 'glow' : ''}`}
                  onPointerDown={(e) => hook(f, e.currentTarget)}
                  aria-label={`Fish with ${spelling(f.letters)}`}
                >
                  <FishBody letters={f.letters} tint={f.tint} flip={flip} />
                </button>
              </div>
            )
          })}
        </div>
        {reels.map((r) => (
          <div key={r.id} className="fish-reel" style={r.style}>
            <span className="fish-line" />
            <span className="fish-up">
              <FishBody letters={r.letters} tint={r.tint} flip={r.flip} />
            </span>
          </div>
        ))}
        {meeting && (
          <button
            key={index}
            className="fish-meet"
            onClick={replay}
            aria-label={`The sound of ${spelling(target.letters)}`}
          >
            <b className={`of-${target.letters.length}`}>
              <Letters letters={target.letters} />
              {isCapital(target.letters) && <small>{target.letters.toLowerCase()}</small>}
            </b>
            <img src={emojiUrl(met.picture)} alt="" draggable={false} />
          </button>
        )}
      </main>
    </div>
  )
}
