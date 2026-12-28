/**
 * Word Train: a picture, and a train with a wagon for each letter of its
 * word. She taps the letters in order to load the wagons; when the word is
 * spelled the train drives off and the next one rolls in.
 *
 * A word that is spelled as it sounds is loaded by its sounds: "c... a...
 * t... cat". Any other word goes by the names of its letters.
 *
 * A letter that does not come next stays where it is and is named. After a
 * second miss on the same wagon the right letter lights up.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { letterSoundsOf, phraseClip, soundClip, wordClip, type PhraseId } from '../data/sounds'
import { yes } from '../games/phrases'
import { GAPS } from '../games/robot'
import { makeWordRound, spelledSay, type Spelling } from '../games/words'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const GUIDE = 'words'
/** With no letter loaded: the word again, then the next letter lights up. */
const IDLE_MS = [12000, 12000]
/** This many wrong letters in a round, and it was tapping every tile: no stars for that. */
const WILD = 8
/** One wrong letter in a word is a slip, and costs nothing: the word's star goes with the second. */
const SLIPS_ALLOWED = 1
const PRAISE: PhraseId[] = ['yes', 'well', 'gotit', 'brilliant', 'right']

/** "c... a... t... cat", for a word that is spelled as it sounds, or null for any other. */
function soundedOut({ picture }: Spelling): Line | null {
  const sounds = clipsOn() ? letterSoundsOf(picture) : null
  return sounds && [...sounds.flatMap((one) => [soundClip(one), GAPS[1]]), 60, wordClip(picture)]
}

function Engine() {
  return (
    <svg className="train-engine" viewBox="0 0 100 100" aria-hidden="true">
      <rect x={52} y={18} width={36} height={50} rx={7} fill="var(--game-shade)" />
      <rect x={59} y={26} width={22} height={18} rx={4} fill="#dff3ff" />
      <rect x={10} y={40} width={62} height={30} rx={9} fill="var(--game)" />
      <rect x={18} y={20} width={13} height={22} rx={3} fill="var(--game-shade)" />
      <rect x={14} y={14} width={21} height={9} rx={4} fill="#2b2a4c" />
      <path d="M10 62 2 72h14z" fill="#2b2a4c" />
      <rect x={6} y={66} width={86} height={7} rx={3.5} fill="#2b2a4c" />
      <circle cx={28} cy={78} r={11} fill="#2b2a4c" />
      <circle cx={28} cy={78} r={4.5} fill="#fff" />
      <circle cx={70} cy={76} r={13} fill="#2b2a4c" />
      <circle cx={70} cy={76} r={5.5} fill="#fff" />
    </svg>
  )
}

