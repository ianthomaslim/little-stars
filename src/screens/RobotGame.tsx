/**
 * Robot Talk: Beep the robot says a word one sound at a time, and she picks
 * the picture of it. Later the letters are on its screen and she reads the
 * word herself, tapping a letter when she wants to hear it.
 *
 * The pictures rest until the robot has said the word once. A wrong one says
 * what it is, and the word is said again, a little closer together.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Robot } from '../components/Robot'
import { TopBar } from '../components/TopBar'
import { Look } from '../components/Look'
import { GAPS, PHRASES, lettersOf, phraseClip, soundClip, sounds, type PhraseId } from '../data/sounds'
import {
  lookOf,
  makeRobotRound,
  nameClips,
  nameOf,
  partAt,
  solvedLine,
  taskSounds,
  wrongPictureLine,
  type RobotTask,
  type Shown,
} from '../games/robot'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** With nothing chosen: the word again, closer together; then the picture lights up. */
const IDLE_MS = [11000, 12000]
/** This many wrong pictures in a round, and it was tapping whatever is there: no stars for that. */
const WILD = 6
/** After a wrong picture the others rest, so that listening again is quicker than guessing. */
const REST_MS = 1800
const PRAISE: PhraseId[] = ['yes', 'well', 'gotit', 'brilliant', 'right']

