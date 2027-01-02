/**
 * Fruit Satay: an animal comes to the cart and says what it would like, and
 * she threads the syllables on the stick in their order: bo, la. Then the
 * animal eats them one by one, saying each, and the word comes out whole.
 *
 * A piece that does not come next will not go on. It says its syllable, and
 * the fruit rests for a moment, so trying every piece takes longer than
 * listening for the right one.
 *
 * When the last one has eaten, all of them come back to the cart, each with a
 * stick of their own, to say thank you.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { Look } from '../components/Look'
import { KataText } from '../components/Suku'
import { TopBar } from '../components/TopBar'
import { ID_PHRASES, idPhrase, written } from '../data/bahasa'
import { emojiUrl, type EmojiId } from '../data/emoji'
import { makeSateRound, pieceClip, wantLine, wholeLine, type SateTask } from '../games/sate'
import { clipsOn, loadLines, type Line } from '../lib/clips'
import { useLater, useMount } from '../lib/hooks'
import { shuffle } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useClips, useIdle } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** What the game does with her once: a word of syllables, and later a sentence of words. */
const guideOf = (task: SateTask): string => (task.word ? 'satay' : 'satay-kalimat')
const CUSTOMERS: EmojiId[] = ['panda', 'frog', 'pig', 'fox', 'hamster', 'penguin']
/** With nothing threaded: the word again, then the next piece lights up. */
const IDLE_MS = [9000, 11000]
/** This many pieces that did not fit in a round, and it was trying them all: no stars for that. */
const WILD = 6
const REST_MS = 1200
const BITE_MS = 520
/** How long they all stay at the cart at the end. */
const PARTY_MS = 3000

/** Pieces of fruit: the flesh, its edge, and whether the letters on it are white. */
const FRUIT: [flesh: string, edge: string, light: boolean][] = [
  ['#E8435A', '#B32840', true],
  ['#FFD95A', '#D9A514', false],
  ['#A8DB7F', '#6FA845', false],
  ['#8A5BD0', '#623AA3', true],
  ['#FFB05C', '#DE7F1D', false],
  ['#F9A8C4', '#D96A92', false],
  ['#7CCBEA', '#3D96BC', false],
]

const fruitStyle = (piece: number): CSSProperties => {
  const [flesh, edge, light] = FRUIT[piece % FRUIT.length]
  return { '--flesh': flesh, '--rind': edge, '--on': light ? '#fff' : '#2b2a4c' } as CSSProperties
}

/** A stick of fruit in somebody's paw. */
function SmallSate({ first }: { first: number }) {
  return (
    <svg viewBox="0 0 30 84">
      <path d="M15 2v80" stroke="#C99A5B" strokeWidth={3} strokeLinecap="round" />
      {[0, 1, 2].map((i) => {
        const [flesh, edge] = FRUIT[(first + i) % FRUIT.length]
        return <circle key={i} cx={15} cy={16 + i * 19} r={9} fill={flesh} stroke={edge} strokeWidth={2} />
      })}
    </svg>
  )
}

