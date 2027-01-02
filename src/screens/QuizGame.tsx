/**
 * The engine behind the question-and-choices games. It says what to do, and
 * then makes sure she is never left stuck:
 *
 * - the first time a kind of question comes up, it is walked through: the
 *   game counts or explains aloud, then a hand points at the answer to tap;
 * - a wrong tap is explained and followed by a hint on how to work it out;
 * - a second wrong tap, a long wait, or the "show me" button brings the
 *   walk-through back.
 *
 * It also makes sure a round cannot simply be tapped through: the choices
 * sleep while the question is asked and for a moment after a wrong tap, a
 * question she needed help with comes back once at the end, and the stars
 * and the sticker are for answers she found by herself.
 */
import { useRef, useState } from 'react'
import { Board } from '../components/Board'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { RideEnd } from '../components/RideEnd'
import { boardsAt, busGoneAt, busLeavesAt, countOf, sceneFor, type Scene } from '../components/scenes'
import { TopBar } from '../components/TopBar'
import { VisualView } from '../components/Visual'
import { emojiUrl } from '../data/emoji'
import type { QuizGameId } from '../data/games'
import { NUMBER_WORDS, ORDINAL_WORDS } from '../data/letters'
import { RIDES, type RideId } from '../data/rides'
import { makeRound } from '../games'
import { describe } from '../games/describe'
import { tryAgain } from '../games/phrases'
import { RUSH_LIMIT, RUSH_MS, movedAbout, roundScore } from '../games/round'
import type { Question, Stimulus } from '../games/types'
import { loadLines, playLine, stopClips, type Line } from '../lib/clips'
import { calm, useAlive, useLater, useMount, whenIdle } from '../lib/hooks'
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
/** Then the card flies up into the train, the nest or the pond, and somebody is there. */
const FLY_MS = 480
const LANDED_MS = 420
/** So long all the little stars under a number are to be seen. */
const MANY_MS = 1500
/** With nothing tapped: repeat the question, then give the hint, then show the way. */
const IDLE_MS = [10000, 12000, 14000]
/** Once the answer is pointed out, how often to say so again. */
const REMIND_MS = 9000
/** The least time each number stays on screen while the game counts aloud. */
const COUNT_STEP_MS = 480
/** The choices sleep while the question is asked: at least this long, and no longer than this if the voice is slow. */
const LISTEN_MS = [700, 3000]
/** After a wrong tap the choices sleep again, so that guessing is slower than looking; longer after a hurried one. */
const WRONG_PAUSE_MS = 2000
const HURRIED_PAUSE_MS = 3400
const SLOW_DOWN = 'Slow down. Look first.'
/** What the bubble holds in its three lines on the smallest phone, where a line ends early for want of a short word. */
const BUBBLE = 80
const ONCE_MORE = "Let's try this one again."

/** What is said when these things have been counted: "first, second" in a line, "ten, twenty" for sticks of ten. */
function countAloud(scene: Scene | null, counted: number[], ordinal = false): string {
  if (ordinal) return ORDINAL_WORDS[counted[counted.length - 1]]
  const word = countOf(scene, counted)
  return NUMBER_WORDS[Number(word)] ?? word
}

/** One question as it is put to her: the first time round, or coming back because she needed help. */
type Turn = { question: Question; origin: number; again: boolean }