export function RobotGame({ onFinish, onHome }: Props) {
  const [round] = useState<RobotTask[]>(() =>
    makeRobotRound(getState().games.robot.level, Math.random, clipsOn(), itemWeight),
  )
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  /** The sound being said, by its place in the word. */
  const [lit, setLit] = useState<number | null>(null)
  const [asleep, setAsleep] = useState(true)
  const [tried, setTried] = useState<Shown[]>([])
  const [shaken, setShaken] = useState<{ id: Shown; n: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const [solved, setSolved] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    asleep: true,
    busy: false,
    done: false,
    /** Counts the times the pictures have been put to rest, so that an old timer does not wake them early. */
    naps: 0,
    shakes: 0,
    marks: round.map(() => null) as (boolean | null)[],
  })

  const task = () => round[now.current.index]

  /** Says a line and lights each sound of the word as it is heard. `from` is where its sounds begin. */
  const speakWord = (line: Line, from: number, words: string | null = null, onPart?: (at: number) => void) => {
    const count = task().parts.length
    return tell(line, words, (at) => {
      setLit(partAt(line, at, from, count))
      onPart?.(at)
    }).then((current) => {
      if (current) setLit(null)
      return current
    })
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
      if (s.naps === nap && !s.busy) wake()
    }, ms)
  }

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void speakWord(
          taskSounds(task(), GAPS[stage >= 1 ? 2 : 1]),
          0,
          task()
            .parts.map((p) => p.sound)
            .join(' - '),
        )
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const ask = () => {
    const { line, soundsAt, parts, mode, guide } = task()
    // The first word of a kind that she reads is sounded out for her.
    if (now.current.firstTime && mode === 'read') {
      const intro: Line = guide === 'robot-magic' ? [phraseClip('magic'), 350] : [...line, 350]
      const words = guide === 'robot-magic' ? PHRASES.magic : null
      void speakWord([...intro, ...taskSounds(task(), GAPS[0])], intro.length, words)
      return
    }
    // The pictures wake up with the last sound of the word.
    const last = soundsAt + (parts.length - 1) * 2
    void speakWord(line, soundsAt, null, (at) => {
      if (at >= last && mode !== 'read' && !now.current.busy) wake()
    })
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.misses = 0
    s.busy = false
    s.firstTime = needsGuide(round[i].guide)
    setIndex(i)
    setLit(null)
    setTried([])
    setShaken(null)
    setGlow(false)
    setSolved(false)
    setGuiding(s.firstTime)
    const reading = round[i].mode === 'read'
    sleep(!reading ? 7000 : s.firstTime ? 4500 : 1100)
    // Once is enough to be told to read; after that the letters speak for themselves.
    if (!reading || i === 0 || s.firstTime) ask()
    else void tell([])
    wait()
  }

  useMount(() => {
    loadLines(round.flatMap((t) => [t.line, sounds(t.parts, 0), ...t.choices.map(nameClips)]))
    loadLines([[phraseClip('listen'), phraseClip('magic'), ...PRAISE.map(phraseClip)]])
    start(0)
  })

  const finish = () => {
    const s = now.current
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

  const solve = () => {
    const s = now.current
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(task().guide)
      s.firstTime = false
    } else {
      recordItem(task().key, !s.clean)
    }
    setGuiding(false)
    setGlow(false)
    setSolved(true)
    sfx.correct()
    buzz()
    const next = () => {
      if (s.index + 1 < round.length) start(s.index + 1)
      else finish()
    }
    const line: Line = [...solvedLine(task()), 260, phraseClip(pick(Math.random, PRAISE))]
    void speakWord(line, 0, task().word).then((current) => {
      if (current) later(next, 450)
    })
  }

  const choose = (id: Shown) => {
    const s = now.current
    if (s.done || s.busy || s.asleep) return
    unlockAudio()
    if (id === task().picture) {
      solve()
      return
    }
    if (!s.firstTime) s.clean = false
    s.misses++
    s.wrong++
    setTried((was) => [...was, id])
    setShaken({ id, n: ++s.shakes })
    sfx.wrong()
    const stuck = s.misses >= 2
    if (stuck) setGlow(true)
    const { line, soundsAt } = wrongPictureLine(task(), id)
    void speakWord(line, soundsAt, `That is ${nameOf(id)}. Listen again.`)
    sleep(REST_MS)
    wait(stuck ? 1 : 0)
  }

  const hear = (part: number) => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    const { parts } = task()
    void tell([soundClip(parts[part].sound)]).then((current) => {
      if (current) setLit(null)
    })
    setLit(part)
    wait()
  }

  /** One word of two, sounded out: the whole of it is for her to say. */
  const hearWord = (which: number) => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    const { parts, starts } = task()
    const from = starts[which]
    const line = sounds(parts.slice(from, starts[which + 1]), GAPS[1])
    void tell(line, null, (at) => {
      const part = partAt(line, at, 0, parts.length)
      setLit(part === null ? null : from + part)
    }).then((current) => {
      if (current) setLit(null)
    })
    wait()
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (task().mode === 'read') void speakWord(task().line.slice(0, 1), 99)
    else void speakWord(task().line.slice(task().soundsAt), 0)
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    const { parts } = task()
    void speakWord(
      [...taskSounds(task(), GAPS[0]), 500, ...taskSounds(task(), GAPS[2])],
      0,
      parts.map((p) => p.sound).join(' - '),
    )
    wait(1)
  }

  const current = round[index]
  const pointing = glow || guiding
  /** The magic e of cake is a letter of its own, and lights up with the a. */
  const letters = lettersOf(current.parts)
  return (
    <div className="screen robot-game">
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
      <main className="robot-body">
        <div className="robot-stage">
          <Robot key={solved ? 'happy' : 'robot'} mood={solved ? 'happy' : talking ? 'talk' : 'wait'}>
            {current.mode === 'hear' ? (
              // As many lights as there are sounds, and nothing to read: some of these words are not written as they sound.
              <button className="robot-lights" onClick={replay} aria-label="Hear the robot again">
                {current.parts.map((_, i) => (
                  <i key={i} className={i === lit ? 'lit' : ''} />
                ))}
              </button>
            ) : current.starts.length > 1 ? (
              <div className="robot-words">
                {current.starts.map((from, i) => {
                  const word = current.parts.slice(from, current.starts[i + 1])
                  return (
                    <button
                      key={`${index}-${i}`}
                      className="robot-word"
                      onClick={() => hearWord(i)}
                      aria-label={`Word ${i + 1}: hear its sounds`}
                    >
                      {word.map((part, j) => (
                        <span key={j} className={from + j === lit ? 'lit' : ''}>
                          {part.letters}
                        </span>
                      ))}
                    </button>
                  )
                })}
              </div>
            ) : (
              <div
                className="robot-letters"
                style={{
                  ['--parts' as string]: letters.length,
                  ['--letters' as string]: letters.map(({ letters: written }) => written).join('').length,
                }}
              >
                {letters.map(({ letters: written, part }, i) => (
                  <button
                    key={`${index}-${i}`}
                    className={`robot-letter ${part === lit ? 'lit' : ''} ${
                      current.parts[part].letters.includes('_') ? 'magic' : ''
                    }`}
                    onClick={() => hear(part)}
                    aria-label={`Letters ${written}`}
                  >
                    {written}
                  </button>
                ))}
              </div>
            )}
          </Robot>
        </div>
        <div className="robot-side">
          <div className={`pick-grid of-${current.choices.length} ${asleep && !solved ? 'asleep' : ''}`}>
            {current.choices.map((id) => {
              const right = id === current.picture
              return (
                <button
                  key={shaken?.id === id ? `${index}-${id}-${shaken.n}` : `${index}-${id}`}
                  className={`pick-card ${shaken?.id === id ? 'shake' : ''} ${pointing && right ? 'lit' : ''} ${
                    solved ? (right ? 'right' : 'away') : tried.includes(id) ? 'tried' : ''
                  }`}
                  onClick={() => choose(id)}
                  aria-label={nameOf(id)}
                >
                  <Look look={lookOf(id)} className="robot-look" />
                  {guiding && right && !asleep && <Hand className="words-hand" />}
                </button>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