export function SateGame({ onFinish, onHome }: Props) {
  const [round] = useState<SateTask[]>(() => makeSateRound(getState().games.satay.level, Math.random, itemWeight))
  const [customers] = useState(() => shuffle(Math.random, CUSTOMERS))
  const [heard] = useState(clipsOn)
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  /** The pieces on the stick, by their place in the tray. */
  const [threaded, setThreaded] = useState<number[]>([])
  const [eaten, setEaten] = useState(0)
  const [phase, setPhase] = useState<'thread' | 'eat' | 'away' | 'party'>('thread')
  const [asleep, setAsleep] = useState(true)
  const [shaken, setShaken] = useState<{ piece: number; n: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    clean: true,
    /** On the level with only a picture: the word has been said after all. */
    helped: false,
    firstTime: false,
    misses: 0,
    wrong: 0,
    threaded: [] as number[],
    asleep: true,
    busy: true,
    done: false,
    naps: 0,
    shakes: 0,
    marks: round.map(() => null) as (boolean | null)[],
  })

  const task = () => round[now.current.index]
  /** With the voice off, the word is written out for a grown-up to say. */
  const forGrownUp = () => (heard ? null : `Say: “${task().text}”`)
  /** The piece that comes next. Two may carry the same syllable, as in gi-gi. */
  const nextPiece = (t: SateTask, on: readonly number[]): number =>
    t.pieces.findIndex((piece, i) => !on.includes(i) && written(piece) === written(t.stick[on.length] ?? ''))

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
        const quiet = !task().said && stage === 0
        void tell(quiet ? [idPhrase('mau')] : wantLine(task()), quiet ? null : forGrownUp())
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.helped = false
    s.misses = 0
    s.threaded = []
    s.busy = false
    setIndex(i)
    setThreaded([])
    setEaten(0)
    setPhase('thread')
    setShaken(null)
    setGlow(false)
    const { said } = round[i]
    s.firstTime = needsGuide(guideOf(round[i]))
    setGuiding(s.firstTime)
    const lead: Line = s.firstTime ? [idPhrase(round[i].word ? 'ayosate' : 'ayokalimat'), 450] : [350]
    const line = [...lead, ...(said ? wantLine(round[i]) : [idPhrase('mau')])]
    // The fruit wakes as the word begins; with the picture alone, as the animal has spoken.
    sleep(said || s.firstTime ? 2600 : 1200)
    void tell(line, said ? forGrownUp() : null, (part) => {
      if (part === line.length - 1 && !s.busy) wake()
    })
    wait()
  }

  useMount(() => {
    loadLines(round.flatMap((t) => [wantLine(t), wholeLine(t), t.pieces.map((piece) => pieceClip(t, piece))]))
    loadLines([[idPhrase('enak'), idPhrase('ini'), idPhrase('makasih')]])
    if (needsGuide(guideOf(round[0]))) loadLines([[idPhrase(round[0].word ? 'ayosate' : 'ayokalimat')]])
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
  /** Going home when everything is done is the end of a round that is over: its stars are hers. */
  const home = () => (now.current.marks.includes(null) ? onHome() : finish())

  /** Everybody who has had something comes back: "Terima kasih!" */
  const thank = () => {
    setPhase('party')
    sfx.patter()
    later(finish, PARTY_MS)
    later(() => void tell([idPhrase('makasih')]), 800)
  }

  /** The stick is full: "bo... la... bola. Enak!" */
  const serve = () => {
    const s = now.current
    const { stick, text, word, key } = task()
    const whole = wholeLine(task())
    const clips = stick.map((piece) => pieceClip(task(), piece))
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(guideOf(task()))
      s.firstTime = false
    } else {
      recordItem(key, !s.clean || s.helped)
    }
    setGuiding(false)
    setGlow(false)
    sfx.correct()
    const bite = (n: number) => {
      setEaten(n)
      if (n <= stick.length) sfx.munch()
    }
    const last = s.index + 1 === round.length
    const line: Line = [...clips.flatMap((clip) => [clip, 260]), 60, ...whole, 260, idPhrase('enak')]
    later(() => {
      setPhase('eat')
      let bites = 0
      if (!heard) stick.forEach((_, i) => later(() => bite(i + 1), i * BITE_MS))
      void tell(line, word ? `${stick.map(written).join(' - ')}  →  ${text}` : text, () => {
        // Each syllable is one bite; the whole word and the thanks come after the last.
        if (bites < stick.length) bite(++bites)
      }).then((current) => {
        if (!current) return
        setEaten(stick.length)
        later(() => {
          setPhase('away')
          later(() => {
            if (last) thank()
            else start(s.index + 1)
          }, 420)
        }, 350)
      })
    }, 650)
  }

  const choose = (piece: number) => {
    const s = now.current
    if (s.done || s.busy || s.asleep || s.threaded.includes(piece)) return
    unlockAudio()
    const { stick, pieces } = task()
    const wanted = stick[s.threaded.length]
    if (written(pieces[piece]) !== written(wanted)) {
      if (!s.firstTime) s.clean = false
      s.misses++
      s.wrong++
      setShaken({ piece, n: ++s.shakes })
      sfx.wrong()
      const stuck = s.misses >= 2
      if (stuck) setGlow(true)
      const again: Line = task().said || stuck ? [450, ...wantLine(task())] : []
      void tell([150, idPhrase('ini'), 60, pieceClip(task(), pieces[piece]), ...again], forGrownUp())
      sleep(REST_MS)
      wait(stuck ? 1 : 0)
      return
    }
    s.threaded = [...s.threaded, piece]
    setThreaded(s.threaded)
    setGlow(false)
    buzz()
    sfx.pop()
    if (s.threaded.length === stick.length) {
      serve()
      return
    }
    void tell([pieceClip(task(), wanted)], forGrownUp())
    wait()
  }

  /** The animal says it again. On the level without words, that is help. */
  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!task().said) s.helped = true
    void tell(wantLine(task()), forGrownUp())
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void tell(wantLine(task()), forGrownUp())
    wait(1)
  }

  const { word, stick, text, look, pieces, ghost } = round[index]
  const long = word === undefined
  /** Longer pieces take smaller letters. */
  const letters = Math.max(...pieces.map((piece) => written(piece).length))
  const next = nextPiece(round[index], threaded)
  const eating = phase === 'eat'
  const party = phase === 'party'
  return (
    <div className="screen sate-game">
      <TopBar
        onHome={home}
        prompt={long ? 'Put the sentence in order' : 'Make the word on the stick'}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className={`sate-body ${party ? 'party' : ''}`}>
        <div className="sate-cart">
          <div className="sate-awning" aria-hidden="true" />
          {party && <b className="sate-thanks">{ID_PHRASES.makasih}</b>}
          {party && (
            <div className="sate-party" aria-hidden="true">
              {round.map((_, i) => (
                <span key={i} style={{ '--i': i } as CSSProperties}>
                  <img src={emojiUrl(customers[i % customers.length])} alt="" draggable={false} />
                  <SmallSate first={i * 2} />
                </span>
              ))}
            </div>
          )}
          <div className={`sate-customer ${phase}`} key={index}>
            <img
              key={eating ? `bite-${eaten}` : 'waiting'}
              className={eating && eaten > 0 ? 'bite' : ''}
              src={emojiUrl(customers[index % customers.length])}
              alt=""
              draggable={false}
            />
            <button
              className={`sate-bubble ${talking && !eating ? 'talking' : ''}`}
              style={{ '--letters': text.length } as CSSProperties}
              onClick={replay}
              aria-label="Hear it again"
            >
              <Look look={look} className="sate-look" />
              {phase !== 'thread' &&
                eaten >= stick.length &&
                (word ? <KataText word={word} /> : <span className="kata whole">{text}</span>)}
            </button>
          </div>
          <div
            className={`sate-stick of-${stick.length} ${long ? 'long' : ''} ${phase}`}
            style={{ '--letters': stick.join('').length, '--longest': letters } as CSSProperties}
            key={`stick-${index}`}
          >
            <span className="sate-skewer" aria-hidden="true" />
            {stick.map((suku, slot) => {
              const piece = threaded[slot]
              const dashed = word?.dash === slot + 1 ? 'dashed' : ''
              if (piece === undefined) {
                return (
                  <span
                    key={slot}
                    className={`sate-slot ${slot === threaded.length ? 'next' : ''} ${dashed}`}
                    style={{ '--own': written(suku).length } as CSSProperties}
                  >
                    {ghost && written(suku)}
                  </span>
                )
              }
              return (
                <span
                  key={slot}
                  className={`fruit on ${slot < eaten ? 'eaten' : ''} ${dashed}`}
                  style={{ ...fruitStyle(piece), '--own': written(suku).length } as CSSProperties}
                >
                  <b>{written(suku)}</b>
                </span>
              )
            })}
          </div>
        </div>
        <div className="sate-shelf">
          <div
            className={`sate-tray of-${pieces.length} ${long ? 'long' : ''} ${asleep && phase === 'thread' ? 'asleep' : ''}`}
            style={{ '--longest': letters } as CSSProperties}
            key={`tray-${index}`}
          >
            {pieces.map((suku, piece) => {
              const used = threaded.includes(piece)
              const pointed = piece === next && !asleep && phase === 'thread'
              return (
                <button
                  key={shaken?.piece === piece ? `${piece}-${shaken.n}` : piece}
                  className={`fruit ${used ? 'used' : ''} ${shaken?.piece === piece ? 'shake' : ''} ${
                    (glow || guiding) && pointed ? 'lit' : ''
                  }`}
                  style={fruitStyle(piece)}
                  onClick={() => choose(piece)}
                  disabled={used}
                  aria-label={written(suku)}
                >
                  <b>{written(suku)}</b>
                  {guiding && pointed && <Hand className="words-hand" />}
                </button>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
