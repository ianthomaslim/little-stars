/** She reads a shopping list in Bahasa, puts everything that is on it into the basket, and pays for it. */
import { useRef, useState } from 'react'
import { aboutGood, capital, gladSay, nameSay, SAYS, written } from '../../data/warung'
import { listPay, TELLS, whyNot } from '../../games/warung'
import { sfx, unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Amount } from './Amount'
import { GoodArt } from './GoodArt'
import { noises } from './noises'
import { Shop } from './Shop'
import { Till } from './Till'
import { Basket, Tick } from './Things'
import { usePay } from './usePay'
import { useShop, type ShopJobProps } from './useShop'

export function ListJob({ task, hour, ...round }: ShopJobProps) {
  const { guest, wares, list, due, purse } = task
  /** What is in the basket, by its place on the stall. */
  const [basket, setBasket] = useState<number[]>([])
  const [paying, setPaying] = useState(false)
  const [given, setGiven] = useState(false)
  const [shaken, setShaken] = useState({ at: -1, n: 0 })
  const now = useRef({ basket: [] as number[], paying: false })

  const left = (had: readonly number[]) => list.filter((good) => !had.some((at) => wares[at].good === good))

  const shop = useShop(task, round, () => showHow())

  /** Done together: the next thing on the list, or the paying. */
  function showHow() {
    if (now.current.paying) return void pay.coach(TELLS.payTogether)
    const next = left(now.current.basket)[0]
    void shop.twinkle(TELLS.together).then((through) => {
      if (through && !now.current.paying) void shop.tell([nameSay(next)])
    })
  }

  const bought = async () => {
    shop.settle()
    await shop.tell([SAYS.pas])
    if (!shop.alive()) return
    setGiven(true)
    await shop.tell([gladSay(guest, list[0])])
    if (shop.alive()) shop.cheer()
  }
  const pay = usePay(shop, { due, purse, onPaid: () => void bought() })

  const choose = async (at: number) => {
    unlockAudio()
    const s = now.current
    const { good } = wares[at]
    if (!shop.ready() || s.paying) return void sfx.tap()
    if (s.basket.includes(at)) {
      sfx.tap()
      return
    }
    const wanted = left(s.basket)
    if (shop.job.now.current.coaching && good !== wanted[0]) return void sfx.tap()
    if (!wanted.includes(good)) {
      setShaken(({ n }) => ({ at, n: n + 1 }))
      const { says, tells } = whyNot(task, at)
      void shop.wrong([says], tells)
      return
    }
    s.basket = [...s.basket, at]
    setBasket(s.basket)
    sfx.pop()
    noises.rustle()
    const rest = left(s.basket)
    if (rest.length > 0) {
      shop.job.wait()
      const through = await shop.tell([nameSay(good)])
      if (through && shop.job.now.current.coaching && s.basket.length < list.length)
        void shop.tell([nameSay(left(s.basket)[0])])
      return
    }
    // All of it is there: what it costs together, and then the money.
    s.paying = true
    const { says, tells } = listPay(task)
    shop.hold('happy')
    await shop.tell([nameSay(good)])
    if (!shop.alive()) return
    setPaying(true)
    shop.goOn([says], tells)
    const { firstTime } = shop.job.now.current
    if (!firstTime) shop.job.wait()
    const through = await shop.tell([says])
    if (!shop.alive()) return
    // The very first time the paying is shown as well.
    if (firstTime) shop.job.bar.onShowMe()
    else if (through && !shop.job.now.current.coaching) void shop.twinkle(tells)
  }

  const wanted = left(basket)
  const pointed = shop.job.coaching && !paying ? wanted[0] : null
  return (
    <div className="screen warung">
      <TopBar {...shop.bar} prompt={paying ? `Pay ${written(due)}` : task.text} />
      <main className={`warung-room ${paying ? 'is-pay' : 'is-choose'} is-list ${shop.asleep ? 'asleep' : ''}`}>
        <Shop
          guest={guest}
          mood={shop.mood}
          line={shop.line}
          talking={shop.talking}
          onHear={shop.hear}
          given={given}
          hour={hour}
        >
          <span className="warung-ware is-basket">
            <Basket>
              {basket.map((at) => (
                <span key={at} className="warung-in">
                  <GoodArt good={wares[at].good} />
                </span>
              ))}
            </Basket>
            {paying && (
              <span className="warung-tag">
                <Amount of={due} />
              </span>
            )}
          </span>
        </Shop>
        {paying ? (
          <Till pay={pay} />
        ) : (
          <section className="warung-stall">
            <div className={`warung-list of-${list.length}`}>
              {list.map((good) => {
                const had = !wanted.includes(good)
                return (
                  <button
                    key={good}
                    className={`warung-line ${had ? 'had' : ''} ${pointed === good ? 'now' : ''}`}
                    // The word is read to her, which is a help.
                    onClick={() => {
                      if (!shop.ready()) return void sfx.tap()
                      if (!had) shop.job.helped()
                      shop.job.wait()
                      void shop.tell([nameSay(good)])
                    }}
                    aria-label={aboutGood(good).kata}
                  >
                    <span className="warung-box">{had && <Tick />}</span>
                    {aboutGood(good).kata}
                  </button>
                )
              })}
            </div>
            <div className="warung-goods">
              {wares.map(({ good, price }, at) => (
                <button
                  key={shaken.at === at ? `${good}-${shaken.n}` : good}
                  className={`warung-option as-good ${shaken.at === at ? 'shake' : ''} ${basket.includes(at) ? 'gone' : ''}`}
                  onClick={() => void choose(at)}
                  aria-label={capital(aboutGood(good).means)}
                >
                  <GoodArt good={good} />
                  <span className="warung-tag">
                    <Amount of={price} />
                  </span>
                  {pointed === good && <Hand className="warung-pointer" />}
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
