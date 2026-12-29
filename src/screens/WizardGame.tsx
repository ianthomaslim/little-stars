/**
 * Word Wizard: c, a, t on the magic table, and a cat above it. She changes
 * the c into an h, and the cat turns into a hat. A wrong letter works its
 * magic too: she sees or hears what it makes, and then it wears off. Later
 * she finds out which letter has to change, makes whole words, reads them,
 * and reads and writes the names of little monsters.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Mascot } from '../components/Mascot'
import { Monster } from '../components/Monster'
import { TopBar } from '../components/TopBar'
import { cvcClip, cvcPicture, cvcSounds, monsterLook, soundOfLetter } from '../data/cvc'
import { GAPS, PHRASES, phraseClip, soundClip, type PhraseId } from '../data/sounds'
import {
  againLine,
  askSay,
  letterAt,
  madeInstead,
  madeSay,
  makeWizardRound,
  solvedLine,
  type WizardKind,
  type WizardTask,
} from '../games/wizard'
import { clipsOn, loadLines, sentence, type Line } from '../lib/clips'
import { useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle, useNap } from '../lib/talk'
import '../styles/wizard.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** With nothing chosen: the word again, with its sounds; then the right one lights up. */
const IDLE_MS = [11000, 12000]
/** This many wrong ones in a round, and it was tapping whatever is there: no stars for that. */
const WILD: Record<WizardKind, number> = { change: 6, find: 8, build: 9, read: 6, monster: 5, name: 9 }
const REST_MS = 1800
const PRAISE: PhraseId[] = ['yes', 'well', 'gotit', 'brilliant', 'right']
/** The first time a new kind of question comes, a hand shows how it goes. */
const GUIDE: Record<WizardKind, string> = {
  change: 'wizard',
  find: 'wizard-find',
  build: 'wizard-build',
  name: 'wizard-build',
  read: 'wizard-read',
  monster: 'wizard-monster',
}

const writes = (kind: WizardKind) => kind === 'build' || kind === 'name'
const picks = (kind: WizardKind) => kind === 'read' || kind === 'monster'
const lettersAtStart = (task: WizardTask) => (writes(task.kind) ? ['', '', ''] : [...(task.from ?? task.word)])

/** The same wrong letter again within this time is a shaky finger. */
const DOUBLE_TAP_MS = 600