export function QuizGame({ game, onFinish, onHome }: Props) {
  const [round] = useState<Question[]>(() =>
    makeRound(game, getState().games[game].level, { rng: Math.random, voice: voiceOn(), weight: itemWeight }),
  )
  const [turns, setTurns] = useState<Turn[]>(() =>
    round.map((question, origin) => ({ question, origin, again: false })),
  )
  const [step, setStep] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  /** Every question is done: the train leaves, the eggs have hatched. */
  const [full, setFull] = useState(false)
  // The same, for the callbacks that run later; plus what the end of the round needs to know.
  const tally = useRef({ turns, marks, firstTry: 0, hurried: 0 })

  /** `alone` is true when she tapped the right answer first, with no help. */
  const mark = (alone: boolean) => {
    const t = tally.current
    const turn = t.turns[step]
    t.marks = t.marks.map((was, i) => (i === turn.origin ? alone : was))
    setMarks(t.marks)
    if (turn.again) return
    if (alone) {
      t.firstTry++
    } else {
      // She needed help: the question comes back once, after the others, to see what stayed.
      t.turns = [...t.turns, { ...turn, question: movedAbout(turn.question, Math.random), again: true }]
      setTurns(t.turns)
    }
  }

  const finish = () => {
    const t = tally.current
    const alone = t.marks.filter(Boolean).length
    onFinish({
      asked: round.length,
      firstTry: t.firstTry,
      outcome: outcomeFor(round.length, t.firstTry),
      ...roundScore(round.length, alone, t.hurried),
    })
  }

  const next = () => {
    const t = tally.current
    if (step + 1 < t.turns.length) setStep(step + 1)
    // Tapped through without looking: nothing sets off, and she is told how to win.
    else if (t.hurried >= RUSH_LIMIT) finish()
    else setFull(true)
  }

  const ride = RIDES[game]
  const turn = turns[step]
  if (full) return <RideEnd ride={ride} marks={marks} onDone={finish} />
  return (
    <Asking
      key={step}
      question={turn.question}
      again={turn.again}
      marks={marks}
      current={turn.origin}
      ride={ride.id}
      hello={step === 0 ? ride.hello : undefined}
      onMark={mark}
      onHurry={() => tally.current.hurried++}
      onNext={next}
      onHome={onHome}
    />
  )
}

type AskingProps = {
  question: Question
  /** The question has come back for another go. */
  again: boolean
  marks: (boolean | null)[]
  current: number
  /** What is being filled, and what is said about it before the first question. */
  ride: RideId
  hello?: string
  /** Called as soon as the right answer is tapped. */
  onMark: (firstTry: boolean) => void
  /** Called for a wrong answer tapped without looking first. */
  onHurry: () => void
  /** Called after the celebration. */
  onNext: () => void
  onHome: () => void
}

