/**
 * I Spy: pictures pop up from behind the bushes, each with its name, and
 * Twinkle spies something that starts with a sound, or rhymes with a word.
 * What she finds goes into the basket. To count the sounds of a word, cards
 * with dots pop up instead.
 *
 * A wrong picture says its own sound ("dog starts with d"), and the pictures
 * rest for a moment, so tapping everything in sight gets nowhere fast.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { phraseClip, soundClip, wordClip, type PhraseId } from '../data/sounds'
import {
  aboutSpot,
  isRight,
  makeSpyRound,
  namesLine,
  spotsOf,
  spyGuide,
  spyLines,
  written,
  type Spot,
  type SpyTask,
} from '../games/ispy'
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

/** With nothing found: the names and the question again, then the answer lights up. */
const IDLE_MS = [11000, 13000]
/** This many wrong pictures in a round, and it was tapping whatever is there: no stars for that. */
const WILD = 6
const REST_MS = 1700
const PRAISE: PhraseId[] = ['yes', 'well', 'gotit', 'brilliant', 'right']

function Bush({ kind }: { kind: number }) {
  const [light, dark] = [
    ['#6BBF59', '#4E9E40'],
    ['#58B368', '#3F9150'],
    ['#7CC24F', '#5B9F35'],
  ][kind % 3]
  return (
    <svg className="spy-bush" viewBox="0 0 120 46" aria-hidden="true" preserveAspectRatio="none">
      <path d="M4 46C-4 28 10 18 22 22 24 6 46 2 54 14 62 0 86 2 90 18c16-6 32 8 24 28z" fill={light} />
      <path d="M14 46c-2-10 8-16 16-12 4-10 20-10 24 0 6-8 22-8 26 2 10-4 20 2 20 10z" fill={dark} opacity={0.55} />
    </svg>
  )
}

