/**
 * Word Train: a picture, and a train with a wagon for each letter of its
 * word. She taps the letters in order to load the wagons; when the word is
 * spelled the picture hops on, the train drives off with it and the next one
 * rolls in.
 *
 * A word that is spelled as it sounds is loaded by its sounds: "c... a...
 * t... cat", and later "sh... i... p... ship", with a wagon for each sound.
 * Any other word goes by the names of its letters. A word that is not a
 * thing (said, was) is heard in a sentence, which is on a card with a gap
 * for it; the first time, its letters are there to copy.
 *
 * A letter that does not come next stays where it is and is named. After a
 * second miss on the same wagon the right letter lights up.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { GAPS, phraseClip, soundClip, wordClip, type PhraseId, soundIn } from '../data/sounds'
import { yes } from '../games/phrases'
import { makeWordRound, soundOfPiece, spelledSay, type Spelling } from '../games/words'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle, useSay } from '../lib/talk'
import { Country, Sky } from '../worlds/Sky'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const GUIDE = 'words'
/** With no letter loaded: the word again, then the next letter lights up. */
const IDLE_MS = [12000, 12000]
/** This many wrong letters in a round, and it was tapping every tile: no stars for that. */
const WILD = 8
/** The same wrong letter again within this time is a shaky finger. */
const DOUBLE_TAP_MS = 600
/** One wrong letter in a word is a slip, and costs nothing: the word's star goes with the second. */
const SLIPS_ALLOWED = 1
const PRAISE: PhraseId[] = ['yes', 'well', 'gotit', 'brilliant', 'right']

