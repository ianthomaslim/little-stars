/**
 * Star Shop: the fox sells a toy at a price, and she pays it exactly. She
 * taps coins in her purse to put them on the tray, taps one on the tray to
 * take it back, and taps the green button when the tray is ready. Only then
 * does the fox count it: the game never stops her at the right amount.
 *
 * A tray that is not right is explained ("That is 12. The kite costs 13.")
 * and can be put right. After two tries, or with "show me", they pay together.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { checkPay, makeSales, total, type Coin, type Sale } from '../games/shop'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** One coin: in the purse, or on the tray (`on` is when it was put there). */
type Piece = { id: number; coin: Coin; on: number | null }

const GUIDE = 'shop'
/** With nothing done: the price again, then paying together. */
const IDLE_MS = [13000, 15000]
/** This many trays handed over wrong in a round, and it was guessing: no stars for that. */
const WILD = 6
/** The first time, if the opening words were cut short: how soon the hand comes anyway. */
const FIRST_SHOW_MS = 5000

const layOut = (sale: Sale): Piece[] => sale.purse.map((coin, id) => ({ id, coin, on: null }))

export function CoinFace({ coin }: { coin: Coin }) {
  return (
    <span className={`coin coin-${coin}`}>
      <b>{coin}</b>
    </span>
  )
}

