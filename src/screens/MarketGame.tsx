/**
 * Panda Market: her own stall. Five friends come, one after the other. They
 * say hello and what they would like, all of it in Chinese; she puts it into
 * the basket, they thank her and wave. Greeting them back is a pleasure and
 * never a question: if she does not, they go on by themselves.
 *
 * On one level it is the other way round: she pays what the panda asks for.
 * At the end everybody eats together.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Look } from '../components/Look'
import { MarketStreet } from '../components/MarketStreet'
import { MeetCard } from '../components/MeetCard'
import { TopBar } from '../components/TopBar'
import { ZH_PRAISE, gloss, zhPhrase } from '../data/chinese'
import { emojiUrl } from '../data/emoji'
import { meetWord, said, thisIsWord } from '../games/chinese'
import {
  addSay,
  atOnce,
  isReady,
  makeMarketRound,
  MARKET_SAYS,
  MARKET_TELLS,
  MOST_IN_BASKET,
  nextStep,
  worthOf,
  type MarketTask,
  type Ware,
} from '../games/market'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle } from '../lib/talk'
import '../styles/market.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** hello: they greet her. meet: a new word is shown. shop: she fills the basket. bye: they thank her. over: the picnic. */
type Phase = 'hello' | 'meet' | 'shop' | 'bye' | 'over'

const IDLE_MS = [10_000, 12_000]
/** This many wrong ones in a round, and it was tapping whatever is there: no stars for that. */
const WILD = 6
const REST_MS = 1700
/** So long a friend waits to be greeted before saying what it wants; the first time a little longer. */
const GREET_MS = 2600
const GREET_FIRST_MS = 6000
/** The goodbye: time to wave. */
const LEAVE_MS = 2900
const PICNIC_MS = 4600

/** The characters stand beside your friend as well: a long order does without them, so that the English fits. */
const askText = ({ hanzi, pinyin, means }: MarketTask) =>
  pinyin.length + means.length > 50 ? `${pinyin} · ${means}` : `${hanzi} ${pinyin} · ${means}`

