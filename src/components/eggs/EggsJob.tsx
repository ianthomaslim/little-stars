/** One thing to do on the egg farm: fill a box, say how many there are, or pack what somebody wants. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { BOX, countOf, EGGS_SAYS, isSo, lotOf, MOST, type EggsTask } from '../../games/eggs'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Barn } from './Barn'
import { Box, Egg } from './EggArt'
import { Stock } from './Stock'

const SHAKE_MS = 700
/** So long between two eggs when they go by themselves. */
const EGG_MS = 300

type Props = JobProps & { task: EggsTask }
type Table = {
  tens: number
  open: number | null
  ones: number
  taken: readonly number[]
  /** So many the buyer has got. */
  given: number
}

export function EggsJob({ task, ...round }: Props) {
  const { kind, lot, after, cards, right, want = 0, buyer, inBox = null, lots = [] } = task
  const filling = kind === 'fill' || kind === 'make'
  const packing = kind === 'order' || kind === 'send'
  const later = useLater()
  const [table, setTable] = useState<Table>({ ...lot, open: inBox, taken: [], given: 0 })
  const [wrong, setWrong] = useState<number | null>(null)
  const s = useRef(table)
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, bar } = useJob(
    { ...task, say: task.text },
    round,
    (say) => void say(task.show, true),
  )
  const put = (next: Partial<Table>) => {
    s.current = { ...s.current, ...next }
    setTable(s.current)
  }
  const happy = mood === 'happy'
  const most = { tens: Math.max(...lots.map(({ tens }) => tens)), ones: Math.max(...lots.map(({ ones }) => ones)) }

  const cheer = () => enjoy(`${yes(Math.random)} ${task.done}`)
  const shake = (n: number) => {
    setWrong(n)
    later(() => setWrong((was) => (was === n ? null : was)), SHAKE_MS)
  }

  /** The place of the next egg that goes by itself. */
  const nextOne = () => {
    const { ones, taken } = s.current
    return Array.from({ length: ones }, (_, i) => i).findLast((i) => !taken.includes(i))
  }
  /** One more egg goes into the open box. */
  const fill = (place = nextOne()) => {
    const { open, taken } = s.current
    if (open === null || open >= BOX || place === undefined || taken.includes(place)) return
    sfx.plop()
    put({ open: open + 1, taken: [...taken, place] })
  }
  /** The buyer takes one: a single egg, or one out of the box, which is opened for it. */
  const give = (place = nextOne()) => {
    const { tens, open, taken, given } = s.current
    if (given >= want) return
    sfx.pop()
    if (place !== undefined) put({ taken: [...taken, place], given: given + 1 })
    else if (open !== null) put({ open: open - 1, given: given + 1 })
    else put({ tens: tens - 1, open: BOX - 1, given: given + 1 })
  }

  /** The table shows that it is right. */
  const proof = () => {
    if (kind === 'make' && s.current.open !== BOX) {
      fill()
      return void later(proof, EGG_MS)
    }
    if (kind === 'sell' && s.current.given < want) {
      give()
      return void later(proof, EGG_MS + 80)
    }
    if (kind === 'change' && after) {
      sfx.hop(4)
      put({ ...after, taken: [] })
      return void later(cheer, 500)
    }
    later(cheer, 250)
  }

  const choose = (n: number) => {
    if (now.current.busy || (kind === 'fill' && s.current.open !== BOX)) return
    if (n !== right) {
      if (now.current.coaching) return void sfx.tap()
      shake(n)
      return void slip(task.why[n] ?? task.why[0])
    }
    settle()
    sfx.pop()
    proof()
  }

  const onEgg = (place?: number) => {
    if (now.current.busy) return
    rest()
    if (kind === 'sell') {
      give(place)
      return wait()
    }
    if (packing) return back('ones')
    if (s.current.open === BOX) {
      sfx.tap()
      return wait()
    }
    fill(place)
    const { open } = s.current
    if (open === BOX) {
      sfx.chime(4)
      void say(kind === 'fill' ? `${EGGS_SAYS.full} ${EGGS_SAYS.how}` : EGGS_SAYS.full, true)
    } else void say(String(open), true)
    wait()
  }
  const onBox = () => {
    if (now.current.busy) return
    if (packing) return back('tens')
    // The single eggs go first, or else nobody sees why the box has to be opened.
    onEgg()
  }

  // ------------------------------------------------------------------ packing what somebody wants
  const wants = lotOf(want)
  const step = !packing
    ? null
    : table.tens > wants.tens
      ? 'box-back'
      : table.tens < wants.tens
        ? 'box'
        : table.ones > wants.ones
          ? 'egg-back'
          : table.ones < wants.ones
            ? 'egg'
            : 'ready'
  /** While it is done together only the next step works. */
  const isNext = (what: NonNullable<typeof step>): boolean => {
    if (now.current.busy) return false
    if (!now.current.coaching || what === step) return true
    sfx.tap()
    return false
  }
  function back(what: 'tens' | 'ones') {
    if (!isNext(what === 'tens' ? 'box-back' : 'egg-back') || s.current[what] === 0) return
    rest()
    sfx.pop()
    put({ [what]: s.current[what] - 1 })
    wait()
  }
  const add = (what: 'tens' | 'ones') => {
    if (!isNext(what === 'tens' ? 'box' : 'egg')) return
    if (s.current[what] >= MOST[what]) return void sfx.tap()
    rest()
    if (what === 'tens') sfx.thump(0.3)
    else sfx.plop()
    put({ [what]: s.current[what] + 1 })
    wait()
  }
  const ready = () => {
    if (!isNext('ready')) return
    const n = countOf(s.current)
    if (n === want) {
      settle()
      sfx.ding()
      return void later(cheer, 250)
    }
    shake(-1)
    void slip(`${n ? `${isSo(n)} ` : ''}${n < want ? EGGS_SAYS.few : EGGS_SAYS.many}`)
  }

  const asleep = kind === 'fill' && table.open !== BOX
  const points = coaching && (kind === 'fill' ? asleep : kind === 'make' ? table.open !== BOX : false)
  const giving = coaching && kind === 'sell' && table.given < want
  const pointed = (() => {
    if (step === 'box-back') return coaching ? 'box' : null
    if (step === 'egg-back') return coaching ? 'egg' : null
    if (points) return 'egg'
    if (giving) return nextLoose(table) ? 'egg' : 'box'
    return null
  })()
  const shown =
    happy ||
    kind === 'change' ||
    (coaching && (kind === 'teen' || kind === 'tens' || kind === 'read' || kind === 'more'))
  const digits = shown && kind !== 'fill' && kind !== 'make' && kind !== 'sell'

  return (
    <div className={`screen egg-farm of-${kind}`}>
      <TopBar prompt={task.text} {...bar} />
      <main className="egg-main">
        <Barn
          cracks={round.index + (happy ? 1 : 0)}
          glad={happy}
          buyer={buyer}
          want={buyer ? want : undefined}
          basket={kind === 'sell' ? <Basket many={table.given} /> : undefined}
        >
          {kind === 'more' ? (
            <div className="egg-choice">
              {lots.map((one, i) => (
                <button
                  key={i}
                  className={`egg-shelf ${happy && i === right ? 'is-right' : ''} ${wrong === i ? 'is-wrong' : ''}`}
                  aria-label={`${cards[i]} eggs`}
                  onClick={() => {
                    unlockAudio()
                    choose(i)
                  }}
                >
                  <Stock {...one} like={most} digits={digits} />
                  {coaching && i === right && <Hand className="egg-points" />}
                </button>
              ))}
            </div>
          ) : (
            <Stock
              tens={table.tens + (filling && table.open === BOX ? 1 : 0)}
              open={filling && table.open === BOX ? null : table.open}
              ones={table.ones}
              taken={table.taken}
              stacked={filling || kind === 'sell'}
              digits={digits}
              pointed={pointed}
              onBox={filling || packing || kind === 'sell' ? onBox : undefined}
              onEgg={filling || packing || kind === 'sell' ? onEgg : undefined}
              boxLabel={packing ? 'Take a box back' : 'The box'}
              eggLabel={packing ? 'Take an egg back' : 'An egg'}
            />
          )}
        </Barn>
        {packing && (
          <div className="egg-supply">
            <button className="egg-more" aria-label="A box of ten" onClick={() => (unlockAudio(), add('tens'))}>
              <span className="egg-box">
                <Box have={BOX} />
                <b className="egg-ten">{BOX}</b>
              </span>
              {coaching && step === 'box' && <Hand className="egg-points" />}
            </button>
            <button className="egg-more" aria-label="One egg" onClick={() => (unlockAudio(), add('ones'))}>
              <Egg tone={1} />
              {coaching && step === 'egg' && <Hand className="egg-points" />}
            </button>
            <button
              className={`egg-ready ${wrong === -1 ? 'is-wrong' : ''}`}
              aria-label="Ready"
              onClick={() => (unlockAudio(), ready())}
            >
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path
                  d="M8 21L17 30L33 11"
                  fill="none"
                  stroke="#fff"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {coaching && step === 'ready' && <Hand className="egg-points" />}
            </button>
          </div>
        )}
        {!packing && kind !== 'more' && (
          <div className={`egg-cards ${asleep ? 'are-asleep' : ''}`}>
            {cards.map((card, i) => (
              <button
                key={card}
                className={`egg-card ${happy && i === right ? 'is-right' : ''} ${wrong === i ? 'is-wrong' : ''}`}
                aria-disabled={asleep}
                onClick={() => {
                  unlockAudio()
                  choose(i)
                }}
              >
                <b>{card}</b>
                {coaching && !points && !giving && i === right && <Hand className="egg-points" />}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

const nextLoose = ({ ones, taken }: Table): boolean => taken.length < ones

/** What the buyer has got already. */
const Basket = ({ many }: { many: number }) => (
  <span className="egg-basket">
    {Array.from({ length: many }, (_, i) => (
      <Egg key={i} tone={i * 2} />
    ))}
  </span>
)
