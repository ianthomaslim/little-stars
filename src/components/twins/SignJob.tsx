/** Two rows of letters, or of words, one under the other. They are the same but for one. */
import { useRef, useState } from 'react'
import { signSay, TELLS, type SignTask } from '../../games/twins'
import { calm } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Twinkle } from './Twinkle'

const NAP_MS = 1500
/** Along both rows, from one to the next. */
const STEP_MS = 1100

type Props = JobProps & { task: SignTask }

export function SignJob({ task, ...round }: Props) {
  const { of, at: answer } = task
  const [solved, setSolved] = useState(false)
  /** Which pair she is looking at, when it is done together. */
  const [lit, setLit] = useState(-1)
  const [shown, setShown] = useState(false)
  const [no, setNo] = useState<{ at: number; n: number }>({ at: -1, n: 0 })
  const nap = useNap()
  const s = useRef({ over: false, show: 0, coming: false })

  const job = useJob(
    { key: task.key, say: task.say, guide: task.guide, always: true, asked: () => nap.wake() },
    round,
    (say) => void together(say),
  )
  const pause = (ms: number) => new Promise<void>((resolve) => job.later(resolve, ms))

  /** The eye goes along both rows at the same time, and stops where they are not the same. */
  async function together(say: Say) {
    const now = s.current
    // It is being shown already: who asks once more does not begin it afresh.
    if (now.coming) return
    now.coming = true
    const show = ++now.show
    const gone = () => now.over || show !== now.show
    nap.wake()
    setShown(false)
    setLit(-1)
    await say(task.hint, true)
    if (gone()) return
    for (let at = calm() ? answer : 0; at <= answer; at++) {
      setLit(at)
      sfx.bell(at)
      await pause(STEP_MS)
      if (gone()) return
    }
    now.coming = false
    setShown(true)
  }

  const choose = (at: number) => {
    unlockAudio()
    const now = s.current
    const coaching = job.now.current.coaching
    if (at === answer && !now.over && !nap.dozing()) {
      now.over = true
      now.show++
      setShown(false)
      setLit(-1)
      setSolved(true)
      nap.sleep(Infinity)
      sfx.pop()
      return job.enjoy(signSay(task), 2800)
    }
    setNo(({ n }) => ({ at, n: n + 1 }))
    if (now.over || nap.dozing() || coaching) return sfx.tap()
    nap.sleep(NAP_MS)
    void job.slip(of === 'letters' ? TELLS.letter : TELLS.word)
  }

  return (
    <div className="screen twins">
      <TopBar {...job.bar} prompt={task.text} />
      <main className={`twins-room ${nap.asleep ? 'asleep' : ''} ${solved ? 'solved' : ''}`}>
        <section className={`twins-rows of-${of}`}>
          <Twinkle with="lens" mood={solved ? 'cheer' : job.mood === 'no' ? 'think' : 'happy'} />
          {(['here', 'there'] as const).map((side) => (
            <div key={side} className={`twins-row ${side} ${solved ? 'told' : ''}`}>
              {task[side].map((sign, at) => (
                <button
                  key={at}
                  className={`twins-sign ${solved ? (at === answer ? 'twin' : 'other') : ''} ${lit === at ? 'lit' : ''}`}
                  onClick={() => choose(at)}
                  aria-label={sign}
                >
                  <b key={no.at === at ? no.n : 0} className={no.at === at ? 'twins-shakes' : ''}>
                    {sign}
                  </b>
                  {shown && at === answer && side === 'there' && <Hand className="twins-hand" />}
                </button>
              ))}
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}