export function MarketGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeMarketRound(getState().games.market.level, Math.random, itemWeight))
  const [heard] = useState(clipsOn)
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [phase, setPhase] = useState<Phase>('hello')
  const [basket, setBasket] = useState<string[]>([])
  const [asleep, setAsleep] = useState(true)
  const [greeted, setGreeted] = useState(false)
  const [coaching, setCoaching] = useState(false)
  const [shaken, setShaken] = useState<{ id: string; n: number } | null>(null)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()
  const alive = useAlive()

  const now = useRef({
    index: 0,
    phase: 'hello' as Phase,
    basket: [] as string[],
    clean: true,
    firstTime: false,
    coaching: false,
    misses: 0,
    wrong: 0,
    asleep: true,
    naps: 0,
    shakes: 0,
    /** Counts the customers and their steps, so that what was planned for an earlier one is dropped. */
    step: 0,
    again: false,
    done: false,
    marks: round.map(() => null) as (boolean | null)[],
  })

  const task = () => round[now.current.index]
  /** With the voice off, what is said is written out for a grown-up to read. */
  const written = (words: string) => (heard ? null : words)

  const go = (next: Phase) => {
    now.current.phase = next
    now.current.step++
    setPhase(next)
  }
  const fill = (next: string[]) => {
    now.current.basket = next
    setBasket(next)
  }
  const wake = () => {
    now.current.asleep = false
    setAsleep(false)
  }
  const sleep = (ms: number) => {
    const s = now.current
    const nap = ++s.naps
    s.asleep = true
    setAsleep(true)
    later(() => {
      if (s.naps === nap && s.phase === 'shop') wake()
    }, ms)
  }
  const coach = (on: boolean) => {
    now.current.coaching = on
    setCoaching(on)
  }

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.phase !== 'shop') return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          coach(true)
        }
        void tell(task().line, written(askText(task())))
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  /** What they would like. The stall wakes as the sentence begins. */
  const order = () => {
    const s = now.current
    if (s.done) return
    go('shop')
    coach(s.firstTime)
    sleep(2600)
    void tell(task().line, written(askText(task())), () => {
      if (s.phase === 'shop') wake()
    })
    wait()
  }

  /** A new word is shown and said before anybody asks for it. */
  const meet = () => {
    const word = task().meet!
    go('meet')
    void tell(meetWord(said(word)), written(gloss(word))).then((current) => {
      if (current && now.current.phase === 'meet') later(order, 450)
    })
  }
  const afterHello = () => (task().meet ? meet() : order())

  const arrive = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.misses = 0
    s.again = false
    s.firstTime = needsGuide(round[i].guide)
    setIndex(i)
    fill([])
    setShaken(null)
    setGreeted(false)
    coach(false)
    s.asleep = true
    setAsleep(true)
    go('hello')
    const step = s.step
    sfx.hop(i)
    const { kind } = round[i]
    const lead: Line =
      i > 0 || !s.firstTime
        ? [350]
        : [350, kind === 'pay' ? MARKET_TELLS.pay : kind === 'list' ? MARKET_TELLS.list : MARKET_TELLS.how, 400]
    void tell([...lead, ...MARKET_SAYS.hello], written('你好 nǐ hǎo · Hello')).then(() => {
      later(
        () => {
          if (now.current.step === step) afterHello()
        },
        s.firstTime ? GREET_FIRST_MS : GREET_MS,
      )
    })
  }

  useMount(() => {
    loadLines(round.flatMap((t) => [t.line, ...t.stall.map(({ line }) => line)]))
    loadLines([...Object.values(MARKET_SAYS), ...ZH_PRAISE.map((name) => [zhPhrase(name)]), thisIsWord([])])
    loadLines([[zhPhrase('again'), zhPhrase('friend')]])
    arrive(0)
  })

  const finish = () => {
    const s = now.current
    if (s.done) return
    s.done = true
    rest()
    hush()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }
  /** Going home when everything is done is the end of a round that is over: its stars are hers. */
  const home = () => (now.current.marks.includes(null) ? onHome() : finish())

  /** The stall is closed, and everybody sits down to eat. */
  const picnic = () => {
    go('over')
    sfx.win()
    later(sfx.munch, 1300)
    later(sfx.munch, 2100)
    const ate = tell([500, zhPhrase('great')], written('太棒了 tài bàng le · Great!'))
    void Promise.all([ate, new Promise<void>((resolve) => later(resolve, PICNIC_MS))]).then(() => {
      if (alive()) finish()
    })
  }

  const serve = () => {
    const s = now.current
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) markGuided(task().guide)
    else recordItem(task().key, !s.clean)
    coach(false)
    setGreeted(false)
    go('bye')
    const step = s.step
    sfx.correct()
    buzz()
    const line: Line = [
      420,
      zhPhrase(pick(Math.random, ZH_PRAISE)),
      350,
      ...MARKET_SAYS.thanks,
      260,
      ...MARKET_SAYS.bye,
    ]
    void Promise.all([tell(line, askText(task())), new Promise<void>((resolve) => later(resolve, LEAVE_MS))]).then(
      () => {
        if (!alive() || now.current.step !== step) return
        if (s.index + 1 < round.length) arrive(s.index + 1)
        else picnic()
      },
    )
  }

  const refuse = (line: Line, stuck = 2) => {
    const s = now.current
    if (!s.firstTime) s.clean = false
    s.misses++
    s.wrong++
    sfx.wrong()
    const help = s.misses >= stuck
    if (help) coach(true)
    void tell([...line, zhPhrase('again'), 260, ...task().line], askText(task()))
    sleep(REST_MS)
    wait(help ? 1 : 0)
  }

  const add = (ware: Ware) => {
    const s = now.current
    unlockAudio()
    if (s.done || s.phase !== 'shop' || s.asleep) return
    if (s.coaching) {
      const step = nextStep(task(), s.basket)
      if (typeof step !== 'object' || !('add' in step) || step.add !== ware.id) {
        setShaken({ id: ware.id, n: ++s.shakes })
        sfx.tap()
        return
      }
    }
    if (atOnce(task())) {
      if (task().wants[0] === ware.id) {
        fill([ware.id])
        serve()
        return
      }
      setShaken({ id: ware.id, n: ++s.shakes })
      refuse([...thisIsWord(ware.line), 550])
      return
    }
    if (s.basket.length >= MOST_IN_BASKET) {
      sfx.tap()
      return
    }
    fill([...s.basket, ware.id])
    sfx.pop()
    void tell([120, ...addSay(task(), s.basket)], written(ware.gloss))
    wait()
  }

  const take = (at: number) => {
    const s = now.current
    unlockAudio()
    if (s.done || s.phase !== 'shop' || s.asleep || atOnce(task())) return
    if (s.coaching) {
      const step = nextStep(task(), s.basket)
      if (typeof step !== 'object' || !('take' in step)) return
      // Of the same thing it does not matter which one.
      if (s.basket[step.take] !== s.basket[at]) return
    }
    fill(s.basket.filter((_, i) => i !== at))
    sfx.flip()
    wait()
  }

  const give = () => {
    const s = now.current
    unlockAudio()
    if (s.done || s.phase !== 'shop' || s.asleep || s.basket.length === 0) return
    if (isReady(task(), s.basket)) serve()
    else if (s.coaching) sfx.tap()
    else {
      setShaken({ id: 'basket', n: ++s.shakes })
      refuse([250])
    }
  }

  /** Saying hello and goodbye, as often as she likes. */
  const greet = () => {
    const s = now.current
    unlockAudio()
    if (s.done || (s.phase !== 'hello' && s.phase !== 'bye')) return
    const hello = s.phase === 'hello'
    setGreeted(true)
    sfx.chime(hello ? 2 : 4)
    if (!hello) return
    const step = ++s.step
    void tell(MARKET_SAYS.hello, written('你好 nǐ hǎo · Hello')).then((current) => {
      if (!current) return
      later(() => {
        if (now.current.step === step) afterHello()
      }, 350)
    })
  }

  const replay = () => {
    const s = now.current
    if (s.done) return
    unlockAudio()
    if (s.phase === 'meet') {
      // Once more is fine, but tapping on and on must not keep her here.
      if (!s.again) meet()
      s.again = true
    } else if (s.phase === 'shop') {
      void tell(task().line, written(askText(task())))
      wait()
    }
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.phase !== 'shop') return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    coach(true)
    void tell(task().line, askText(task()))
    wait(1)
  }

  /** A word on the list, read to her: that is help, where reading is what she has to do. */
  const readOut = (line: Line, words: string) => {
    const s = now.current
    if (s.done || s.phase !== 'shop') return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    void tell(line, words)
    wait()
  }

  const current = round[index]
  const { kind, list, price, bought } = current
  const step = coaching && !asleep && phase === 'shop' ? nextStep(current, basket) : null
  const pointsAt = (id: string) => step !== null && typeof step === 'object' && 'add' in step && step.add === id
  const pointsIn = (at: number) => step !== null && typeof step === 'object' && 'take' in step && step.take === at
  const prompt =
    phase === 'meet'
      ? 'A new Chinese word'
      : phase === 'over'
        ? 'Time to eat!'
        : kind === 'pay'
          ? 'How much is it?'
          : kind === 'list'
            ? 'What is on the list?'
            : 'What would your friend like?'
  const waving = phase === 'hello' || phase === 'bye'
  return (
    <div className="screen market">
      <TopBar
        onHome={home}
        prompt={prompt}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={phase === 'over' ? undefined : showMe}
        marks={marks}
        current={index}
      />
      <main className={`market-scene ${kind} ${phase}`}>
        {phase === 'over' ? (
          <Picnic round={round} />
        ) : (
          <>
            <section className="market-front">
              <MarketStreet />
              <div key={index} className={`market-guest ${phase} ${greeted ? 'greeted' : ''}`}>
                <img src={emojiUrl(current.customer)} alt={current.customer} draggable={false} />
                {phase === 'bye' && kind !== 'pay' && (
                  <span className="market-bag">
                    {[...new Set(current.wants)].map((id) => (
                      <Look key={id} look={current.stall.find((ware) => ware.id === id)!.look} />
                    ))}
                  </span>
                )}
                {greeted && <i className="market-heart">♥</i>}
              </div>
              {waving ? (
                <button className={`market-greet ${greeted ? 'said' : ''}`} onClick={greet}>
                  <b className="kai">{phase === 'hello' ? '你好' : '再见'}</b>
                  <small className="kai">{phase === 'hello' ? 'nǐ hǎo' : 'zàijiàn'}</small>
                  {phase === 'hello' && needsGuide(current.guide) && !greeted && <Hand className="market-hand" />}
                </button>
              ) : (
                <div className={`market-says ${phase === 'meet' ? 'away' : ''} ${talking ? 'talking' : ''}`}>
                  {list ? (
                    <span className="market-note">
                      {list.map((one) => (
                        <button
                          key={one.id}
                          className="kai"
                          onClick={() => readOut(said(one), gloss(one))}
                          aria-label={`${one.hanzi}, ${one.pinyin}, ${one.means}`}
                        >
                          {one.hanzi}
                        </button>
                      ))}
                    </span>
                  ) : (
                    <button className="market-words" onClick={replay} aria-label="Hear it again">
                      <b className="kai">{current.hanzi}</b>
                      <small className="kai">{current.pinyin}</small>
                    </button>
                  )}
                </div>
              )}
            </section>
            <section className="market-counter">
              {bought && (
                <span className="market-bought">
                  <Look look={bought} />
                  <b>{phase === 'bye' ? price : '?'}</b>
                </span>
              )}
              <div
                key={shaken?.id === 'basket' ? shaken.n : 0}
                className={`market-basket ${price ? 'plate' : ''} ${shaken?.id === 'basket' ? 'shake' : ''} ${phase === 'bye' ? 'given' : ''}`}
              >
                {basket.map((id, i) => (
                  <button
                    key={`${i}-${id}`}
                    className={pointsIn(i) ? 'pointed' : ''}
                    onClick={() => take(i)}
                    aria-label={`Take back ${current.stall.find((ware) => ware.id === id)?.gloss}`}
                  >
                    <WareArt ware={current.stall.find((ware) => ware.id === id)!} />
                    {pointsIn(i) && <Hand className="market-hand" />}
                  </button>
                ))}
              </div>
              {!atOnce(current) && (
                <button
                  className={`market-give ${step === 'give' ? 'pointed' : ''}`}
                  onClick={give}
                  disabled={phase !== 'shop' || basket.length === 0}
                  aria-label={price ? `Pay ${worthOf(current, basket)}` : 'Give the basket'}
                >
                  ✓{step === 'give' && <Hand className="market-hand" />}
                </button>
              )}
            </section>
            <section
              className={`market-stall of-${current.stall.length} ${asleep && phase === 'shop' ? 'asleep' : ''}`}
            >
              {current.stall.map((ware) => (
                <button
                  key={shaken?.id === ware.id ? `${ware.id}-${shaken.n}` : ware.id}
                  className={`market-crate ${shaken?.id === ware.id ? 'shake' : ''} ${pointsAt(ware.id) ? 'pointed' : ''}`}
                  onClick={() => add(ware)}
                  disabled={phase !== 'shop'}
                  data-ware={ware.id}
                  aria-label={ware.gloss}
                >
                  <WareArt ware={ware} />
                  {pointsAt(ware.id) && <Hand className="market-hand" />}
                </button>
              ))}
            </section>
          </>
        )}
        {phase === 'meet' && current.meet && <MeetCard word={current.meet} onHear={replay} />}
      </main>
    </div>
  )
}

