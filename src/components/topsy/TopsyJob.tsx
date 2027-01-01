/**
 * One thing for the machine that turns everything round: something goes in, and she says what comes out. Or she finds
 * two that are opposites, or, on topsy-turvy day, touches the opposite of what Twinkle calls out.
 */
import { useRef, useState } from 'react'
import { over, pickSay, same, thatSay, whySay, wordOf, wordsOf, type Side, type TopsyTask } from '../../games/topsy'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Hand } from '../Hand'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { MachineArt } from './MachineArt'
import { PairArt } from './PairArt'

/** The machine rattles for so long before it comes out. */
const WORK_MS = 1000
const BREATH_MS = 600

type Props = JobProps & { task: TopsyTask }

function Card({ side, as }: { side: Side; as: 'picture' | 'word' }) {
  return as === 'picture' ? <PairArt {...side} /> : <b className="topsy-word">{wordsOf(side)}</b>
}

export function TopsyJob({ task, ...round }: Props) {
  const { kind, goes, line, cards, as, answers, asks } = task
  const match = kind === 'match'
  const day = kind === 'day'
  /** Which call it is, on topsy-turvy day. */
  const [turn, setTurn] = useState(0)
  const [held, setHeld] = useState<number | null>(null)
  const [works, setWorks] = useState(false)
  const [solved, setSolved] = useState(false)
  /** The cards sleep until the question has been heard. */
  const [awake, setAwake] = useState(false)
  const [shown, setShown] = useState(false)
  const [shaken, setShaken] = useState<{ at: number; n: number }>({ at: -1, n: 0 })
  const s = useRef({ turn: 0, held: null as number | null, over: false, show: 0 })

  const job = useJob(
    { key: task.key, say: asks[0], guide: task.guide, always: true, asked: () => setAwake(true) },
    round,
    (say) => void together(say),
  )

  const hold = (at: number | null) => {
    s.current.held = at
    setHeld(at)
  }

  /** Done together: what it is about once more, and then the hand. */
  async function together(say: Say) {
    const now = s.current
    const show = ++now.show
    setAwake(true)
    setShown(false)
    hold(null)
    const wanted = cards[answers[now.turn]]
    // What goes in, and then what it turns into.
    if (day) await say(task.hint, true)
    else if (!match) await say(`${thatSay(wanted)} ${task.hint}`, true)
    else await say(pickSay(wanted), true)
    if (now.over || show !== now.show) return
    setShown(true)
  }

  const finish = () => {
    const now = s.current
    now.over = true
    now.show++
    setAwake(true)
    setWorks(true)
    job.settle()
    sfx.whoosh()
    job.later(() => {
      setWorks(false)
      setSolved(true)
      sfx.pop()
      job.enjoy(task.right, 1900)
    }, WORK_MS)
  }

  /** The next call of topsy-turvy day. */
  const next = () => {
    const now = s.current
    now.turn++
    now.show++
    setTurn(now.turn)
    setAwake(false)
    job.goOn(asks[now.turn], true)
    job.wait()
    const mine = now.turn
    job.later(() => {
      if (mine !== s.current.turn || job.now.current.coaching) return
      void job.say(asks[mine], true).then((current) => {
        if (current && mine === s.current.turn) setAwake(true)
      })
    }, BREATH_MS)
  }

  const no = (at: number) => {
    setShaken(({ n }) => ({ at, n: n + 1 }))
    if (job.now.current.coaching) return sfx.tap()
    const mine = s.current.turn
    void job.slip(whySay(task, at, mine)).then((current) => {
      if (!current || s.current.over || mine !== s.current.turn || job.now.current.coaching || match) return
      void job.say(day ? `${asks[mine]}`.split('. ').at(-1)! : asks[mine], true)
    })
  }

  const choose = (at: number) => {
    unlockAudio()
    const now = s.current
    if (!awake || now.over) return
    if (match) {
      if (now.held === at) return sfx.tap()
      if (now.held === null) {
        if (job.now.current.coaching && !answers.includes(at)) return sfx.tap()
        hold(at)
        sfx.flip()
        job.wait()
        void job.say(pickSay(cards[at]), true)
        return
      }
      if (same(cards[at], over(cards[now.held]))) {
        sfx.chime(3)
        return finish()
      }
      if (!job.now.current.coaching) hold(null)
      return no(at)
    }
    if (at !== answers[now.turn]) return no(at)
    sfx.chime(now.turn + 1)
    if (now.turn + 1 < asks.length) return next()
    finish()
  }

  // ------------------------------------------------------------ the picture

  const pointing = job.coaching && shown && !solved && !works
  const pointed = !pointing
    ? -1
    : match
      ? held === null
        ? answers[0]
        : cards.findIndex((card) => same(card, over(cards[held])))
      : answers[turn]
  const out = match ? null : cards[answers[turn]]
  const [left, right] = match ? [cards[answers[0]], cards[answers[1]]] : [goes?.side, out]
  return (
    <div className="screen topsy">
      <TopBar {...job.bar} prompt={task.text} />
      <main className={`topsy-room is-${kind} ${awake ? '' : 'asleep'} ${solved ? 'solved' : ''}`}>
        <section className={`topsy-machine ${works ? 'works' : ''}`}>
          <MachineArt happy={solved} down={works} />
          {line ? (
            <p className="topsy-line">
              {line.replace(/…$/, '')}
              <b className={solved ? 'in' : ''}>{solved ? wordOf(out!) : '…'}</b>
            </p>
          ) : (
            <>
              <span className="topsy-slot in">
                {goes ? (
                  <Card side={goes.side} as={goes.as} />
                ) : match && (solved || works) ? (
                  <Card side={left!} as="picture" />
                ) : match ? (
                  <b className="topsy-ask">{held === null ? '?' : ''}</b>
                ) : (
                  <button className="topsy-again" onClick={job.bar.onReplay} aria-label="Say it again">
                    <Icon name="speaker" />
                  </button>
                )}
                {match && held !== null && !solved && !works && <Card side={cards[held]} as="picture" />}
              </span>
              <span className={`topsy-slot out ${solved ? 'new' : ''}`}>
                {solved ? (
                  <Card side={right!} as={as} />
                ) : day ? (
                  <span className="topsy-calls">
                    {asks.map((_, i) => (
                      <i key={i} className={i < turn || works ? 'had' : i === turn ? 'now' : ''} />
                    ))}
                  </span>
                ) : (
                  <b className="topsy-ask">?</b>
                )}
              </span>
            </>
          )}
        </section>
        <section className="topsy-table">
          <div className={`topsy-cards of-${cards.length} as-${as}`}>
            {cards.map((card, at) => (
              <button
                key={shaken.at === at ? `${at}-${shaken.n}` : at}
                className={`topsy-card ${shaken.at === at ? 'shake' : ''} ${held === at ? 'held' : ''} ${(works || solved) && (match ? answers.includes(at) : at === answers[turn]) ? 'gone' : ''}`}
                onClick={() => choose(at)}
                aria-label={wordsOf(card)}
              >
                <Card side={card} as={as} />
                {pointed === at && <Hand className="topsy-pointer" />}
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
