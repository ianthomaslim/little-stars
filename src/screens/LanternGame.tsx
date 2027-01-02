/**
 * Lantern Night: paper lanterns rise over the town, each with a Chinese
 * character. She hears a word and taps the lanterns that carry it. Each one
 * lights up, floats off and becomes a star, and at the end of the round the
 * stars turn out to be a picture.
 *
 * A wrong lantern says its own word, and all of them rest for a moment, so
 * tapping every lantern gets nowhere fast.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { MeetCard } from '../components/MeetCard'
import { TopBar } from '../components/TopBar'
import { ZH_PRAISE, gloss, zhPhrase, type Chinese } from '../data/chinese'
import { emojiUrl } from '../data/emoji'
import { phraseClip } from '../data/sounds'
import { meetWord, said, saidTwice, thisIsWord } from '../games/chinese'
import { LIGHTS_EACH, STAR_PICTURES, makeLanternRound, nextLantern, type LanternTarget } from '../games/lanterns'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { calm, useAlive, useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

type Lantern = {
  id: number
  character: Chinese
  lane: number
  /** Where it is, across and (when lanterns keep still) down, and how wide, in pixels. */
  x: number
  y: number
  size: number
  secs: number
  tint: string
  state: 'rise' | 'no'
}

/** A lit lantern on its way to its place among the stars. */
type Flight = { id: number; character: Chinese; tint: string; style: CSSProperties }

const GUIDE = 'lanterns'
const SPAWN_MS = 800
const MOST = 6
const SECS = 10
const STILL_SECS = 8
/** A lantern is taller than it is wide. */
const TALL = 1.2
const IDLE_MS = [9000, 10000, 13000]
const QUIET_MS = 1200
/** This many wrong lanterns in a round, and it was tapping whatever goes by: no stars for that. */
const WILD = 6
const FLY_MS = 900
const PICTURE_MS = 2600
const TINTS = ['#FFB347', '#FF9A76', '#FFD166', '#FF8F8F']

function LanternBody({ character, tint, lit }: { character: Chinese; tint: string; lit?: boolean }) {
  return (
    <>
      <svg className="lantern-art" viewBox="0 0 100 120" aria-hidden="true">
        <path d="M18 22Q50-4 82 22L92 88q-42 14-84 0z" fill={tint} />
        <path d="M18 22Q50-4 82 22L84 34Q50 16 16 34z" fill="#fff" opacity={0.28} />
        <path d="M8 88q42 14 84 0l-3 12q-39 12-78 0z" fill="#C8502E" />
        <ellipse cx={50} cy={101} rx={lit ? 20 : 13} ry={lit ? 11 : 7} fill="#FFF3B0" />
        <ellipse cx={50} cy={101} rx={lit ? 11 : 6} ry={lit ? 7 : 4} fill="#FF9F1C" />
      </svg>
      <b className={`lantern-word kai of-${character.hanzi.length}`}>{character.hanzi}</b>
    </>
  )
}

