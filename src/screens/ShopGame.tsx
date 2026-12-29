/**
 * Star Shop: the fox sells a toy at a price, and she pays it exactly. She
 * taps coins in her purse to put them on the tray, taps one on the tray to
 * take it back, and taps the green button when the tray is ready. Only then
 * does the fox count it: the game never stops her at the right amount.
 *
 * On the later levels she is the shopkeeper: she counts what a customer pays,
 * finds what the money is enough for, and gives change.
 *
 * What is not right is explained ("That is 12. It costs 13.") and can
 * be put right. After two tries, or with "show me", they do it together.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { checkPay, countedOn, makeSales, total, type Coin, type Sale } from '../games/shop'
import { yes } from '../games/phrases'
import { useAlive } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useNap } from '../lib/talk'
import { useJob, useJobs, type JobProps, type Say } from '../lib/task'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** One coin: in the purse, or on the tray (`on` is when it was put there). */
type Piece = { id: number; coin: Coin; on: number | null }

/** Each kind of job in the shop is done together the first time. */
const GUIDES: Record<Sale['kind'], string> = {
  pay: 'shop',
  both: 'shop-both',
  count: 'shop-count',
  enough: 'shop-enough',
  change: 'shop-change',
}

export function CoinFace({ coin }: { coin: Coin }) {
  return (
    <span className={`coin coin-${coin}`}>
      <b>{coin}</b>
    </span>
  )
}

export function ShopGame({ onFinish, onHome }: Props) {
  const [round] = useState<Sale[]>(() => makeSales(getState().games.shop.level, Math.random, itemWeight))
  const jobs = useJobs(round.length, onHome, onFinish)
  const sale = round[jobs.index]
  const Counter = sale.kind === 'count' || sale.kind === 'enough' ? CountMoney : PayMoney
  return <Counter key={jobs.index} sale={sale} round={round} {...jobs} />
}

type SaleProps = JobProps & { sale: Sale; round: Sale[] }

/** What has been bought, or sold, so far. */
function Bag({ round, count }: { round: Sale[]; count: number }) {
  return (
    <div className="shop-bag" role="img" aria-label={`${count} of ${round.length}`}>
      {round.map((s, i) => (
        <span key={i} className={i < count ? 'in' : ''}>
          {i < count && <img src={emojiUrl(s.item)} alt="" draggable={false} />}
        </span>
      ))}
    </div>
  )
}

/** Ten places, some of them gone for the price: what is left of 10 is the change. */
function TenFrame({ gone }: { gone: number }) {
  return (
    <span className="shop-ten" role="img" aria-label={`${gone} of 10`}>
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className={i < gone ? 'gone' : ''} />
      ))}
    </span>
  )
}

