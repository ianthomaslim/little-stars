/**
 * The Panda Bus: the panda at the wheel speaks only Chinese. He calls out who
 * gets on, she taps the one he means, and it hops into the next seat. With
 * the bus full, off it goes.
 *
 * A wrong one says its own name and stays at the stop, and the others rest
 * for a moment, so tapping everybody gets nowhere fast.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { Look } from '../components/Look'
import { MeetCard } from '../components/MeetCard'
import { TopBar } from '../components/TopBar'
import { ZH_PRAISE, gloss, zhPhrase, type Look as LookOf } from '../data/chinese'
import { emojiUrl } from '../data/emoji'
import { phraseClip } from '../data/sounds'
import { SEATS, busAsk, makeBusRound, thisRider, type BusTask, type Rider } from '../games/bus'
import { meetWord, saidTwice, thisIsWord } from '../games/chinese'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle } from '../lib/talk'
import { Houses, Sky } from '../worlds/Sky'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** A rider in the air, on the way to a seat. */
type Flight = { look: LookOf; style: CSSProperties }

const GUIDE = 'bus'
/** With nobody on yet: the word again, then the right one lights up. */
const IDLE_MS = [9000, 11000]
/** This many wrong ones in a round, and it was tapping whoever is there: no stars for that. */
const WILD = 6
const REST_MS = 1700
const FLIGHT_MS = 620
const DRIVE_MS = 1900

/** Where the seats are in the drawing of the bus, as shares of its width and height. */
const seatStyle = (seat: number): CSSProperties => ({ left: `${6.4 + seat * 11.75}%` })

function BusArt() {
  return (
    <svg className="bus-art" viewBox="0 0 400 190" aria-hidden="true">
      <path d="M22 22h316q22 0 32 22l18 42q4 9 4 20v36q0 10-10 10H20q-12 0-12-12V36q0-14 14-14z" fill="#E5483B" />
      <path d="M8 104h384v14H8z" fill="#FFD166" />
      <path d="M40 22 48 10h230l8 12z" fill="#B93125" />
      {Array.from({ length: SEATS }, (_, i) => (
        <rect key={i} x={24 + i * 47} y={38} width={43} height={56} rx={8} fill="#D6F0FF" />
      ))}
      <path d="M312 38h28q9 0 13 9l16 38q3 9-6 9h-51q-7 0-7-7V45q0-7 7-7z" fill="#D6F0FF" />
      <image href={emojiUrl('panda')} x={310} y={42} width={50} height={50} />
      <path d="M366 70q-9 4-12 16" fill="none" stroke="#2b2a4c" strokeWidth={5} strokeLinecap="round" />
      <path d="M376 126h14v12h-14z" fill="#FFF1B8" />
      {[86, 306].map((x) => (
        <g key={x} className="bus-wheel">
          <circle cx={x} cy={154} r={27} fill="#2b2a4c" />
          <circle cx={x} cy={154} r={12} fill="#D5DAE5" />
          <path d={`M${x - 9} 154h18M${x} 145v18`} stroke="#8d97a6" strokeWidth={3} />
        </g>
      ))}
    </svg>
  )
}