export function WordsGame({ onFinish, onHome }: Props) {
  const [round] = useState<Spelling[]>(() =>
    makeWordRound(getState().games.words.level, Math.random, voiceOn(), itemWeight),
  )
  const [index, setIndex] = useState(0)
  /** Which tiles have been loaded, in the order of the wagons. */
  const [loaded, setLoaded] = useState<number[]>([])
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [shaken, setShaken] = useState<{ tile: number; n: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const { say: speak, ...spoken } = useSay()
  const { tell, hush, ...played } = useClips()
  /** Which of the two voices spoke last: the bubble shows its words. */
  const [recorded, setRecorded] = useState(false)
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    loaded: [] as number[],
    clean: true,
    firstTime: false,
    /** Misses on the wagon being loaded. */
    misses: 0,
    /** Wrong letters in this word. */
    slips: 0,
    wrong: 0,
    /** The train is leaving, or the next is rolling in. */
    busy: false,
    done: false,
    marks: round.map(() => null) as (boolean | null)[],
    shakes: 0,
  })

  /** The device's voice, in place of a recording that may still be playing. */
  const say = (text: string, shown = false) => {
    hush()
    setRecorded(false)
    return speak(text, shown)
  }
  const sound = (...told: Parameters<typeof tell>) => {
    setRecorded(true)
    return tell(...told)
  }

  const spelling = () => round[now.current.index]
  const nextLetter = () => spelling().word[now.current.loaded.length]

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void say(spelling().say)
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.loaded = []
    s.clean = true
    s.misses = 0
    s.slips = 0
    s.busy = false
    setIndex(i)
    setShaken(null)
    setLoaded([])
    setGlow(false)
    setLeaving(false)
    setGuiding(s.firstTime)
    void say(round[i].say)
    wait()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
    loadLines([...round.map((word) => soundedOut(word) ?? []), PRAISE.map(phraseClip)])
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
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  /** The last wagon is loaded: the word is spelled out, and the train drives off. */
  const depart = () => {
    const s = now.current
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(round[s.index].key, !s.clean)
    }
    setGuiding(false)
    setGlow(false)
    sfx.correct()
    buzz()
    const next = () => {
      if (s.index + 1 < round.length) start(s.index + 1)
      else finish()
    }
    const line = soundedOut(spelling())
    if (line) {
      // Off it goes with the "Well done!", once the whole word has been heard.
      void sound([...line, 260, phraseClip(pick(Math.random, PRAISE))], spelling().word, (at) => {
        if (at > line.length) setLeaving(true)
      }).then((current) => {
        if (!current) return
        setLeaving(true)
        later(next, 700)
      })
      return
    }
    void say(`${yes(Math.random)} ${spelledSay(spelling().word)}`, true)
    later(() => setLeaving(true), 1900)
    later(next, 3100)
  }

  const tap = (tile: number) => {
    const s = now.current
    if (s.done || s.busy || s.loaded.includes(tile)) return
    unlockAudio()
    const letter = spelling().tiles[tile]
    if (letter === nextLetter()) {
      s.loaded = [...s.loaded, tile]
      s.misses = 0
      setLoaded(s.loaded)
      setGlow(false)
      sfx.pop()
      if (s.loaded.length >= spelling().word.length) {
        depart()
      } else {
        const sounds = clipsOn() ? letterSoundsOf(spelling().picture) : null
        if (sounds) void sound([soundClip(sounds[s.loaded.length - 1])])
        else void say(letter.toUpperCase())
        wait()
      }
      return
    }
    // Not the next letter: it stays put, and is named.
    s.slips++
    if (!s.firstTime && s.slips > SLIPS_ALLOWED) s.clean = false
    s.misses++
    s.wrong++
    setShaken({ tile, n: ++s.shakes })
    sfx.wrong()
    const stuck = s.misses >= 2
    if (stuck) setGlow(true)
    const place = s.loaded.length === 0 ? 'What letter does it start with?' : 'What comes next?'
    void say(`That is ${letter.toUpperCase()}. Listen: ${spelling().word}. ${place}`, true)
    wait(stuck ? 1 : 0)
  }

  const replay = () => {
    // Not while the word is being spelled out: the train leaves when that has been heard.
    if (now.current.done || now.current.busy) return
    unlockAudio()
    void say(spelling().say)
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void say(`${spelling().word}. Next comes ${nextLetter().toUpperCase()}.`, true)
    wait(1)
  }

  const current = round[index]
  const letters = current.word.split('')
  const needed = letters[loaded.length]
  // The tile the light or the hand rests on: the first one left with the letter that comes next.
  const pointed = current.tiles.findIndex((letter, i) => letter === needed && !loaded.includes(i))

  return (
    <div className="screen words">
      <TopBar
        onHome={onHome}
        prompt={current.text}
        caption={recorded ? played.caption : spoken.caption}
        onReplay={replay}
        talking={played.talking || spoken.talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className="words-body">
        <button className="words-picture" onClick={replay} aria-label="Hear the word again">
          <img
            key={index}
            className={loaded.length === letters.length ? 'spelled' : ''}
            src={emojiUrl(current.picture)}
            alt=""
            draggable={false}
          />
        </button>
        <div className="words-track">
          <div
            key={index}
            className={`train ${leaving ? 'leaving' : ''}`}
            style={{ ['--wagons' as string]: letters.length }}
            role="img"
            aria-label={`${loaded.length} of ${letters.length} letters`}
          >
            {letters.map((letter, i) => (
              <span key={i} className={`wagon ${i < loaded.length ? 'full' : ''} ${i === loaded.length ? 'next' : ''}`}>
                {i < loaded.length ? <b>{letter}</b> : current.guide ? <i>{letter}</i> : null}
              </span>
            ))}
            <Engine />
          </div>
        </div>
        <div className="words-tiles" style={{ ['--tiles' as string]: current.tiles.length }}>
          {current.tiles.map((letter, i) =>
            loaded.includes(i) ? (
              <span key={`${index}-${i}`} className="letter-tile gone" />
            ) : (
              <button
                key={shaken?.tile === i ? `${index}-${i}-${shaken.n}` : `${index}-${i}`}
                className={`letter-tile ${shaken?.tile === i ? 'shake' : ''} ${(glow || guiding) && i === pointed ? 'lit' : ''}`}
                onClick={() => tap(i)}
                aria-label={`Letter ${letter}`}
              >
                {letter}
                {guiding && i === pointed && <Hand className="words-hand" />}
              </button>
            ),
          )}
        </div>
      </main>
    </div>
  )
}
