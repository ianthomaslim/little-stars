/**
 * Angklung: bamboo instruments hang in a rack, each with a syllable on it.
 * One is said, she shakes the one that carries it, and it plays the next
 * line of a song while the animals dance. Six lines, and everybody plays the
 * end together.
 *
 * A wrong one only knocks, and says which syllable it is. The rack then
 * hangs still for a moment, so shaking them all is not a way to get there.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { MeetSuku } from '../components/Suku'
import { TopBar } from '../components/TopBar'
import { ID_PRAISE, idPhrase, sukuClip, written } from '../data/bahasa'
import { emojiUrl, type EmojiId } from '../data/emoji'
import {
  BEAT_MS,
  askSuku,
  lineMs,
  makeAngklungRound,
  meetSuku,
  notesOf,
  pickSong,
  sukuTwice,
  type AngklungTask,
} from '../games/angklung'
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

const GUIDE = 'angklung'
const BAND: EmojiId[] = ['tiger', 'elephant', 'monkey']
/** With none shaken yet: the syllable again, then the right one lights up. */
const IDLE_MS = [9000, 11000]
/** This many wrong ones in a round, and it was shaking whatever is there: no stars for that. */
const WILD = 6
const REST_MS = 1500

function Bamboo({ n }: { n: number }) {
  // Two tubes in a frame, cut open at the top like the real ones, the longer one an octave below. No two are alike.
  const cut = n * 6
  return (
    <svg className="angklung-art" viewBox="0 0 140 130" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="M14 6v118M72 6v118M126 6v118" stroke="#B57A35" strokeWidth={6} strokeLinecap="round" />
      <g fill="#F7D48A" stroke="#A9702C" strokeWidth={3.5} strokeLinejoin="round">
        <path d={`M26 ${40 + cut}q0-12 8-12t8 12v24h18v52H26z`} />
        <path d={`M84 ${26 + cut}q0-12 8-12t8 12v26h15v64H84z`} />
      </g>
      <path d="M8 8h124M8 121h124" stroke="#8A5524" strokeWidth={8} strokeLinecap="round" />
    </svg>
  )
}

/** The stage: curtains, a string of lamps, and the mountain of the shadow plays behind the band. */
function Stage() {
  return (
    <svg className="angklung-set" viewBox="0 0 300 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 200v-34q70-26 150-26t150 26v34z" fill="#E3AE68" />
      <path d="M150 24c10 32 52 54 52 92 0 22-16 36-52 36s-52-14-52-36c0-38 42-60 52-92z" fill="#D98A2B" />
      <path
        d="M150 50c8 22 36 40 36 66 0 16-12 25-36 25s-36-9-36-25c0-26 28-44 36-66z"
        fill="#F2C15C"
        stroke="#B9691A"
        strokeWidth={2}
      />
      <path
        d="M150 70v72M150 96q-10-10-20-6M150 96q10-10 20-6M150 116q-14-10-24-2M150 116q14-10 24-2"
        fill="none"
        stroke="#B9691A"
        strokeWidth={4}
        strokeLinecap="round"
      />
    </svg>
  )
}