/** One question, from asking it to the right answer. */
function Asking({ question, again, marks, current, ride, hello, onMark, onHurry, onNext, onHome }: AskingProps) {
  const [wrong, setWrong] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  /** The card has arrived in the train, or wherever it goes. */
  const [landed, setLanded] = useState(false)
  /** How the place for this question was when it came up. */
  const [before] = useState(marks[current])
  const answer = useRef<HTMLButtonElement>(null)
  const [counted, setCounted] = useState<number[]>([])
  /** She has needed help: the picture that explains is there, if this question has one. */
  const [aided, setAided] = useState(false)
  /** A hand is pointing at the answer. */
  const [pointing, setPointing] = useState(false)
  /** The game is counting or explaining: taps on wrong answers wait. */
  const [coaching, setCoaching] = useState(false)
  const [talking, setTalking] = useState(false)
  /** The hint or explanation being said, shown in the bubble for a grown-up to read along. */
  const [caption, setCaption] = useState<string | null>(null)
  const [nudges, setNudges] = useState(0)
  /** The choices can be tapped. They sleep while the question is asked and for a moment after a wrong tap. */
  const [awake, setAwake] = useState(false)
  const later = useLater()
  const alive = useAlive()
  // A number that was only heard and read: once it is found, so many little stars come out under it.
  const found = question.choices[question.answer].visual
  const many = /^find-(number|tens)$/.test(question.kind) && found.kind === 'glyph' ? Number(found.text) : 0

  // What the callbacks below need to know when they run later, after speech.
  const now = useRef({
    solved: false,
    helped: false,
    aided: false,
    firstTime: false,
    counted: [] as number[],
    awake: false,
    /** When the choices last woke up. */
    wokeAt: 0,
    /** Counts the times they were put to sleep, so that an old timer cannot wake them early. */
    sleeps: 0,
  })
  // Everything said in sequence is a "script". Starting a new one stops the one before.
  const script = useRef(0)
  const voice = useRef(0)
  const idle = useRef<(() => void) | null>(null)

  const stimulus = (aided && question.aid) || question.stimulus
  const scene = sceneFor(stimulus, solved)

  const begin = (keepCoaching = false) => {
    stopClips()
    if (!keepCoaching) setCoaching(false)
    return ++script.current
  }
  const live = (id: number) => alive() && script.current === id
  const pause = (ms: number) => new Promise<void>((resolve) => later(resolve, ms))

  /**
   * Says something. Help and explanations are also shown as words (`shown`:
   * the same words, or the ones given there), and with the voice off they stay
   * up long enough to be read aloud. The recordings in `line` are heard after
   * the words.
   */
  const say = (text: string, shown: boolean | string = false, line?: Line) => {
    const mine = ++voice.current
    setTalking(true)
    setCaption(typeof shown === 'string' ? shown : shown ? text : null)
    const read = shown && !voiceOn() ? pause(Math.min(4500, 1000 + text.length * 45)) : Promise.resolve()
    const heard = speak(text).then(() => (line && alive() && voice.current === mine ? playLine(line) : undefined))
    return Promise.all([heard, read]).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  const rest = () => {
    idle.current?.()
    idle.current = null
  }

  const wake = () => {
    if (!alive()) return
    now.current.awake = true
    now.current.wokeAt = performance.now()
    setAwake(true)
  }

  /** Puts the choices to sleep for a while. */
  const sleep = (ms: number) => {
    const mine = ++now.current.sleeps
    now.current.awake = false
    setAwake(false)
    later(() => {
      if (now.current.sleeps === mine) wake()
    }, ms)
  }

  const mark = (things: number[]) => {
    now.current.counted = things
    setCounted(things)
  }

  /** Brings the picture that explains. What she had counted in the other one is counted afresh. */
  const explain = () => {
    if (now.current.aided) return
    now.current.aided = true
    setAided(true)
    if (question.aid) mark([])
  }

  /** Waits for a tap. Each time the wait runs out she gets a little more help. */
  const watch = (stage = 0) => {
    rest()
    idle.current = whenIdle(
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
        if (stage > 0) explain()
        void (stage === 0 ? say(question.say) : say(question.hint, true, question.sounds)).then(() => {
          if (live(id)) watch(stage + 1)
        })
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  /** With the answer pointed out, keeps saying which one to tap until she does. */
  const remind = () => {
    rest()
    idle.current = whenIdle(() => {
      idle.current = null
      if (!alive() || now.current.solved) return
      const id = begin()
      void say(question.coach.reveal, true).then(() => {
        if (live(id)) remind()
      })
    }, REMIND_MS)
  }

  /** Shows the way: counts or explains aloud, then points at the answer. */
  const coach = async (atOnce = false) => {
    const id = begin(true)
    rest()
    setCoaching(true)
    explain()
    const steps = atOnce ? { reveal: question.coach.reveal } : question.coach
    const picture = sceneFor(question.aid ?? question.stimulus, false)
    if (steps.intro) {
      await say(steps.intro, true, question.sounds)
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
        // The counting words are only said: the words on screen stay as they are.
        await Promise.all([speak(countAloud(picture, things, steps.ordinal)), pause(COUNT_STEP_MS)])
      }
      if (!live(id)) return
    }
    setPointing(true)
    await say(steps.reveal, true)
    if (!live(id)) return
    setCoaching(false)
    remind()
  }

  /** What there is to fill is said once, the first time she sees it. */
  const begun = async (id: number) => {
    const seen = `ride-${ride}`
    if (!hello || !needsGuide(seen)) return
    await say(hello, true)
    if (live(id)) markGuided(seen)
  }

  // Ask the question; the first time this kind of question is met, show how it is done.
  useMount(() => {
    if (question.sounds) loadLines([question.sounds])
    const firstTime = !again && needsGuide(question.kind)
    now.current.firstTime = firstTime
    const id = begin()
    void begun(id).then(() => {
      if (!live(id)) {
        // She tapped the speaker or a thing in the picture during the hello: nothing else would wake the choices.
        if (alive() && now.current.sleeps === 0) wake()
        return
      }
      const asked = say(again ? `${ONCE_MORE} ${question.say}` : question.say)
      // Listen first, then choose: the choices wake up once the question has been asked.
      void Promise.all([Promise.race([asked, pause(LISTEN_MS[1])]), pause(LISTEN_MS[0])]).then(() => {
        if (now.current.sleeps === 0) wake()
      })
      void asked.then(() => {
        if (!live(id)) return
        if (firstTime) void coach()
        else watch()
      })
    })
    return () => {
      script.current++
      stopClips()
      rest()
    }
  })

  /** Two wrong answers, and the way has not been shown yet: whatever she tapped in between, it is next. */
  const stuck = wrong.length >= 2 || (wrong.length > 0 && wrong.length === question.choices.length - 1)
  const helpNow = () => {
    now.current.helped = true
    void coach()
  }

  /** The right card goes where it belongs: up into the picture at the top. */
  const flyUp = () => {
    const card = answer.current
    const place = document.querySelector('.ride-slot.here')
    if (card && place && !calm()) {
      const [from, to] = [card.getBoundingClientRect(), place.getBoundingClientRect()]
      const [x, y] = [
        to.left + to.width / 2 - from.left - from.width / 2,
        to.top + to.height / 2 - from.top - from.height / 2,
      ]
      const small = (to.width * 0.8) / from.width
      sfx.whoosh()
      card.style.zIndex = '5'
      card.animate(
        [
          { transform: 'none' },
          {
            transform: `translate(${x * 0.35}px, ${y * 0.55 - 24}px) scale(${(1 + small) / 2}) rotate(-7deg)`,
            offset: 0.5,
          },
          { transform: `translate(${x}px, ${y}px) scale(${small})`, opacity: 1, offset: 0.92 },
          { transform: `translate(${x}px, ${y}px) scale(${small * 0.6})`, opacity: 0 },
        ],
        { duration: FLY_MS, easing: 'ease-in-out', fill: 'forwards' },
      )
      later(arrive, FLY_MS * 0.9)
    } else arrive()
  }
  const arrive = () => {
    setLanded(true)
    sfx.hop(current)
  }

  const choose = (i: number) => {
    const state = now.current
    if (state.solved || !state.awake || wrong.includes(i)) return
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
      // The row is whole again: one after the other they hop, each with a note of its own.
      if (stimulus.kind === 'sequence')
        stimulus.items.forEach((_item, i) => later(() => sfx.tinkle(i + 1), HOP_MS * (i + 2)))
      const stars = many > 20 ? many / 10 : many
      for (let i = 0; i < stars; i++) later(() => sfx.tinkle((i % 5) + 1), manyAt(i, stars))
      onMark(firstTry)
      if (state.firstTime) markGuided(question.kind)
      // A question that was walked through as an introduction says nothing yet about what she knows.
      else if (question.itemKey) recordItem(question.itemKey, !firstTry)
      // A line of animals gets on the bus, and off it goes: that is worth waiting for.
      const riders = scene?.places ? scene.things.length : 0
      for (let i = 0; i < riders; i++) later(sfx.flip, boardsAt(i) + 300)
      if (riders) later(sfx.honk, busLeavesAt(riders))
      const enjoy = riders ? busGoneAt(riders) : many ? MANY_MS : CELEBRATE_MS
      later(flyUp, enjoy - 250)
      void Promise.all([say(question.correctSay, true), pause(enjoy - 250 + FLY_MS + LANDED_MS)]).then(() => {
        if (live(id)) onNext()
      })
      return
    }
    const nowWrong = [...wrong, i]
    setWrong(nowWrong)
    sfx.wrong()
    // A wrong answer tapped the moment the choices woke up was a guess, not a look.
    const hurried = performance.now() - state.wokeAt < RUSH_MS
    if (hurried) onHurry()
    sleep(hurried ? HURRIED_PAUSE_MS : WRONG_PAUSE_MS)
    const enough = nowWrong.length >= 2 || nowWrong.length === question.choices.length - 1
    explain()
    const why = question.choices[i].wrongSay ?? tryAgain(Math.random)
    const help = enough ? why : `${why} ${question.hint}`
    const said = hurried ? `${SLOW_DOWN} ${help}` : help
    // When there is no room for all of it, the words that explain are the ones to show.
    void say(said, said.length > BUBBLE ? help : said, enough ? undefined : question.sounds).then(() => {
      if (!live(id)) return
      if (enough) helpNow()
      else watch()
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
    const id = begin()
    void speak(countAloud(scene, things, scene?.places)).then(() => {
      if (stuck && !pointing && live(id)) helpNow()
    })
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
      else if (stuck) helpNow()
      // The first of its kind is still shown how it is done, just a little later.
      else if (now.current.firstTime && !now.current.helped) void coach()
      else watch()
    })
  }

  const showMe = () => {
    if (now.current.solved) return
    unlockAudio()
    now.current.helped = true
    // Asked again while it is being shown: straight to the answer.
    void coach(coaching || pointing)
  }

  // Pictures to look at closely get the room: what is above them is small.
  const large = question.lay === 'large'
  const split = question.stimulus.kind !== 'none' && !large
  // Nothing to look at: a big "hear it again" button stands where the picture would be.
  const listen = !split && !question.wide
  const layout = split ? 'quiz-split' : listen ? 'quiz-listen' : 'quiz-full'
  const shown = pointing && !solved
  const hearAgain = (
    <button className={`listen ${talking ? 'talking' : ''}`} onClick={replay} aria-label="Hear it again">
      <Icon name="speaker" />
    </button>
  )
  // A long, low picture (a line of animals, a bare number sentence) gets the full width, above the choices.
  const row =
    stimulus.kind === 'queue' || stimulus.kind === 'line' || (stimulus.kind === 'equation' && !stimulus.counters)
  // A measured bar is long and low too, but stands beside its choices on a wide screen, so that they can be tall enough.
  const place = row ? 'stimulus-row' : stimulus.kind === 'bar' ? 'stimulus-low' : ''
  const lay = `${question.wide ? 'choices-wide' : ''} ${question.lay ? `choices-${question.lay}` : ''}`

  return (
    <div className={`screen quiz ${layout}`}>
      <TopBar
        onHome={onHome}
        prompt={question.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={landed ? marks : marks.map((mark, i) => (i === current ? before : mark))}
        current={current}
        ride={ride}
      />
      <main className="quiz-body">
        {split && (
          <section className={`stimulus ${place}`}>
            {scene ? (
              <Board scene={scene} counted={counted} onCount={count} label={question.text} glad={solved} />
            ) : stimulus.kind === 'listen' ? (
              hearAgain
            ) : (
              <StimulusView stimulus={stimulus} question={question} solved={solved} />
            )}
          </section>
        )}
        {listen && (
          <section className={`listen-strip ${large ? 'roomy' : ''}`}>
            {stimulus.kind === 'visual' ? (
              <div className="strip-picture">
                <VisualView visual={stimulus.visual} />
              </div>
            ) : (
              hearAgain
            )}
          </section>
        )}
        <section className={`choices n${question.choices.length} ${lay}`}>
          <div className={`choices-grid ${nudges > 0 ? `nudge-${nudges % 2}` : ''} ${awake || solved ? '' : 'asleep'}`}>
            {question.choices.map((choice, i) => {
              const isAnswer = i === question.answer
              const isWrong = wrong.includes(i)
              const state = solved && isAnswer ? 'right' : isWrong ? 'wrong' : shown ? (isAnswer ? 'hint' : 'dim') : ''
              return (
                <button
                  key={choice.key}
                  ref={isAnswer ? answer : undefined}
                  className={`choice ${state} ${solved && isAnswer && question.prize ? 'has-prize' : ''} ${solved && isAnswer && many > 0 ? 'has-many' : ''}`}
                  onClick={() => choose(i)}
                  aria-label={describe(choice.visual)}
                  aria-disabled={isWrong || solved || !awake || (shown && !isAnswer)}
                >
                  <VisualView visual={(aided && choice.aid) || choice.visual} />
                  {solved && isAnswer && question.prize && (
                    <img className="choice-prize" src={emojiUrl(question.prize)} alt="" draggable={false} />
                  )}
                  {solved && isAnswer && many > 0 && <Many of={many} tens={question.kind === 'find-tens'} />}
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

/** A curved arrow between two pictures: this way round. */
function TurnMark({ left }: { left: boolean }) {
  return (
    <svg className="turn-mark" viewBox="0 0 40 26" aria-hidden="true">
      <g transform={left ? 'translate(40 0) scale(-1 1)' : undefined}>
        <path d="M6 21C6 8 26 3 31 14" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" />
        <path d="M22 13h17l-7 12Z" fill="currentColor" />
      </g>
    </svg>
  )
}

/** In a row that is whole again they hop one after the other. */
/** As many little stars as the number says, in tens like the ten frames of the sums. Tens are bars of ten. */
function Many({ of, tens }: { of: number; tens: boolean }) {
  const count = tens ? of / 10 : of
  return (
    <span className={`choice-many ${tens ? 'tens' : ''} ${!tens && of > 10 ? 'two' : ''}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ animationDelay: `${manyAt(i, count)}ms` }} />
      ))}
    </span>
  )
}
/** One after another, and the last of twenty while she is still looking. */
const manyAt = (i: number, count: number) => 260 + i * Math.min(110, 800 / count)

const HOP_MS = 130
const hopAt = (i: number) => ({ ['--hop' as string]: `${HOP_MS * (i + 2)}ms` })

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
        <div className={`sequence ${solved ? 'whole' : ''}`} style={{ ['--n' as string]: stimulus.items.length }}>
          {stimulus.items.map((item, i) =>
            item ? (
              <div className={`sequence-item ${item.kind === 'group' ? 'boxed' : ''}`} key={i} style={hopAt(i)}>
                <VisualView visual={item} />
              </div>
            ) : (
              <div className={`sequence-item sequence-gap ${solved ? 'filled' : ''}`} key={i} style={hopAt(i)}>
                {solved ? <VisualView visual={question.choices[question.answer].visual} /> : <span>?</span>}
              </div>
            ),
          )}
          {stimulus.notes?.texts.map((text, i) => (
            <span
              className={`sequence-note ${stimulus.notes?.between ? 'between' : ''} ${stimulus.notes?.shown ? 'shown' : ''}`}
              key={`note-${i}`}
              aria-hidden={!stimulus.notes?.shown}
            >
              {text.startsWith('turn ') ? <TurnMark left={text === 'turn left'} /> : text}
            </span>
          ))}
        </div>
      )
    case 'grid': {
      const gap = stimulus.items.indexOf(null)
      const { cols } = stimulus
      const near = (i: number) => Math.floor(i / cols) === Math.floor(gap / cols) || i % cols === gap % cols
      return (
        <div className="grid-boxes" style={{ ['--n' as string]: cols }}>
          {stimulus.items.map((item, i) => (
            <div
              className={
                item
                  ? `sequence-item boxed ${stimulus.lit && !near(i) ? 'back' : ''}`
                  : `sequence-item sequence-gap ${solved ? 'filled' : ''}`
              }
              key={i}
            >
              {item ? (
                <VisualView visual={item} />
              ) : solved ? (
                <VisualView visual={question.choices[question.answer].visual} />
              ) : (
                <span>?</span>
              )}
            </div>
          ))}
        </div>
      )
    }
    default:
      return null
  }
}
