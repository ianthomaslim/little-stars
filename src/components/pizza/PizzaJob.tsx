/**
 * One guest. They say what they would like, or hand over a written order, and she makes it: she picks the pizza that is
 * cut fairly, puts something on a half or on three quarters of it, or says how much there is. Then they eat it up.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { emojiUrl } from '../../data/emoji'
import {
  cardSay,
  checkPizza,
  eachSay,
  nextStep,
  SIGNS,
  TELLS,
  writtenSay,
  type PizzaTask,
  type Plate,
  type Topping,
} from '../../games/pizza'
import { fairCuts, pieceSpot, piecesOf } from '../../games/pizzacuts'
import { useAlive } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Hand } from '../Hand'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { PizzaArt } from './PizzaArt'

/** The pieces are pulled apart, and then it is eaten: piece by piece. */
const EAT_MS = 1700
const BITE_MS = 420
/** One thing after the other goes on the pizza when it is shown. */
const DEAL_MS = 330

type Props = JobProps & { task: PizzaTask }

export function PizzaJob({ task, ...round }: Props) {
  const { kind, slices, pizzas, tray, many, cards, answer, wishes } = task
  const cuts = kind === 'fair' ? pizzas[answer] : fairCuts(slices, slices === 2 ? 90 : 0)
  const [plate, setPlate] = useState<Plate>(() => Array.from({ length: slices }, () => null))
  const [holding, setHolding] = useState<Topping | null>(tray.length === 1 ? tray[0] : null)
  const [dealt, setDealt] = useState(0)
  const [apart, setApart] = useState<number | null>(null)
  const [solved, setSolved] = useState(false)
  const [eaten, setEaten] = useState(0)
  const [shaken, setShaken] = useState<{ at: string; n: number } | null>(null)
  /** The choices sleep until the question has been heard. */
  const [awake, setAwake] = useState(kind === 'top')
  const alive = useAlive()
  const s = useRef({ plate, holding, dealt: 0, over: false, shakes: 0, show: 0 })

  const shake = (at: string) => setShaken({ at, n: ++s.current.shakes })
  const key = (at: string) => (shaken?.at === at ? `${at}-${shaken.n}` : at)
  const shakes = (at: string) => (shaken?.at === at ? 'shake' : '')

  /** Done together: for a number of things they are dealt out first, one by one. */
  async function together(say: Say) {
    const now = s.current
    const show = ++now.show
    setAwake(true)
    if (kind === 'fair') {
      setApart(answer)
      void say(slices === 2 ? TELLS.two : TELLS.four, true)
      return
    }
    if (kind === 'left') return void say(writtenSay(task.left), true)
    if (kind === 'top') return void say(TELLS.together, true)
    void say(slices === 2 ? TELLS.dealTwo : TELLS.dealFour, true)
    while (now.dealt < many) {
      await new Promise((resolve) => setTimeout(resolve, DEAL_MS))
      if (!alive() || now.over || show !== now.show) return
      deal()
    }
    await say(eachSay(many / slices), true)
  }

  const job = useJob(
    { key: task.key, say: task.say, guide: task.guide, asked: () => setAwake(true) },
    round,
    (say) => void together(say),
  )

  const done = () => {
    const now = s.current
    now.over = true
    now.show++
    setSolved(true)
    setApart(kind === 'fair' ? answer : null)
    job.enjoy(task.right, EAT_MS + slices * BITE_MS + 500)
    const bites = kind === 'fair' ? piecesOf(cuts).length : kind === 'left' ? task.left : slices
    for (let i = 0; i < bites; i++)
      job.later(
        () => {
          setEaten(i + 1)
          sfx.munch()
        },
        EAT_MS + i * BITE_MS,
      )
  }

  const ready = () => {
    unlockAudio()
    return awake && !s.current.over
  }

  const choosePizza = (at: number) => {
    if (!ready()) return
    if (at === answer) return done()
    shake(`pizza-${at}`)
    if (job.now.current.coaching) return sfx.tap()
    setApart(at)
    void job.slip(slices === 2 ? TELLS.bigger : TELLS.notSame)
    job.later(() => setApart((was) => (was === at && !s.current.over && !job.now.current.coaching ? null : was)), 3600)
  }

  const chooseCard = (at: number) => {
    if (!ready()) return
    if (at === answer) return done()
    shake(`card-${at}`)
    if (job.now.current.coaching) return sfx.tap()
    void job.slip(cardSay(task, at))
  }

  // ------------------------------------------------------------ putting something on it

  const lay = (next: Plate) => {
    s.current.plate = next
    setPlate(next)
  }
  const take = (topping: Topping) => {
    if (!ready() || kind !== 'top') return
    const now = s.current
    if (job.now.current.coaching) {
      const step = nextStep(task, now.plate, now.holding)
      if (typeof step !== 'object' || !('take' in step) || step.take !== topping) return shake(topping)
    }
    now.holding = topping
    setHolding(topping)
    sfx.pop()
    job.wait()
  }
  const slice = (at: number) => {
    if (!ready()) return
    const now = s.current
    if (kind === 'share') return deal()
    if (job.now.current.coaching) {
      const step = nextStep(task, now.plate, now.holding)
      // Which of the empty pieces she takes does not matter.
      const fine =
        typeof step === 'object' &&
        'tap' in step &&
        (step.tap === at || (now.plate[step.tap] === null && !now.plate[at]))
      if (!fine) return sfx.tap()
    }
    if (!now.holding && !now.plate[at]) {
      shake('tray')
      return sfx.tap()
    }
    const same = now.plate[at] === now.holding || !now.holding
    lay(now.plate.map((one, i) => (i === at ? (same ? null : now.holding) : one)))
    if (same) sfx.flip()
    else sfx.pop()
    job.wait()
  }
  const give = () => {
    if (!ready()) return
    const now = s.current
    const wrong = checkPizza(task, now.plate)
    if (!wrong) return done()
    if (job.now.current.coaching) return sfx.tap()
    shake('board')
    void job.slip(wrong)
  }

  /** One of the things goes on the next piece, all the way round. */
  function deal() {
    const now = s.current
    if (now.over || now.dealt >= many) return
    now.dealt++
    setDealt(now.dealt)
    sfx.pop()
  }

  // ------------------------------------------------------------ the picture

  const step = job.coaching && kind === 'top' && !solved ? nextStep(task, plate, holding) : null
  const pointedAt = step && typeof step === 'object' && 'tap' in step ? step.tap : -1
  const counts = Array.from({ length: slices }, (_, i) => Math.floor((dealt + slices - 1 - i) / slices))
  const gone = Array.from({ length: slices }, (_, i) => i < eaten || (kind === 'left' && i >= task.left))
  return (
    <div className="screen pizza">
      <TopBar {...job.bar} prompt={task.text} />
      <main className={`pizza-room is-${kind} ${solved ? 'solved' : ''}`}>
        <section className="pizza-counter">
          <span className={`pizza-guest ${job.mood}`}>
            <img src={emojiUrl(task.guest)} alt={task.guest} draggable={false} />
          </span>
          {kind === 'top' && (
            <button
              className={`pizza-order ${task.written ? 'written' : ''}`}
              onClick={job.bar.onReplay}
              aria-label={task.text}
            >
              {wishes.map(({ topping, quarters }) => (
                <span key={topping}>
                  {task.written && <b>{SIGNS[quarters]}</b>}
                  <img src={emojiUrl(topping)} alt="" draggable={false} />
                </span>
              ))}
            </button>
          )}
          {kind === 'share' && (
            <button
              className={`pizza-bowl ${many > 5 ? '' : 'one'}`}
              style={{ '--row': many > 5 ? Math.ceil(many / 2) : many } as CSSProperties}
              onClick={() => ready() && deal()}
              aria-label="Put one on the pizza"
            >
              {Array.from({ length: many }, (_, i) => (
                <img key={i} className={i < dealt ? 'gone' : ''} src={emojiUrl(tray[0])} alt="" draggable={false} />
              ))}
            </button>
          )}
          {kind === 'fair' &&
            Array.from({ length: slices - 1 }, (_, i) => (
              <span key={i} className={`pizza-guest small ${job.mood}`}>
                <img src={emojiUrl(FRIENDS[i])} alt="" draggable={false} />
              </span>
            ))}
        </section>

        {kind === 'fair' ? (
          <section className={`pizza-choices ${awake ? '' : 'asleep'}`}>
            {pizzas.map((one, i) => (
              <button
                key={key(`pizza-${i}`)}
                className={`pizza-choice ${shakes(`pizza-${i}`)} ${solved && i !== answer ? 'away' : ''}`}
                onClick={() => choosePizza(i)}
                aria-label={`Pizza ${i + 1}`}
              >
                <PizzaArt
                  cuts={one}
                  apart={apart === i ? 12 : 0}
                  baked={solved}
                  gone={solved && i === answer ? piecesOf(one).map((_, k) => k < eaten) : undefined}
                />
                {job.coaching && i === answer && <Hand className="pizza-pointer" />}
              </button>
            ))}
          </section>
        ) : (
          <section key={key('board')} className={`pizza-board ${shakes('board')}`}>
            <span className="pizza-plate">
              <PizzaArt
                cuts={cuts}
                tops={kind === 'share' ? Array.from({ length: slices }, () => tray[0]) : plate}
                counts={kind === 'share' ? counts : undefined}
                gone={gone}
                apart={solved ? 9 : 0}
                baked={solved}
                onSlice={kind === 'left' ? undefined : slice}
                pointed={pointedAt}
              />
              {pointedAt >= 0 && (
                <span className="pizza-at" style={pieceSpot(cuts, pointedAt)}>
                  <Hand className="pizza-pointer" />
                </span>
              )}
            </span>
          </section>
        )}

        {kind === 'top' && (
          <section key={key('tray')} className={`pizza-tray ${shakes('tray')}`}>
            {tray.map((topping) => (
              <button
                key={key(topping)}
                className={`pizza-topping ${holding === topping ? 'on' : ''} ${shakes(topping)}`}
                onClick={() => take(topping)}
                aria-label={topping}
                aria-pressed={holding === topping}
              >
                <img src={emojiUrl(topping)} alt="" draggable={false} />
                {step && typeof step === 'object' && 'take' in step && step.take === topping && (
                  <Hand className="pizza-pointer" />
                )}
              </button>
            ))}
            <button
              className={`pizza-give ${plate.some(Boolean) ? '' : 'empty'}`}
              onClick={give}
              aria-label="Give the pizza"
            >
              <Icon name="check" />
              {step === 'give' && <Hand className="pizza-pointer" />}
            </button>
          </section>
        )}
        {(kind === 'left' || kind === 'share') && (
          <section className={`pizza-cards ${awake ? '' : 'asleep'}`}>
            {cards.map((card, i) => (
              <button
                key={key(`card-${i}`)}
                className={`pizza-card ${shakes(`card-${i}`)} ${solved && i === answer ? 'right' : ''}`}
                onClick={() => chooseCard(i)}
              >
                {card}
                {job.coaching && i === answer && (kind === 'left' || dealt >= many) && (
                  <Hand className="pizza-pointer" />
                )}
              </button>
            ))}
          </section>
        )}
      </main>
    </div>
  )
}

/** They share the pizza with the guest. */
const FRIENDS = ['hamster', 'koala', 'hedgehog'] as const
