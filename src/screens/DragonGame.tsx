/**
 * Dragon Dance: a Chinese character stands on the pearl the dragon is after,
 * and she finds the picture of what it means. Nothing is read out: this is
 * reading. Each one she gets brings a friend with another piece of dragon,
 * and when all have come, the dragon dances.
 *
 * The pearl says its word when it is tapped. That is help, not a mistake:
 * the star still counts, and the character comes back sooner.
 */
import { useRef, useState } from 'react'
import { Dragon } from '../components/Dragon'
import { Hand } from '../components/Hand'
import { Look } from '../components/Look'
import { MeetCard } from '../components/MeetCard'
import { TopBar } from '../components/TopBar'
import { ZH_PRAISE, gloss, zhPhrase, type Chinese } from '../data/chinese'
import { phraseClip } from '../data/sounds'
import { meetWord, said, saidTwice, thisIsWord } from '../games/chinese'
import { makeDragonRound, type DragonTask } from '../games/dragon'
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

const GUIDE = 'dragon'
/** With nothing chosen: the pearl shines, then it says its word and the picture lights up. */
const IDLE_MS = [11000, 9000, 12000]
/** This many wrong pictures in a round, and it was tapping whatever is there: no stars for that. */
const WILD = 6
const REST_MS = 1500
const DANCE_MS = 3000

export function DragonGame({ onFinish, onHome }: Props) {
  const [round] = useState<DragonTask[]>(() => makeDragonRound(getState().games.dragon.level, Math.random, itemWeight))
  const [heard] = useState(clipsOn)
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [dancers, setDancers] = useState(0)
  const [dancing, setDancing] = useState(false)
  const [meeting, setMeeting] = useState(false)
  const [solved, setSolved] = useState(false)
  const [tried, setTried] = useState<string[]>([])
  const [asleep, setAsleep] = useState(true)
  const [shaken, setShaken] = useState<{ id: string; n: number } | null>(null)
  const [shine, setShine] = useState(false)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { tell, hush, talking, caption } = useClips()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    /** The new word was asked for once more. */
    again: false,
    index: 0,
    clean: true,
    /** The pearl has said the word: right, but not yet read. */
    helped: false,
    firstTime: false,
    misses: 0,
    wrong: 0,
    asleep: true,
    busy: true,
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

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        setShine(true)
        if (stage === 0) {
          void tell([zhPhrase('find')])
        } else {
          if (!s.firstTime) s.clean = false
          setGlow(true)
          void tell(saidTwice(said(task().word)), gloss(task().word))
        }
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const ask = (lead: Line = []) => {
    const s = now.current
    s.busy = false
    setMeeting(false)
    setGuiding(s.firstTime)
    sleep(1000)
    // Once is enough to be told to look; after that the pearl speaks for itself.
    void tell(s.index === 0 ? [...lead, zhPhrase('find')] : [])
    wait()
  }

  const meet = (lead: Line = []) => {
    const { word } = task()
    void tell([...lead, ...meetWord(said(word))], heard ? null : gloss(word)).then((current) => {
      if (current) later(() => ask(), 450)
    })
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.again = false
    s.clean = true
    s.helped = false
    s.misses = 0
    s.busy = true
    setIndex(i)
    setTried([])
    setShaken(null)
    setGlow(false)
    setShine(false)
    setSolved(false)
    const lead: Line = i === 0 && s.firstTime ? [phraseClip('dragon'), 450] : []
    if (round[i].meet) {
      setMeeting(true)
      meet(lead)
    } else {
      ask(lead)
    }
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
    loadLines(round.flatMap((t) => [meetWord(said(t.word)), ...t.choices.map(said)]))
    loadLines([[...ZH_PRAISE.map(zhPhrase), zhPhrase('this'), zhPhrase('find')]])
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

  const solve = () => {
    const s = now.current
    s.busy = true
    rest()
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(task().key, !s.clean || s.helped)
    }
    setGuiding(false)
    setGlow(false)
    setShine(false)
    setSolved(true)
    sfx.correct()
    buzz()
    later(() => {
      setDancers((n) => n + 1)
      sfx.pop()
    }, 450)
    const line: Line = [250, ...said(task().word), 300, zhPhrase(pick(Math.random, ZH_PRAISE))]
    void tell(line, gloss(task().word)).then((current) => {
      if (!current) return
      later(() => {
        if (s.index + 1 < round.length) {
          start(s.index + 1)
          return
        }
        setDancing(true)
        sfx.drums()
        later(sfx.drums, 1450)
        later(finish, DANCE_MS)
      }, 450)
    })
  }

  const choose = (word: Chinese) => {
    const s = now.current
    if (s.done || s.busy || s.asleep) return
    unlockAudio()
    if (word === task().word) {
      solve()
      return
    }
    if (!s.firstTime) s.clean = false
    s.misses++
    s.wrong++
    setTried((was) => [...was, word.id])
    setShaken({ id: word.id, n: ++s.shakes })
    sfx.wrong()
    const stuck = s.misses >= 2
    if (stuck) setGlow(true)
    void tell(
      [...thisIsWord(said(word)), ...(stuck ? [550, zhPhrase('find'), 250, ...said(task().word)] : [])],
      gloss(word),
    )
    sleep(REST_MS)
    wait(stuck ? 1 : 0)
  }

  /** The pearl reads itself out. */
  const hear = () => {
    const s = now.current
    if (s.done || dancing) return
    unlockAudio()
    if (meeting) {
      // Once more is fine, but tapping on and on must not keep her here.
      if (!s.again) meet()
      s.again = true
      return
    }
    if (s.busy) return
    s.helped = true
    void tell(saidTwice(said(task().word)), heard ? null : `${task().word.hanzi} ${task().word.pinyin}`)
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    setGlow(true)
    void tell(saidTwice(said(task().word)), gloss(task().word))
    wait(1)
  }

  const current = round[index]
  const pointing = glow || guiding
  return (
    <div className="screen dragon-game">
      <TopBar
        onHome={home}
        prompt={meeting ? 'A new Chinese character' : 'Read it, and find its picture'}
        caption={caption}
        onReplay={hear}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className={`dragon-body ${dancing ? 'party' : meeting ? 'meets' : ''}`}>
        <div className="dragon-stage">
          <button
            key={index}
            className={`dragon-pearl ${shine ? 'shine' : ''} ${meeting || dancing ? 'away' : ''}`}
            onClick={hear}
            aria-label={`${current.word.hanzi}. Tap to hear it.`}
          >
            <b className={`kai of-${current.word.hanzi.length}`}>{current.word.hanzi}</b>
          </button>
          <Dragon dancers={dancers} dancing={dancing} />
        </div>
        <div className="dragon-side">
          {!meeting && !dancing && (
            <div className={`pick-grid of-${current.choices.length} ${asleep && !solved ? 'asleep' : ''}`} key={index}>
              {current.choices.map((word) => {
                const right = word === current.word
                return (
                  <button
                    key={shaken?.id === word.id ? `${word.id}-${shaken.n}` : word.id}
                    className={`pick-card ${shaken?.id === word.id ? 'shake' : ''} ${pointing && right ? 'lit' : ''} ${
                      solved ? (right ? 'right' : 'away') : tried.includes(word.id) ? 'tried' : ''
                    }`}
                    onClick={() => choose(word)}
                    aria-label={word.means}
                  >
                    <Look look={word.look} className="dragon-look" />
                    {guiding && right && !asleep && <Hand className="words-hand" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>
        {meeting && <MeetCard key={index} word={current.word} onHear={hear} />}
      </main>
    </div>
  )
}
