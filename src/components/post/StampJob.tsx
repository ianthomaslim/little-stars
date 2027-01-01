/** Stamps for a parcel: together they have to make just what it costs. Then the big rubber stamp comes down on it. */
import { useRef, useState, type CSSProperties } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { giftSay, nextStep, roomFor, stampsWrong, TELLS, type StampTask } from '../../games/post'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { useSlide } from '../warung/spot'
import { CloseUp } from './CloseUp'
import { noises } from './noises'
import { ParcelPaper } from './Parcel'
import { Clerk } from './People'
import { spotOf, useCarry, type Spot } from './ride'

const LOOK: Record<number, [pic: EmojiId, paper: string]> = {
  1: ['ladybug', '#DFF3D8'],
  2: ['fish', '#D3ECFA'],
  3: ['tulip', '#FDE0EA'],
  4: ['butterfly', '#E6DDF7'],
  5: ['sun', '#FFE2C9'],
  6: ['strawberry', '#E3F2C6'],
  10: ['whale', '#FFF0B8'],
}

/** A stamp with its teeth, its picture, and what it is worth. */
function StampArt({ worth }: { worth: number }) {
  const [pic, paper] = LOOK[worth]
  return (
    <svg viewBox="0 0 60 70" className="post-stamp-art" aria-hidden="true" focusable="false">
      <rect
        x={2}
        y={2}
        width={56}
        height={66}
        fill="#fff"
        stroke="#fff"
        strokeWidth={4}
        strokeDasharray="0.1 6.1"
        strokeLinecap="round"
      />
      <rect x={4} y={4} width={52} height={62} fill="#fff" />
      <rect x={7} y={7} width={46} height={56} rx={2} fill={paper} />
      <image href={emojiUrl(pic)} x={25} y={34} width={26} height={26} />
      <text x={worth > 9 ? 9 : 11} y={33} fontSize={27} className="post-worth">
        {worth}
      </text>
    </svg>
  )
}

/** On the parcel: it has slid there from the sheet. */
function Stuck({
  worth,
  from,
  onOff,
  label,
  hand,
  style,
}: {
  worth: number
  from: Spot | null
  style: CSSProperties
  onOff: () => void
  label: string
  hand: boolean
}) {
  const el = useRef<HTMLButtonElement>(null)
  useSlide(el, from)
  return (
    <button ref={el} className="post-stuck" style={style} onClick={onOff} aria-label={label}>
      <StampArt worth={worth} />
      {hand && <Hand className="post-hand" />}
    </button>
  )
}

function OnSheet({ worth, onTake, hand }: { worth: number; onTake: (from: Spot) => void; hand: boolean }) {
  const el = useRef<HTMLButtonElement>(null)
  const { wasDrag, handlers } = useCarry((_, y) => {
    const me = el.current
    if (me && y < me.getBoundingClientRect().top) onTake(spotOf(me))
  })
  return (
    <span className="post-pad">
      <span className="post-under" aria-hidden="true">
        <StampArt worth={worth} />
      </span>
      <button
        ref={el}
        className="post-take"
        aria-label={`A stamp of ${worth}`}
        onClick={(e) => {
          if (!wasDrag()) onTake(spotOf(e.currentTarget))
        }}
        {...handlers}
      >
        <StampArt worth={worth} />
      </button>
      {hand && <Hand className="post-hand" />}
    </span>
  )
}

/** Where on the parcel it goes: four in a row, or two when only two are wanted. */
const cell = (at: number, only: number | null): CSSProperties => {
  const cols = only ?? 4
  return { gridArea: `${Math.floor(at / cols) + 1} / ${(at % cols) + 1}` }
}

type Props = JobProps & { task: StampTask }
type One = { id: number; worth: number; from: Spot | null }

