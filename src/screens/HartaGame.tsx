/**
 * Treasure Map: the scroll says where the treasure is, in words, and nobody
 * reads it out. She taps an island and the boat sails there. The right one
 * has a gem in the sand; five gems open the chest.
 *
 * The scroll reads itself out when it is tapped. That is help, not a
 * mistake: the star still counts, and the word comes back sooner. The boat
 * takes its time, so sailing to every island is the slow way.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { Look } from '../components/Look'
import { KataText } from '../components/Suku'
import { TopBar } from '../components/TopBar'
import { ID_PRAISE, idPhrase } from '../data/bahasa'
import { islandOf, makeTreasureMap, nameOf, treasureGuide, type Clue, type TreasureMap } from '../games/harta'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** With no island chosen: the scroll shines, then it is read out and the island lights up. */
const IDLE_MS = [12000, 9000, 12000]
/** This many wrong islands in a round, and it was sailing anywhere: no stars for that. */
const WILD = 6
/** Stars for so many right at once. With only ya and tidak to choose from, three would come by themselves. */
const NEEDED = 3
const NEEDED_OF_TWO = 4
const SAIL_MS = 750
const REST_MS = 1300
const CHEST_MS = 3200

const GEMS = ['#E8435A', '#2F80ED', '#34B36B', '#FFC531', '#9B5DE5']