/** What lies on the stall. Coins are drawn here. */
function WareArt({ ware: { look, worth } }: { ware: Ware }) {
  if (!worth) return <Look look={look} />
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={50} cy={53} r={worth === 5 ? 45 : 38} fill={worth === 5 ? '#B97A00' : '#7C879C'} />
      <circle cx={50} cy={49} r={worth === 5 ? 45 : 38} fill={worth === 5 ? '#FFD04A' : '#D9E0EC'} />
      <circle
        cx={50}
        cy={49}
        r={worth === 5 ? 36 : 30}
        fill="none"
        stroke={worth === 5 ? '#E0A100' : '#A9B4C8'}
        strokeWidth={3}
      />
      <text x={50} y={50} textAnchor="middle" dominantBaseline="central" className="look-number">
        {worth}
      </text>
    </svg>
  )
}

/** Everybody on one blanket, with what they have bought. */
function Picnic({ round }: { round: readonly MarketTask[] }) {
  const friends = [...new Set(round.map(({ customer }) => customer))]
  return (
    <div className="market-picnic">
      <MarketStreet />
      <span className="market-blanket" aria-hidden="true">
        {round.map(({ wants, stall, bought }, i) => {
          const look = bought ?? stall.find((ware) => ware.id === wants[0])?.look
          return look && <Look key={i} look={look} />
        })}
      </span>
      {(friends.length > 1 ? friends : (['cat', 'rabbit', 'panda', 'dog', 'bear'] as const)).map((who, i) => (
        <img key={who} className={`market-eater at-${i}`} src={emojiUrl(who)} alt="" draggable={false} />
      ))}
    </div>
  )
}
