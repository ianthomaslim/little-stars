/** One parcel, and the house it goes to. Or a letter without a name, and whoever wrote it. */
import { useRef, useState } from 'react'
import { giftSay, leftAfter, whyNot, type StreetTask } from '../../games/post'
import { calm } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { TopBar } from '../TopBar'
import { CloseUp } from './CloseUp'
import { noises } from './noises'
import { Letter, Parcel } from './Parcel'
import { Bike } from './People'
import { RIDE_MS, spotOf, type Spot } from './ride'
import { Rider, Street } from './Street'

/** Counting along the street: one house after the other. */
const COUNT_MS = 620
/** The words "Count along the street" come first. */
const LEAD_MS = 1500
/** How long somebody stands in the wrong door before they go in again. */
const NO_MS = 1500

type Props = JobProps & { task: StreetTask }

export function DeliverJob({ task, ...round }: Props) {
  const { kind, houses, answer, card, gift } = task
  const [solved, setSolved] = useState(false)
  /** Where Twinkle is: at a house, or (-1) at the front with the parcel. */
  const [at, setAt] = useState(-1)
  const [way, setWay] = useState<{ from: Spot | null; left: boolean; rides: boolean }>({
    from: null,
    left: false,
    rides: false,
  })
  const [open, setOpen] = useState(-1)
  const [told, setTold] = useState<readonly number[]>([])
  const [lit, setLit] = useState<readonly number[]>([])
  const [only, setOnly] = useState(false)
  const [first, setFirst] = useState(false)
  const [line, setLine] = useState(-1)
  const [shown, setShown] = useState(false)
  const [close, setClose] = useState(false)
  const [no, setNo] = useState({ at: -1, n: 0 })
  const nap = useNap()
  const room = useRef<HTMLElement>(null)
  const s = useRef({ over: false, busy: false, show: 0, coming: false, at: -1 })

  const job = useJob(
    { key: task.key, say: task.say, guide: task.guide, always: true, asked: () => nap.wake() },
    round,
    (say) => void together(say),
  )
  const pause = (ms: number) => new Promise<void>((resolve) => job.later(resolve, ms))

  /** Everything that was being shown is put away. */
  const clear = () => {
    setShown(false)
    setLit([])
    setOnly(false)
    setLine(-1)
  }

  /** The letter is read out, line by line. */
  const readLetter = async (say: Say, gone: () => boolean) => {
    for (let i = 0; i < card.length; i++) {
      setLine(i)
      await say(card[i])
      if (gone()) return
    }
    setLine(-1)
  }

  /** How one finds it: each kind of address in its own way. */
  async function together(say: Say) {
    const now = s.current
    if (now.coming || now.over) return
    now.coming = true
    const show = ++now.show
    const gone = () => now.over || show !== now.show || !job.alive()
    nap.wake()
    clear()
    if (kind === 'name' || kind === 'face') setFirst(true)
    const said = say(task.hint, true)
    if (kind === 'number' || task.place?.clue === 'nth') {
      const fromRight = task.place?.clue === 'nth' && task.place.side === 'right'
      const walk = fromRight
        ? houses.map((_, i) => houses.length - 1 - i).slice(0, houses.length - answer)
        : houses.map((_, i) => i).slice(0, answer + 1)
      await pause(LEAD_MS)
      for (const house of calm() ? walk.slice(-1) : walk) {
        if (gone()) return
        setLit([house])
        if (kind === 'number') setTold((old) => [...old, house])
        await pause(COUNT_MS)
      }
    }
    if (task.place?.clue === 'between') setLit([task.place.a, task.place.b])
    if (task.place?.clue === 'next') setLit([task.place.to])
    await said
    if (gone()) return
    if (kind === 'looks')
      for (let facts = 1; facts <= (task.facts?.length ?? 0); facts++) {
        setOnly(true)
        setLit(leftAfter(task, facts))
        sfx.chime(facts)
        await pause(1100)
        if (gone()) return
      }
    if (kind === 'letter') {
      await readLetter(say, gone)
      if (gone()) return
    }
    now.coming = false
    setShown(true)
  }

  /** Twinkle rides to a house, or back to the front. */
  const ride = async (to: number) => {
    const bike = room.current?.querySelector('.post-rides')
    const from = bike ? spotOf(bike) : null
    const there = room.current?.querySelector(to < 0 ? '.post-start' : `[data-house="${to}"]`)
    setWay({ from, left: !!from && !!there && spotOf(there).x < from.x, rides: true })
    setAt((s.current.at = to))
    await pause(calm() ? 200 : RIDE_MS)
    setWay((old) => ({ ...old, rides: false }))
  }

  const choose = async (to: number) => {
    unlockAudio()
    const now = s.current
    const coaching = job.now.current.coaching
    if (now.over || now.busy || nap.dozing() || (coaching && to !== answer)) {
      setNo(({ n }) => ({ at: to, n: n + 1 }))
      return void sfx.tap()
    }
    now.busy = true
    now.show++
    now.coming = false
    nap.sleep(Infinity)
    clear()
    job.rest()
    const right = to === answer
    if (right) {
      now.over = true
      job.settle()
    }
    noises.ring()
    await ride(to)
    if (!job.alive()) return
    noises.knock()
    await pause(260)
    setOpen(to)
    setTold((old) => [...old, to])
    if (right) {
      setSolved(true)
      await pause(450)
      setClose(true)
      if (gift) noises.gift(gift)
      else noises.voice(houses[to].who)
      return void job.enjoy(gift ? `${task.right} ${giftSay(gift)}` : task.right, 3200)
    }
    setNo(({ n }) => ({ at: to, n: n + 1 }))
    const heard = job.slip(whyNot(task, to))
    await pause(NO_MS)
    if (!job.alive()) return
    setOpen(-1)
    await ride(-1)
    now.busy = false
    nap.wake()
    // The letter tells it: she hears it once more.
    if (kind === 'letter' && (await heard) && !now.coming) {
      const show = ++now.show
      await readLetter(job.say, () => now.over || show !== now.show || !job.alive())
    }
  }

  /** The parcel was carried into the street, and let go over a house, or close to one. */
  const drop = (x: number, y: number) => {
    const under = document
      .elementsFromPoint(x, y)
      .map((el) => el.closest<HTMLElement>('[data-house]') ?? el.querySelector<HTMLElement>(':scope > [data-house]'))
      .find((el) => !!el)
    if (under) void choose(Number(under.dataset.house))
    else sfx.drop()
  }

  const hearLine = (i: number) => {
    unlockAudio()
    const now = s.current
    if (now.over || now.busy || now.coming) return void sfx.tap()
    setLine(i)
    const show = ++now.show
    void job.say(card[i]).then(() => {
      if (show !== now.show || now.over) return
      setLine(-1)
      // She has begun to read before the question was over: that is quite all right.
      nap.wake()
      job.wait()
    })
  }

  const mood = solved ? 'cheer' : job.mood === 'no' ? 'think' : 'happy'
  return (
    <div className="screen post">
      <TopBar {...job.bar} prompt={task.text} />
      <main
        ref={room}
        className={`post-room is-street is-${kind} ${nap.asleep ? 'asleep' : ''} ${solved ? 'solved' : ''}`}
      >
        <Street
          task={task}
          at={at}
          from={way.from}
          left={way.left}
          rides={way.rides}
          mood={mood}
          open={open}
          told={told}
          lit={lit}
          only={only}
          first={first}
          hand={shown ? answer : -1}
          no={no}
          solved={solved}
          onHouse={(i) => void choose(i)}
        />
        <section className="post-desk">
          <span className="post-start">
            {at < 0 ? (
              <Rider from={way.from} mood={mood} left={way.left && way.rides} rides={way.rides} />
            ) : (
              <span className="post-away">
                <Bike />
              </span>
            )}
          </span>
          {kind === 'letter' ? (
            <Letter lines={card} lit={line} onLine={hearLine} />
          ) : (
            <Parcel task={task} first={first} gone={at >= 0} onShake={() => gift && noises.gift(gift)} onDrop={drop} />
          )}
        </section>
        {close && <CloseUp who={houses[answer].who} gift={gift} door={houses[answer].door} />}
      </main>
    </div>
  )
}