/** Putting coins on the tray: the price, two prices together, or the change. */
function PayMoney({ sale, round, ...jobs }: SaleProps) {
  const [pieces, setPieces] = useState<Piece[]>(() => sale.purse.map((coin, id) => ({ id, coin, on: null })))
  /** After a wrong try there is more to see: the two prices as a sum, or what is left of ten. */
  const [helped, setHelped] = useState(false)
  const at = useRef({ pieces, puts: 0 })

  const keep = (next: Piece[]) => {
    at.current.pieces = next
    setPieces(next)
  }
  const onTray = () => at.current.pieces.filter((p) => p.on !== null)

  /** What paying together still needs: the next coin of the shortest way to pay, or nothing when it is all there. */
  const needed = (on: Piece[]): Coin | null => {
    const left = [...sale.best]
    for (const piece of on) {
      const i = left.indexOf(piece.coin)
      if (i >= 0) left.splice(i, 1)
    }
    return left[0] ?? null
  }

  const { now, mood, coaching, say, wait, enjoy, slip, bar } = useJob(
    { ...sale, guide: GUIDES[sale.kind] },
    jobs,
    (say) => {
      setHelped(true)
      keep(at.current.pieces.map((p) => ({ ...p, on: null })))
      void say(sale.together, true)
    },
  )

  const put = (piece: Piece) => {
    const s = now.current
    if (s.busy || piece.on !== null) return
    unlockAudio()
    if (s.coaching && needed(onTray()) !== piece.coin) return
    keep(at.current.pieces.map((p) => (p.id === piece.id ? { ...p, on: ++at.current.puts } : p)))
    sfx.pop()
    const sum = total(onTray().map((p) => p.coin))
    if (s.coaching && needed(onTray()) === null) {
      void say(`${sum}. Now tap the green button${sale.kind === 'change' ? '' : ' to pay'}.`, true)
      return
    }
    // The smaller prices are counted on aloud; later only the coin is named, and the adding is hers.
    void speak(String(s.coaching || sale.countAloud ? sum : piece.coin))
    if (!s.coaching) wait()
  }

  const takeBack = (piece: Piece) => {
    const s = now.current
    if (s.busy || s.coaching || piece.on === null) return
    unlockAudio()
    keep(at.current.pieces.map((p) => (p.id === piece.id ? { ...p, on: null } : p)))
    sfx.tap()
    if (sale.countAloud) void speak(String(total(onTray().map((p) => p.coin))))
    wait()
  }

  const pay = () => {
    const s = now.current
    if (s.busy) return
    unlockAudio()
    if (s.coaching && needed(onTray()) !== null) return
    const tray = onTray().map((p) => p.coin)
    if (tray.length === 0) {
      void say(`The tray is empty. ${sale.say}`, true)
      wait()
      return
    }
    const result = checkPay(sale, tray)
    if (result.ok) {
      setHelped(true)
      enjoy(result.say, 2400)
      return
    }
    setHelped(true)
    void slip(result.say)
  }

  const tray = pieces.filter((p) => p.on !== null).sort((a, b) => b.coin - a.coin || (a.on ?? 0) - (b.on ?? 0))
  // While paying together the hand rests on the next coin to tap.
  const want = coaching ? needed(tray) : null
  const pointed = want === null ? null : (pieces.find((p) => p.on === null && p.coin === want)?.id ?? null)
  const pointPay = coaching && want === null
  const happy = mood === 'happy'
  const prices = sale.tags.map((tag) => tag.price)

  return (
    <div className="screen shop">
      <TopBar prompt={sale.text} {...bar} />
      <main className="shop-body">
        <section className={`shop-counter of-${sale.tags.length}`}>
          <div className="shop-who">
            <img className={`shop-keeper ${mood}`} src={emojiUrl(sale.customer ?? 'fox')} alt="" draggable={false} />
            {sale.paid && (
              <span className="shop-paid">
                <CoinFace coin={sale.paid} />
              </span>
            )}
          </div>
          {sale.tags.map((tag, i) => (
            <button key={i} className="shop-item" onClick={bar.onReplay} aria-label={sale.text}>
              <img className={happy ? 'sold' : ''} src={emojiUrl(tag.item)} alt="" draggable={false} />
              <span className="shop-price">{tag.price}</span>
            </button>
          ))}
          <Bag round={round} count={jobs.index + (happy ? 1 : 0)} />
        </section>
        <section className="shop-pay">
          <div className="shop-tray" role="group" aria-label="The tray">
            {tray.length === 0 && <span className="shop-empty">Put the coins here</span>}
            {tray.map((piece) => (
              <button
                key={piece.id}
                className="coin-btn on-tray"
                onClick={() => takeBack(piece)}
                aria-label={`Take back a ${piece.coin} coin`}
              >
                <CoinFace coin={piece.coin} />
              </button>
            ))}
            {helped && sale.kind === 'both' && (
              <b className="shop-sum">
                {prices.join(' + ')} = {happy || coaching ? sale.price : '?'}
              </b>
            )}
            {helped && sale.kind === 'change' && <TenFrame gone={prices[0]} />}
          </div>
          <button className={`feed-give ${pointPay ? 'pointed' : ''}`} onClick={pay} aria-label="Pay">
            <Icon name="check" />
            {pointPay && <Hand className="feed-hand" />}
          </button>
        </section>
        <section className="shop-purse" role="group" aria-label="Your purse">
          {pieces.map((piece) =>
            piece.on === null ? (
              <button
                key={piece.id}
                className="coin-btn"
                onClick={() => put(piece)}
                aria-label={`Pay with a ${piece.coin} coin`}
              >
                <CoinFace coin={piece.coin} />
                {pointed === piece.id && <Hand className="feed-hand" />}
              </button>
            ) : (
              <span key={piece.id} className="coin-btn gap" />
            ),
          )}
        </section>
      </main>
    </div>
  )
}

/** What a toy costs, and whether the customer has enough for it. */
const priceSay = (sale: Sale, { item, price }: { item?: EmojiId; price: number }): string =>
  `The ${emojiName(item!)} costs ${price}. The ${emojiName(sale.customer!)} has ${sale.price}: ${price > sale.price ? 'not enough' : 'enough'}.`