export function WizardGame({ onFinish, onHome }: Props) {
  const [round] = useState<WizardTask[]>(() =>
    makeWizardRound(getState().games.wizard.level, Math.random, clipsOn(), itemWeight),
  )
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  /** The letters on the table. */
  const [letters, setLetters] = useState<string[]>(() => lettersAtStart(round[0]))
  /** The word whose picture is above them. */
  const [shown, setShown] = useState<string | null>(() => round[0].from)
  const [puffs, setPuffs] = useState(0)
  /** The place of the letter that is being said. */
  const [lit, setLit] = useState<number | null>(null)
  /** The letter that has to change has been found. */
  const [found, setFound] = useState(true)
  const [used, setUsed] = useState<number[]>([])
  const [tried, setTried] = useState<string[]>([])
  const [shaken, setShaken] = useState<{ id: string; n: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const [solved, setSolved] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const { asleep, dozing, sleep, wake } = useNap()
  const later = useLater()

  const now = useRef({
    index: 0,
    clean: true,
    firstTime: false,
    found: true,
    filled: 0,
    misses: 0,
    wrong: 0,
    missed: { tile: -1, at: 0 },
    busy: false,
    done: false,
    shakes: 0,
    marks: round.map(() => null) as (boolean | null)[],
  })
  const task = () => round[now.current.index]

  /** Says a line, and lights each letter on the table as its sound is heard. */
  const speak = (line: Line, words: string | null = null, onPart?: (at: number) => void) =>
    tell(line, words, (at) => {
      setLit(letterAt(line, at))
      onPart?.(at)
    }).then((current) => {
      if (current) setLit(null)
      return current
    })

  const spelled = () => [...task().word].join(' - ')

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void speak(againLine(task(), GAPS[stage >= 1 ? 0 : 1]), spelled())
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const ask = () => {
    const { line, wakeAt } = task()
    // The letters wake up once she has heard the word.
    void speak(line, null, (at) => {
      if (at >= wakeAt && !now.current.busy) wake()
    })
  }

  const start = (i: number) => {
    const s = now.current
    const next = round[i]
    s.index = i
    s.clean = true
    s.misses = 0
    s.busy = false
    s.filled = 0
    s.found = next.kind !== 'find'
    s.firstTime = needsGuide(GUIDE[next.kind])
    setIndex(i)
    setLetters(lettersAtStart(next))
    setShown(next.from)
    setFound(s.found)
    setUsed([])
    setTried([])
    setShaken(null)
    setGlow(false)
    setSolved(false)
    setGuiding(s.firstTime)
    setLit(null)
    sleep(!clipsOn() || next.kind === 'read' ? 1100 : 7000)
    // Once is enough to be told to read; after that the letters speak for themselves.
    if (next.kind !== 'read' || i === 0) ask()
    else void tell([])
    wait()
  }

  useMount(() => {
    loadLines(
      round.flatMap((t) => [
        t.line,
        solvedLine(t),
        t.tray.map((letter) => soundClip(soundOfLetter(letter))),
        t.choices.map(cvcClip),
      ]),
    )
    loadLines([PRAISE.map(phraseClip)])
    start(0)
  })

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    hush()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD[round[0].kind]
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  const puff = () => setPuffs((n) => n + 1)

  const solve = () => {
    const s = now.current
    const { word, kind, key } = task()
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE[kind])
      s.firstTime = false
    } else {
      recordItem(key, !s.clean)
    }
    setGuiding(false)
    setGlow(false)
    setSolved(true)
    setLetters([...word])
    setShown(word)
    puff()
    sfx.peekaboo()
    buzz()
    const next = () => {
      if (s.index + 1 < round.length) start(s.index + 1)
      else finish()
    }
    void speak([350, ...solvedLine(task()), 260, phraseClip(pick(Math.random, PRAISE))], word).then((current) => {
      if (current) later(next, 500)
    })
  }

  const miss = (id: string) => {
    const s = now.current
    if (!s.firstTime) s.clean = false
    s.misses++
    s.wrong++
    setShaken({ id, n: ++s.shakes })
    const stuck = s.misses >= 2
    if (stuck) setGlow(true)
    wait(stuck ? 1 : 0)
  }

  /** The wrong letter does its magic for a moment, so that she hears why it is not the one. */
  const fizzle = (letter: string) => {
    const s = now.current
    const { from, slot, word } = task()
    if (from === null || slot === null) return
    const made = from.slice(0, slot) + letter + from.slice(slot + 1)
    const real = madeInstead(task(), letter)
    s.busy = true
    rest()
    setLetters([...made])
    setShown(real)
    if (real) puff()
    sfx.wrong()
    const line: Line = real
      ? [250, ...sentence(madeSay(real), [phraseClip('makes'), 80, cvcClip(real)])]
      : [250, ...cvcSounds(made, GAPS[1])]
    void speak(line, `${PHRASES.makes} ${made}.`).then((current) => {
      if (!current) return
      s.busy = false
      setLetters([...from])
      setShown(from)
      miss(`tile-${letter}`)
      later(() => {
        if (!s.busy && !s.done) void speak([phraseClip('listen'), 200, ...againLine(task(), GAPS[1])], word)
      }, 250)
    })
  }

  const tapTile = (i: number) => {
    const s = now.current
    const { tray, word, slot, kind } = task()
    if (s.done || s.busy || !s.found || dozing()) return
    unlockAudio()
    const letter = tray[i]
    if (!writes(kind)) {
      if (letter === word[slot!]) {
        sfx.tap()
        solve()
      } else {
        setTried((was) => [...was, letter])
        fizzle(letter)
      }
      return
    }
    if (letter !== word[s.filled]) {
      // The same tile again at once is a shaky finger: one mistake, not two.
      const time = performance.now()
      if (s.missed.tile === i && time - s.missed.at < DOUBLE_TAP_MS) return
      s.missed = { tile: i, at: time }
      sfx.wrong()
      miss(`tile-${letter}`)
      void speak([soundClip(soundOfLetter(letter)), 500, ...againLine(task(), GAPS[1])], spelled())
      return
    }
    const place = s.filled++
    setLetters([...word].map((one, k) => (k <= place ? one : '')))
    setUsed((was) => [...was, i])
    if (s.filled === word.length) {
      solve()
      return
    }
    sfx.tap()
    setGlow(false)
    s.misses = 0
    void tell([soundClip(soundOfLetter(letter))])
    wait()
  }

  /** A letter on the table: its sound, or, when she has to find the one that changes, her answer. */
  const tapLetter = (place: number) => {
    const s = now.current
    const { kind, slot, word } = task()
    if (s.done || s.busy) return
    unlockAudio()
    if (kind === 'find' && !s.found) {
      if (dozing()) return
      if (place === slot) {
        s.found = true
        s.misses = 0
        setFound(true)
        setGlow(false)
        sfx.star()
        void speak([cvcClip(word), 400, ...cvcSounds(word, GAPS[1])], spelled())
        wait()
      } else {
        sfx.wrong()
        miss(`place-${place}`)
        void speak(
          [cvcClip(task().from!), 450, cvcClip(word), 450, ...cvcSounds(word, GAPS[1])],
          `${task().from} - ${word}`,
        )
      }
      return
    }
    const letter = letters[place]
    if (!letter) return
    void tell([soundClip(soundOfLetter(letter))]).then((current) => {
      if (current) setLit(null)
    })
    setLit(place)
    wait()
  }

  const choose = (id: string) => {
    const s = now.current
    if (s.done || s.busy || dozing()) return
    unlockAudio()
    const { word, kind } = task()
    if (id === word) {
      solve()
      return
    }
    setTried((was) => [...was, id])
    sfx.wrong()
    miss(`choice-${id}`)
    sleep(REST_MS)
    if (kind === 'monster')
      void speak(
        [
          ...sentence(askSay('called', id), [phraseClip('called'), 100, cvcClip(id)]),
          500,
          ...againLine(task(), GAPS[1]),
        ],
        `${PHRASES.called} ${id}.`,
      )
    else void speak([cvcClip(id), 500, phraseClip('listen'), 200, ...cvcSounds(word, GAPS[1])], `That is ${id}.`)
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (task().kind === 'read') void speak([phraseClip('spell')])
    else void speak(againLine(task(), GAPS[1]))
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void speak(againLine(task(), GAPS[0]), spelled())
    wait(1)
  }

  const current = round[index]
  const { kind, word, slot, tray, choices } = current
  const pointing = glow || guiding
  const filled = letters.filter(Boolean).length
  /** Where the hand and the light go: the tile, the letter on the table or the answer that is right. */
  const rightTile = tray.findIndex(
    (letter, i) => !used.includes(i) && letter === (writes(kind) ? word[filled] : word[slot ?? 0]),
  )
  const again = (id: string) => (shaken?.id === id ? `${index}-${id}-${shaken.n}` : `${index}-${id}`)
  const shake = (id: string) => (shaken?.id === id ? 'shake' : '')

  return (
    <div className={`screen wizard wizard-${kind}`}>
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
      <main className="wizard-body">
        <div className="wizard-stage">
          <div className="wizard-table">
            <button className="wizard-show" onClick={replay} aria-label="Hear it again">
              <span className="wizard-who">
                <Mascot mood={solved ? 'cheer' : 'happy'} />
                <svg className="wizard-hat" viewBox="0 0 100 70" aria-hidden="true">
                  <path d="M26 56Q36 34 48 4Q56 12 68 9Q61 20 64 32Q67 46 74 56z" fill="#6A33AC" />
                  <path d="M31 44Q50 52 69 44L71.5 52Q50 60 28 52z" fill="#FFD166" />
                  <ellipse cx={50} cy={58} rx={40} ry={8} fill="#7d45c4" />
                </svg>
              </span>
              <span className="wizard-spot">
                {kind === 'monster' && !solved ? (
                  <b className="wizard-ask">?</b>
                ) : kind === 'name' || kind === 'monster' ? (
                  <Monster
                    key={index}
                    look={monsterLook(word, picks(kind) ? choices : undefined)}
                    happy={solved}
                    className="wizard-thing"
                  />
                ) : shown ? (
                  <img
                    key={`${index}-${shown}`}
                    className={`wizard-thing ${solved ? 'made' : ''}`}
                    src={cvcPicture(shown)}
                    alt=""
                    draggable={false}
                  />
                ) : (
                  <b className="wizard-ask">?</b>
                )}
                {puffs > 0 && <Puff key={puffs} />}
              </span>
            </button>
            {(kind !== 'monster' || solved) && (
              <div className="wizard-letters">
                {letters.map((letter, i) => {
                  const here = kind === 'find' && !found
                  const changing = !solved && found && i === slot
                  return (
                    <button
                      key={again(`place-${i}`)}
                      className={`wizard-letter ${letter ? '' : 'empty'} ${i === lit ? 'lit' : ''} ${
                        changing || (!solved && writes(kind) && i === filled) ? 'changing' : ''
                      } ${here && glow && i === slot ? 'glow' : ''} ${shake(`place-${i}`)}`}
                      onClick={() => tapLetter(i)}
                      aria-label={letter ? `Letter ${letter}` : `Letter ${i + 1}, empty`}
                    >
                      {letter}
                      {here && guiding && !asleep && i === slot && <Hand className="words-hand" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
        <div className="wizard-side">
          {picks(kind) ? (
            <div className={`pick-grid of-${choices.length} ${asleep && !solved ? 'asleep' : ''}`}>
              {choices.map((id) => {
                const right = id === word
                return (
                  <button
                    key={again(`choice-${id}`)}
                    className={`pick-card ${kind === 'monster' ? 'with-name' : ''} ${shake(`choice-${id}`)} ${
                      pointing && right && !asleep ? 'lit' : ''
                    } ${solved ? (right ? 'right' : 'away') : tried.includes(id) ? 'tried' : ''}`}
                    onClick={() => choose(id)}
                    aria-label={id}
                  >
                    {kind === 'monster' ? (
                      <>
                        <Monster look={monsterLook(id, choices)} happy={solved && right} />
                        <b>{id}</b>
                      </>
                    ) : (
                      <img src={cvcPicture(id)} alt="" draggable={false} />
                    )}
                    {guiding && right && !asleep && <Hand className="words-hand" />}
                  </button>
                )
              })}
            </div>
          ) : (
            <div className={`words-tiles wizard-tray ${(asleep || !found) && !solved ? 'asleep' : ''}`}>
              {tray.map((letter, i) =>
                used.includes(i) ? (
                  <span key={`${index}-${i}`} className="letter-tile gone" />
                ) : (
                  <button
                    key={again(`tile-${letter}`)}
                    className={`letter-tile ${shake(`tile-${letter}`)} ${
                      pointing && found && !asleep && i === rightTile ? 'lit' : ''
                    } ${solved ? 'spent' : tried.includes(letter) ? 'tried' : ''}`}
                    onClick={() => tapTile(i)}
                    aria-label={`Letter ${letter}`}
                  >
                    {letter}
                    {guiding && found && !asleep && !solved && i === rightTile && <Hand className="words-hand" />}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

/** A puff of magic smoke with stars in it. */
function Puff() {
  return (
    <svg className="wizard-puff" viewBox="0 0 100 100" aria-hidden="true">
      {[
        [50, 50, 24],
        [30, 42, 17],
        [70, 42, 17],
        [34, 66, 16],
        [66, 66, 16],
      ].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" />
      ))}
      {[
        [14, 20],
        [86, 22],
        [10, 74],
        [90, 72],
        [50, 6],
      ].map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`}
          fill="#FFC531"
          stroke="#E9A400"
          strokeWidth={0.8}
        />
      ))}
    </svg>
  )
}
