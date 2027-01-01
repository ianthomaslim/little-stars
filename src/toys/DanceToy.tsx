/**
 * Dance Party. She puts four moves together, three animals dance them to the music, and every move is called out a
 * moment before it comes, in English, Bahasa Indonesia or Mandarin, so that she can dance along. When she calls
 * "Freeze!" everybody stands still. After a few times through they bow, and the music is over.
 */
import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { useAlive, useLater } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useClips, useSay } from '../lib/talk'
import {
  anyMoves,
  anyStatue,
  Beat,
  BOWS,
  cleanShow,
  COSTUMES,
  DANCES,
  FRAMES,
  momentAt,
  MOVES,
  nextSpeed,
  PICTURES,
  REST,
  SPEEDS,
  STATUES,
  swapDancer,
  type Body,
  type Move,
  type Show,
} from './dance'
import { DancerArt } from './DancerArt'
import { AGAIN, CALLS, COUNT, DANCE_SAYS, FREEZE } from './dancewords'
import { keepToy, loadToy } from './keep'
import { GREETINGS, lineOf, nextTongue, pinyinFor, TONGUE_NAMES, type Said } from './tongues'
import type { ToyProps } from './types'
import '../styles/dance.css'

/** They stand still for so long, now and then a little longer. */
const STILL_MS = [2600, 3400, 4300]
const BOW_MS = 620

type Going = 'rest' | 'dance' | 'try' | 'still' | 'bow'