export function AngklungGame({ onFinish, onHome }: Props) {
  const [round] = useState<AngklungTask[]>(() =>
    makeAngklungRound(getState().games.angklung.level, Math.random, itemWeight),
  )
  const [song] = useState(() => pickSong(Math.random))
  const [heard] = useState(clipsOn)
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [meeting, setMeeting] = useState(false)
  /** The one that is playing, or 'all' at the end. */
  const [ringing, setRinging] = useState<string | null>(null)
  const [asleep, setAsleep] = useState(true)
  const [knocked, setKnocked] = useState<{ suku: string; n: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()

  /** Stops the music: it does not play on when she leaves. */
  const silence = useRef(() => {})
  const now = useRef({
    /** The new word was asked for once more. */
    again: false,
    index: 0,
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    asleep: true,
    busy: true,
    done: false,
    naps: 0,
    knocks: 0,
    marks: round.map(() => null) as (boolean | null)[],
  })

  const task = () => round[now.current.index]
  /** With the voice off, the syllable is written out for a grown-up to say. */
  const forGrownUp = (suku: string) => (heard ? null : `Say: “${written(suku)}”`)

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
        void tell(sukuTwice(task().suku), forGrownUp(task().suku))
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  /** "Bunyikan... bu!" The rack wakes as the syllable begins. */
  const ask = (lead: Line = []) => {
    const s = now.current
    s.busy = false
    setMeeting(false)
    setGuiding(s.firstTime)
    sleep(3000)
    const line = [...lead, ...askSuku(task().suku, s.index)]
    const at = line.indexOf(sukuClip(task().suku))
    void tell(line, forGrownUp(task().suku), (part) => {
      if (part >= at && !s.busy) wake()
    })
    wait()
  }

  const meet = (lead: Line = []) => {
    const { suku } = task()
    void tell([...lead, ...meetSuku(suku).line], forGrownUp(suku)).then((current) => {
      if (current) later(() => ask(), 450)
    })
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.again = false
    s.clean = true
    s.misses = 0
    s.busy = true
    setIndex(i)
    setRinging(null)
    setKnocked(null)
    setGlow(false)
    const lead: Line = i === 0 && s.firstTime ? [idPhrase('ayoangklung'), 450] : []
    if (round[i].meet) {
      setMeeting(true)
      meet(lead)
    } else {
      ask(lead)
    }
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
    loadLines(round.flatMap((t) => [meetSuku(t.suku).line, t.rack.map(sukuClip)]))
    loadLines([['bunyikan', 'mana', 'ini', 'dengar', ...ID_PRAISE].map((p) => idPhrase(p as 'ini'))])
    if (now.current.firstTime) loadLines([[idPhrase('ayoangklung')]])
    start(0)
    return () => silence.current()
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

  /** Plays a line of the song. */
  const music = (line: Parameters<typeof notesOf>[0]) => {
    silence.current = sfx.angklung(notesOf(line), BEAT_MS)
  }

  /** Everybody plays the last two lines. */
  const together = () => {
    setRinging('all')
    const [first, last] = song.lines.slice(-2)
    music(first)
    later(() => music(last), lineMs(first))
    later(finish, lineMs(first) + lineMs(last) + 500)
  }

  const shake = () => {
    const s = now.current
    const { suku, key } = task()
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(key, !s.clean)
    }
    setGuiding(false)
    setGlow(false)
    setRinging(suku)
    buzz()
    const line = song.lines[s.index % song.lines.length]
    // The syllable, a word of praise now and then, and then the music has the stage to itself.
    const words: Line = [sukuClip(suku), ...(s.index % 2 === 1 ? [180, idPhrase(pick(Math.random, ID_PRAISE))] : [])]
    void tell(words, forGrownUp(suku)).then((current) => {
      if (!current) return
      music(line)
      later(
        () => {
          if (s.index + 1 < round.length) start(s.index + 1)
          else together()
        },
        lineMs(line) + 350,
      )
    })
  }

  const choose = (suku: string) => {
    const s = now.current
    if (s.done || s.busy || s.asleep) return
    unlockAudio()
    if (suku === task().suku) {
      shake()
      return
    }
    if (!s.firstTime) s.clean = false
    s.misses++
    s.wrong++
    setKnocked({ suku, n: ++s.knocks })
    sfx.knock()
    const stuck = s.misses >= 2
    if (stuck) setGlow(true)
    void tell(
      [200, idPhrase('ini'), 60, sukuClip(suku), 500, idPhrase('dengar'), 220, sukuClip(task().suku)],
      forGrownUp(task().suku),
    )
    sleep(REST_MS)
    wait(stuck ? 1 : 0)
  }

  const replay = () => {
    const s = now.current
    if (s.done || ringing) return
    unlockAudio()
    if (meeting) {
      // Once more is fine, but tapping on and on must not keep her here.
      if (!s.again) meet()
      s.again = true
      return
    }
    if (s.busy) return
    void tell(sukuTwice(task().suku), forGrownUp(task().suku))
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void tell(sukuTwice(task().suku), forGrownUp(task().suku))
    wait(1)
  }

  const current = round[index]
  const everybody = ringing === 'all'
  return (
    <div className="screen angklung-game">
      <TopBar
        onHome={home}
        prompt={meeting ? 'A new syllable' : 'Shake the one you hear'}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className="angklung-body">
        <div className={`angklung-stage ${ringing ? 'playing' : ''}`}>
          <Stage />
          <button
            className={`angklung-ask ${talking && !ringing ? 'talking' : ''} ${ringing || meeting ? 'away' : ''}`}
            onClick={replay}
            aria-label="Hear it again"
          >
            <Icon name="speaker" />
          </button>
          <div className="angklung-notes" aria-hidden="true">
            {ringing && ['♪', '♫', '♪', '♬'].map((note, i) => <i key={i}>{note}</i>)}
          </div>
          <div className="angklung-band">
            {BAND.map((animal, i) => (
              <img key={animal} src={emojiUrl(animal)} alt="" draggable={false} style={{ '--i': i } as CSSProperties} />
            ))}
          </div>
        </div>
        <div className="angklung-side">
          {!meeting && (
            <div
              key={index}
              className={`angklung-rack of-${current.rack.length} ${asleep && !ringing ? 'asleep' : ''}`}
            >
              {current.rack.map((suku, i) => {
                const right = suku === current.suku
                const wrong = knocked?.suku === suku
                return (
                  <button
                    key={wrong ? `${suku}-${knocked.n}` : suku}
                    className={`angklung ${wrong ? 'knock' : ''} ${
                      (glow || guiding) && right && !asleep ? 'lit' : ''
                    } ${ringing ? (everybody || ringing === suku ? 'ring' : 'still') : ''}`}
                    onClick={() => choose(suku)}
                    aria-label={written(suku)}
                  >
                    <Bamboo n={i % 3} />
                    <b style={{ '--letters': suku.length } as CSSProperties}>{written(suku)}</b>
                    {guiding && right && !asleep && <Hand className="words-hand" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>
        {meeting && (
          <MeetSuku key={index} suku={current.suku} example={meetSuku(current.suku).example} onHear={replay} />
        )}
      </main>
    </div>
  )
}