export function StampJob({ task, ...round }: Props) {
  const [stuck, setStuck] = useState<readonly One[]>([])
  const [solved, setSolved] = useState(false)
  const [thump, setThump] = useState(0)
  const [close, setClose] = useState(false)
  const [rattle, setRattle] = useState(0)
  const nap = useNap()
  const room = roomFor(task.only)
  const s = useRef({ over: false, next: 0, stuck: stuck })

  const job = useJob({ key: task.key, say: task.say, guide: task.guide, asked: () => nap.wake() }, round, (say) =>
    together(say),
  )
  /** The hand points at one thing after the other, and the rest is hers. */
  function together(say: Say) {
    nap.wake()
    void say(task.hint, true)
  }
  const step =
    job.coaching && !solved
      ? nextStep(
          task,
          stuck.map(({ worth }) => worth),
        )
      : null

  const change = (to: readonly One[]) => {
    s.current.stuck = to
    setStuck(to)
    if (!job.now.current.coaching) job.wait()
  }
  const stick = (worth: number, from: Spot) => {
    unlockAudio()
    const now = s.current
    if (now.over || nap.dozing() || (step && !(step.do === 'stick' && step.stamp === worth))) return void sfx.tap()
    if (now.stuck.length >= room) {
      sfx.boop()
      return void job.say(TELLS.full, true)
    }
    noises.stick()
    change([...now.stuck, { id: now.next++, worth, from }])
  }
  const takeOff = (id: number) => {
    unlockAudio()
    const now = s.current
    if (now.over || nap.dozing() || (step && !(step.do === 'off' && now.stuck[step.at]?.id === id)))
      return void sfx.tap()
    sfx.pop()
    change(now.stuck.filter((one) => one.id !== id))
  }

  const post = () => {
    unlockAudio()
    const now = s.current
    if (now.over || nap.dozing() || (step && step.do !== 'post')) return void sfx.tap()
    const why = stampsWrong(
      task,
      now.stuck.map(({ worth }) => worth),
    )
    if (why === null) {
      now.over = true
      job.settle()
      setSolved(true)
      setThump(thump + 1)
      noises.stamp()
      job.later(() => {
        setClose(true)
        noises.gift(task.gift)
        job.enjoy(`${TELLS.sent} ${giftSay(task.gift)}`, 3000)
      }, 1300)
      return
    }
    // Nothing on it yet: that is no answer, only a tap.
    if (now.stuck.length === 0) {
      sfx.boop()
      return void job.say(why, true)
    }
    nap.sleep(1500)
    setThump(thump + 1)
    void job.slip(why, sfx.boop)
  }

  const shake = () => {
    unlockAudio()
    setRattle(rattle + 1)
    noises.gift(task.gift)
  }

  return (
    <div className="screen post">
      <TopBar {...job.bar} prompt={task.text} />
      <main className={`post-room is-stamps ${nap.asleep ? 'asleep' : ''} ${solved ? 'solved' : ''}`}>
        <section className="post-counter">
          <div className={`post-big ${solved ? 'sent' : ''}`}>
            <div key={rattle} className={`post-box ${rattle > 0 ? 'shakes' : ''}`}>
              <button className="post-shake" onClick={shake} aria-label="The parcel. What may be in it?" />
              <ParcelPaper />
              <b className="post-cost">{task.cost}</b>
              <div className={`post-places ${task.only ? 'few' : ''}`}>
                {Array.from({ length: task.only ?? room }, (_, i) => (
                  <span key={i} className="post-place" style={cell(i, task.only)} />
                ))}
                {stuck.map(({ id, worth, from }, i) => (
                  <Stuck
                    key={id}
                    worth={worth}
                    from={from}
                    style={cell(i, task.only)}
                    onOff={() => takeOff(id)}
                    label={`Take off the stamp of ${worth}`}
                    hand={step?.do === 'off' && step.at === i}
                  />
                ))}
              </div>
              {solved && <span className="post-mark" aria-hidden="true" />}
            </div>
          </div>
        </section>
        <section className={`post-tray of-${task.sheet.length}`}>
          <Clerk mood={solved ? 'cheer' : job.mood === 'no' ? 'think' : 'happy'} />
          <div className="post-sheet">
            {task.sheet.map((worth) => (
              <OnSheet
                key={worth}
                worth={worth}
                onTake={(from) => stick(worth, from)}
                hand={step?.do === 'stick' && step.stamp === worth}
              />
            ))}
          </div>
          <button className="post-thump" onClick={post} aria-label="Post it">
            <span key={thump} className={thump > 0 ? 'down' : ''}>
              <svg viewBox="0 0 80 90" aria-hidden="true" focusable="false">
                <circle cx={40} cy={18} r={15} fill="#E5484D" />
                <circle cx={35} cy={13} r={4.5} fill="#fff" opacity={0.45} />
                <path d="M32 30H48L52 58H28Z" fill="#C2353B" />
                <rect x={12} y={56} width={56} height={17} rx={4} fill="#8F5C2B" />
                <rect x={9} y={72} width={62} height={10} rx={3} fill="#3A3854" />
              </svg>
            </span>
            {step?.do === 'post' && <Hand className="post-hand" />}
          </button>
        </section>
        {close && <CloseUp who={task.to} gift={task.gift} />}
      </main>
    </div>
  )
}
