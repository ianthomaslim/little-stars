/** Six little monsters, or six kites, and just two of them are the same. She touches one, and then its twin. */
import { useRef, useState } from 'react'
import { isTwins, TELLS, whyNotTwins, type PairTask } from '../../games/twins'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { MonsterArt } from '../DetectiveArt'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { KiteArt } from './KiteArt'

const NAP_MS = 1500

type Props = JobProps & { task: PairTask }

export function Card({ task, at }: { task: PairTask; at: number }) {
  return task.sort === 'kites' ? <KiteArt kite={task.cards[at]} /> : <MonsterArt monster={task.cards[at]} />
}

export function PairJob({ task, ...round }: Props) {
  const { answers, cards, sort } = task
  const [held, setHeld] = useState<number | null>(null)
  const [solved, setSolved] = useState(false)
  const [shown, setShown] = useState(false)
  /** The two that are not the same. */
  const [no, setNo] = useState<{ cards: number[]; n: number }>({ cards: [], n: 0 })
  const nap = useNap()
  const s = useRef({ held: null as number | null, over: false, show: 0 })

  const job = useJob(
    { key: task.key, say: task.say, guide: task.guide, always: true, asked: () => nap.wake() },
    round,
    (say) => void together(say),
  )

  const hold = (at: number | null) => {
    s.current.held = at
    setHeld(at)
  }

  async function together(say: Say) {
    const now = s.current
    const show = ++now.show
    nap.wake()
    // One of the twins that she holds already stays in her hand.
    if (now.held !== null && !answers.includes(now.held)) hold(null)
    setNo(({ n }) => ({ cards: [], n }))
    setShown(false)
    await say(now.held === null ? TELLS.take : TELLS.which, true)
    if (now.over || show !== now.show) return
    setShown(true)
  }

  const choose = (at: number) => {
    unlockAudio()
    const now = s.current
    const coaching = job.now.current.coaching
    if (now.over || nap.dozing()) {
      setNo(({ n }) => ({ cards: [at], n: n + 1 }))
      return sfx.tap()
    }
    if (now.held === at) {
      if (!coaching) hold(null)
      return sfx.flip()
    }
    if (coaching && !answers.includes(at)) {
      setNo(({ n }) => ({ cards: [at], n: n + 1 }))
      return sfx.tap()
    }
    if (now.held === null) {
      hold(at)
      setNo(({ n }) => ({ cards: [], n }))
      sfx.pop()
      if (!coaching) return job.wait()
      const show = ++now.show
      setShown(false)
      void job.say(TELLS.which, true).then(() => now.over || show !== now.show || setShown(true))
      return
    }
    if (isTwins(task, now.held, at)) {
      now.over = true
      now.show++
      setShown(false)
      setSolved(true)
      nap.sleep(Infinity)
      sfx.giggle()
      return job.enjoy(TELLS.twins, 2800)
    }
    const both = [now.held, at]
    const why = whyNotTwins(task, now.held, at)
    setNo(({ n }) => ({ cards: both, n: n + 1 }))
    hold(null)
    nap.sleep(NAP_MS)
    void job.slip(why)
  }

  const pointed =
    !job.coaching || !shown || solved ? -1 : held === null ? answers[0] : answers.find((at) => at !== held)
  return (
    <div className="screen twins">
      <TopBar {...job.bar} prompt={task.text} />
      <main className={`twins-room ${nap.asleep ? 'asleep' : ''} ${solved ? 'solved' : ''}`}>
        <section className={`twins-cards of-${sort} ${nap.asleep && no.cards.length === 2 ? 'comparing' : ''}`}>
          {cards.map((_, at) => {
            const looks = [
              held === at ? 'held' : '',
              no.cards.length === 2 && no.cards.includes(at) ? 'compared' : '',
              solved ? (answers.includes(at) ? 'twin' : 'other') : '',
            ]
            return (
              <button
                key={at}
                className={`twins-card ${looks.join(' ')}`}
                onClick={() => choose(at)}
                aria-label={`${sort === 'kites' ? 'Kite' : 'Monster'} ${at + 1}`}
                aria-pressed={held === at}
              >
                <span
                  key={no.cards.includes(at) ? no.n : 0}
                  className={no.cards.includes(at) ? 'twins-shakes' : 'twins-who'}
                >
                  <Card task={task} at={at} />
                </span>
                {pointed === at && <Hand className="twins-hand" />}
              </button>
            )
          })}
        </section>
      </main>
    </div>
  )
}