export function BusGame({ onFinish, onHome }: Props) {
  const [round] = useState<BusTask[]>(() => makeBusRound(getState().games.bus.level, Math.random, itemWeight))
  const [heard] = useState(clipsOn)
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [seated, setSeated] = useState<Rider[]>([])
  const [flight, setFlight] = useState<Flight | null>(null)
  const [meeting, setMeeting] = useState(false)
  const [boarding, setBoarding] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [asleep, setAsleep] = useState(true)
  const [shaken, setShaken] = useState<{ id: string; n: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()
  const alive = useAlive()
  const scene = useRef<HTMLElement>(null)
  const nextSeat = useRef<HTMLDivElement>(null)

  const now = useRef({
    /** The new word was asked for once more. */
    again: false,
    index: 0,
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    asleep: true,
    busy: true,
    done: false,
    naps: 0,
    shakes: 0,
    marks: round.map(() => null) as (boolean | null)[],
  })

  const task = () => round[now.current.index]
  /** With the voice off, the word is written out for a grown-up to say. */
  const written = (rider: Rider) => (heard ? null : gloss(rider))

  const wake = () => {
    now.current.asleep = false
    setAsleep(false)
  }
  const sleep = (ms: number) => {
    const s = now.current
    const nap = ++s.naps
    s.asleep = true
    setAsleep(true)
    later(() => {
      if (s.naps === nap && !s.busy) wake()
    }, ms)
  }

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void tell(saidTwice(task().rider.line), written(task().rider))
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  /** "Who gets on? ... māo." They wake as the word begins. */
  const call = (lead: Line = []) => {
    const s = now.current
    s.busy = false
    setMeeting(false)
    setGuiding(s.firstTime)
    sleep(3200)
    const line = [...lead, ...busAsk(task().rider, s.index)]
    const word = line.indexOf(task().rider.line[0])
    void tell(line, written(task().rider), (at) => {
      if (at >= word && !s.busy) wake()
    })
    wait()
  }

  const meet = (lead: Line = []) => {
    const { rider } = task()
    void tell([...lead, ...meetWord(rider.line)], written(rider)).then((current) => {
      if (current) later(() => call(), 450)
    })
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.again = false
    s.clean = true
    s.misses = 0
    s.busy = true
    setIndex(i)
    setBoarding(null)
    setFlight(null)
    setShaken(null)
    setGlow(false)
    const lead: Line = i > 0 ? [] : s.firstTime ? [phraseClip('buschn'), 450] : [zhPhrase('hello'), 450]
    if (round[i].meet) {
      setMeeting(true)
      meet(lead)
    } else {
      call(lead)
    }
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
    loadLines(round.flatMap((t) => [meetWord(t.rider.line), ...t.choices.map((rider) => rider.line)]))
    loadLines([busAsk(round[0].rider, 0), busAsk(round[0].rider, 1), thisIsWord([]), [zhPhrase('again')]])
    loadLines([[zhPhrase('hello'), zhPhrase('bye'), ...ZH_PRAISE.map(zhPhrase)]])
    start(0)
  })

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

  /** Everybody is on: a wave, the horn, and away. */
  const leave = () => {
    sfx.honk()
    setLeaving(true)
    void tell([350, zhPhrase('bye')], heard ? null : '再见 zàijiàn · Goodbye')
    later(finish, DRIVE_MS)
  }

  /** From the bus stop to the next seat, in an arc. */
  const hop = (rider: Rider, from: HTMLElement) => {
    const box = scene.current?.getBoundingClientRect()
    const seat = nextSeat.current?.getBoundingClientRect()
    const a = (from.querySelector('.bus-look') ?? from).getBoundingClientRect()
    if (!box || !seat) return
    setFlight({
      look: rider.look,
      style: {
        left: a.left - box.left,
        top: a.top - box.top,
        width: a.width,
        height: a.height,
        '--dx': `${seat.left + seat.width / 2 - a.left - a.width / 2}px`,
        '--dy': `${seat.top + seat.height / 2 - a.top - a.height / 2}px`,
        '--to': seat.width / Math.max(1, a.width),
      } as CSSProperties,
    })
  }

  const board = (rider: Rider, from: HTMLElement) => {
    const s = now.current
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(task().key, !s.clean)
    }
    setGuiding(false)
    setGlow(false)
    setBoarding(rider.id)
    hop(rider, from)
    sfx.correct()
    buzz()
    later(() => {
      setFlight(null)
      setSeated((was) => [...was, rider])
      sfx.pop()
    }, FLIGHT_MS)
    const line: Line = [320, ...rider.line, 300, zhPhrase(pick(Math.random, ZH_PRAISE))]
    void tell(line, gloss(rider)).then((current) => {
      if (!current) return
      later(() => {
        if (!alive()) return
        if (s.index + 1 < round.length) start(s.index + 1)
        else leave()
      }, 500)
    })
  }

  const choose = (rider: Rider, from: HTMLElement) => {
    const s = now.current
    if (s.done || s.busy || s.asleep) return
    unlockAudio()
    if (rider === task().rider) {
      board(rider, from)
      return
    }
    if (!s.firstTime) s.clean = false
    s.misses++
    s.wrong++
    setShaken({ id: rider.id, n: ++s.shakes })
    sfx.wrong()
    const stuck = s.misses >= 2
    if (stuck) setGlow(true)
    void tell([...thisRider(rider), 550, zhPhrase('again'), 260, ...task().rider.line], gloss(rider))
    sleep(REST_MS)
    wait(stuck ? 1 : 0)
  }

  const replay = () => {
    const s = now.current
    if (s.done || leaving) return
    unlockAudio()
    if (meeting) {
      // Once more is fine, but tapping on and on must not keep her here.
      if (!s.again) meet()
      s.again = true
      return
    }
    if (s.busy) return
    void tell(saidTwice(task().rider.line), written(task().rider))
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void tell(saidTwice(task().rider.line), gloss(task().rider))
    wait(1)
  }

  const current = round[index]
  return (
    <div className="screen bus-game">
      <TopBar
        onHome={home}
        prompt={meeting ? 'A new Chinese word' : 'Who gets on the bus?'}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main ref={scene} className="bus-scene">
        <div className="bus-road">
          <Sky />
          <svg className="bus-town" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 120V70q60-34 120-8t130-14 150 10v62z" fill="#BFE3A8" />
            <path d="M0 120V96q80-22 170-6t230-6v36z" fill="#A5D48A" />
          </svg>
          <Houses className="bus-houses" />
          <div className="bus-stage">
            <div className={`bus ${leaving ? 'leaving' : ''}`}>
              <BusArt />
              {Array.from({ length: SEATS }, (_, i) => (
                <div
                  key={i}
                  ref={i === seated.length ? nextSeat : undefined}
                  className={`bus-seat ${seated[i] ? 'taken' : ''}`}
                  style={seatStyle(i)}
                >
                  {seated[i] && <Look look={seated[i].look} className="bus-seated" />}
                </div>
              ))}
            </div>
            {/* It keeps its place while it is not there, so that the bus does not move. */}
            <button
              key={index}
              className={`bus-bubble ${talking ? 'talking' : ''} ${meeting || leaving ? 'away' : ''}`}
              onClick={replay}
              disabled={meeting || leaving}
              aria-label="Hear the panda again"
            >
              <b className={`kai of-${Math.min(4, current.rider.hanzi.length)}`}>{current.rider.hanzi}</b>
              <small className="kai">{current.rider.pinyin}</small>
            </button>
          </div>
        </div>
        <div className="bus-stop">
          {!meeting && !leaving && (
            <div
              key={index}
              className={`pick-grid of-${current.choices.length} ${asleep && !boarding ? 'asleep' : ''}`}
            >
              {current.choices.map((rider) => {
                const right = rider === current.rider
                return (
                  <button
                    key={shaken?.id === rider.id ? `${rider.id}-${shaken.n}` : rider.id}
                    className={`pick-card ${shaken?.id === rider.id ? 'shake' : ''} ${
                      (glow || guiding) && right && !asleep ? 'lit' : ''
                    } ${boarding ? (boarding === rider.id ? 'gone' : 'stays') : ''}`}
                    onClick={(e) => choose(rider, e.currentTarget)}
                    aria-label={rider.means}
                  >
                    <Look look={rider.look} className="bus-look" />
                    {guiding && right && !asleep && <Hand className="words-hand" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>
        {flight && (
          <div className="bus-flight" style={flight.style}>
            <Look look={flight.look} />
          </div>
        )}
        {meeting && <MeetCard key={index} word={current.rider} onHear={replay} />}
      </main>
    </div>
  )
}