/** "c... a... t... cat", for a word that is spelled as it sounds, or null for any other. */
function soundedOut({ picture, sounds }: Spelling): Line | null {
  if (!sounds || !clipsOn()) return null
  return [...sounds.flatMap((one) => [soundIn(one, GAPS[1]), GAPS[1]]), 60, wordClip(picture)]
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

/** The country the train goes through. */
function Land() {
  return (
    <svg className="words-land" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 30Q60 0 150 20T300 14T400 26V100H0z" fill="#cdebb0" />
      <path d="M0 52Q110 26 210 46T400 40V100H0z" fill="#b7df93" />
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
    missed: { tile: -1, at: 0 },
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
  const nextPiece = () => spelling().pieces[now.current.loaded.length]
  /** With a wagon for each sound, a piece goes by its sound: "sh" has no name of its own. */
  const bySound = () => clipsOn() && spelling().sounds !== null && spelling().pieces.some((piece) => piece.length > 1)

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
      wild,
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
    } else if (!spelling().meet) {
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
    const moment = new Promise<void>((resolve) => later(resolve, 1900))
    void Promise.all([say(`${yes(Math.random)} ${spelledSay(spelling().word)}`, true), moment]).then(() => {
      setLeaving(true)
      later(next, 1200)
    })
  }

  const tap = (tile: number) => {
    const s = now.current
    if (s.done || s.busy || s.loaded.includes(tile)) return
    unlockAudio()
    const { tiles, pieces, sounds, word, picture } = spelling()
    const piece = tiles[tile]
    if (piece === nextPiece()) {
      s.loaded = [...s.loaded, tile]
      s.misses = 0
      setLoaded(s.loaded)
      setGlow(false)
      sfx.pop()
      if (s.loaded.length >= pieces.length) {
        depart()
      } else {
        if (sounds && clipsOn()) void sound([soundClip(sounds[s.loaded.length - 1])])
        else void say(piece.toUpperCase())
        wait()
      }
      return
    }
    // Not the next letter: it stays put, and is named. A shaky finger taps twice: that is one mistake, not two.
    const time = performance.now()
    if (s.missed.tile === tile && time - s.missed.at < DOUBLE_TAP_MS) return
    s.missed = { tile, at: time }
    s.slips++
    if (!s.firstTime && s.slips > SLIPS_ALLOWED) s.clean = false
    s.misses++
    s.wrong++
    setShaken({ tile, n: ++s.shakes })
    sfx.wrong()
    const stuck = s.misses >= 2
    if (stuck) setGlow(true)
    const own = soundOfPiece(piece)
    if (bySound() && own) {
      void sound(
        [phraseClip('this'), 120, soundClip(own), 420, phraseClip('listen'), 160, wordClip(picture)],
        `This one says ${own}. Listen again: ${word}.`,
      )
    } else {
      const place = s.loaded.length === 0 ? 'What letter does it start with?' : 'What comes next?'
      void say(`That is ${piece.toUpperCase()}. Listen: ${word}. ${place}`, true)
    }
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
    const { word, picture, sounds } = spelling()
    if (bySound()) {
      const line: Line = [wordClip(picture), 300, phraseClip('find'), 120, soundClip(sounds![s.loaded.length])]
      void sound(line, `${word}. Now find ${nextPiece()}.`)
    } else {
      void say(`${word}. Next comes ${nextPiece().toUpperCase()}.`, true)
    }
    wait(1)
  }

  const current = round[index]
  const { pieces, sentence } = current
  const needed = pieces[loaded.length]
  const spelled = loaded.length === pieces.length
  // The picture of a word goes along on the train. Beside a sentence it is not the word itself, and stays.
  const rides = spelled && !sentence
  // The tile the light or the hand rests on: the first one left with the letter that comes next.
  const pointed = current.tiles.findIndex((piece, i) => piece === needed && !loaded.includes(i))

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
        <Sky />
        <Land />
        <button
          className={`words-picture ${sentence ? 'with-sentence' : ''}`}
          onClick={replay}
          aria-label="Hear the word again"
        >
          <img
            key={index}
            className={`${spelled ? 'spelled' : ''} ${rides ? 'aboard' : ''}`}
            src={emojiUrl(current.picture)}
            alt=""
            draggable={false}
          />
          {sentence && (
            <span className="words-sentence">
              {sentence[0]}
              <b className={spelled ? 'in' : ''}>{spelled || current.meet ? current.word : ''}</b>
              {sentence[1]}
            </span>
          )}
        </button>
        <div className="words-track">
          <Country className="words-trees" />
          <div
            key={index}
            className={`train ${leaving ? 'leaving' : ''}`}
            style={{ ['--wagons' as string]: pieces.length }}
            role="img"
            aria-label={`${loaded.length} of ${pieces.length} loaded`}
          >
            {pieces.map((piece, i) => (
              <span
                key={i}
                className={`wagon ${piece.length > 1 ? 'two' : ''} ${i < loaded.length ? 'full' : ''} ${i === loaded.length ? 'next' : ''}`}
              >
                {i < loaded.length ? <b>{piece}</b> : current.guide ? <i>{piece}</i> : null}
                {rides && i === (pieces.length - 1) >> 1 && (
                  <img className="train-rider" src={emojiUrl(current.picture)} alt="" draggable={false} />
                )}
              </span>
            ))}
            <Engine />
          </div>
        </div>
        <div className="words-tiles" style={{ ['--tiles' as string]: current.tiles.length }}>
          {current.tiles.map((piece, i) =>
            loaded.includes(i) ? (
              <span key={`${index}-${i}`} className="letter-tile gone" />
            ) : (
              <button
                key={shaken?.tile === i ? `${index}-${i}-${shaken.n}` : `${index}-${i}`}
                className={`letter-tile ${piece.length > 1 ? 'two' : ''} ${shaken?.tile === i ? 'shake' : ''} ${(glow || guiding) && i === pointed ? 'lit' : ''}`}
                onClick={() => tap(i)}
                aria-label={piece.length > 1 ? `Letters ${piece}` : `Letter ${piece}`}
              >
                {piece}
                {guiding && i === pointed && <Hand className="words-hand" />}
              </button>
            ),
          )}
        </div>
      </main>
    </div>
  )
}
