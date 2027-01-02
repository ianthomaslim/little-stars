/** Packing a box: she taps what goes into it, and it flies to its place. */
import { useRef, useState, type CSSProperties } from 'react'
import { foodOf, type FoodId } from '../../data/lunch'
import { isFull, nameOf, nextFood, put, type Packed, type PackTask } from '../../games/lunch'
import { yes } from '../../games/phrases'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Food } from './FoodArt'
import { Crossed, Kitchen, LunchBox } from './Kitchen'
import { CROSSED, FLY_MS, KIDS, wayTo } from './kids'

type Props = JobProps & { task: PackTask }

export function PackJob({ task, ...round }: Props) {
  const { foods, places, shut, note, wish, no, kind } = task
  const kid = KIDS[round.index % KIDS.length]
  const other = KIDS[(round.index + 1) % KIDS.length]
  const scene = useRef<HTMLDivElement>(null)
  const [packed, setPacked] = useState<Packed>(task.full)
  /** The second box gets what is left. */
  const [second, setSecond] = useState<Packed>([null, null, null, null])
  /** What is on its way, and by how much: she may tap the next thing while the last one is still in the air. */
  const [flying, setFlying] = useState<Record<number, { x: number; y: number }>>({})
  const [wrong, setWrong] = useState<number | null>(null)
  const [closed, setClosed] = useState(false)
  /** What has its place, also what is still on its way there. */
  const s = useRef({ packed: task.full })
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, later, bar } = useJob(
    { ...task, say: task.text },
    round,
    (say) => void say(task.show, true),
  )
  const happy = mood === 'happy'

  const finish = () => {
    // Where there are two boxes, the rest goes into the other one, each to its place.
    const rest = no ? foods.filter((food) => !s.current.packed.includes(food)) : []
    rest.forEach((food, i) =>
      later(
        () => {
          sfx.pop()
          setSecond((was) => {
            const at = places.findIndex((place, p) => place === foodOf(food).group && was[p] === null)
            return was.map((one, p) => (p === at ? food : one))
          })
        },
        350 + i * 320,
      ),
    )
    later(() => enjoy(`${yes(Math.random)} ${task.done}`), 350 + rest.length * 320)
    later(
      () => {
        setClosed(true)
        sfx.clack(false)
      },
      2300 + rest.length * 320,
    )
  }

  const take = (i: number) => {
    const { packed } = s.current
    if (now.current.busy || packed.includes(foods[i])) return
    if (now.current.coaching && nextFood(task, packed) !== i) return void sfx.tap()
    const to = put(task, packed, foods[i])
    if ('full' in to) {
      // No mistake: there is no room any more, and something else is still missing.
      sfx.boop()
      rest()
      return void say(to.full, true).then((current) => current && !now.current.busy && wait())
    }
    if ('why' in to) {
      setWrong(i)
      later(() => setWrong((was) => (was === i ? null : was)), 700)
      return void slip(to.why)
    }
    rest()
    s.current.packed = packed.map((one, p) => (p === to.place ? foods[i] : one))
    const last = isFull(task, s.current.packed)
    if (last) settle()
    const stage = scene.current
    setFlying((was) => ({
      ...was,
      [i]: wayTo(
        stage?.parentElement?.querySelector(`[data-food="${i}"]`),
        stage?.querySelector(`[data-place="${to.place}"]`),
      ),
    }))
    sfx.whoosh()
    later(() => {
      setFlying((was) => {
        const others = { ...was }
        delete others[i]
        return others
      })
      setPacked((was) => was.map((one, p) => (p === to.place ? foods[i] : one)))
      sfx.plop()
      if (last) return finish()
      if (now.current.busy) return
      void say(nameOf(foods[i]), true)
      wait()
    }, FLY_MS)
  }
  /** She has changed her mind. */
  const out = (place: number) => {
    unlockAudio()
    if (now.current.busy || now.current.coaching || task.full[place] !== null) return
    sfx.pop()
    s.current.packed = s.current.packed.map((one, p) => (p === place ? null : one))
    setPacked((was) => was.map((one, p) => (p === place ? null : one)))
    wait()
  }

  const next = coaching ? nextFood(task, packed) : -1
  const aside = note ? (
    <div className="lunch-note">
      {note.map((food) => (
        <p key={food} className={packed.includes(food) ? 'is-done' : ''}>
          {foodOf(food).name}
        </p>
      ))}
    </div>
  ) : wish ? (
    <Crossed foods={CROSSED[wish]} />
  ) : no ? (
    <Crossed foods={no} />
  ) : undefined
  const box = (
    <LunchBox
      places={places}
      packed={packed}
      shut={happy ? [] : shut}
      happy={happy}
      closed={closed}
      kid={kid}
      onTake={kind === 'missing' || no ? undefined : out}
    />
  )
  return (
    <div className={`screen lunch of-${kind}`}>
      <TopBar prompt={task.text} {...bar} />
      <main className="lunch-main">
        <Kitchen
          kid={no ? other : kid}
          pose={happy ? 'cheer' : 'stand'}
          aside={aside}
          ref={scene}
          className={no ? 'has-two' : ''}
        >
          {no ? (
            <div className="lunch-pair">
              {box}
              <LunchBox
                places={places}
                packed={second}
                happy={happy}
                closed={closed}
                kid={other}
                className="is-second"
              />
            </div>
          ) : (
            box
          )}
        </Kitchen>
        <div className="lunch-table" style={{ ['--many' as string]: foods.length } as CSSProperties}>
          {foods.map((food: FoodId, i) => {
            const gone = packed.includes(food) || second.includes(food)
            return (
              <button
                key={food}
                className={`lunch-plate ${gone ? 'is-gone' : ''} ${wrong === i ? 'is-wrong' : ''}`}
                aria-label={nameOf(food)}
                disabled={gone}
                onClick={() => {
                  unlockAudio()
                  take(i)
                }}
              >
                <span
                  data-food={i}
                  className={`lunch-food ${flying[i] ? 'is-flying' : ''}`}
                  style={
                    {
                      ['--x' as string]: `${flying[i]?.x ?? 0}px`,
                      ['--y' as string]: `${flying[i]?.y ?? 0}px`,
                    } as CSSProperties
                  }
                >
                  <Food id={food} />
                </span>
                {next === i && <Hand className="lunch-points" />}
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
