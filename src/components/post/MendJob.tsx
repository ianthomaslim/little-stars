/** A letter in which the big letters are missing, and the mark at the end. She finds the words, and then how it ends. */
import { useRef, useState } from 'react'
import { emojiUrl } from '../../data/emoji'
import { nameOf } from '../../data/post'
import { capitalWhy, TELLS, type Mark, type MendTask } from '../../games/post'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { noises } from './noises'
import { Clerk, PillarBox } from './People'

const MARKS: readonly Mark[] = ['.', '?']
const NAP_MS = 1500

type Props = JobProps & { task: MendTask }

export function MendJob({ task, ...round }: Props) {
  const { words, mended, caps, mark } = task
  const [done, setDone] = useState<readonly number[]>([])
  const [ending, setEnding] = useState(false)
  const [solved, setSolved] = useState(false)
  const [sent, setSent] = useState(false)
  const [no, setNo] = useState({ at: '', n: 0 })
  const nap = useNap()
  const s = useRef({ over: false, done })
  const whole = `${mended.join(' ')}${mark}`

  const job = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      // First one hears what it should say.
      before: (say) => say(`${nameOf(task.from)} wrote this. ${whole}`),
      asked: () => nap.wake(),
    },
    round,
    (say) => together(say),
  )
  /** What is to be tapped next is pointed out, until the letter is finished. */
  function together(say: Say) {
    nap.wake()
    void say(s.current.done.length < caps.length ? task.hint : TELLS.mark[mark], true)
  }
  const next = job.coaching && !solved ? (ending ? mark : caps.find((at) => !done.includes(at))) : undefined

  const shake = (at: string) => setNo(({ n }) => ({ at, n: n + 1 }))

  const word = (at: number) => {
    unlockAudio()
    const now = s.current
    const id = String(at)
    if (now.over || ending || nap.dozing() || (job.coaching && at !== next)) {
      shake(id)
      return void sfx.tap()
    }
    if (now.done.includes(at)) return void sfx.tap()
    if (!caps.includes(at)) {
      shake(id)
      nap.sleep(NAP_MS)
      return void job.slip(capitalWhy(task, at))
    }
    now.done = [...now.done, at]
    setDone(now.done)
    noises.write()
    sfx.chime(now.done.length)
    const first = job.now.current.firstTime
    if (now.done.length < caps.length) {
      // What was done together is over: the next one she finds alone. The very first letter is done together to its end.
      job.goOn('Which word needs a capital letter?', !first)
      if (!first) job.wait()
      return void job.say(`${capitalWhy(task, at)} ${TELLS.more}`, true)
    }
    nap.sleep(600)
    setEnding(true)
    job.goOn(TELLS.ends, !first)
    if (!first) job.wait()
    void job.say(`${capitalWhy(task, at)} ${TELLS.ends}`, true)
  }

  const end = (chosen: Mark) => {
    unlockAudio()
    const now = s.current
    if (now.over || !ending || nap.dozing() || (job.coaching && chosen !== mark)) {
      shake(chosen)
      return void sfx.tap()
    }
    if (chosen !== mark) {
      shake(chosen)
      nap.sleep(NAP_MS)
      return void job.slip(TELLS.mark[mark])
    }
    now.over = true
    setSolved(true)
    noises.stamp()
    job.later(() => {
      setSent(true)
      noises.paper()
    }, 2600)
    job.enjoy(`${whole} ${TELLS.sent}`, 3800)
  }

  return (
    <div className="screen post">
      <TopBar {...job.bar} prompt={ending ? 'How does it end?' : task.text} />
      <main className={`post-room is-mend ${nap.asleep ? 'asleep' : ''} ${solved ? 'solved' : ''}`}>
        <section className="post-counter">
          <div className={`post-sheet-of-paper ${sent ? 'sent' : ''}`}>
            <img className="post-drawn" src={emojiUrl(task.pic)} alt="" draggable={false} />
            <p className="post-writing">
              {words.map((small, at) => {
                const big = done.includes(at)
                return (
                  <button key={at} className={`post-word ${big ? 'big' : ''}`} onClick={() => word(at)}>
                    <span key={no.at === String(at) ? no.n : 0} className={no.at === String(at) ? 'shakes' : ''}>
                      {big ? (
                        <>
                          <b>{mended[at][0]}</b>
                          {mended[at].slice(1)}
                        </>
                      ) : (
                        small
                      )}
                    </span>
                    {next === at && <Hand className="post-hand" />}
                  </button>
                )
              })}
              <span className={`post-end ${solved ? 'there' : ending ? 'asks' : ''}`}>{solved ? mark : ''}</span>
            </p>
            <span className="post-signed">
              Love, {nameOf(task.from)}
              <img src={emojiUrl(task.from)} alt="" draggable={false} />
            </span>
          </div>
        </section>
        <section className="post-tray">
          <Clerk mood={solved ? 'cheer' : job.mood === 'no' ? 'think' : 'happy'} />
          <div className={`post-marks ${ending ? 'ready' : ''}`}>
            {MARKS.map((one) => (
              <button
                key={one}
                className={`post-mark-key ${solved ? (one === mark ? 'right' : 'rest') : ''}`}
                onClick={() => end(one)}
                aria-label={one === '.' ? 'Full stop' : 'Question mark'}
                disabled={!ending}
              >
                <span key={no.at === one ? no.n : 0} className={no.at === one ? 'shakes' : ''}>
                  {one}
                </span>
                {next === one && <Hand className="post-hand" />}
              </button>
            ))}
          </div>
          <span className="post-pillar">
            <PillarBox />
          </span>
        </section>
      </main>
    </div>
  )
}