export function ShopGame({ onFinish, onHome }: Props) {
  const [round] = useState<Sale[]>(() => makeSales(getState().games.shop.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  const [pieces, setPieces] = useState<Piece[]>(() => layOut(round[0]))
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [mood, setMood] = useState<'wait' | 'happy' | 'no'>('wait')
  /** Paying together: a hand shows the coin to tap, and nothing else answers. */
  const [coaching, setCoaching] = useState(false)
  const [bought, setBought] = useState(0)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    pieces,
    marks: round.map(() => null) as (boolean | null)[],
    clean: true,
    firstTime: false,
    coaching: false,
    /** The toy is being handed over, or the next one is on its way. */
    busy: false,
    done: false,
    tries: 0,
    wrong: 0,
    puts: 0,
  })

  const keep = (next: Piece[]) => {
    now.current.pieces = next
    setPieces(next)
  }
  const sale = () => round[now.current.index]
  const onTray = () => now.current.pieces.filter((p) => p.on !== null)

  /** What paying together still needs: the next coin of the shortest way to pay, or nothing when it is all there. */
  const neededCoin = (): Coin | null => {
    const left = [...sale().best]
    for (const piece of onTray()) {
      const at = left.indexOf(piece.coin)
      if (at >= 0) left.splice(at, 1)
    }
    return left[0] ?? null
  }

  const wait = (stage = 0, ms = IDLE_MS[Math.min(stage, IDLE_MS.length - 1)]) => {
    watch(() => {
      const s = now.current
      if (s.done || s.busy || s.coaching) return
      if (stage >= 1) {
        coach()
        return
      }
      void say(sale().say)
      wait(stage + 1)
    }, ms)
  }

  /** Pays with her: the tray is cleared, a hand shows each coin to tap, then the button. */
  function coach() {
    const s = now.current
    if (s.done || s.busy) return
    rest()
    if (!s.firstTime) s.clean = false
    s.coaching = true
    setCoaching(true)
    setMood('wait')
    keep(s.pieces.map((p) => ({ ...p, on: null })))
    void say("Let's pay together. Biggest coins first: tap the coin the hand shows.", true)
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.tries = 0
    s.busy = false
    s.coaching = false
    setIndex(i)
    setCoaching(false)
    setMood('wait')
    keep(layOut(round[i]))
    void say(round[i].say).then((current) => {
      if (s.done || !s.firstTime || s.index !== i || s.coaching) return
      if (current) coach()
      // The opening words were cut short (the speaker was tapped): it is still shown, a little later.
      else wait(1, FIRST_SHOW_MS)
    })
    if (!s.firstTime) wait()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
    start(0)
  })

  const finish = () => {
    const s = now.current
    s.done = true
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  /** The price is paid: the fox counts the coins, and the toy goes in her bag. */
  const sold = (thanks: string) => {
    const s = now.current
    s.busy = true
    rest()
    s.coaching = false
    setCoaching(false)
    setMood('happy')
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(round[s.index].key, !s.clean)
    }
    sfx.correct()
    buzz()
    const leave = new Promise<void>((resolve) => later(resolve, 2400))
    void Promise.all([say(thanks, true), leave]).then(() => {
      if (s.done) return
      setBought(s.index + 1)
      later(() => {
        if (s.index + 1 < round.length) start(s.index + 1)
        else finish()
      }, 700)
    })
  }

  const put = (piece: Piece) => {
    const s = now.current
    if (s.done || s.busy || piece.on !== null) return
    unlockAudio()
    if (s.coaching && neededCoin() !== piece.coin) return
    keep(s.pieces.map((p) => (p.id === piece.id ? { ...p, on: ++s.puts } : p)))
    sfx.pop()
    const sum = total(onTray().map((p) => p.coin))
    if (s.coaching && neededCoin() === null) {
      void say(`${sum}. Now tap the green button to pay.`, true)
      return
    }
    // The smaller prices are counted on aloud; later only the coin is named, and the adding is hers.
    void speak(String(s.coaching || sale().countAloud ? sum : piece.coin))
    if (!s.coaching) wait()
  }

  const takeBack = (piece: Piece) => {
    const s = now.current
    if (s.done || s.busy || s.coaching || piece.on === null) return
    unlockAudio()
    keep(s.pieces.map((p) => (p.id === piece.id ? { ...p, on: null } : p)))
    sfx.tap()
    if (sale().countAloud) void speak(String(total(onTray().map((p) => p.coin))))
    wait()
  }

  const pay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (s.coaching && neededCoin() !== null) return
    const tray = onTray().map((p) => p.coin)
    if (tray.length === 0) {
      void say(`The tray is empty. ${sale().say}`, true)
      wait()
      return
    }
    const result = checkPay(sale(), tray)
    if (result.ok) {
      sold(result.say)
      return
    }
    if (!s.firstTime) s.clean = false
    s.tries++
    s.wrong++
    setMood('no')
    sfx.wrong()
    later(() => {
      if (!now.current.busy) setMood('wait')
    }, 1600)
    const stuck = s.tries >= 2
    void say(result.say, true).then((current) => {
      if (current && stuck && !now.current.busy) coach()
    })
    if (!stuck) wait()
  }

  const replay = () => {
    if (now.current.done || now.current.busy) return
    unlockAudio()
    void say(sale().say)
  }

  const showMe = () => {
    unlockAudio()
    coach()
  }

  const current = round[index]
  const tray = pieces.filter((p) => p.on !== null).sort((a, b) => b.coin - a.coin || (a.on ?? 0) - (b.on ?? 0))
  // While paying together the hand rests on the next coin to tap.
  const left = [...current.best]
  for (const piece of tray) {
    const at = left.indexOf(piece.coin)
    if (at >= 0) left.splice(at, 1)
  }
  const want = coaching ? (left[0] ?? null) : null
  const pointed = want === null ? null : (pieces.find((p) => p.on === null && p.coin === want)?.id ?? null)
  const pointPay = coaching && want === null

  return (
    <div className="screen shop">
      <TopBar
        onHome={onHome}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className="shop-body">
        <section className="shop-counter">
          <img className={`shop-keeper ${mood}`} src={emojiUrl('fox')} alt="" draggable={false} />
          <button className="shop-item" onClick={replay} aria-label={current.text}>
            <img
              key={index}
              className={mood === 'happy' ? 'sold' : ''}
              src={emojiUrl(current.item)}
              alt=""
              draggable={false}
            />
            <span className="shop-price">{current.price}</span>
          </button>
          <div className="shop-bag" role="img" aria-label={`${bought} bought`}>
            {round.map((s, i) => (
              <span key={i} className={i < bought ? 'in' : ''}>
                {i < bought && <img src={emojiUrl(s.item)} alt="" draggable={false} />}
              </span>
            ))}
          </div>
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