export function SpyGame({ onFinish, onHome }: Props) {
  const [round] = useState<SpyTask[]>(() =>
    makeSpyRound(getState().games.ispy.level, Math.random, clipsOn(), itemWeight),
  )
  const [heard] = useState(clipsOn)
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  /** How many pictures have popped up. */
  const [up, setUp] = useState(0)
  /** The picture being named. */
  const [named, setNamed] = useState<number | null>(null)
  const [found, setFound] = useState<Spot[]>([])
  /** The sound being counted, while a word is taken apart. */
  const [beat, setBeat] = useState<number | null>(null)
  const [basket, setBasket] = useState<EmojiId[]>([])
  const [asleep, setAsleep] = useState(true)
  const [shaken, setShaken] = useState<{ id: Spot; n: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    found: [] as Spot[],
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    asleep: true,
    busy: false,
    done: false,
    naps: 0,
    shakes: 0,
    marks: round.map(() => null) as (boolean | null)[],
  })

  const task = () => round[now.current.index]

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

  /** Says something about a spot. When it is a word in its sounds, the dots count along. */
  const tellAbout = (spot: Spot, after: Line = []) => {
    const own = aboutSpot(task(), spot)
    return tell([...own.line, ...after], own.caption, (at) => {
      if (typeof spot === 'number') setBeat(String(own.line[at]).startsWith('s-') ? at / 2 : null)
    })
  }

  /** The pictures named one after another, each with a little hop, and then the question. */
  const nameAndAsk = (onAsk?: () => void) => {
    const { pictures, line } = task()
    const names = namesLine(pictures)
    void tell([...names, 250, ...line], null, (at) => {
      if (at < names.length) {
        const place = at / 2
        setNamed(place)
        setUp((was) => Math.max(was, place + 1))
      } else {
        setNamed(null)
        onAsk?.()
      }
    })
  }

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
          void tell(task().line)
        } else {
          nameAndAsk()
        }
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.found = []
    s.clean = true
    s.misses = 0
    s.busy = false
    setIndex(i)
    setFound([])
    setNamed(null)
    setShaken(null)
    setGlow(false)
    setBeat(null)
    s.firstTime = needsGuide(spyGuide(round[i]))
    setGuiding(s.firstTime)
    const { line, named: naming, counts } = round[i]
    const spots = spotsOf(round[i])
    if (naming && heard) {
      setUp(0)
      // They wake when the question begins; if no recording comes, all the same a little later.
      sleep(8000)
      later(() => setUp(spots.length), 6500)
      nameAndAsk(() => {
        if (!s.busy) wake()
      })
    } else {
      setUp(spots.length)
      sleep(counts.length > 0 ? 2600 : 1500)
      void tell(line)
    }
    wait()
  }

  useMount(() => {
    loadLines(spyLines(round))
    loadLines([[phraseClip('more'), ...PRAISE.map(phraseClip)]])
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

  const complete = (id: Spot) => {
    const s = now.current
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(spyGuide(task()))
      s.firstTime = false
    } else {
      recordItem(task().key, !s.clean)
    }
    setGuiding(false)
    setGlow(false)
    sfx.correct()
    buzz()
    void tellAbout(id, [260, phraseClip(pick(Math.random, PRAISE))]).then((current) => {
      if (!current) return
      later(() => {
        if (s.index + 1 < round.length) start(s.index + 1)
        else finish()
      }, 450)
    })
  }

  const choose = (id: Spot) => {
    const s = now.current
    if (s.done || s.busy || s.asleep || s.found.includes(id)) return
    unlockAudio()
    if (isRight(task(), id)) {
      s.found = [...s.found, id]
      setFound(s.found)
      const thing = typeof id === 'number' ? task().asked! : id
      setBasket((was) => [...was, thing])
      if (s.found.length >= task().want) {
        complete(id)
      } else {
        sfx.pop()
        setGlow(false)
        void tell([wordClip(thing), 200, phraseClip('more'), 200, soundClip(task().sound)])
        wait()
      }
      return
    }
    if (!s.firstTime) s.clean = false
    s.misses++
    s.wrong++
    setShaken({ id, n: ++s.shakes })
    sfx.wrong()
    const stuck = s.misses >= 2
    if (stuck) setGlow(true)
    void tellAbout(id, [450, ...task().line])
    sleep(REST_MS)
    wait(stuck ? 1 : 0)
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    void tell(task().line)
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    const spots = spotsOf(task())
    setUp(spots.length)
    setGlow(true)
    const answer = spots.find((id) => isRight(task(), id) && !s.found.includes(id))
    if (answer) void tellAbout(answer)
    wait(1)
  }

  const current = round[index]
  const spots = spotsOf(current)
  const pointed = spots.find((id) => isRight(current, id) && !found.includes(id))
  const showLetter = !heard || found.length >= current.want
  return (
    <div className="screen spy">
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
      <main className="spy-garden">
        <svg className="spy-hills" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 120C60 80 130 84 200 112s140 24 200-10v198H0z" fill="#CDEBB0" />
          <path d="M0 190c70-34 150-20 220 0s130 10 180-14v124H0z" fill="#B7DF93" />
        </svg>
        <div className="spy-field">
          {/* They look tired after a wrong one, not while they are being named. */}
          <div key={index} className={`spy-spots of-${spots.length} ${asleep && shaken ? 'tired' : ''}`}>
            {spots.map((id, i) => {
              const right = isRight(current, id) && !found.includes(id)
              return (
                <button
                  key={shaken?.id === id ? `${id}-${shaken.n}` : id}
                  className={`spy-spot ${i < up ? 'up' : ''} ${named === i ? 'named' : ''} ${
                    found.includes(id) && typeof id !== 'number' ? 'found' : ''
                  } ${shaken?.id === id ? 'shake' : ''} ${(glow || guiding) && right && !asleep ? 'lit' : ''}`}
                  onClick={() => choose(id)}
                  aria-label={typeof id === 'number' ? `${id} sounds` : emojiName(id)}
                >
                  {typeof id === 'number' ? (
                    <span className={`spy-thing spy-dots ${found.includes(id) ? 'right' : ''}`}>
                      {Array.from({ length: id }, (_, dot) => (
                        <i key={dot} className={beat !== null && dot <= beat ? 'lit' : ''} />
                      ))}
                    </span>
                  ) : (
                    <img className="spy-thing" src={emojiUrl(id)} alt="" draggable={false} />
                  )}
                  <Bush kind={i} />
                  {guiding && id === pointed && !asleep && <Hand className="words-hand" />}
                </button>
              )
            })}
          </div>
        </div>
        <div className="spy-bar">
          {/*
            The glass shows the letter once the thing is found: the sound first, then how it is written.
            A word that is asked about is in it from the start.
          */}
          <button
            className={`spy-glass ${current.asked ? 'asks' : ''}`}
            onClick={replay}
            aria-label={current.asked ? `Hear it again: ${emojiName(current.asked)}` : 'Hear the sound again'}
          >
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path d="M68 68 92 92" stroke="#8a5a2b" strokeWidth={13} strokeLinecap="round" />
              <circle cx={42} cy={42} r={35} fill="#F2FBFF" stroke="#2b2a4c" strokeWidth={7} />
              <path d="M22 34q6-12 18-13" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            </svg>
            {current.asked ? (
              <img src={emojiUrl(current.asked)} alt="" draggable={false} />
            ) : (
              <b className={written(current.sound).length > 2 ? 'long' : ''}>
                {showLetter ? written(current.sound).replace(' or ', ' ') : '?'}
              </b>
            )}
          </button>
          <div className="spy-basket" role="img" aria-label={`${basket.length} found`}>
            {basket.map((id, i) => (
              <img key={i} src={emojiUrl(id)} alt="" draggable={false} />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