/** A customer's money is on the tray: how much is it, or what is it enough for? */
function CountMoney({ sale, round, ...jobs }: SaleProps) {
  const toys = sale.kind === 'enough'
  /** The coins laid out from the biggest, which is how to count them. */
  const [sorted, setSorted] = useState(false)
  /** How many coins have been counted, with the total so far on each. */
  const [counted, setCounted] = useState(0)
  /** The answer lights up, with a hand on it. */
  const [shown, setShown] = useState(false)
  const [shaken, setShaken] = useState<{ at: number; k: number } | null>(null)
  const { asleep, dozing, sleep, wake } = useNap()
  const alive = useAlive()
  const counting = useRef(0)
  const sums = countedOn(sale.best)
  const answers: { price: number; item?: EmojiId }[] = toys ? sale.tags : sale.numbers.map((price) => ({ price }))
  const right = answers.findIndex((a) => (toys ? a.price > sale.price === sale.dear : a.price === sale.price))

  /** Counts on from the biggest coin, then points at the answer. */
  const countUp = (say: Say) => {
    const mine = ++counting.current
    // Tapping the speaker cuts a number short, but the counting goes on; tapping "show me" starts it afresh.
    const going = () => alive() && counting.current === mine
    const next = (n: number) => {
      setCounted(n)
      sfx.tap()
      void say(String(sums[n - 1]), true).then(() => {
        if (!going()) return
        if (n < sums.length) {
          next(n + 1)
          return
        }
        setShown(true)
        wake()
        const answer = answers[right]
        void say(
          toys
            ? sale.dear
              ? `${priceSay(sale, answer)} Tap the ${emojiName(answer.item!)}.`
              : `The ${emojiName(answer.item!)} costs ${answer.price}. ${sale.price} is enough: tap the ${emojiName(answer.item!)}.`
            : `That makes ${sale.price}. Tap ${sale.price}.`,
          true,
        )
      })
    }
    next(1)
  }

  const { now, mood, enjoy, slip, bar } = useJob(
    { ...sale, guide: GUIDES[sale.kind], asked: () => wake() },
    jobs,
    (say) => {
      sleep(Infinity)
      setShown(false)
      setSorted(true)
      setCounted(0)
      const mine = ++counting.current
      void say(sale.together, true).then(() => alive() && counting.current === mine && countUp(say))
    },
  )

  const choose = (i: number) => {
    const s = now.current
    if (s.busy || dozing()) return
    unlockAudio()
    if (i === right) {
      setShown(false)
      setSorted(true)
      setCounted(sums.length)
      const thing = answers[i].item
      enjoy(
        toys
          ? `${yes(Math.random)} ${sale.dear ? priceSay(sale, answers[i]) : `${sale.price} is enough for the ${emojiName(thing!)}.`}`
          : `${yes(Math.random)} ${sums.join(', ')}.`,
      )
      return
    }
    if (s.coaching) return
    setShaken({ at: i, k: Date.now() })
    sleep(2600)
    setSorted(true)
    if (toys) {
      // The money is counted for her: what is left is to compare.
      setCounted(sums.length)
      void slip(priceSay(sale, answers[i]))
    } else {
      setCounted(2)
      void slip(`Not ${answers[i].price}. Biggest coins first: ${sums[0]}, ${sums[1]}, and go on.`)
    }
  }

  const coins = sorted ? sale.best : sale.coins
  const happy = mood === 'happy'
  return (
    <div className="screen shop">
      <TopBar prompt={sale.text} {...bar} />
      <main className="shop-body counting">
        <section className="shop-counter of-1">
          <div className="shop-who">
            <img className={`shop-keeper ${mood}`} src={emojiUrl(sale.customer!)} alt="" draggable={false} />
          </div>
          {!toys && (
            <span className="shop-item">
              <img className={happy ? 'sold' : ''} src={emojiUrl(sale.item)} alt="" draggable={false} />
            </span>
          )}
          <Bag round={round} count={jobs.index + (happy ? 1 : 0)} />
        </section>
        <section className="shop-tray" role="img" aria-label={`Coins: ${coins.join(', ')}`}>
          {coins.map((coin, i) => (
            <span key={`${sorted}-${i}`} className={`coin-btn on-tray ${i < counted ? 'counted' : ''}`}>
              <CoinFace coin={coin} />
              {i < counted && <b className="coin-so-far">{sums[i]}</b>}
            </span>
          ))}
        </section>
        <section className={`shop-answers of-${answers.length} ${asleep ? 'asleep' : ''} ${happy ? 'solved' : ''}`}>
          {answers.map(({ price, item }, i) => (
            <button
              key={shaken?.at === i ? `${i}-${shaken.k}` : i}
              className={`numkey ${item ? 'with-toy' : ''} ${shaken?.at === i ? 'shake' : ''} ${shown && i === right ? 'lit' : ''} ${happy && i === right ? 'right' : ''}`}
              onClick={() => choose(i)}
              aria-label={item ? `The ${emojiName(item)}, ${price}` : String(price)}
            >
              {item && <img src={emojiUrl(item)} alt="" draggable={false} />}
              {item ? <span className="shop-price">{price}</span> : price}
              {shown && i === right && <Hand className="words-hand" />}
            </button>
          ))}
        </section>
      </main>
    </div>
  )
}
