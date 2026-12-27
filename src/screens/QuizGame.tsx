/**
 * The engine behind the question-and-choices games. It says what to do, and
 * then makes sure she is never left stuck:
 *
 * - the first time a kind of question comes up, it is walked through: the
 *   game counts or explains aloud, then a hand points at the answer to tap;
 * - a wrong tap is explained and followed by a hint on how to work it out;
 * - a second wrong tap, a long wait, or the "show me" button brings the
 *   walk-through back.
 */
import { useRef, useState } from 'react'
import { Board } from '../components/Board'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { sceneFor } from '../components/scenes'
import { TopBar } from '../components/TopBar'
import { VisualView } from '../components/Visual'
import type { QuizGameId } from '../data/games'
import { NUMBER_WORDS, ORDINAL_WORDS } from '../data/letters'
import { makeRound } from '../games'
import { describe } from '../games/describe'
import { tryAgain } from '../games/phrases'
import type { Question, Stimulus } from '../games/types'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'

type Props = {
  game: QuizGameId
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** Pause after a right answer before moving on, long enough to enjoy it. */
const CELEBRATE_MS = 1150
/** With nothing tapped: repeat the question, then give the hint, then show the way. */
const IDLE_MS = [10000, 12000, 14000]
/** Once the answer is pointed out, how often to say so again. */
const REMIND_MS = 9000
/** The least time each number stays on screen while the game counts aloud. */
const COUNT_STEP_MS = 480

export function QuizGame({ game, onFinish, onHome }: Props) {
  const [round] = useState<Question[]>(() =>
    makeRound(game, getState().games[game].level, { rng: Math.random, voice: voiceOn(), weight: itemWeight }),
  )
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<boolean[]>([])
  const marksRef = useRef<boolean[]>([])

  const mark = (firstTry: boolean) => {
    marksRef.current = [...marksRef.current, firstTry]
    setMarks(marksRef.current)
  }

  const next = () => {
    if (index + 1 < round.length) {
      setIndex(index + 1)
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

  return (
    <Asking
      key={index}
      question={round[index]}
      marks={round.map((_, i) => marks[i] ?? null)}
      current={index}
      onMark={mark}
      onNext={next}
      onHome={onHome}
    />
  )
}

type AskingProps = {
  question: Question
  marks: (boolean | null)[]
  current: number
  /** Called as soon as the right answer is tapped. */
  onMark: (firstTry: boolean) => void
  /** Called after the celebration. */
  onNext: () => void
  onHome: () => void
}

/** One question, from asking it to the right answer. */
function Asking({ question, marks, current, onMark, onNext, onHome }: AskingProps) {
  const [wrong, setWrong] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const [counted, setCounted] = useState<number[]>([])
  /** A hand is pointing at the answer. */
  const [pointing, setPointing] = useState(false)
  /** The game is counting or explaining: taps on wrong answers wait. */
  const [coaching, setCoaching] = useState(false)
  const [talking, setTalking] = useState(false)
  /** The hint or explanation being said, shown in the bubble for a grown-up to read along. */
  const [caption, setCaption] = useState<string | null>(null)
  const [nudges, setNudges] = useState(0)
  const later = useLater()
  const alive = useAlive()

  // What the callbacks below need to know when they run later, after speech.
  const now = useRef({ solved: false, helped: false, firstTime: false, counted: [] as number[] })
  // Everything said in sequence is a "script". Starting a new one stops the one before.
  const script = useRef(0)
  const voice = useRef(0)
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null)

  const scene = sceneFor(question.stimulus, solved)

  const begin = (keepCoaching = false) => {
    if (!keepCoaching) setCoaching(false)
    return ++script.current
  }
  const live = (id: number) => alive() && script.current === id
  const pause = (ms: number) => new Promise<void>((resolve) => later(resolve, ms))

  /**
   * Says something. Help and explanations are also shown as words (`shown`),
   * and with the voice off they stay up long enough to be read aloud.
   */
  const say = (text: string, shown = false) => {
    const mine = ++voice.current
    setTalking(true)
    setCaption(shown ? text : null)
    const read = shown && !voiceOn() ? pause(Math.min(4500, 1000 + text.length * 45)) : Promise.resolve()
    return Promise.all([speak(text), read]).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  const rest = () => {
    if (idle.current) clearTimeout(idle.current)
    idle.current = null
  }

  const mark = (things: number[]) => {
    now.current.counted = things
    setCounted(things)
  }

  /** Waits for a tap. Each time the wait runs out she gets a little more help. */
  const watch = (stage = 0) => {
    rest()
    idle.current = setTimeout(
      () => {
        idle.current = null
        if (!alive() || now.current.solved) return
        if (stage >= 2) {
          now.current.helped = true
          void coach()
          return
        }
        const id = begin()
        setNudges((n) => n + 1)
        void (stage === 0 ? say(question.say) : say(question.hint, true)).then(() => {
          if (live(id)) watch(stage + 1)
        })
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  /** With the answer pointed out, keeps saying which one to tap until she does. */
  const remind = () => {
    rest()
    idle.current = setTimeout(() => {
      idle.current = null
      if (!alive() || now.current.solved) return
      const id = begin()
      void say(question.coach.reveal, true).then(() => {
        if (live(id)) remind()
      })
    }, REMIND_MS)
  }

  /** Shows the way: counts or explains aloud, then points at the answer. */
  const coach = async () => {
    const id = begin(true)
    rest()
    setCoaching(true)
    const steps = question.coach
    if (steps.intro) {
      await say(steps.intro, true)
      if (!live(id)) return
    }
    if (steps.count) {
      let things = steps.given ?? []
      mark(things)
      if (things.length > 0) await pause(400)
      for (const thing of steps.count) {
        if (!live(id)) return
        things = [...things, thing]
        mark(things)
        sfx.pop()
        const word = steps.ordinal ? ORDINAL_WORDS[thing] : (NUMBER_WORDS[things.length] ?? String(things.length))
        // The counting words are only said: the words on screen stay as they are.
        await Promise.all([speak(word), pause(COUNT_STEP_MS)])
      }
      if (!live(id)) return
    }
    setPointing(true)
    await say(steps.reveal, true)
    if (!live(id)) return
    setCoaching(false)
    remind()
  }

  // Ask the question; the first time this kind of question is met, show how it is done.
  useMount(() => {
    const firstTime = needsGuide(question.kind)
    now.current.firstTime = firstTime
    const id = begin()
    void say(question.say).then(() => {
      if (!live(id)) return
      if (firstTime) void coach()
      else watch()
    })
    return () => {
      script.current++
      rest()
    }
  })

  const choose = (i: number) => {
    const state = now.current
    if (state.solved || wrong.includes(i)) return
    const right = i === question.answer
    // While the way is being shown, only the answer responds.
    if (!right && (coaching || pointing)) return
    unlockAudio()
    rest()
    const id = begin()
    if (right) {
      const firstTry = wrong.length === 0 && !state.helped
      state.solved = true
      setSolved(true)
      setPointing(false)
      sfx.correct()
      buzz()
      onMark(firstTry)
      if (state.firstTime) markGuided(question.kind)
      // A question that was walked through as an introduction says nothing yet about what she knows.
      else if (question.itemKey) recordItem(question.itemKey, !firstTry)
      void Promise.all([say(question.correctSay, true), pause(CELEBRATE_MS)]).then(() => {
        if (live(id)) onNext()
      })
      return
    }
    const nowWrong = [...wrong, i]
    setWrong(nowWrong)
    sfx.wrong()
    const stuck = nowWrong.length >= 2 || nowWrong.length === question.choices.length - 1
    const explain = question.choices[i].wrongSay ?? tryAgain(Math.random)
    void say(stuck ? explain : `${explain} ${question.hint}`, true).then(() => {
      if (!live(id)) return
      if (stuck) {
        state.helped = true
        void coach()
      } else {
        watch()
      }
    })
  }

  /** She taps a thing in the picture to count it. */
  const count = (thing: number) => {
    const state = now.current
    if (state.solved || coaching || state.counted.includes(thing)) return
    unlockAudio()
    const things = [...state.counted, thing]
    mark(things)
    sfx.pop()
    begin()
    void speak(scene?.places ? ORDINAL_WORDS[thing] : (NUMBER_WORDS[things.length] ?? String(things.length)))
    if (pointing) remind()
    else watch()
  }

  const replay = () => {
    if (now.current.solved) return
    unlockAudio()
    const id = begin()
    void say(question.say).then(() => {
      if (!live(id)) return
      if (pointing) remind()
      else watch()
    })
  }

  const showMe = () => {
    if (now.current.solved) return
    unlockAudio()
    now.current.helped = true
    void coach()
  }

  const split = question.stimulus.kind !== 'none'
  // Nothing to look at: a big "hear it again" button stands where the picture would be.
  const listen = !split && !question.wide
  const layout = split ? 'quiz-split' : listen ? 'quiz-listen' : 'quiz-full'
  const shown = pointing && !solved
  // A long, low picture (a line of animals, a bare number sentence) gets the full width, above the choices.
  const stimulus = question.stimulus
  const row = stimulus.kind === 'queue' || (stimulus.kind === 'equation' && !stimulus.counters)

  return (
    <div className={`screen quiz ${layout}`}>
      <TopBar
        onHome={onHome}
        prompt={question.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={current}
      />
      <main className="quiz-body">
        {split && (
          <section className={row ? 'stimulus stimulus-row' : 'stimulus'}>
            {scene ? (
              <Board scene={scene} counted={counted} onCount={count} label={question.text} />
            ) : (
              <StimulusView stimulus={question.stimulus} question={question} solved={solved} />
            )}
          </section>
        )}
        {listen && (
          <section className="listen-strip">
            <button className={`listen ${talking ? 'talking' : ''}`} onClick={replay} aria-label="Hear it again">
              <Icon name="speaker" />
            </button>
          </section>
        )}
        <section className={`choices n${question.choices.length} ${question.wide ? 'choices-wide' : ''}`}>
          <div className={`choices-grid ${nudges > 0 ? `nudge-${nudges % 2}` : ''}`}>
            {question.choices.map((choice, i) => {
              const isAnswer = i === question.answer
              const isWrong = wrong.includes(i)
              const state = solved && isAnswer ? 'right' : isWrong ? 'wrong' : shown ? (isAnswer ? 'hint' : 'dim') : ''
              return (
                <button
                  key={choice.key}
                  className={`choice ${state}`}
                  onClick={() => choose(i)}
                  aria-label={describe(choice.visual)}
                  aria-disabled={isWrong || solved || (shown && !isAnswer)}
                >
                  <VisualView visual={choice.visual} />
                  {shown && isAnswer && <Hand className="choice-hand" />}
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
    case 'visual':
      return (
        <div className="stimulus-card">
          <VisualView visual={stimulus.visual} />
        </div>
      )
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
    default:
      return null
  }
}
