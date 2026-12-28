/**
 * Puppet Show: finish the sentence, and the puppets act it out. A word that
 * does not belong is acted out as well, so the stage itself shows what is
 * wrong with it. The last show of the round is her own to make up.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { CardLook, PuppetStage } from '../components/PuppetStage'
import { TopBar } from '../components/TopBar'
import { yes } from '../games/phrases'
import { makePuppetRound, SHOWS, wrongCardSay, type Scene, type Show } from '../games/puppets'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'
import '../styles/puppets.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const IDLE_MS = [11000, 12000]
/** How long a wrong word is acted out before the stage goes back. */
const SHOW_WRONG_MS = 1900
/** The cards sleep at least this long after a wrong one. */
const NAP_MS = 1500
/** This many wrong cards in a round, and it was tapping every card: no stars for that. */
const WILD = 7
const CURTAIN_MS = 800

export function PuppetGame({ onFinish, onHome }: Props) {
  const [round] = useState<Show[]>(() =>
    makePuppetRound(getState().games.puppets.level, Math.random, voiceOn(), itemWeight),
  )
  const [index, setIndex] = useState(0)
  /** Which card is in each gap that has been filled. */
  const [filled, setFilled] = useState<number[]>([])
  /** A wrong card, in the gap for a moment while it is acted out. */
  const [tried, setTried] = useState<number | null>(null)
  const [scene, setScene] = useState<Scene>(round[0].before)
  const [closed, setClosed] = useState(true)
  const [cheering, setCheering] = useState(false)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => Array.from({ length: SHOWS }, () => null))
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { say, talking, caption } = useSay()
  const { asleep, dozing, sleep, wake } = useNap()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    filled: [] as number[],
    clean: true,
    firstTime: false,
    misses: 0,
    slips: 0,
    wrong: 0,
    busy: true,
    done: false,
    marks: Array.from({ length: SHOWS }, () => null) as (boolean | null)[],
  })

  const show = () => round[now.current.index]
  const guideOf = (one: Show) => `puppets-${one.kind}`

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1 && show().kind !== 'own') {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void say(show().say)
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const ask = (i: number) => {
    const s = now.current
    void say(round[i].say).then(() => {
      if (s.done || s.index !== i || s.busy) return
      wake()
    })
    wait()
  }

  const start = (i: number) => {
    const s = now.current
    const one = round[i]
    s.index = i
    s.filled = []
    s.clean = true
    s.misses = 0
    s.slips = 0
    s.firstTime = one.kind !== 'own' && needsGuide(guideOf(one))
    setIndex(i)
    setFilled([])
    setTried(null)
    setGlow(false)
    setCheering(false)
    setGuiding(s.firstTime)
    setScene(one.before)
    sleep(Infinity)
    later(() => {
      setClosed(false)
      s.busy = false
      ask(i)
    }, 350)
  }

  useMount(() => start(0))

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: SHOWS,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(SHOWS, clean),
      earned: !wild && clean * 5 >= SHOWS * 3,
    })
  }

  /** The sentence is whole: it is said, acted out and clapped for, and the curtain falls. */
  const perform = (sentence: string, last: Scene) => {
    const s = now.current
    const one = show()
    s.busy = true
    rest()
    sleep(Infinity)
    setGlow(false)
    setGuiding(false)
    setScene(last)
    if (one.key) {
      s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
      setMarks(s.marks)
      if (s.firstTime) markGuided(guideOf(one))
      else recordItem(one.key, !s.clean)
    }
    sfx.correct()
    buzz()
    const seen = new Promise<void>((resolve) => later(resolve, one.kind === 'own' ? 4200 : 2300))
    const words = one.kind === 'own' ? `${sentence} What a show!` : `${yes(Math.random)} ${sentence}`
    later(() => setCheering(true), 700)
    void Promise.all([say(words, true), seen]).then(() => {
      setClosed(true)
      later(() => (s.index + 1 < round.length ? start(s.index + 1) : finish()), CURTAIN_MS)
    })
  }

  const tap = (cardAt: number) => {
    const s = now.current
    if (s.done || s.busy || dozing()) return
    const one = show()
    const gap = s.filled.length
    if (one.kind === 'order' && s.filled.includes(cardAt)) return
    unlockAudio()
    const card = one.cards[gap][cardAt]
    const right = one.right[gap]
    if (right === null || cardAt === right) {
      s.filled = [...s.filled, cardAt]
      s.misses = 0
      setFilled(s.filled)
      setGlow(false)
      sfx.pop()
      const next: Scene = one.kind === 'own' ? { ...scene, ...card.shows } : one.after
      if (s.filled.length === one.gaps.length) {
        const words = one.words.map((word, i) => {
          const at = one.gaps.indexOf(i)
          return at < 0 ? word : one.cards[at][s.filled[at]].text
        })
        perform(words.join(' '), next)
        return
      }
      if (one.kind === 'own') {
        setScene(next)
        void say(`${card.text}! ${s.filled.length === 1 ? 'What is it doing?' : 'And where?'}`)
      } else void say(card.text.replace(/\.$/, ''))
      wait()
      return
    }
    // It does not belong: into the gap it goes all the same, and the puppets do what it says.
    s.misses++
    s.slips++
    s.wrong++
    if (!s.firstTime && (one.kind !== 'order' || s.slips > 1)) s.clean = false
    const stuck = s.misses >= 2
    setTried(cardAt)
    if (card.shows) setScene({ ...one.before, ...card.shows })
    sfx.wrong()
    sleep(NAP_MS)
    later(() => {
      if (now.current.index !== round.indexOf(one) || now.current.busy) return
      setTried(null)
      if (card.shows) setScene(one.before)
      if (stuck) setGlow(true)
    }, SHOW_WRONG_MS)
    void say(wrongCardSay(one, one.gaps[gap], card, stuck), true)
    wait(stuck ? 1 : 0)
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    void say(show().say).then(() => {
      if (!s.busy && !s.done) wake()
    })
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    wake()
    setGlow(true)
    void say(`${show().hint} ${show().full}`, true)
    wait(1)
  }

  const current = round[index]
  const gap = filled.length
  const cards = current.cards[Math.min(gap, current.cards.length - 1)]
  const answer = current.right[Math.min(gap, current.right.length - 1)]
  const whole = filled.length === current.gaps.length

  return (
    <div className="screen puppets">
      <TopBar
        onHome={onHome}
        prompt={
          current.kind === 'own' && gap > 0 && !whole ? (gap === 1 ? 'What is it doing?' : 'And where?') : current.text
        }
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={current.kind === 'own' ? undefined : showMe}
        marks={marks}
        current={Math.min(index, SHOWS - 1)}
      />
      <main className="puppets-body">
        <div className="puppets-stage">
          <PuppetStage scene={scene} closed={closed} cheering={cheering} />
        </div>
        <div className="puppets-below">
          <p className={`sentence ${whole ? 'whole' : ''}`} aria-label={whole ? undefined : current.text}>
            {current.words.map((word, i) => {
              const at = current.gaps.indexOf(i)
              if (at < 0) return <span key={i}>{word}</span>
              if (at < filled.length)
                return (
                  <span key={i} className="filled">
                    {current.cards[at][filled[at]].text}
                  </span>
                )
              const wrong = at === gap && tried !== null
              return (
                <span key={i} className={`gap ${at === gap ? 'next' : ''} ${wrong ? 'wrong' : ''}`}>
                  {wrong ? cards[tried].text : ''}
                </span>
              )
            })}
          </p>
          <div className={`word-cards ${asleep ? 'asleep' : ''}`} style={{ ['--cards' as string]: cards.length }}>
            {cards.map((card, i) => {
              const used = current.kind === 'order' && filled.includes(i)
              return (
                <button
                  key={`${index}-${current.kind === 'order' ? 0 : gap}-${i}`}
                  className={`word-card ${used || whole ? 'gone' : ''} ${tried === i ? 'shake' : ''} ${(glow || guiding) && i === answer && !asleep ? 'lit' : ''}`}
                  onClick={() => tap(i)}
                  disabled={used || whole}
                  aria-label={card.text.replace(/\.$/, '')}
                >
                  {card.look && <CardLook look={card.look} />}
                  <b>{card.text}</b>
                  {guiding && i === answer && !asleep && <Hand className="words-hand" />}
                </button>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