export function DanceToy({ onBack }: ToyProps) {
  const [show, setShow] = useState<Show>(() => cleanShow(loadToy('dance')))
  const [going, setGoing] = useState<Going>('rest')
  const [body, setBody] = useState<Body>(REST)
  /** Which of the moves is being danced, and which one a new move goes to. */
  const [slot, setSlot] = useState(-1)
  const [next, setNext] = useState(0)
  const [called, setCalled] = useState<Said | null>(null)
  const { say, talking, caption } = useSay()
  const clips = useClips()
  const later = useLater()
  const alive = useAlive()
  const s = useRef({
    show,
    /** What goes on now: whatever was set in motion before it says nothing any more. */
    run: 0,
    step: 0,
    statue: 0,
    stills: 0,
    beat: null as Beat | null,
    onStep: (_step: number): void => {},
  })

  const keep = (to: Show) => {
    s.current.show = to
    setShow(to)
    keepToy('dance', to)
  }
  const call = (what: Said) => {
    const { tongue } = s.current.show
    setCalled(what)
    return tongue === 'en' ? say(what.en) : clips.tell(lineOf(what, tongue), null)
  }

  // ---------------------------------------------------------------- the time

  /** The music starts, or goes on from where it was; each half beat is seen when it is heard. */
  const strike = (from: number, onStep: (step: number) => void) => {
    const now = s.current
    const run = ++now.run
    now.beat?.stop()
    now.beat = new Beat((step, ms) => {
      setTimeout(() => {
        if (!alive() || run !== s.current.run) return
        s.current.step = step
        onStep(step)
      }, ms)
    })
    now.beat.start(SPEEDS[now.show.speed], from)
  }
  const halt = () => {
    const now = s.current
    now.run++
    now.beat?.stop()
  }
  useEffect(() => {
    const now = s.current
    return () => now.beat?.stop()
  }, [])

  const dance = (from = 0) => {
    setGoing('dance')
    strike(from, (step) => {
      const { moves } = s.current.show
      const moment = momentAt(moves, step)
      if (!moment) return bow()
      setBody(moment.body)
      setSlot(moment.slot)
      if (moment.counts) void call(COUNT)
      if (moment.call !== undefined) void call(CALLS[moves[moment.call]])
    })
  }

  const rest = () => {
    halt()
    setGoing('rest')
    setBody(REST)
    setSlot(-1)
    setCalled(null)
  }

  /** The end: everybody bows, and flowers fall on the stage. */
  function bow() {
    halt()
    setGoing('bow')
    setSlot(-1)
    setCalled(null)
    sfx.win()
    void say(DANCE_SAYS.bow, true)
    const { run } = s.current
    BOWS.forEach((one, i) => later(() => run === s.current.run && setBody(one), 200 + i * BOW_MS))
    later(() => run === s.current.run && rest(), 200 + BOWS.length * BOW_MS + 1600)
  }

  const play = () => {
    unlockAudio()
    sfx.tap()
    if (going === 'rest' || going === 'try') dance()
    else rest()
  }

  /** The music stops in the middle of it, and nobody moves. Then it goes on with the move that comes next. */
  const freeze = () => {
    unlockAudio()
    const now = s.current
    if (going === 'still') return goOn()
    halt()
    setGoing('still')
    now.statue = anyStatue(Math.random, now.statue)
    setBody(STATUES[now.statue])
    sfx.boing()
    void call(FREEZE)
    const { run } = now
    later(() => run === s.current.run && goOn(), STILL_MS[now.stills++ % STILL_MS.length])
  }
  function goOn() {
    const { step } = s.current
    void call(AGAIN)
    // From the beginning of the bar; whoever froze while they were counting begins with the first move.
    dance(Math.max(FRAMES, Math.ceil(step / FRAMES) * FRAMES))
  }

  // ---------------------------------------------------------------- the dance she makes

  /** A new move: into the dance with it, and everybody tries it at once. */
  const take = (move: Move) => {
    unlockAudio()
    const moves = s.current.show.moves.map((one, i) => (i === next ? move : one))
    keep({ ...s.current.show, moves })
    setNext((next + 1) % moves.length)
    sfx.pop()
    if (going === 'dance' || going === 'still') return
    const at = next
    setGoing('try')
    setSlot(at)
    void call(CALLS[move])
    strike(0, (step) => {
      if (step >= FRAMES) return rest()
      setBody(DANCES[move][step])
    })
  }
  const pickSlot = (at: number) => {
    unlockAudio()
    sfx.tap()
    setNext(at)
    if (going !== 'dance' && going !== 'still') void call(CALLS[show.moves[at]])
  }
  const shuffleMoves = () => {
    unlockAudio()
    sfx.flip()
    keep({ ...s.current.show, moves: anyMoves(Math.random, s.current.show.moves) })
    setNext(0)
  }
  const swap = (at: number) => {
    unlockAudio()
    sfx.pop()
    keep({ ...s.current.show, dancers: swapDancer(s.current.show.dancers, at) })
  }
  const faster = () => {
    unlockAudio()
    sfx.flip()
    const now = s.current
    keep({ ...now.show, speed: nextSpeed(now.show.speed) })
    if (going === 'dance') dance(now.step + 1)
  }

  const { dancers, moves, speed, tongue } = show
  const on = going === 'dance' || going === 'still'
  return (
    <div className="screen dance">
      <TopBar
        back
        onHome={onBack}
        prompt="Dance party"
        caption={caption}
        talking={talking || clips.talking}
        onReplay={() => {
          unlockAudio()
          void say(DANCE_SAYS.how, true)
        }}
      >
        <button
          className="dance-tongue"
          onClick={() => {
            unlockAudio()
            sfx.flip()
            keep({ ...s.current.show, tongue: nextTongue(tongue) })
          }}
          aria-label={`The moves are called in ${TONGUE_NAMES[tongue]}. Another language`}
        >
          <span lang={tongue}>{GREETINGS[tongue]}</span>
        </button>
      </TopBar>
      <main className={`dance-hall ${going}`} style={{ '--beat': `${SPEEDS[speed]}s` } as React.CSSProperties}>
        <section className="dance-stage">
          <i className="dance-light" />
          <i className="dance-light" />
          <i className="dance-light" />
          <div className="dance-row">
            {dancers.map((who, i) => (
              <button
                key={`${i}-${who}`}
                className="dance-one"
                onClick={() => swap(i)}
                aria-label={`The ${who} dances. Somebody else?`}
              >
                <DancerArt who={who} wears={COSTUMES[who]} body={body} />
              </button>
            ))}
          </div>
          {going === 'bow' && (
            <span className="dance-petals" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} style={{ '--i': i, left: `${4 + ((i * 37) % 92)}%` } as React.CSSProperties} />
              ))}
            </span>
          )}
          {called && (
            <p key={called.en} className="dance-called" lang={tongue}>
              {called[tongue]}
              {tongue === 'zh' && <small>{pinyinFor(called)}</small>}
            </p>
          )}
        </section>
        <section className="dance-strip">
          <button
            className={`dance-speed ${speed}`}
            onClick={faster}
            aria-label={`${{ slow: 'Slow', middle: 'Not too fast', fast: 'Fast' }[speed]} music. Change it`}
          >
            <Notes speed={speed} />
          </button>
          {moves.map((move, i) => (
            <button
              key={`${i}-${move}`}
              className={`dance-slot ${slot === i ? 'now' : ''} ${next === i && !on ? 'next' : ''}`}
              onClick={() => pickSlot(i)}
              aria-label={`Move ${i + 1}: ${CALLS[move].en}`}
              aria-pressed={next === i}
            >
              <DancerArt who={dancers[1]} wears={COSTUMES[dancers[1]]} body={PICTURES[move]} />
            </button>
          ))}
          <button className={`dance-play ${on ? 'on' : ''}`} onClick={play} aria-label={on ? 'Stop' : 'Dance!'}>
            {on ? <i /> : <Icon name="play" filled />}
          </button>
        </section>
        <section className="dance-moves" role="group" aria-label="The moves">
          {MOVES.map((move) => (
            <button key={move} className="dance-move" onClick={() => take(move)} aria-label={CALLS[move].en}>
              <DancerArt who={dancers[1]} wears={COSTUMES[dancers[1]]} body={PICTURES[move]} />
            </button>
          ))}
          {on ? (
            <button className={`dance-freeze ${going === 'still' ? 'on' : ''}`} onClick={freeze} aria-label="Freeze!">
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <g stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none">
                  {[0, 60, 120].map((turn) => (
                    <path key={turn} d="M24 5v38M18 10l6 5 6-5M18 38l6-5 6 5" transform={`rotate(${turn} 24 24)`} />
                  ))}
                </g>
              </svg>
            </button>
          ) : (
            <button className="dance-dice" onClick={shuffleMoves} aria-label="Any dance">
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <rect x={7} y={7} width={34} height={34} rx={9} fill="#fff" />
                <g fill="#8a4fd3">
                  <circle cx={16} cy={16} r={3.6} />
                  <circle cx={32} cy={16} r={3.6} />
                  <circle cx={24} cy={24} r={3.6} />
                  <circle cx={16} cy={32} r={3.6} />
                  <circle cx={32} cy={32} r={3.6} />
                </g>
              </svg>
            </button>
          )}
        </section>
      </main>
    </div>
  )
}

/** One note for slow music, two and three for faster. */
function Notes({ speed }: { speed: Show['speed'] }) {
  const many = { slow: 1, middle: 2, fast: 3 }[speed]
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      {Array.from({ length: many }, (_, i) => (
        <g key={i} transform={`translate(${24 - (many - 1) * 7 + i * 14} 24)`}>
          <ellipse cx={-2} cy={9} rx={5.4} ry={4.2} fill="#fff" transform="rotate(-18 -2 9)" />
          <path d="M2.600 8V-13q7 1 7 8" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}
