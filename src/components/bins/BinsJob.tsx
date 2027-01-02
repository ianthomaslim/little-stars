/** One thing to do on the beach: feed the bins with what the sea brings, or find what is asked for among what lies there. */
import { useRef, useState, type CSSProperties } from 'react'
import { isRubbish, RUBBISH, type ThingId } from '../../data/rubbish'
import { BINS_SAYS, nameOf, type BinsTask } from '../../games/bins'
import { yes } from '../../games/phrases'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Beach } from './Beach'
import { Bin, type Face } from './Bin'
import { rowsOf, stray } from './places'
import { Thing } from './ThingArt'

/** So long a thing flies, and so long a bin has to chew. */
const FLY_MS = 430
const CHEW_MS = 620
const SHAKE_MS = 700

type Props = JobProps & { task: BinsTask }
/** Where a thing flies to, from where it lies. */
type Flight = { x: number; y: number }

export function BinsJob({ task, ...round }: Props) {
  const { kind, bins, things, brought, right, why, plain, made } = task
  const later = useLater()
  const scene = useRef<HTMLDivElement>(null)
  /** What the sea has brought last. */
  const [at, setAt] = useState(0)
  const [flying, setFlying] = useState<Record<number, Flight>>({})
  const [eaten, setEaten] = useState<readonly number[]>([])
  const [faces, setFaces] = useState<Record<number, Face>>({})
  const [wrong, setWrong] = useState<number | null>(null)
  const s = useRef({ at: 0, moving: false, eaten: [] as number[] })
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, bar } = useJob(
    {
      ...task,
      say: task.text,
      asked: brought ? (say) => void say(nameOf(things[s.current.at]), true) : undefined,
    },
    round,
    // What it is that has come, and then where to tap.
    (say) =>
      void (brought ? say(nameOf(things[s.current.at]), true) : Promise.resolve(true)).then(
        (heard) => heard && say(task.show, true),
      ),
  )
  const happy = mood === 'happy'

  const face = (bin: number, one: Face, back?: number) => {
    setFaces((was) => ({ ...was, [bin]: one }))
    if (back) later(() => setFaces((was) => (was[bin] === one ? { ...was, [bin]: 'calm' } : was)), back)
  }
  const cheer = () => {
    sfx.burp()
    later(() => enjoy(`${yes(Math.random)} ${task.done}`), 300)
  }

  /** From the thing to the mouth of the bin, in pixels. */
  const way = (thing: number, bin: number): Flight => {
    const from = scene.current?.querySelector(`[data-thing="${thing}"]`)?.getBoundingClientRect()
    const to = scene.current?.querySelector(`[data-bin="${bin}"] .bins-bin`)?.getBoundingClientRect()
    if (!from || !to) return { x: 0, y: 0 }
    return {
      x: to.left + to.width / 2 - from.left - from.width / 2,
      y: to.top + to.height * 0.36 - from.top - from.height / 2,
    }
  }
  const fly = (thing: number, bin: number, then: () => void) => {
    setFlying((was) => ({ ...was, [thing]: way(thing, bin) }))
    face(bin, 'open')
    sfx.whoosh()
    later(then, FLY_MS)
  }
  const swallow = (thing: number, bin: number) => {
    s.current.eaten.push(thing)
    setEaten([...s.current.eaten])
    face(bin, 'chew', CHEW_MS)
    sfx.munch()
    later(sfx.munch, 240)
  }

  /** What the sea has brought is given to a bin. */
  const feed = (bin: number) => {
    const { at: thing, moving } = s.current
    if (now.current.busy || moving || !brought) return
    const id = things[thing] as keyof typeof RUBBISH
    const eats = RUBBISH[id].bin === bins[bin]
    if (!eats && now.current.coaching) return void sfx.tap()
    s.current.moving = true
    rest()
    const last = eats && thing === things.length - 1
    if (last) settle()
    fly(thing, bin, () => {
      if (!eats) {
        face(bin, 'yuck', 1500)
        setFlying({})
        s.current.moving = false
        return void slip(`${BINS_SAYS.yuck} ${why[thing]}`, sfx.boop)
      }
      swallow(thing, bin)
      if (last) return void later(cheer, CHEW_MS)
      later(() => {
        s.current.at = thing + 1
        s.current.moving = false
        setAt(thing + 1)
        sfx.splash()
        void say(nameOf(things[thing + 1]), true)
        wait()
      }, CHEW_MS)
    })
  }

  /** A thing is tapped: it is one of those that were asked for, or not. */
  const take = (thing: number) => {
    const { eaten, moving } = s.current
    if (now.current.busy || moving || brought || eaten.includes(thing)) return
    if (!right.includes(thing)) {
      if (now.current.coaching) return void sfx.tap()
      setWrong(thing)
      later(() => setWrong((was) => (was === thing ? null : was)), SHAKE_MS)
      return void slip(why[thing])
    }
    if (kind === 'made') {
      settle()
      s.current.eaten.push(thing)
      setEaten([...s.current.eaten])
      sfx.awaken()
      return void later(() => enjoy(`${yes(Math.random)} ${task.done}`), 500)
    }
    s.current.moving = true
    rest()
    const last = eaten.length + 1 === right.length
    if (last) settle()
    if (kind === 'ache') {
      // Out with it, and the tummy is fine again.
      s.current.eaten.push(thing)
      setEaten([...s.current.eaten])
      face(0, 'open')
      sfx.boing()
      return void later(() => {
        face(0, 'glad')
        cheer()
      }, 700)
    }
    fly(thing, 0, () => {
      swallow(thing, 0)
      s.current.moving = false
      if (last) return void later(cheer, CHEW_MS)
      wait()
    })
  }

  const next = brought
    ? bins.findIndex((bin) => isRubbish(things[at]) && RUBBISH[things[at] as keyof typeof RUBBISH].bin === bin)
    : right.find((i) => !eaten.includes(i))
  const thing = (id: ThingId, i: number) => (
    <span
      key={i}
      data-thing={i}
      className={`bins-thing ${flying[i] ? 'is-flying' : ''} ${eaten.includes(i) ? 'is-eaten' : ''} ${wrong === i ? 'is-wrong' : ''}`}
      style={
        {
          ['--x' as string]: `${flying[i]?.x ?? 0}px`,
          ['--y' as string]: `${flying[i]?.y ?? 0}px`,
          ...(brought ? {} : stray(i)),
        } as CSSProperties
      }
    >
      <Thing id={id} />
    </span>
  )
  const tappable = (id: ThingId, i: number) => (
    <button
      key={i}
      className="bins-spot"
      aria-label={nameOf(id)}
      disabled={eaten.includes(i)}
      onClick={() => {
        unlockAudio()
        take(i)
      }}
    >
      {thing(id, i)}
      {coaching && next === i && <Hand className="bins-points" />}
    </button>
  )
  const faceOf = (i: number): Face =>
    faces[i] && faces[i] !== 'calm' ? faces[i] : happy ? 'glad' : kind === 'ache' ? 'ill' : 'calm'

  return (
    <div className={`screen bins of-${kind}`}>
      <TopBar prompt={task.text} {...bar} />
      <main className="bins-main">
        <Beach back={round.index + (happy ? 1 : 0)} wave={brought ? at : undefined} ref={scene}>
          {kind === 'made' && made ? (
            <>
              <div className="bins-made">
                <Thing id={made} />
              </div>
              <div className="bins-cards">
                {things.map((id, i) => (
                  <button
                    key={id}
                    className={`bins-card ${wrong === i ? 'is-wrong' : ''} ${eaten.includes(i) ? 'is-right' : ''}`}
                    aria-label={nameOf(id)}
                    onClick={() => {
                      unlockAudio()
                      take(i)
                    }}
                  >
                    <Thing id={id} />
                    {coaching && next === i && <Hand className="bins-points" />}
                  </button>
                ))}
              </div>
            </>
          ) : kind === 'ache' ? (
            <div className="bins-big" data-bin={0}>
              <Bin bin={bins[0]} face={faceOf(0)}>
                <span className="bins-belly">{things.map(tappable)}</span>
                <b className="bins-name">{bins[0]}</b>
              </Bin>
            </div>
          ) : (
            <>
              <div className={`bins-shore ${brought ? 'is-one' : ''}`} style={{ ['--many' as string]: things.length }}>
                {brought ? thing(things[at], at) : things.map(tappable)}
              </div>
              <div className="bins-row" style={rowsOf(bins.length)}>
                {bins.map((bin, i) =>
                  brought ? (
                    <button
                      key={bin}
                      data-bin={i}
                      className="bins-eater"
                      aria-label={bin}
                      onClick={() => {
                        unlockAudio()
                        feed(i)
                      }}
                    >
                      <Bin bin={bin} face={faceOf(i)} plain={plain} />
                      {coaching && next === i && <Hand className="bins-points" />}
                    </button>
                  ) : (
                    <span key={bin} data-bin={i} className="bins-eater">
                      <Bin bin={bin} face={faceOf(i)} plain={plain} />
                    </span>
                  ),
                )}
              </div>
            </>
          )}
        </Beach>
      </main>
    </div>
  )
}
