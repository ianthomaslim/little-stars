/** Memory: turn over two cards at a time and find the pairs. */
import { useEffect, useState, type CSSProperties } from 'react'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { VisualView } from '../components/Visual'
import { describe } from '../games/describe'
import { buildDeck, gridFor, type MemoryCard } from '../games/memory'
import { yes } from '../games/phrases'
import { useLater } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, type RoundResult } from '../lib/store'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const PROMPT = 'Find the pairs'

export function MemoryGame({ onFinish, onHome }: Props) {
  const [deck] = useState<MemoryCard[]>(() => buildDeck(getState().games.memory.level, Math.random))
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [misses, setMisses] = useState(0)
  const [busy, setBusy] = useState(false)
  const later = useLater()
  const pairs = deck.length / 2

  useEffect(() => {
    void speak('Find the pairs. Turn over two cards.')
  }, [])

  const turn = (i: number) => {
    const card = deck[i]
    if (busy || open.includes(i) || matched.includes(card.pair)) return
    unlockAudio()
    sfx.flip()
    const nowOpen = [...open, i]
    setOpen(nowOpen)
    if (nowOpen.length < 2) {
      void speak(card.say)
      return
    }
    const first = deck[nowOpen[0]]
    if (first.pair === card.pair) {
      const nowMatched = [...matched, card.pair]
      setMatched(nowMatched)
      setOpen([])
      sfx.correct()
      buzz()
      const done = nowMatched.length === pairs
      void speak(done ? card.say : `${card.say}. ${yes(Math.random)}`)
      if (done) {
        later(() => {
          onFinish({
            asked: pairs,
            firstTry: Math.max(0, pairs - misses),
            stars: Math.max(1, pairs - Math.floor(misses / 2)),
            // Moving up needs fewer wrong turns than there are pairs: better than guessing.
            outcome: misses <= pairs ? 'up' : 'same',
          })
        }, 1200)
      }
    } else {
      void speak(card.say)
      setMisses(misses + 1)
      setBusy(true)
      later(() => {
        setOpen([])
        setBusy(false)
      }, 1300)
    }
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
        prompt={PROMPT}
        onReplay={() => void speak('Find the pairs. Turn over two cards.')}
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
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
