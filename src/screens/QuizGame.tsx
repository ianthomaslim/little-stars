/**
 * The engine behind the six question-and-choices games. It asks a question
 * aloud, takes a tap, and responds kindly: a wrong tap is explained and can be
 * tried again, and after two wrong taps the right answer gently glows.
 */
import { useEffect, useRef, useState } from 'react'
import { Countables } from '../components/Countables'
import { TopBar } from '../components/TopBar'
import { VisualView } from '../components/Visual'
import type { QuizGameId } from '../data/games'
import { makeRound } from '../games'
import { describe } from '../games/describe'
import { tryAgain } from '../games/phrases'
import type { Question, Stimulus } from '../games/types'
import { useAlive, useLater } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, itemWeight, outcomeFor, recordItem, type RoundResult } from '../lib/store'

type Props = {
  game: QuizGameId
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** Pause after a right answer before moving on, long enough to enjoy it. */
const CELEBRATE_MS = 1150

export function QuizGame({ game, onFinish, onHome }: Props) {
  const [round] = useState<Question[]>(() =>
    makeRound(game, getState().games[game].level, { rng: Math.random, voice: voiceOn(), weight: itemWeight }),
  )
  const [index, setIndex] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const [marks, setMarks] = useState<boolean[]>([])
  const marksRef = useRef<boolean[]>([])
  const later = useLater()
  const alive = useAlive()

  const question = round[index]

  // Latest values for callbacks that run later, after speech has finished.
  const indexRef = useRef(index)
  const solvedRef = useRef(solved)
  useEffect(() => {
    indexRef.current = index
    solvedRef.current = solved
  }, [index, solved])

  // Ask each new question aloud.
  useEffect(() => {
    void speak(question.say)
  }, [question])

  const choose = (i: number) => {
    if (solved || wrong.includes(i)) return
    unlockAudio()
    if (i === question.answer) {
      const firstTry = wrong.length === 0
      setSolved(true)
      sfx.correct()
      buzz()
      marksRef.current = [...marksRef.current, firstTry]
      setMarks(marksRef.current)
      if (question.itemKey) recordItem(question.itemKey, !firstTry)
      const spoken = speak(question.correctSay)
      const paused = new Promise<void>((resolve) => later(resolve, CELEBRATE_MS))
      void Promise.all([spoken, paused]).then(() => {
        if (alive()) next()
      })
    } else {
      setWrong((w) => [...w, i])
      sfx.wrong()
      const explain = question.choices[i].wrongSay ?? ''
      const asked = question
      void speak(`${explain} ${tryAgain(Math.random)}`.trim()).then(() => {
        // Remind her what she is looking for, unless she has already moved on.
        if (alive() && asked === round[indexRef.current] && !solvedRef.current) void speak(asked.say)
      })
    }
  }

  const next = () => {
    if (index + 1 < round.length) {
      setIndex(index + 1)
      setWrong([])
      setSolved(false)
      return
    }
    const firstTry = marksRef.current.filter(Boolean).length
    onFinish({
      asked: round.length,
      firstTry,
      // Finishing always earns at least one star.
      stars: Math.max(1, firstTry),
      outcome: outcomeFor(round.length, firstTry),
    })
  }

  const hint = !solved && (wrong.length >= 2 || wrong.length === question.choices.length - 1)
  const split = question.stimulus.kind !== 'none'
  const progress = round.map((_, i) => marks[i] ?? null)

  return (
    <div className={`screen quiz ${split ? 'quiz-split' : 'quiz-full'}`}>
      <TopBar
        onHome={onHome}
        prompt={question.text}
        onReplay={() => void speak(question.say)}
        marks={progress}
        current={index}
      />
      <main className="quiz-body" key={index}>
        {split && (
          <section className="stimulus">
            <StimulusView stimulus={question.stimulus} question={question} solved={solved} />
          </section>
        )}
        <section className={`choices n${question.choices.length} ${question.wide ? 'choices-wide' : ''}`}>
          <div className="choices-grid">
            {question.choices.map((choice, i) => {
              const isWrong = wrong.includes(i)
              const isRight = solved && i === question.answer
              const state = isRight ? 'right' : isWrong ? 'wrong' : hint && i === question.answer ? 'hint' : ''
              return (
                <button
                  key={choice.key}
                  className={`choice ${state}`}
                  onClick={() => choose(i)}
                  aria-label={describe(choice.visual)}
                  aria-disabled={isWrong || solved}
                >
                  <VisualView visual={choice.visual} />
                </button>
              )
            })}
          </div>
        </section>
      </main>
    </div>
  )
}

function StimulusView({ stimulus, question, solved }: { stimulus: Stimulus; question: Question; solved: boolean }) {
  switch (stimulus.kind) {
    case 'none':
      return null
    case 'visual':
      return (
        <div className="stimulus-card">
          <VisualView visual={stimulus.visual} />
        </div>
      )
    case 'count':
      return <Countables item={stimulus.item} groups={[stimulus.count]} label={question.text} />
    case 'sum':
      return <Countables item={stimulus.item} groups={[stimulus.a, stimulus.b]} label={question.text} />
    case 'sequence':
      return (
        <div className="sequence" style={{ ['--n' as string]: stimulus.items.length }}>
          {stimulus.items.map((item, i) =>
            item ? (
              <div className="sequence-item" key={i}>
                <VisualView visual={item} />
              </div>
            ) : (
              <div className={`sequence-item sequence-gap ${solved ? 'filled' : ''}`} key={i}>
                {solved ? <VisualView visual={question.choices[question.answer].visual} /> : <span>?</span>}
              </div>
            ),
          )}
        </div>
      )
  }
}
