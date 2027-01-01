/** One tap is the answer: which note it is, what is cheaper, how much it is altogether, whether the money is enough. */
import { Fragment, useState, type ReactNode } from 'react'
import { aboutGood, gladSay, SAYS, written, type Money } from '../../data/warung'
import { TELLS, whyNot } from '../../games/warung'
import { sfx, unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Amount, Beads } from './Amount'
import { against } from './beads'
import { GoodArt } from './GoodArt'
import { MoneyArt } from './MoneyArt'
import { noises } from './noises'
import { Nod } from './People'
import { Flown } from './Piece'
import { spotOf, type Spot } from './spot'
import { Shop } from './Shop'
import { CashBox, Cross, Tick } from './Things'
import { useShop, type ShopJobProps } from './useShop'

const note = (amount: number) => `n${amount}` as Money
/** The other answers wait so long after a wrong one. */
const NAP_MS = 1500

export function ChooseJob({ task, hour, ...round }: ShopJobProps) {
  const { kind, guest, wares, choices, answer, purse, paid } = task
  const [solved, setSolved] = useState(false)
  const [given, setGiven] = useState(false)
  /** Where the note came from that goes into the cash box. */
  const [from, setFrom] = useState<Spot | null>(null)
  const [shaken, setShaken] = useState({ at: -1, n: 0 })
  const [beads, setBeads] = useState(false)
  const [nap, setNap] = useState(false)

  const shop = useShop(task, round, () => showHow())

  /** Done together: the hand points at it, and the beads show why. */
  function showHow() {
    setBeads(true)
    setNap(false)
    void shop.twinkle(TELLS.together).then((through) => {
      if (through) void shop.twinkle(kind === 'both' ? TELLS.count : task.say)
    })
  }

  const right = async (spot: Spot) => {
    setSolved(true)
    shop.settle()
    setFrom(spot)
    if (kind === 'find') noises.paper()
    else sfx.chime(2)
    await shop.tell([
      kind === 'enough' ? (answer === 0 ? SAYS.cukup : SAYS.tidakCukup) : hour % 2 ? SAYS.pintar : SAYS.betul,
    ])
    if (!shop.alive()) return
    if (kind === 'find') noises.bell()
    setGiven(true)
    // There is not enough money for it, and nobody goes home with nothing.
    if (kind === 'enough' && answer === 1) await shop.tell([SAYS.permen])
    if (kind !== 'find') {
      const good =
        kind === 'compare' ? wares[answer].good : kind === 'enough' && answer === 1 ? 'permen' : wares[0].good
      await shop.tell([gladSay(guest, good)])
    }
    if (shop.alive()) shop.cheer()
  }

  const choose = (at: number, spot: Spot) => {
    unlockAudio()
    if (nap || !shop.ready()) return void sfx.tap()
    if (at === answer) return void right(spot)
    setShaken(({ n }) => ({ at, n: n + 1 }))
    if (shop.job.now.current.coaching) return void sfx.tap()
    const { says, tells } = whyNot(task, at)
    if (kind !== 'find') setBeads(true)
    setNap(true)
    shop.job.later(() => setNap(false), NAP_MS)
    void shop.wrong([says], tells)
  }

  const pointed = shop.job.coaching && !solved ? answer : -1
  /** One of the things to choose from. */
  const option = (at: number, name: string, label: string, inner: ReactNode) => (
    <button
      key={shaken.at === at ? `${at}-${shaken.n}` : at}
      className={`warung-option ${name} ${shaken.at === at ? 'shake' : ''} ${solved ? (at === answer ? 'right' : 'rest') : ''}`}
      onClick={(e) => choose(at, spotOf(e.currentTarget.querySelector('.warung-art') ?? e.currentTarget))}
      aria-label={label}
    >
      {inner}
      {pointed === at && <Hand className="warung-pointer" />}
    </button>
  )

  const price = wares[0]?.price ?? 0
  return (
    <div className="screen warung">
      <TopBar {...shop.bar} prompt={task.text} />
      <main
        className={`warung-room is-choose is-${kind} ${shop.asleep || nap ? 'asleep' : ''} ${solved ? 'solved' : ''}`}
      >
        <Shop
          guest={guest}
          mood={shop.mood}
          line={shop.line}
          talking={shop.talking}
          onHear={shop.hear}
          wares={
            kind === 'compare'
              ? solved
                ? [wares[answer]]
                : []
              : kind === 'enough' && answer === 1 && given
                ? [{ good: 'permen', price: 0 }]
                : wares
          }
          given={given}
          hour={hour}
        >
          {kind === 'find' ? (
            <span className={`warung-cash ${given ? 'shut' : ''}`}>
              <CashBox part="back" />
              {solved && <Flown money={note(choices[answer])} from={from} />}
              <CashBox part="front" />
            </span>
          ) : undefined}
        </Shop>
        <section className={`warung-answers of-${Math.max(choices.length, kind === 'compare' ? wares.length : 0)}`}>
          {kind === 'find' &&
            choices.map((amount, at) =>
              option(at, 'as-note', `Note ${written(amount)}`, <MoneyArt money={note(amount)} />),
            )}
          {kind === 'compare' &&
            wares.map(({ good, price: costs }, at) =>
              option(
                at,
                'as-good',
                `${aboutGood(good).means}, ${written(costs)}`,
                <>
                  <GoodArt good={good} />
                  <span className="warung-tag">
                    <Amount of={costs} />
                  </span>
                  {beads && <Beads runs={[{ as: 'full', amount: costs }]} />}
                </>,
              ),
            )}
          {kind === 'both' && (
            <>
              <div className="warung-bill">
                {wares.map(({ good, price: costs }, i) => (
                  <Fragment key={good}>
                    <GoodArt good={good} />
                    <Amount of={costs} />
                    {beads && <Beads runs={[{ as: i === 0 ? 'full' : 'price', amount: costs }]} />}
                  </Fragment>
                ))}
                <hr />
                {solved ? <Amount of={choices[answer]} /> : <b className="warung-amount">?</b>}
              </div>
              <div className="warung-options">
                {choices.map((amount, at) => option(at, 'as-tag', written(amount), <Amount of={amount} />))}
              </div>
            </>
          )}
          {kind === 'enough' && (
            <>
              <div className="warung-have">
                <span className="warung-notes">
                  {purse.map((money, i) => (
                    <span key={i} className="warung-mine">
                      <MoneyArt money={money} />
                    </span>
                  ))}
                </span>
                {beads && <Beads runs={against(paid, price)} />}
              </div>
              {option(0, 'as-sign yes', 'Cukup, it is enough', <Sign yes nod={solved && answer === 0} />)}
              {option(1, 'as-sign no', 'Tidak cukup, it is not enough', <Sign nod={solved && answer === 1} />)}
            </>
          )}
        </section>
      </main>
    </div>
  )
}

/** A face that nods with a tick, or one that shakes its head with a cross. */
function Sign({ yes = false, nod }: { yes?: boolean; nod: boolean }) {
  return (
    <>
      <Nod yes={yes} moves={nod} />
      <span className="warung-word">
        {yes ? <Tick /> : <Cross />}
        {yes ? 'Cukup' : 'Tidak cukup'}
      </span>
    </>
  )
}