function Gem({ n, className }: { n: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 90" aria-hidden="true">
      <path
        d="M24 6h52l20 26-46 52L4 32z"
        fill={GEMS[n % GEMS.length]}
        stroke="#fff"
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path
        d="M4 32h92M24 6l12 26 14 52 14-52L76 6M36 32 50 6l14 26"
        fill="none"
        stroke="#fff"
        strokeOpacity={0.65}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Boat() {
  return (
    <svg viewBox="0 0 120 110" aria-hidden="true">
      <path d="M58 8v66" stroke="#8A5524" strokeWidth={6} strokeLinecap="round" />
      <path d="M62 10q40 16 38 52H62z" fill="#fff" stroke="#D9D2C2" strokeWidth={3} strokeLinejoin="round" />
      <path d="M53 20Q28 34 26 62h27z" fill="#FF6B6B" stroke="#C93A38" strokeWidth={3} strokeLinejoin="round" />
      <path
        d="M10 72h100q-6 30-28 30H38Q16 102 10 72z"
        fill="#B5722F"
        stroke="#7A4718"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M20 84h80" stroke="#7A4718" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
    </svg>
  )
}

function Chest() {
  return (
    <svg className="harta-chest-art" viewBox="0 0 200 180" aria-hidden="true">
      {/* The lid leans back as it opens, and the gold shows underneath. */}
      <g className="harta-gold">
        <path
          d="M30 90q6-22 24-24 10-18 30-10 16-14 34 0 18-8 28 10 20 2 24 24z"
          fill="#FFD54A"
          stroke="#D99A00"
          strokeWidth={4}
        />
        <path
          d="M58 78a9 9 0 1 0 .1 0M96 68a9 9 0 1 0 .1 0M136 78a9 9 0 1 0 .1 0"
          fill="#FFE58A"
          stroke="#D99A00"
          strokeWidth={3}
        />
      </g>
      <g className="harta-lid">
        <path d="M24 84Q24 26 100 26t76 58z" fill="#B5722F" stroke="#7A4718" strokeWidth={6} strokeLinejoin="round" />
        <path d="M62 36v48M138 36v48" stroke="#FFC531" strokeWidth={10} />
      </g>
      <path
        d="M24 88h152v74q0 8-8 8H32q-8 0-8-8z"
        fill="#C98544"
        stroke="#7A4718"
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M62 88v82M138 88v82" stroke="#FFC531" strokeWidth={10} />
      <path d="M86 88h28v24q0 6-6 6H92q-6 0-6-6z" fill="#FFC531" stroke="#A87400" strokeWidth={4} />
    </svg>
  )
}

export function HartaGame({ onFinish, onHome }: Props) {
  const [map] = useState<TreasureMap>(() => makeTreasureMap(getState().games.treasure.level, Math.random, itemWeight))
  const { clues, islands, split, asks } = map
  const guide = treasureGuide(map)
  const [heard] = useState(clipsOn)
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => clues.map(() => null))
  /** Where the boat lies, as shares of the sea; at its harbour to begin with. */
  const [boat, setBoat] = useState<CSSProperties | undefined>(undefined)
  const [found, setFound] = useState<Clue[]>([])
  const [sailing, setSailing] = useState(false)
  const [asleep, setAsleep] = useState(true)
  const [shaken, setShaken] = useState<{ clue: Clue; n: number } | null>(null)
  const [shine, setShine] = useState(false)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const [opened, setOpened] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()
  const sea = useRef<HTMLDivElement>(null)

  const now = useRef({
    index: 0,
    clean: true,
    /** The scroll has been read out: right, but not yet by her. */
    helped: false,
    firstTime: false,
    misses: 0,
    wrong: 0,
    asleep: true,
    busy: true,
    done: false,
    naps: 0,
    shakes: 0,
    at: null as number | null,
    marks: clues.map(() => null) as (boolean | null)[],
  })

  const clue = () => clues[now.current.index]
  const forGrownUp = () => (heard ? null : `Say: “${clue().text}”`)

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
        setShine(true)
        if (stage === 0) {
          void tell([idPhrase(asks ? 'tanya' : 'baca')])
        } else {
          if (!s.firstTime) s.clean = false
          setGlow(true)
          void tell(clue().line, forGrownUp())
        }
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.helped = false
    s.misses = 0
    s.busy = false
    setIndex(i)
    setSailing(false)
    setShaken(null)
    setShine(false)
    setGlow(false)
    setGuiding(s.firstTime)
    sleep(900)
    // Told once that it is reading; after that the scroll speaks for itself.
    const first = guide === 'treasure-tanya' ? 'tanya' : guide === 'treasure-teka' ? 'teka' : 'ayoharta'
    void tell(i > 0 ? [] : [idPhrase(s.firstTime || asks ? first : 'baca')])
    wait()
  }

  /** Lays the boat beside an island. Measured, because the islands sit differently on every screen. */
  const moor = (island: number | null) => {
    const box = sea.current?.getBoundingClientRect()
    const at = island === null ? null : sea.current?.querySelectorAll('.island')[island]?.getBoundingClientRect()
    if (!box || !at) return
    setBoat({
      left: `${((at.left + at.width * 0.2 - box.left) / box.width) * 100}%`,
      top: `${((at.top + at.height * 0.76 - box.top) / box.height) * 100}%`,
    })
  }

  useMount(() => {
    now.current.firstTime = needsGuide(guide)
    loadLines([...clues, ...islands].flatMap((island) => [island.line, nameOf(island).line]))
    loadLines([['baca', 'ini', 'ketemu', 'hore', ...ID_PRAISE].map((p) => idPhrase(p as 'ini'))])
    if (now.current.firstTime) loadLines([[idPhrase('ayoharta'), idPhrase('teka'), idPhrase('tanya')]])
    start(0)
    const turned = () => moor(now.current.at)
    window.addEventListener('resize', turned)
    return () => window.removeEventListener('resize', turned)
  })

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    hush()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: clues.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(clues.length, clean),
      earned: !wild && clean >= (asks ? NEEDED_OF_TWO : NEEDED),
    })
  }
  /** Going home when everything is done is the end of a round that is over: its stars are hers. */
  const home = () => (now.current.marks.includes(null) ? onHome() : finish())

  const dig = () => {
    const s = now.current
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(guide)
      s.firstTime = false
    } else {
      recordItem(clue().key, !s.clean || s.helped)
    }
    setGuiding(false)
    setGlow(false)
    setShine(false)
    sfx.dig()
    later(() => {
      setFound((was) => [...was, clue()])
      sfx.correct()
      buzz()
    }, 420)
    const last = s.index + 1 === clues.length
    // "Belalaiku panjang... gajah!" and "Apakah bola ada di dalam kotak? Ya!"
    const answer = asks ? islandOf(map, clue()) : clue().name
    const line: Line = [
      700,
      ...clue().line,
      ...(answer ? [200, ...answer.line] : []),
      260,
      idPhrase(s.index % 2 === 0 ? 'ketemu' : pick(Math.random, ID_PRAISE)),
    ]
    void tell(line, answer ? `${clue().text} ${answer.text}` : clue().text).then((current) => {
      if (!current) return
      // With the voice off the line is over in the time it takes to read; the gem comes up meanwhile.
      later(() => {
        if (!last) {
          start(s.index + 1)
          return
        }
        setOpened(true)
        sfx.win()
        void tell([500, idPhrase('hore')])
        later(finish, CHEST_MS)
      }, 450)
    })
  }

  const sailTo = (island: Clue, i: number) => {
    const s = now.current
    if (s.done || s.busy || s.asleep || (!asks && found.includes(island))) return
    unlockAudio()
    s.busy = true
    s.at = i
    rest()
    hush()
    setShaken(null)
    setSailing(true)
    moor(i)
    sfx.flip()
    later(() => {
      if (island === islandOf(map, clue())) {
        dig()
        return
      }
      s.busy = false
      setSailing(false)
      if (!s.firstTime) s.clean = false
      s.misses++
      s.wrong++
      setShaken({ clue: island, n: ++s.shakes })
      sfx.wrong()
      const stuck = s.misses >= 2
      if (stuck) {
        setGlow(true)
        setShine(true)
      }
      // A wrong answer to a question gets the question again; a wrong island says what is on it.
      const name = nameOf(island)
      if (asks) void tell([250, ...clue().line], clue().text)
      else void tell([150, idPhrase('ini'), 60, ...name.line, ...(stuck ? [550, ...clue().line] : [])], name.text)
      sleep(REST_MS)
      wait(stuck ? 1 : 0)
    }, SAIL_MS)
  }

  /** The scroll reads itself out. */
  const hear = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    s.helped = true
    void tell(clue().line, forGrownUp())
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void tell(clue().line, forGrownUp())
    wait(1)
  }

  const current = clues[index]
  const goal = islandOf(map, current)
  /** A riddle is written as two lines. */
  const lines = current.name ? current.text.replace(/([.!?]) /g, '$1\n').split('\n') : [current.text]
  return (
    <div className="screen harta-game">
      <TopBar
        onHome={home}
        prompt={asks ? 'Read the question. Yes or no?' : 'Read it, and sail to its island'}
        caption={caption}
        onReplay={hear}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className={`harta-body ${asks ? 'asks' : ''}`}>
        <button
          key={index}
          className={`harta-scroll ${shine ? 'shine' : ''} ${lines.length > 1 ? 'two' : ''}`}
          style={{ '--letters': Math.max(4, ...lines.map((line) => line.length)) } as CSSProperties}
          onClick={hear}
          aria-label={`${current.text}. Tap to hear it.`}
        >
          {split && current.word ? (
            <KataText word={current.word} />
          ) : (
            <span className="kata">
              {lines.map((line) => (
                <span key={line} className="harta-line">
                  {line}
                </span>
              ))}
            </span>
          )}
        </button>
        {asks && (
          <div className="harta-view" key={`view-${index}`}>
            <Look look={current.look} className="harta-view-look" />
          </div>
        )}
        <div ref={sea} className={`harta-sea of-${islands.length} ${asleep && !sailing ? 'asleep' : ''}`}>
          {islands.map((island, i) => {
            const right = island === goal
            // With questions the islands are used again and again: the gem shows only until the next one.
            const gem = asks ? (right ? found.indexOf(current) : -1) : found.indexOf(island)
            return (
              <button
                key={i}
                className={`island ${gem >= 0 ? 'found' : ''} ${shaken?.clue === island ? 'shake' : ''} ${
                  (glow || guiding) && right && !asleep && !sailing && gem < 0 ? 'lit' : ''
                }`}
                onClick={() => sailTo(island, i)}
                aria-label={nameOf(island).text}
              >
                <span className="island-sand" aria-hidden="true" />
                {asks ? (
                  <span className={`island-sign ${i === 0 ? 'ya' : 'tidak'}`}>
                    <svg viewBox="0 0 40 40" aria-hidden="true">
                      <path d={i === 0 ? 'M7 21l9 10L33 10' : 'M9 9l22 22M31 9 9 31'} />
                    </svg>
                    {island.text}
                  </span>
                ) : (
                  <Look look={island.look} className="island-look" />
                )}
                {gem >= 0 && <Gem n={gem} className="island-gem" />}
                {guiding && right && !asleep && !sailing && gem < 0 && <Hand className="words-hand" />}
              </button>
            )
          })}
          <div className="harta-boat" style={boat} aria-hidden="true">
            <Boat />
          </div>
        </div>
        {opened && (
          <div className="harta-chest">
            <div className="harta-gems">
              {clues.map((_, i) => (
                <Gem key={i} n={i} />
              ))}
            </div>
            <Chest />
          </div>
        )}
      </main>
    </div>
  )
}
