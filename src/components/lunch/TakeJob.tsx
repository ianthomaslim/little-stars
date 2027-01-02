/** Two things in the box are for now and then. They go into the jar with the star on it. */
import { useRef, useState, type CSSProperties } from 'react'
import { LUNCH_SAYS, nameOf, type TakeTask } from '../../games/lunch'
import { yes } from '../../games/phrases'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { STAR } from '../starPath'
import { TopBar } from '../TopBar'
import { Food } from './FoodArt'
import { Kitchen } from './Kitchen'
import { FLY_MS, KIDS, wayTo } from './kids'

type Props = JobProps & { task: TakeTask }

export function TakeJob({ task, ...round }: Props) {
  const { foods, right } = task
  const kid = KIDS[round.index % KIDS.length]
  const scene = useRef<HTMLDivElement>(null)
  const jar = useRef<HTMLDivElement>(null)
  const [out, setOut] = useState<readonly number[]>([])
  const [flying, setFlying] = useState<Record<number, { x: number; y: number }>>({})
  const [wrong, setWrong] = useState<number | null>(null)
  const s = useRef({ out: [] as number[] })
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, later, bar } = useJob(
    { ...task, say: task.text },
    round,
    (say) => void say(task.show, true),
  )
  const take = (i: number) => {
    if (now.current.busy || s.current.out.includes(i)) return
    if (!right.includes(i)) {
      if (now.current.coaching) return void sfx.tap()
      setWrong(i)
      later(() => setWrong((was) => (was === i ? null : was)), 700)
      return void slip(LUNCH_SAYS.stays)
    }
    rest()
    s.current.out.push(i)
    setFlying((was) => ({ ...was, [i]: wayTo(scene.current?.querySelector(`[data-food="${i}"]`), jar.current) }))
    sfx.whoosh()
    const last = s.current.out.length === right.length
    if (last) settle()
    later(() => {
      setOut((was) => [...was, i])
      sfx.plop()
      if (last) return void later(() => enjoy(`${yes(Math.random)} ${task.done}`), 300)
      if (now.current.busy) return
      void say(nameOf(foods[i]), true)
      wait()
    }, FLY_MS)
  }
  const next = coaching ? right.find((i) => !out.includes(i)) : undefined
  return (
    <div className="screen lunch of-treats">
      <TopBar prompt={task.text} {...bar} />
      <main className="lunch-main">
        <Kitchen kid={kid} pose={mood === 'happy' ? 'cheer' : 'stand'} ref={scene}>
          <div className="lunch-box is-open">
            {foods.map((food, i) => (
              <button
                key={food}
                className={`lunch-spot is-plain ${wrong === i ? 'is-wrong' : ''}`}
                aria-label={nameOf(food)}
                disabled={out.includes(i)}
                onClick={() => {
                  unlockAudio()
                  take(i)
                }}
              >
                <span
                  data-food={i}
                  className={`lunch-food ${flying[i] ? 'is-flying' : ''} ${out.includes(i) ? 'is-away' : ''}`}
                  style={
                    flying[i]
                      ? ({
                          ['--x' as string]: `${flying[i].x}px`,
                          ['--y' as string]: `${flying[i].y}px`,
                        } as CSSProperties)
                      : undefined
                  }
                >
                  <Food id={food} />
                </span>
                {next === i && <Hand className="lunch-points" />}
              </button>
            ))}
          </div>
        </Kitchen>
        <div className="lunch-table is-jar">
          <div className="lunch-jar" ref={jar}>
            <svg viewBox="0 0 120 130" aria-hidden="true">
              <path d="M22 30H98Q108 44 108 62V108Q108 124 92 124H28Q12 124 12 108V62Q12 44 22 30Z" fill="#d6ecfa" />
              <path
                d="M22 30H98Q108 44 108 62V108Q108 124 92 124H28Q12 124 12 108V62Q12 44 22 30Z"
                fill="none"
                stroke="#9cc6e2"
                strokeWidth={4}
              />
              <rect x={18} y={8} width={84} height={22} rx={8} fill="#f3a63a" />
              <path d="M18 20H102V22Q102 30 94 30H26Q18 30 18 22Z" fill="#cf821a" />
              <path d="M24 52V96" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            </svg>
            <span className="lunch-kept">
              {out.map((i) => (
                <Food key={i} id={foods[i]} />
              ))}
            </span>
            <svg viewBox="0 0 100 100" className="lunch-star" aria-hidden="true">
              <path d={STAR} fill="#ffcf33" stroke="#e7a91f" strokeWidth={5} strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </main>
    </div>
  )
}
