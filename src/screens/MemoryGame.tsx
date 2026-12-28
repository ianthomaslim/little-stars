/**
 * Memory: turn over two cards at a time and find the pairs. The first time,
 * and whenever she waits a long while or taps "show me", a hand points at a
 * card to turn and then at the card that goes with it.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { VisualView } from '../components/Visual'
import { describe } from '../games/describe'
import { MEMORY_SAY, buildDeck, gridFor, kindFor, missSay, type MemoryCard } from '../games/memory'
import { yes } from '../games/phrases'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, type RoundResult } from '../lib/store'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const PROMPT = {
  pictures: 'Find the pairs',
  letters: 'Match capital and small letters',
  amounts: 'Match the number and the dots',
  'make-ten': 'Find two numbers that make 10',
  'number-words': 'Match the number and its word',
  sums: 'Match the sum and its answer',
  'make-twenty': 'Find two numbers that make 20',
  clocks: 'Match the clock and its time',
}

/** With nothing tapped for this long, the hand comes back to show which card to turn. */
const IDLE_MS = 10000

export function MemoryGame({ onFinish, onHome }: Props) {
  const [level] = useState(() => getState().games.memory.level)
  const kind = kindFor(level)
  const guide = `memory-${kind}`
  const [deck] = useState<MemoryCard[]>(() => buildDeck(level, Math.random, itemWeight))
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [misses, setMisses] = useState(0)
  const [busy, setBusy] = useState(false)
  /** A hand is showing which card to turn next. */
  const [guiding, setGuiding] = useState(() => needsGuide(guide))
  const [talking, setTalking] = useState(false)
  const later = useLater()
  const alive = useAlive()
  const voice = useRef(0)
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pairs = deck.length / 2

  const say = (text: string) => {
    const mine = ++voice.current
    setTalking(true)
    void speak(text).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  /** Brings the hand back after a long wait. */
  const watch = () => {
    if (idle.current) clearTimeout(idle.current)
    idle.current = setTimeout(() => {
      if (!alive()) return
      setGuiding(true)
      say(MEMORY_SAY[kind])
      watch()
    }, IDLE_MS)
  }

  useMount(() => {
    say(MEMORY_SAY[kind])
    watch()
    return () => {
      if (idle.current) clearTimeout(idle.current)
    }
  })

  const turn = (i: number) => {
    const card = deck[i]
    if (busy || open.includes(i) || matched.includes(card.pair)) return
    unlockAudio()
    sfx.flip()
    watch()
    const nowOpen = [...open, i]
    setOpen(nowOpen)
    if (nowOpen.length < 2) {
      say(guiding ? `${card.say}. Now find the card that goes with it.` : card.say)
      return
    }
    const first = deck[nowOpen[0]]
    if (first.pair === card.pair) {
      const nowMatched = [...matched, card.pair]
      setMatched(nowMatched)
      setOpen([])
      setGuiding(false)
      if (needsGuide(guide)) markGuided(guide)
      sfx.correct()
      buzz()
      const done = nowMatched.length === pairs
      const found = card.matched ?? `${card.say}.`
      say(done ? found : `${found} ${yes(Math.random)}`)
      if (done) {
        if (idle.current) clearTimeout(idle.current)
        later(() => {
          onFinish({
            asked: pairs,
            firstTry: Math.max(0, pairs - misses),
            stars: Math.max(1, pairs - Math.floor(misses / 2)),
            // Moving up needs fewer wrong turns than there are pairs: better than guessing.
            outcome: misses <= pairs ? 'up' : 'same',
            // Turning cards over without looking takes far more goes than this, and wins no sticker.
            earned: misses <= pairs * 3,
          })
        }, 1200)
      }
    } else {
      const told = missSay(kind, first, card)
      say(told)
      setMisses(misses + 1)
      setBusy(true)
      later(
        () => {
          setOpen([])
          setBusy(false)
        },
        told === card.say ? 1300 : 2200,
      )
    }
  }

  const showMe = () => {
    unlockAudio()
    setGuiding(true)
    say(open.length === 1 ? 'Find the card that goes with this one.' : MEMORY_SAY[kind])
    watch()
  }

  // Where the hand points: at the partner of the card that is open, or else at the first card still face down.
  let target = -1
  if (guiding && !busy && matched.length < pairs) {
    target =
      open.length === 1
        ? deck.findIndex((card, i) => i !== open[0] && card.pair === deck[open[0]].pair)
        : deck.findIndex((card) => !matched.includes(card.pair))
  }

  const grid = gridFor(deck.length)
  const style = {
    '--cols-tall': grid.tall[0],
    '--rows-tall': grid.tall[1],
    '--cols-wide': grid.wide[0],
    '--rows-wide': grid.wide[1],
  } as CSSProperties
  const marks = Array.from({ length: pairs }, (_, i) => (i < matched.length ? true : null))

  return (
    <div className="screen memory">
      <TopBar
        onHome={onHome}
        prompt={PROMPT[kind]}
        onReplay={() => say(MEMORY_SAY[kind])}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={matched.length}
      />
      <main className="memory-grid">
        <div className="memory-cards" style={style}>
          {deck.map((card, i) => {
            const isMatched = matched.includes(card.pair)
            const faceUp = isMatched || open.includes(i)
            return (
              <div className="memory-cell" key={i}>
                <button
                  className={`memory-card ${faceUp ? 'up' : ''} ${isMatched ? 'matched' : ''}`}
                  onClick={() => turn(i)}
                  aria-label={faceUp ? describe(card.visual) : `Card ${i + 1}, face down`}
                >
                  <span className="memory-back">
                    <Mascot />
                  </span>
                  <span className="memory-front">
                    <VisualView visual={card.visual} />
                  </span>
                </button>
                {i === target && <Hand className="memory-hand" />}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
