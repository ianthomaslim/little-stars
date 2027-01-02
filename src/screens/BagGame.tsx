/**
 * School Bag: listen to what is needed, and pack it. A thing that does not
 * go in stays on the table; when all of it is in, the bag shuts and its
 * owner is off with it. After the last one they are all on the school bus.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { SchoolBag } from '../components/SchoolBag'
import { SchoolBus } from '../components/SchoolBus'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { BAGS, DAYS, dayAfter, makeBagRound, notThatSay, packedSay, wanted, type Bag } from '../games/bag'
import { yes } from '../games/phrases'
import { useLater, useMount } from '../lib/hooks'
import { sample } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'
import '../styles/bag.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const IDLE_MS = [11000, 12000]
/** The things sleep at least this long after a wrong one. */
const NAP_MS = 1300
/** This many wrong things in a round, and it was tapping them all: no stars for that. */
const WILD = 8
const OFF_MS = 2300
/** The bus drives up to the school, and stands there for a moment. */
const BUS_MS = 3800
const HONK_MS = 1500

/** Whose bags they are. None of them is ever a thing to pack. */
const KIDS: EmojiId[] = ['bear', 'rabbit', 'fox', 'panda', 'frog', 'koala', 'monkey', 'mouse']

export function BagGame({ onFinish, onHome }: Props) {
  const [round] = useState<Bag[]>(() => makeBagRound(getState().games.bag.level, Math.random, itemWeight))
  const [kids] = useState(() => sample(Math.random, KIDS, BAGS))
  const [spoken] = useState(voiceOn)
  const [index, setIndex] = useState(0)
  const [packed, setPacked] = useState<number[]>([])
  const [wrong, setWrong] = useState<number | null>(null)
  const [shut, setShut] = useState(false)
  const [riding, setRiding] = useState(false)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => Array.from({ length: BAGS }, () => null))
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { say, talking, caption } = useSay()
  const { asleep, dozing, sleep, wake } = useNap()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    packed: [] as number[],
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    busy: true,
    done: false,
    marks: Array.from({ length: BAGS }, () => null) as (boolean | null)[],
  })

  const bag = () => round[now.current.index]
  const guideOf = (one: Bag) => `bag-${one.kind}`

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void say(stage >= 1 ? bag().hint : bag().say)
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.packed = []
    s.clean = true
    s.misses = 0
    s.busy = false
    s.firstTime = needsGuide(guideOf(round[i]))
    setIndex(i)
    setPacked([])
    setWrong(null)
    setShut(false)
    setGlow(false)
    setGuiding(s.firstTime)
    sleep(Infinity)
    void say(round[i].say).then(() => {
      if (!s.done && s.index === i && !s.busy) wake()
    })
    wait()
  }

  useMount(() => start(0))

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: BAGS,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(BAGS, clean),
      earned: !wild && clean * 5 >= BAGS * 3,
    })
  }
  /** Going home when everything is done is the end of a round that is over: its stars are hers. */
  const home = () => (now.current.marks.includes(null) ? onHome() : finish())

  /** The last bag is packed: everybody gets on the bus. */
  const ride = () => {
    setRiding(true)
    later(sfx.honk, HONK_MS)
    const there = new Promise<void>((resolve) => later(resolve, BUS_MS))
    void Promise.all([say('Off to school!', true), there]).then(finish)
  }

  /** Everything is in: the bag shuts and goes. */
  const off = () => {
    const s = now.current
    const one = bag()
    s.busy = true
    rest()
    sleep(Infinity)
    setGlow(false)
    setGuiding(false)
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) markGuided(guideOf(one))
    else recordItem(one.key, !s.clean)
    later(() => {
      setShut(true)
      sfx.correct()
      buzz()
    }, 420)
    const gone = new Promise<void>((resolve) => later(resolve, OFF_MS))
    const last = s.index + 1 === round.length
    void Promise.all([say(`${yes(Math.random)} The bag is ready.`, true), gone]).then(() =>
      last ? ride() : start(s.index + 1),
    )
  }

  const tap = (at: number) => {
    const s = now.current
    if (s.done || s.busy || dozing() || s.packed.includes(at)) return
    unlockAudio()
    const one = bag()
    if (wanted(one, s.packed).includes(at)) {
      s.packed = [...s.packed, at]
      s.misses = 0
      setPacked(s.packed)
      setWrong(null)
      setGlow(false)
      sfx.pop()
      if (s.packed.length === one.list.length) {
        off()
        return
      }
      void say(packedSay(one.table[at]))
      wait()
      return
    }
    s.misses++
    s.wrong++
    if (!s.firstTime) s.clean = false
    const stuck = s.misses >= 2
    setWrong(at)
    sfx.wrong()
    sleep(NAP_MS)
    later(() => setWrong((was) => (was === at ? null : was)), 700)
    void say(stuck ? `${notThatSay(one, s.packed, at)} ${one.hint}` : notThatSay(one, s.packed, at), true)
    if (stuck) setGlow(true)
    wait(stuck ? 1 : 0)
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    void say(bag().say).then(() => {
      if (!s.busy && !s.done) wake()
    })
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    wake()
    setGlow(true)
    void say(bag().hint, true)
    wait(1)
  }

  const current = round[index]
  const next = wanted(current, packed)
  const helping = (glow || guiding) && !asleep
  const need = current.day && (current.kind === 'today' ? current.day : dayAfter(current.day))
  // With the voice off the list is drawn, as it cannot be heard.
  const drawn = !spoken && !current.note && !current.days

  return (
    <div className="screen bag">
      <TopBar
        onHome={home}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={Math.min(index, BAGS - 1)}
      />
      {riding ? (
        <SchoolBus kids={kids} />
      ) : (
        <main className="bag-body">
          <div className="bag-side">
            {current.note && (
              <ul className="bag-note" aria-label="The list">
                {current.note.map((word, i) => (
                  <li key={word} className={packed.some((at) => current.table[at] === current.list[i]) ? 'ticked' : ''}>
                    {word}
                  </li>
                ))}
              </ul>
            )}
            {drawn && (
              <ol className={`bag-drawn ${current.ordered ? 'ordered' : ''}`} aria-label="The list">
                {(current.kind === 'not' ? current.table.filter((id) => !current.list.includes(id)) : current.list).map(
                  (id, i) => (
                    <li key={i} className={current.kind === 'not' ? 'not' : ''}>
                      <img src={emojiUrl(id)} alt={emojiName(id)} draggable={false} />
                    </li>
                  ),
                )}
              </ol>
            )}
            {current.days && (
              <div className="timetable" role="table" aria-label="Timetable">
                {DAYS.map((day) => (
                  <div
                    key={day}
                    role="row"
                    className={`${current.kind === 'tomorrow' && day === current.day ? 'today' : ''} ${helping && day === need ? 'lit' : ''}`}
                  >
                    <b>{day}</b>
                    {current.days![day].map((id) => (
                      <img key={id} src={emojiUrl(id)} alt={emojiName(id)} draggable={false} />
                    ))}
                  </div>
                ))}
              </div>
            )}
            <div className={`bag-stand ${shut ? 'leaving' : ''}`} key={index}>
              <SchoolBag
                things={packed.map((at) => current.table[at])}
                nth={index}
                shut={shut}
                kid={kids[index]}
                no={wrong !== null}
              />
            </div>
          </div>
          <div className={`desk of-${current.table.length} ${asleep ? 'asleep' : ''}`}>
            {current.table.map((id, i) => {
              const used = packed.includes(i)
              const lit = helping && next.includes(i)
              return (
                <button
                  key={`${index}-${i}`}
                  className={`bag-item ${used ? 'gone' : ''} ${wrong === i ? 'shake' : ''} ${lit ? 'lit' : ''}`}
                  onClick={() => tap(i)}
                  disabled={used || shut}
                  aria-label={emojiName(id)}
                >
                  <img src={emojiUrl(id)} alt="" draggable={false} />
                  {guiding && lit && i === next[0] && <Hand className="bag-item-hand" />}
                </button>
              )
            })}
          </div>
        </main>
      )}
    </div>
  )
}
