/**
 * One thing to do at the ice cream van. What the animals want goes into a graph, one picture for each of them, or she
 * reads a graph that is there: she taps a row, or a number. Tally marks she draws herself.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { emojiUrl } from '../../data/emoji'
import { COLORS, counted, MOST, rowSay, steps, TELLS, thatSay, wantsSay, type VanTask } from '../../games/van'
import { useAlive } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { TWICE_MS, useJob, type JobProps, type Say } from '../../lib/task'
import { Hand } from '../Hand'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { ConeArt, TallyArt, VanArt } from './VanArt'

/** They light up one after the other: when it is right, and more slowly when each line looks for its animal. */
const LIGHT_MS = 230
const MATCH_MS = 380
/** Nobody draws more lines than this. */
const MOST_LINES = 10

type Props = JobProps & { task: VanTask }

export function VanJob({ task, ...round }: Props) {
  const { kind, shape, rows, queue, about, cards, answer } = task
  const builds = kind === 'build'
  const marks = kind === 'mark'
  const [served, setServed] = useState(0)
  const [lines, setLines] = useState(0)
  /** So many have been counted aloud. */
  const [lit, setLit] = useState(0)
  /** mark: so many of the animals have found their line. */
  const [matched, setMatched] = useState(0)
  const [solved, setSolved] = useState(false)
  /** The choices sleep until the question has been heard. */
  const [awake, setAwake] = useState(false)
  const [shown, setShown] = useState(builds || marks)
  const [shaken, setShaken] = useState<{ at: string; n: number }>({ at: '', n: 0 })
  const alive = useAlive()
  const s = useRef({ served: 0, servedAt: -Infinity, lines: 0, over: false, show: 0, checking: false })

  const shake = (at: string) => setShaken(({ n }) => ({ at, n: n + 1 }))
  const key = (at: string) => (shaken.at === at ? `${at}-${shaken.n}` : at)
  const shakes = (at: string) => (shaken.at === at ? 'shake' : '')
  const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

  /** Done together: what is counted lights up with its number, and then the hand comes. */
  async function together(say: Say) {
    const now = s.current
    const show = ++now.show
    const gone = () => !alive() || now.over || show !== now.show
    setAwake(true)
    setLit(0)
    now.checking = false
    setMatched(0)
    if (builds) {
      await say(wantsSay(queue[now.served].wants), true)
      if (!gone()) void say(TELLS.row, true)
      return
    }
    if (marks) {
      // From the beginning: her lines so far may be too many.
      now.lines = 0
      setLines(0)
      return void say(task.say, true)
    }
    setShown(false)
    await say(task.wrong, true)
    for (const step of cards.length > 0 ? steps(task) : []) {
      if (gone()) return
      setLit(step.lit)
      sfx.chime(step.lit)
      await say(`${step.say}.`, true)
    }
    if (!gone()) setShown(true)
  }

  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      asked: (say) => {
        setAwake(true)
        if (builds && s.current.served === 0) void say(wantsSay(queue[0].wants))
      },
    },
    round,
    (say) => void together(say),
  )

  const done = () => {
    const now = s.current
    now.over = true
    now.show++
    setSolved(true)
    setAwake(true)
    const all = marks || builds ? [] : counted(task)
    setLit(0)
    all.forEach((_, i) =>
      job.later(
        () => {
          setLit(i + 1)
          sfx.chime(i + 1)
        },
        500 + i * LIGHT_MS,
      ),
    )
    job.enjoy(task.right, 2200 + all.length * LIGHT_MS)
  }

  const ready = () => {
    unlockAudio()
    return awake && !s.current.over && !s.current.checking
  }

  const chooseRow = (at: number) => {
    if (!ready()) return
    const now = s.current
    // The second half of a double tap is no answer for the next customer.
    if (performance.now() - now.servedAt < TWICE_MS) return
    if (builds) {
      const wants = queue[now.served].wants
      if (rows[at].flavour !== wants) {
        shake(`row-${at}`)
        if (job.now.current.coaching) return sfx.tap()
        void job.slip(thatSay(rows[at].flavour))
        return
      }
      now.served++
      now.servedAt = performance.now()
      setServed(now.served)
      const there = queue.slice(0, now.served).filter((one) => one.wants === wants).length
      sfx.chime(there)
      if (now.served === queue.length) return done()
      const next = wantsSay(queue[now.served].wants)
      // The first time she is shown every one of them; later the next one is hers again.
      job.goOn(next, !job.now.current.firstTime)
      void job.say(next, true)
      job.wait()
      return
    }
    if (at === answer) return done()
    shake(`row-${at}`)
    if (job.now.current.coaching) return sfx.tap()
    void job.slip(rowSay(task, at))
  }

  const chooseCard = (at: number) => {
    if (!ready()) return
    if (at === answer) return done()
    shake(`card-${at}`)
    if (job.now.current.coaching) return sfx.tap()
    void job.slip(task.wrong)
  }

  // ------------------------------------------------------------ one line for each animal

  const draw = (more: number) => {
    if (!ready()) return
    const now = s.current
    if (job.now.current.coaching && (more < 0 || now.lines >= answer)) return sfx.tap()
    const next = Math.min(MOST_LINES, Math.max(0, now.lines + more))
    if (next === now.lines) return sfx.tap()
    now.lines = next
    setLines(next)
    setMatched(0)
    if (more > 0) sfx.chime(next)
    else sfx.swish()
    job.wait()
  }
  /** Every line looks for its animal, one after the other, so that she sees what is left over. */
  const check = async () => {
    if (!ready()) return
    const now = s.current
    if (job.now.current.coaching && now.lines !== answer) return sfx.tap()
    now.checking = true
    job.rest()
    const show = ++now.show
    for (let i = 1; i <= Math.min(now.lines, answer); i++) {
      setMatched(i)
      sfx.chime(i)
      await wait(now.lines === answer ? LIGHT_MS : MATCH_MS)
      if (!alive() || show !== now.show) return
    }
    now.checking = false
    if (now.lines === answer) return done()
    shake('board')
    void job.slip(now.lines < answer ? TELLS.few : TELLS.many)
  }

  // ------------------------------------------------------------ the picture

  const coached = job.coaching && !solved
  const pointed = !coached ? -1 : builds ? rows.findIndex((row) => row.flavour === queue[served]?.wants) : answer
  const litPlaces = new Set(
    counted(task)
      .slice(0, lit)
      .map(([row, at]) => `${row}-${at}`),
  )
  const has = (row: number) =>
    builds ? queue.slice(0, served).filter((one) => one.wants === rows[row].flavour).length : rows[row].n
  const cells = shape === 'bars' ? 10 : shape === 'pairs' ? 5 : MOST
  const tapsRows = cards.length === 0 && !marks

  const track = (at: number) => {
    const n = has(at)
    if (shape === 'tally')
      return (
        <span className="van-track tally">
          <TallyArt n={n} lit={about[0] === at ? lit : 0} />
        </span>
      )
    if (shape === 'bars')
      return (
        <span className="van-track bars">
          <i style={{ width: `${n * 10}%`, background: COLORS[rows[at].flavour].scoop }} />
          {Array.from({ length: n }, (_, i) =>
            litPlaces.has(`${at}-${i}`) ? (
              <b key={i} className={steps(task).length > 1 ? 'one' : ''} style={{ left: `${i * 10}%` }} />
            ) : null,
          )}
        </span>
      )
    return (
      <span className="van-track">
        {Array.from({ length: shape === 'pairs' ? n / 2 : n }, (_, i) => (
          <span key={i} className={`van-one ${builds ? 'new' : ''} ${litPlaces.has(`${at}-${i}`) ? 'lit' : ''}`}>
            <ConeArt flavour={rows[at].flavour} />
          </span>
        ))}
      </span>
    )
  }

  const front = builds ? queue[Math.min(served, queue.length - 1)] : null
  return (
    <div className="screen van">
      <TopBar {...job.bar} prompt={task.text} />
      <main className={`van-room is-${kind} ${cards.length > 0 ? 'with-cards' : ''} ${solved ? 'solved' : ''}`}>
        {marks ? (
          <section
            className="van-crowd"
            style={{ '--each': Math.ceil(answer / (answer > 5 ? 2 : 1)) } as CSSProperties}
          >
            {queue.map(({ guest }, i) => (
              <span key={guest} className={`van-guest ${solved ? 'happy' : ''} ${i < matched ? 'has' : ''}`}>
                <img src={emojiUrl(guest)} alt={guest} draggable={false} />
                {i < matched && <ConeArt flavour={rows[0].flavour} />}
              </span>
            ))}
          </section>
        ) : (
          <section className="van-street">
            <VanArt wave={solved} />
            {front ? (
              <span className="van-queue">
                {/* Who has had theirs is gone, and the next one steps up. */}
                <span key={served} className={`van-guest front ${solved ? 'happy' : job.mood === 'no' ? 'no' : ''}`}>
                  <img src={emojiUrl(front.guest)} alt={front.guest} draggable={false} />
                </span>
                {!solved && (
                  <button
                    className="van-wish"
                    key={`wish-${served}`}
                    onClick={job.bar.onReplay}
                    aria-label={front.wants}
                  >
                    <ConeArt flavour={front.wants} />
                  </button>
                )}
                {queue.slice(served + 1, served + 4).map(({ guest }) => (
                  <span key={guest} className="van-guest small">
                    <img src={emojiUrl(guest)} alt="" draggable={false} />
                  </span>
                ))}
              </span>
            ) : (
              <span className={`van-guest front ${solved ? 'happy' : job.mood === 'no' ? 'no' : ''}`}>
                <img src={emojiUrl(task.guest)} alt={task.guest} draggable={false} />
                {solved && <ConeArt flavour={rows[about[0]].flavour} />}
              </span>
            )}
          </section>
        )}

        {marks ? (
          <section key={key('board')} className={`van-slate ${shakes('board')}`}>
            <button className="van-chalk" onClick={() => draw(1)} aria-label="Draw a line">
              <span className="van-lines">
                <TallyArt n={lines} lit={matched} />
              </span>
              {coached && lines < answer && <Hand className="van-pointer" />}
            </button>
            <button className={`van-rub ${lines > 0 ? '' : 'empty'}`} onClick={() => draw(-1)} aria-label="Rub one out">
              <Icon name="eraser" />
            </button>
            <button className={`van-done ${lines > 0 ? '' : 'empty'}`} onClick={() => void check()} aria-label="Done">
              <Icon name="check" />
              {coached && lines === answer && <Hand className="van-pointer" />}
            </button>
          </section>
        ) : (
          <section
            className={`van-graph of-${shape} ${awake ? '' : 'asleep'}`}
            style={{ '--rows': rows.length, '--cells': cells } as CSSProperties}
          >
            {shape === 'pairs' && (
              <p className="van-means" aria-label="One picture means two animals">
                <ConeArt flavour={rows[0].flavour} />
                <b>=</b>
                <img src={emojiUrl('bear')} alt="" draggable={false} />
                <img src={emojiUrl('rabbit')} alt="" draggable={false} />
              </p>
            )}
            {rows.map(({ flavour }, at) => {
              const look = `van-row ${shakes(`row-${at}`)} ${solved && about.includes(at) ? 'right' : ''} ${solved && !about.includes(at) ? 'dim' : ''}`
              const style = { '--tile': COLORS[flavour].tile } as CSSProperties
              return tapsRows ? (
                <button
                  key={key(`row-${at}`)}
                  className={look}
                  style={style}
                  onClick={() => chooseRow(at)}
                  aria-label={flavour}
                >
                  <span className="van-label">
                    <ConeArt flavour={flavour} />
                  </span>
                  {track(at)}
                  {pointed === at && shown && <Hand className="van-pointer" />}
                </button>
              ) : (
                <div key={flavour} className={look} style={style}>
                  <button
                    className="van-label"
                    onClick={() => ready() && !job.now.current.coaching && void job.say(thatSay(flavour), true)}
                    aria-label={flavour}
                  >
                    <ConeArt flavour={flavour} />
                  </button>
                  {track(at)}
                </div>
              )
            })}
            {shape === 'bars' && (
              <p className="van-scale" aria-hidden="true">
                {Array.from({ length: 11 }, (_, n) => (
                  <b
                    key={n}
                    className={lit > 0 && steps(task).length === 1 && n === rows[about[0]].n ? 'lit' : ''}
                    style={{ left: `${n * 10}%` }}
                  >
                    {n}
                  </b>
                ))}
              </p>
            )}
          </section>
        )}

        {cards.length > 0 && (
          <section className={`van-cards ${awake ? '' : 'asleep'}`}>
            {cards.map((n, i) => (
              <button
                key={key(`card-${i}`)}
                className={`van-card ${shakes(`card-${i}`)} ${solved && i === answer ? 'right' : ''}`}
                onClick={() => chooseCard(i)}
              >
                {n}
                {pointed === i && shown && <Hand className="van-pointer" />}
              </button>
            ))}
          </section>
        )}
      </main>
    </div>
  )
}
