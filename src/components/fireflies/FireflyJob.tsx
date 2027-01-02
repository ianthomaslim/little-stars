/** One look into the night: the fireflies light up for a moment, and then she says how many there were. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { clumpsOf, shineFor, SIZE, TEN, type FireflyTask } from '../../games/fireflies'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Jar, Night, Swarm, TenWindows } from './NightArt'

const SHAKE_MS = 700
/** From one jar to the next, when they fly into them. */
const JAR_MS = 480
/** In `twice`: dark for so long between the two groups. */
const GAP_MS = 650

type Props = JobProps & { task: FireflyTask }

export function FireflyJob({ task, ...round }: Props) {
  const { kind, swarms, lit = 0, jars = 0, cards, right } = task
  const later = useLater()
  /** Which of the groups shine at the moment. */
  const [shining, setShining] = useState<readonly boolean[]>(() => swarms.map(() => false))
  /** She has seen them once, and may answer. */
  const [seen, setSeen] = useState(false)
  const [wrong, setWrong] = useState<number | null>(null)
  /** So many jars are full, when a big number has been guessed. */
  const [filled, setFilled] = useState(-1)
  /** How often they have lit up, and which time it is: an older one does not turn the lights off. */
  const looks = useRef({ count: 0, turn: 0 })
  const all = (on: boolean) => swarms.map(() => on)
  const stay = () => {
    looks.current.turn++
    setShining(all(true))
    setSeen(true)
  }

  const shine = () => {
    const turn = ++looks.current.turn
    const ms = shineFor(kind, looks.current.count++)
    const mine = (then: () => void, at: number) => later(() => turn === looks.current.turn && then(), at)
    sfx.tinkle(4)
    if (kind === 'twice') {
      const time = Number.isFinite(ms) ? ms : 3000
      setShining([true, false])
      mine(() => setShining([false, false]), time)
      mine(() => {
        sfx.tinkle(7)
        setShining([false, true])
      }, time + GAP_MS)
      mine(
        () => {
          setSeen(true)
          setShining(all(!Number.isFinite(ms)))
        },
        2 * time + GAP_MS,
      )
      return
    }
    setShining(all(true))
    mine(() => setSeen(true), 500)
    if (Number.isFinite(ms)) mine(() => setShining(all(false)), ms)
  }

  const { now, mood, coaching, settle, enjoy, slip, rest, wait, bar } = useJob(
    { ...task, say: task.text, asked: shine, always: true },
    round,
    (say) => {
      stay()
      void say(task.show, true)
    },
  )
  const happy = mood === 'happy'
  const isLit = shining.some(Boolean)

  const again = () => {
    unlockAudio()
    if (now.current.busy || now.current.coaching || isLit || !seen) return
    rest()
    shine()
    wait()
  }

  const cheer = () => enjoy(`${yes(Math.random)} ${task.done}`)
  const choose = (n: number) => {
    unlockAudio()
    if (now.current.busy || !seen) return
    if (n !== right) {
      if (now.current.coaching) return void sfx.tap()
      setWrong(n)
      later(() => setWrong((was) => (was === n ? null : was)), SHAKE_MS)
      const { turn } = looks.current
      void slip(task.why).then(() => {
        if (!now.current.busy && !now.current.coaching && turn === looks.current.turn && kind !== 'near') shine()
      })
      return
    }
    settle()
    sfx.pop()
    stay()
    if (kind !== 'about' && kind !== 'tens') return void later(cheer, 250)
    // They fly into jars, ten in each, so that she sees how many it really were.
    const count = Math.ceil(jars / TEN)
    for (let i = 0; i <= count; i++)
      later(
        () => {
          setFilled(i)
          if (i) sfx.chime(i + 1)
        },
        500 + i * JAR_MS,
      )
    later(cheer, 700 + count * JAR_MS)
  }

  const inJars = filled >= 0 || kind === 'near'
  const many = Math.ceil(jars / TEN)
  const sky = inJars ? (
    <div className="fly-jars" style={{ ['--many' as string]: many }}>
      {Array.from({ length: many }, (_, i) => (
        <span key={i} className={kind === 'near' || i < filled ? 'is-in' : ''}>
          <Jar many={Math.min(TEN, jars - i * TEN)} label={jars - i * TEN >= TEN} />
        </span>
      ))}
    </div>
  ) : kind === 'windows' || kind === 'dark' ? (
    <TenWindows lit={lit} on={isLit} marked={kind === 'dark' && (coaching || happy)} />
  ) : kind === 'more' ? null : (
    <Swarm
      flies={swarms}
      lit={shining}
      size={SIZE[kind]}
      rings={kind === 'tens' ? clumpsOf(swarms.length) : []}
      ringed={kind === 'tens' && isLit ? (coaching ? swarms.length : 1) : 0}
      label="Fireflies in the night"
    />
  )

  const canLook = seen && !isLit && !happy && !coaching
  return (
    <div className={`screen fly-game of-${kind}`}>
      <TopBar prompt={task.text} {...bar} />
      <main className="fly-main">
        <Night lamps={round.index + (happy ? 1 : 0)} glad={happy}>
          {kind === 'more' ? (
            <div className="fly-two">
              {swarms.map((swarm, i) => (
                <button
                  key={i}
                  className={`fly-side ${happy && i === right ? 'is-right' : ''} ${wrong === i ? 'is-wrong' : ''} ${seen ? '' : 'is-asleep'}`}
                  aria-label={i ? 'On this side' : 'On that side'}
                  onClick={() => choose(i)}
                >
                  <Swarm flies={[swarm]} lit={[shining[i]]} label="Fireflies" />
                  {happy && <b className="fly-count">{cards[i]}</b>}
                  {coaching && i === right && <Hand className="fly-points" />}
                </button>
              ))}
            </div>
          ) : (
            sky
          )}
          {kind === 'about' && !inJars && (
            <span className="fly-measure">
              <Jar many={TEN} label />
            </span>
          )}
          <button
            className={`fly-again ${canLook ? 'is-there' : ''}`}
            aria-label="Look once more"
            aria-hidden={!canLook}
            tabIndex={canLook ? 0 : -1}
            onClick={again}
          >
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path
                d="M4 24Q24 2 44 24Q24 46 4 24Z"
                fill="#fff"
                stroke="#2b2350"
                strokeWidth={3.4}
                strokeLinejoin="round"
              />
              <circle cx={24} cy={24} r={8.4} fill="#2b2350" />
              <circle cx={27} cy={21} r={2.6} fill="#fff" />
            </svg>
          </button>
        </Night>
        {kind !== 'more' && (
          <div className={`fly-cards ${seen ? '' : 'are-asleep'}`}>
            {cards.map((card, i) => (
              <button
                key={card}
                className={`fly-card ${happy && i === right ? 'is-right' : ''} ${wrong === i ? 'is-wrong' : ''}`}
                aria-disabled={!seen}
                onClick={() => choose(i)}
              >
                <b>{card}</b>
                {coaching && i === right && <Hand className="fly-points" />}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