export function LanternGame({ onFinish, onHome }: Props) {
  const [round] = useState<LanternTarget[]>(() =>
    makeLanternRound(getState().games.lanterns.level, Math.random, itemWeight),
  )
  const [heard] = useState(clipsOn)
  const [stars] = useState(() => pick(Math.random, STAR_PICTURES).stars)
  const [still] = useState(calm)
  const [index, setIndex] = useState(0)
  const [lanterns, setLanterns] = useState<Lantern[]>([])
  const [flights, setFlights] = useState<Flight[]>([])
  /** Stars in the sky already, for all the words of the round. */
  const [shining, setShining] = useState(0)
  const [drawn, setDrawn] = useState(false)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [meeting, setMeeting] = useState(false)
  const [glow, setGlow] = useState(false)
  const [quiet, setQuiet] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()
  const alive = useAlive()
  const sky = useRef<HTMLElement>(null)
  const heaven = useRef<SVGSVGElement>(null)

  // What the timers need to know when they fire.
  const now = useRef({
    /** The new word was asked for once more. */
    again: false,
    index: 0,
    lit: 0,
    sent: 0,
    clean: true,
    firstTime: false,
    /** Between one word and the next, or while a new one is shown: nothing can be tapped. */
    changing: true,
    done: false,
    quietUntil: 0,
    lanterns: [] as Lantern[],
    marks: round.map(() => null) as (boolean | null)[],
    nextId: 1,
    /** When each lane is free again. */
    lanes: [] as number[],
    othersInARow: 3,
    wrong: 0,
  })

  const keep = (next: Lantern[]) => {
    now.current.lanterns = next
    setLanterns(next)
  }
  const remove = (id: number) => keep(now.current.lanterns.filter((l) => l.id !== id))
  const change = (id: number, state: Lantern['state']) =>
    keep(now.current.lanterns.map((l) => (l.id === id ? { ...l, state } : l)))

  /** With the voice off, the word is written out for a grown-up to say. */
  const written = (character: Chinese) => (heard ? null : gloss(character))
  const askLine = (i: number): Line => [zhPhrase('find'), 350, ...saidTwice(said(round[i].character))]

  /** Waits for a right lantern: the word again, then the lanterns to tap light up. */
  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (!alive() || s.done || s.changing) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void tell(saidTwice(said(round[s.index].character)), written(round[s.index].character))
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const spawn = () => {
    const s = now.current
    const box = sky.current
    if (!box || s.done || s.changing || s.lanterns.length >= MOST) return
    const { clientWidth: width, clientHeight: height } = box
    if (!width || !height) return
    const lanes = width > height ? 5 : 3
    const size = Math.min((width / lanes) * 0.86, height * 0.31, 168)
    const time = performance.now()
    const free = Array.from({ length: still ? lanes * 2 : lanes }, (_, i) => i).filter((i) =>
      still ? !s.lanterns.some((l) => l.lane === i) : time >= (s.lanes[i] ?? 0),
    )
    if (free.length === 0) return
    const lane = pick(Math.random, free)
    // A lane is free once the lantern before is well clear of the ground.
    s.lanes[lane] = time + ((size * TALL * 1.12) / (height + size * TALL)) * SECS * 1000
    const target = round[s.index]
    const character = nextLantern(target, s.othersInARow, Math.random)
    s.othersInARow = character === target.character ? 0 : s.othersInARow + 1
    const column = width / lanes
    const one: Lantern = {
      id: s.nextId++,
      character,
      lane,
      x: (lane % lanes) * column + (column - size) / 2,
      y: height * (lane < lanes ? 0.3 : 0.65),
      size,
      secs: still ? STILL_SECS : SECS,
      tint: TINTS[s.nextId % TINTS.length],
      state: 'rise',
    }
    keep([...s.lanterns, one])
    later(() => remove(one.id), one.secs * 1000)
  }

  const send = (lead: Line = []) => {
    const s = now.current
    s.changing = false
    setMeeting(false)
    setGlow(s.firstTime)
    void tell([...lead, ...askLine(s.index)], written(round[s.index].character))
    // The first lantern comes with the word, not some time after it.
    spawn()
    wait()
  }

  const meet = (lead: Line = []) => {
    const { character } = round[now.current.index]
    void tell([...lead, ...meetWord(said(character))], written(character)).then((current) => {
      if (current) later(() => send(), 450)
    })
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.again = false
    s.lit = 0
    s.clean = true
    s.othersInARow = 3
    setIndex(i)
    setGlow(false)
    const lead: Line = i === 0 && s.firstTime ? [phraseClip('lanterns'), 450] : []
    if (round[i].meet) {
      setMeeting(true)
      meet(lead)
    } else {
      send(lead)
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
  /** Going home when everything is done is the end of a round that is over: its stars are hers. */
  const home = () => (now.current.marks.includes(null) ? onHome() : finish())

  const complete = () => {
    const s = now.current
    const { character, key } = round[s.index]
    s.changing = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(key, !s.clean)
    }
    setGlow(false)
    later(() => sfx.correct(), 250)
    const told = tell([...said(character), 320, zhPhrase(pick(Math.random, ZH_PRAISE))], gloss(character))
    later(() => keep([]), 700)
    later(() => {
      void told.then(() => {
        if (!alive()) return
        if (s.index + 1 < round.length) {
          start(s.index + 1)
          return
        }
        // The last star is up: lines join them, and there is the picture.
        s.done = true
        setDrawn(true)
        sfx.star()
        later(finish, PICTURE_MS)
      })
    }, 1500)
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
    loadLines(round.flatMap((t) => [meetWord(said(t.character)), ...t.others.map(said)]))
    loadLines([[...ZH_PRAISE.map(zhPhrase), zhPhrase('this'), zhPhrase('find')]])
    start(0)
    const timer = setInterval(spawn, SPAWN_MS)
    return () => clearInterval(timer)
  })

  /** Up it goes, to the next free place among the stars. */
  const release = (one: Lantern, button: HTMLElement) => {
    const s = now.current
    const [sx, sy] = stars[s.sent++ % stars.length]
    const box = sky.current?.getBoundingClientRect()
    const up = heaven.current?.getBoundingClientRect()
    const from = button.getBoundingClientRect()
    if (box && up) {
      const flight: Flight = {
        id: one.id,
        character: one.character,
        tint: one.tint,
        style: {
          '--f': `${one.size}px`,
          left: from.left - box.left,
          top: from.top - box.top,
          '--dx': `${up.left + (sx / 100) * up.width - from.left - from.width / 2}px`,
          '--dy': `${up.top + (sy / 60) * up.height - from.top - from.height / 2}px`,
        } as CSSProperties,
      }
      setFlights((was) => [...was, flight])
    }
    later(() => {
      setFlights((was) => was.filter((f) => f.id !== one.id))
      setShining((n) => n + 1)
      sfx.star()
    }, FLY_MS)
  }

  const light = (one: Lantern, button: HTMLElement) => {
    const s = now.current
    if (s.done || s.changing || one.state !== 'rise') return
    unlockAudio()
    if (performance.now() < s.quietUntil) return
    const { character } = round[s.index]
    if (one.character === character) {
      release(one, button)
      remove(one.id)
      sfx.pop()
      buzz()
      s.lit++
      if (s.lit >= LIGHTS_EACH) {
        complete()
      } else {
        void tell(said(character), written(character))
        wait()
      }
      return
    }
    // Not that one: it stays, says its own word, and all of them rest for a moment.
    if (!s.firstTime) s.clean = false
    s.wrong++
    s.quietUntil = performance.now() + QUIET_MS
    change(one.id, 'no')
    later(() => change(one.id, 'rise'), 450)
    setQuiet(true)
    later(() => setQuiet(false), QUIET_MS)
    sfx.wrong()
    void tell(
      [...thisIsWord(said(one.character)), 500, zhPhrase('find'), 250, ...said(character)],
      gloss(one.character),
    )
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
    } else if (!s.changing) void tell(saidTwice(said(round[s.index].character)), written(round[s.index].character))
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.changing) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void tell(askLine(s.index), written(round[s.index].character))
    wait(1)
  }

  const target = round[index]
  return (
    <div className="screen lantern-game">
      <TopBar
        onHome={home}
        prompt={meeting ? 'A new Chinese character' : 'Tap the word you hear'}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main ref={sky} className={`lantern-sky ${quiet ? 'quiet' : ''}`}>
        <img className="lantern-moon" src={emojiUrl('moon')} alt="" draggable={false} />
        <svg ref={heaven} className={`lantern-stars ${drawn ? 'drawn' : ''}`} viewBox="0 0 100 60" aria-hidden="true">
          <polygon points={stars.map((star) => star.join(',')).join(' ')} pathLength={100} />
          {stars.map(([x, y], i) => (
            <path
              key={i}
              className={i < shining ? 'on' : ''}
              d={`M${x} ${y - 3.4}l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z`}
            />
          ))}
        </svg>
        <svg className="lantern-town" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 90V52q50-26 104-12t96-14 96 10 104-8v62z" fill="#1E2559" />
          <path
            d="M0 90V74h22l-8-7q24-3 34-15 10 12 34 15l-8 7h58l-9-8q28-3 40-18 12 15 40 18l-9 8h66l-8-7q22-3 32-15 10 12 32 15l-8 7h92v16z"
            fill="#151A42"
          />
        </svg>
        {lanterns.map((l) => (
          <div
            key={l.id}
            className={`lantern-lane ${still ? 'still' : ''}`}
            style={
              { '--f': `${l.size}px`, '--secs': `${l.secs}s`, left: l.x, top: still ? l.y : undefined } as CSSProperties
            }
          >
            <button
              className={`lantern ${l.state} ${glow && l.character === target.character ? 'glow' : ''}`}
              onPointerDown={(e) => light(l, e.currentTarget)}
              aria-label={`Lantern with ${l.character.hanzi}`}
            >
              <LanternBody character={l.character} tint={l.tint} />
            </button>
          </div>
        ))}
        {flights.map((f) => (
          <div key={f.id} className="lantern-flight" style={f.style}>
            <LanternBody character={f.character} tint={f.tint} lit />
          </div>
        ))}
        {meeting && <MeetCard key={index} word={target.character} onHear={replay} />}
      </main>
    </div>
  )
}
