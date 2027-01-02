/** One ride: she fills the wheel, or says beforehand what it will be like, and then the wheel shows it. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { CABINS, isIt, kindOf, WHEEL_SAYS, type WheelTask } from '../../games/wheel'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { TopBar } from '../TopBar'
import { CardRow } from './CardRow'
import { Fair, Queue } from './Fair'
import { TURN_MS, useRide } from './useRide'
import { Wheel, type Cabin } from './Wheel'

const SHAKE_MS = 700
/** The cabins with numbers that go on in twos stand in this order, from the one at the bottom on. */
const SHOWN = 5

type Props = JobProps & { task: WheelTask }

export function WheelJob({ task, ...round }: Props) {
  const { kind, who, cards, right, plates = [], want } = task
  const later = useLater()
  const wheel = useRide(who.length)
  const { ride } = wheel
  /** The queue stands two by two: when she has thought about it, or wants to see it. */
  const [paired, setPaired] = useState(false)
  const [wrong, setWrong] = useState<number | null>(null)
  const [found, setFound] = useState<readonly number[]>([])
  const [open, setOpen] = useState(false)
  const s = useRef({ found: [] as number[] })
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, bar } = useJob(
    { ...task, say: task.text },
    round,
    (say) => {
      if (kind !== 'fill') setPaired(true)
      if (kind === 'full') setOpen(true)
      void say(task.show, true)
    },
  )

  const filling = kind === 'fill'
  const full = ride.aboard >= who.length
  const lights = kind === 'light'

  /** The wheel shows that it is right: everybody gets in, two by two. */
  const proof = () => {
    const cheer = () => enjoy(`${yes(Math.random)} ${task.done}`)
    setPaired(true)
    setOpen(true)
    if (filling || who.length === 0 || kind === 'full' || kind === 'next') return void later(cheer, 250)
    later(() => wheel.everybody(cheer), 500)
  }
  const shake = (n: number) => {
    setWrong(n)
    later(() => setWrong((was) => (was === n ? null : was)), SHAKE_MS)
  }

  const choose = (n: number) => {
    if (now.current.busy || (filling && !full)) return
    if (n !== right) {
      if (now.current.coaching) return void sfx.tap()
      shake(n)
      // Two by two, and it is to be seen. Where there are numbers only, the sentence says it.
      if (kind !== 'group') setPaired(true)
      return void slip(task.why[n] ?? task.why[0])
    }
    settle()
    sfx.pop()
    proof()
  }

  const cabin = (n: number) => {
    if (now.current.busy) return
    if (filling) {
      if (full) return
      rest()
      wheel.board((left) => {
        if (left > 0) return wait()
        void say(WHEEL_SAYS.ask, true)
        wait()
      })
      return
    }
    if (!lights || s.current.found.includes(n)) return
    const number = plates[n]
    if (kindOf(number) !== want) {
      if (now.current.coaching) return void sfx.tap()
      shake(n)
      return void slip(isIt(number))
    }
    s.current.found.push(n)
    setFound([...s.current.found])
    sfx.chime(s.current.found.length * 2)
    if (s.current.found.length * 2 < CABINS) {
      rest()
      void say(String(number), true)
      return wait()
    }
    settle()
    later(() => enjoy(`${yes(Math.random)} ${task.done}`), 600)
  }

  /** The first two, the second two, and so on. */
  const seat = (pair: number) => (pair < 0 ? [] : who.slice(pair * 2, pair * 2 + 2))
  /** What is to be seen of each cabin. */
  const cabins = Array.from({ length: CABINS }, (_, n): Cabin => {
    switch (kind) {
      case 'light':
        return {
          plate: plates[n],
          big: !found.includes(n),
          riders: seat(found.indexOf(n)),
          lit: found.includes(n),
          wrong: wrong === n,
          pointed: coaching && n === plates.findIndex((p, i) => kindOf(p) === want && !found.includes(i)),
          label: String(plates[n]),
        }
      case 'full': {
        const riders = seat(n)
        return riders.length ? { riders, shut: !open, lit: true, plate: open ? undefined : 2 } : {}
      }
      case 'next': {
        const at = CABINS - n
        const i = n === 0 ? 0 : at
        // They hang from the bottom on upwards, to the right and on over the top.
        if (i >= SHOWN) return {}
        const last = i === SHOWN - 1
        const free = last && mood !== 'happy'
        return { plate: free ? '?' : plates[i], big: free, riders: free ? [] : seat(i), lit: !free }
      }
      case 'big':
        return n === 0 ? { plate: plates[0], big: true, lit: true } : {}
      default: {
        const riders = who.slice(n * 2, Math.min(n * 2 + 2, ride.aboard))
        return {
          riders,
          lit: riders.length > 0,
          seat: riders.length === 1,
          pointed: filling && coaching && !full && n === ride.turn,
          label: 'The next two get in',
        }
      }
    }
  })

  /** So many of the queue are on the wheel. */
  const gone = lights
    ? found.length * 2
    : kind === 'next'
      ? mood === 'happy'
        ? who.length
        : who.length - 2
      : ride.aboard
  const queue = kind !== 'group' && kind !== 'full' && who.length > 0
  return (
    <div className={`screen fair of-${kind}`}>
      <TopBar prompt={task.text} {...bar} />
      <main className="fair-main">
        <Fair
          late={round.index}
          wheel={
            <Wheel
              cabins={cabins}
              turn={ride.turn}
              ms={ride.quick ? 400 : TURN_MS}
              onCabin={lights || (filling && !full) ? cabin : undefined}
              only={filling ? ride.turn : null}
              spins={mood === 'happy' && kind !== 'next' && kind !== 'big'}
            />
          }
          front={
            queue ? (
              <Queue who={who} gone={gone} paired={paired || kind === 'next'} happy={mood === 'happy'} />
            ) : kind === 'big' ? (
              <BigNumber n={plates[0]} last={paired || mood !== 'wait'} />
            ) : undefined
          }
        />
        {cards.length > 0 && (
          <CardRow
            cards={cards}
            asleep={filling && !full}
            right={mood === 'happy' ? right : null}
            wrong={wrong}
            pointed={coaching && !(filling && !full) ? right : null}
            paired={kind === 'group' && (coaching || mood !== 'wait')}
            onCard={choose}
          />
        )}
      </main>
    </div>
  )
}

/** A number with two digits: the last one is what counts. */
const BigNumber = ({ n, last }: { n: number; last: boolean }) => (
  <div className={`fair-number ${last ? 'is-last' : ''}`}>
    {[...String(n)].map((digit, i, all) => (
      <b key={i} className={i === all.length - 1 ? 'counts' : ''}>
        {digit}
      </b>
    ))}
  </div>
)
