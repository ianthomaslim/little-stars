/**
 * Peekaboo: a story is told and acted out. Rabbits hop into a hat, some hop
 * out again, and she taps how many are in there now. When she is right the
 * lid comes off and they pop up one after another.
 *
 * The pad wakes only when the story has been told. A wrong number gets one
 * quick peek inside; after two, they are counted together. On the later
 * levels she says first whether to add or to take away.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { NumberPad } from '../components/NumberPad'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import { makeStories, padFor, type Beat, type Peek, type Sign, type Story } from '../games/peekaboo'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** Said before the first story of a sort, which is worked out together. */
const LEADS: Record<string, string> = {
  peekaboo: 'Peekaboo! Listen to the story.',
  'peekaboo-three': 'Three kinds this time. Listen to the story.',
  'peekaboo-steps': 'Two things happen this time. Listen to the story.',
  'peekaboo-first': 'How many were there at first? Listen to the story.',
}
/** With nothing done: the question again, then counting together. */
const IDLE_MS = [11000, 12000]
/** The pad rests this long after a wrong tap. */
const REST_MS = 1600
/** How soon after the question begins she may answer. */
const LISTEN_MS = 700
/** This many wrong taps in a round, and it was guessing: no stars for that. */
const WILD = 6
/** Counting together, one at a time. */
const COUNT_MS = 620

/** How far apart they set off: a few take their time, many hurry. */
const stepMs = (many: number) => (many <= 5 ? 330 : many <= 10 ? 230 : 160)
/** How long one hop takes. */
const HOP_MS = 700
const HIDDEN = 1

function walkMs(walk: Beat['walk']): number {
  if (!walk) return 700
  const many = walk.many ?? HIDDEN
  // Those who come out stand there a moment to be counted before they are off.
  return (many - 1) * stepMs(many) + HOP_MS + (walk.way === 'in' ? 500 : 1300)
}

type Walking = NonNullable<Beat['walk']> & { n: number }
type Phase = 'tell' | 'sign' | 'number' | 'won'
type Lid = 'shut' | 'peek' | 'open'

/** Where one of a row stands: five to a row, ten when there are many. */
function placeOf(i: number, many: number): CSSProperties {
  const perRow = many <= 5 ? many : many <= 10 ? 5 : 10
  const row = Math.floor(i / perRow)
  const inRow = Math.min(perRow, many - row * perRow)
  const vars = {
    '--i': i,
    '--col': (i % perRow) - (inRow - 1) / 2,
    // The first row stands behind the second.
    '--row': Math.ceil(many / perRow) - 1 - row,
    '--per': Math.max(perRow, 3),
    '--rows': Math.ceil(many / perRow),
    '--step': `${stepMs(many)}ms`,
    '--stay': `${(many - 1) * stepMs(many) + HOP_MS + 650}ms`,
  }
  return vars as CSSProperties
}

export function PeekabooGame({ onFinish, onHome }: Props) {
  const [level] = useState(() => getState().games.peekaboo.level)
  const [round] = useState<Story[]>(() => makeStories(level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [phase, setPhase] = useState<Phase>('tell')
  const [walking, setWalking] = useState<Walking | null>(null)
  /** The number on the sign, or the question mark. */
  const [plate, setPlate] = useState<number | '?' | null>(null)
  /** For comparing: how many of the friends have been told about. */
  const [told, setTold] = useState(0)
  const [lid, setLid] = useState<Lid>('shut')
  /** How many have been counted, or have popped up; all of them in a peek. */
  const [shown, setShown] = useState(0)
  const [signDone, setSignDone] = useState(false)
  const [shaken, setShaken] = useState<{ n: number; k: number } | null>(null)
  const [signShaken, setSignShaken] = useState<{ sign: Sign; k: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const { asleep, dozing, sleep, wake } = useNap()
  const later = useLater()
  const alive = useAlive()

  const now = useRef({
    index: 0,
    phase: 'tell' as Phase,
    clean: true,
    signDone: false,
    firstTime: false,
    misses: 0,
    wrong: 0,
    done: false,
    /** Only the latest script (a story, a peek, counting together) may go on. */
    run: 0,
    shakes: 0,
    marks: round.map(() => null) as (boolean | null)[],
  })

  const story = () => round[now.current.index]
  const pause = (ms: number) => new Promise<void>((resolve) => later(resolve, ms))
  const begin = () => {
    rest()
    return ++now.current.run
  }
  /** Nothing goes on once a newer script has begun, or she has gone home. */
  const live = (run: number) => alive() && now.current.run === run && !now.current.done
  const enter = (next: Phase) => {
    now.current.phase = next
    setPhase(next)
  }

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.phase === 'won' || s.phase === 'tell') return
        if (stage === 0) {
          void say(story().ask)
          wait(1)
          return
        }
        help()
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  /** The question, once the story has been told; the answers wake as it is said. */
  const ask = () => {
    const s = now.current
    enter(story().signed && !s.signDone ? 'sign' : 'number')
    setWalking(null)
    if (s.firstTime && story().guide !== 'peekaboo') {
      // A new sort of story: the lid comes off, and they are counted together.
      const run = begin()
      sleep(Infinity)
      void say(story().ask, true).then(() => {
        if (live(run)) help()
      })
      return
    }
    setGuiding(s.firstTime)
    sleep(LISTEN_MS)
    void say(story().ask)
    wait()
  }

  /** Tells the story from the beginning, with everybody coming and going. */
  const tell = async (lead?: string) => {
    const s = now.current
    const run = begin()
    enter('tell')
    sleep(Infinity)
    setLid('shut')
    setShown(0)
    setGlow(false)
    setGuiding(false)
    setWalking(null)
    setPlate(null)
    setTold(0)
    if (lead) {
      await say(lead, true)
      if (!live(run)) return
    }
    for (const [i, beat] of story().beats.entries()) {
      const { walk } = beat
      setWalking(walk ? { ...walk, n: run * 10 + i } : null)
      // A number that was told no longer holds once somebody comes or goes.
      setPlate(beat.sign === null ? '?' : (beat.sign ?? null))
      setTold(i + 1)
      if (walk) {
        const many = walk.many ?? HIDDEN
        for (let k = 0; k < many; k++)
          later(
            () => {
              if (live(run)) sfx.pop()
            },
            (walk.way === 'in' ? 450 : 0) + k * stepMs(many) + (walk.way === 'in' ? HOP_MS / 2 : 0),
          )
      }
      await Promise.all([say(beat.say, true), pause(walkMs(walk))])
      if (!live(run)) return
    }
    if (s.phase === 'tell') ask()
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.misses = 0
    s.signDone = false
    s.firstTime = needsGuide(story().guide)
    setIndex(i)
    setSignDone(false)
    setShaken(null)
    setSignShaken(null)
    void tell(s.firstTime ? LEADS[story().guide] : undefined)
  }

  useMount(() => start(0))

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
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

  /** The lid comes off and stays off: they are counted together, and the number lights up. */
  function help() {
    const s = now.current
    const { sum, answer, look, why, peek } = story()
    if (!s.firstTime) s.clean = false
    if (s.phase === 'sign') {
      setGlow(true)
      sleep(600)
      void say(why, true)
      wait(1)
      return
    }
    const run = begin()
    sleep(Infinity)
    setLid('open')
    setShown(0)
    void (async () => {
      await say(look, true)
      if (!live(run)) return
      // With many of them, on from the number she knows: 12... 13, 14, 15.
      const known = answer > 10 && sum.sign === '+' && sum.total === null ? (sum.left ?? 0) : 0
      for (let n = known || 1; n <= answer; n++) {
        setShown(n)
        sfx.pop()
        await Promise.all([speak(NUMBER_WORDS[n] ?? String(n)), pause(n === known ? 1100 : COUNT_MS)])
        if (!live(run)) return
      }
      setShown(peek.flat().length)
      setGlow(true)
      setGuiding(s.firstTime)
      wake()
      void say(`${NUMBER_WORDS[answer] ?? answer}! Tap the number ${answer}.`, true)
      wait(1)
    })()
  }

  /** Right: everybody pops up, and the sum is said. */
  const reveal = () => {
    const s = now.current
    const run = begin()
    enter('won')
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(story().guide)
      s.firstTime = false
    } else {
      recordItem(story().key, !s.clean)
    }
    setGuiding(false)
    setGlow(false)
    setShaken(null)
    buzz()
    void (async () => {
      const { answer, peek, done } = story()
      const all = peek.flat().length
      setLid('open')
      setShown(0)
      sfx.peekaboo()
      await Promise.all([say('Peekaboo!'), pause(500)])
      if (!live(run)) return
      for (let n = 1; n <= answer; n++) {
        setShown(n)
        sfx.hop(n)
        await pause(answer > 10 ? 110 : 190)
        if (!live(run)) return
      }
      setShown(all)
      await Promise.all([say(done, true), pause(1900)])
      if (!live(run)) return
      await pause(500)
      if (!live(run)) return
      if (s.index + 1 < round.length) start(s.index + 1)
      else finish()
    })()
  }

  const chooseSign = (sign: Sign) => {
    const s = now.current
    if (s.done || s.phase !== 'sign' || dozing()) return
    unlockAudio()
    if (sign !== story().sum.sign) {
      if (!s.firstTime) s.clean = false
      s.wrong++
      setSignShaken({ sign, k: ++s.shakes })
      setGlow(true)
      sfx.wrong()
      sleep(REST_MS)
      void say(story().why, true)
      wait(1)
      return
    }
    s.signDone = true
    setSignDone(true)
    setSignShaken(null)
    setGlow(false)
    sfx.correct()
    const { sum } = story()
    enter('number')
    sleep(LISTEN_MS)
    void say(`${sum.left} ${sum.sign === '+' ? 'and' : 'take away'} ${sum.right}. ${story().ask}`)
    wait()
  }

  const choose = (n: number) => {
    const s = now.current
    if (s.done || s.phase !== 'number' || dozing()) return
    unlockAudio()
    if (n === story().answer) {
      reveal()
      return
    }
    if (!s.firstTime) s.clean = false
    s.misses++
    s.wrong++
    setShaken({ n, k: ++s.shakes })
    sfx.wrong()
    if (s.misses >= 2) {
      help()
      return
    }
    // One quick peek: long enough to count them, and then they hide again.
    const run = begin()
    const { peek, look } = story()
    const all = peek.flat().length
    sleep(Infinity)
    setLid('peek')
    setShown(all)
    void Promise.all([say(`${n}? Let's peek! ${look}`, true), pause(2200 + all * 260)]).then(() => {
      if (!live(run)) return
      setLid('shut')
      ask()
    })
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.phase === 'won') return
    unlockAudio()
    void tell()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.phase === 'won' || s.phase === 'tell') return
    unlockAudio()
    help()
  }

  const current = round[index]
  const { sum, friends, place, peek } = current
  const won = phase === 'won'
  const written =
    phase !== 'tell' && (current.signed || sum.left === null || sum.right === null || Boolean(sum.then) || won)
  const lit = glow || guiding ? current.answer : null
  return (
    <div className="screen peekaboo">
      <TopBar
        onHome={onHome}
        prompt={phase === 'tell' ? 'Listen to the story' : current.ask}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className="peek-body">
        <div className={`peek-stage at-${friends ? 'friends' : place.id}`} key={index}>
          {friends ? (
            <div className="peek-rows">
              {friends.map((friend, row) => (
                <div className="peek-row" key={friend}>
                  <img className="peek-friend" src={emojiUrl(friend)} alt={emojiName(friend)} draggable={false} />
                  {row === 0 ? (
                    told > 0 && <Guests list={peek[0]} shown={null} />
                  ) : lid === 'shut' ? (
                    <Basket shut={told > 1} />
                  ) : (
                    <Guests list={peek[1]} shown={lid === 'peek' ? null : shown} />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <>
              <div
                className={`peek-place in-the-${place.id} ${phase === 'tell' ? '' : 'waiting'} ${lid === 'shut' ? '' : 'away'}`}
              >
                <img src={emojiUrl(place.picture)} alt="" draggable={false} />
                {plate !== null && (
                  <b className="peek-plate" key={plate}>
                    {plate}
                  </b>
                )}
              </div>
              {lid !== 'shut' && (
                <div className="peek-board">
                  <Guests list={peek[0]} shown={lid === 'peek' ? null : shown} />
                </div>
              )}
              {walking && <Walkers walk={walking} key={walking.n} />}
            </>
          )}
          {written && (
            <div className={`peek-sum ${sum.then ? 'long' : ''}`}>
              <Slot n={sum.left} answer={current.answer} won={won} />
              <b className={`sign ${current.signed && !signDone ? 'asked' : ''}`}>
                {current.signed && !signDone ? '?' : sum.sign}
              </b>
              <Slot n={sum.right} answer={current.answer} won={won} />
              {sum.then && (
                <>
                  <b className="sign">{sum.then.sign}</b>
                  <b>{sum.then.n}</b>
                </>
              )}
              <b className="sign">=</b>
              <Slot n={sum.total} answer={current.answer} won={won} />
            </div>
          )}
        </div>
        {current.signed && !signDone ? (
          <div className={`peek-signs ${asleep ? 'asleep' : ''}`}>
            {(['+', '−'] as const).map((sign) => (
              <button
                key={signShaken?.sign === sign ? `${sign}-${signShaken.k}` : sign}
                className={`peek-sign ${signShaken?.sign === sign ? 'shake' : ''} ${
                  (glow || guiding) && sign === sum.sign ? 'lit' : ''
                }`}
                onClick={() => chooseSign(sign)}
              >
                <b>{sign}</b>
                <span>{sign === '+' ? 'add' : 'take away'}</span>
                {guiding && sign === sum.sign && !asleep && <Hand className="words-hand" />}
              </button>
            ))}
          </div>
        ) : (
          <NumberPad
            to={padFor(level)}
            onPick={choose}
            asleep={asleep || phase === 'tell'}
            lit={phase === 'number' && !asleep ? lit : null}
            pointed={guiding}
            shaken={shaken}
            right={won ? current.answer : null}
          />
        )}
      </main>
    </div>
  )
}

/** A number of the sum, or the place where the one she is looking for goes. */
function Slot({ n, answer, won }: { n: number | null; answer: number; won: boolean }) {
  if (n !== null) return <b>{n}</b>
  return <b className={won ? 'found' : 'asked'}>{won ? answer : '?'}</b>
}

function Basket({ shut }: { shut: boolean }) {
  return (
    <span className={`peek-basket ${shut ? 'shut' : ''}`}>
      <img src={emojiUrl('basket')} alt="" draggable={false} />
      {shut && <b>?</b>}
    </span>
  )
}

/** Those on the ground: on their way in, or just come out. */
function Walkers({ walk }: { walk: Walking }) {
  const many = walk.many ?? HIDDEN
  return (
    <div className={`peek-walk ${walk.way} ${walk.many === null ? 'hidden' : ''}`} aria-hidden="true">
      {Array.from({ length: many }, (_, i) => (
        <span className="walker" key={i} style={placeOf(i, many)}>
          {walk.many === null ? (
            <i className="walk-cloud">
              <img src={emojiUrl('cloud')} alt="" draggable={false} />
              <b>?</b>
            </i>
          ) : (
            <img src={emojiUrl(walk.who)} alt="" draggable={false} />
          )}
        </span>
      ))}
    </div>
  )
}

/** Those who were hidden, five to a row. The ones to count come up in order; `shown` null shows them all. */
function Guests({ list, shown }: { list: Peek[]; shown: number | null }) {
  const total = list.filter((one) => one.counted).length
  return (
    <div className="peek-shelf">
      <div className="peek-guests" style={{ ['--rows' as string]: Math.ceil(list.length / 5) }}>
        {list.map((one, i) => {
          const place = one.counted ? list.slice(0, i + 1).filter((other) => other.counted).length : null
          const up = shown === null || (place === null ? shown >= total || one.as === 'here' : shown >= place)
          return (
            <span
              key={i}
              className={`guest ${one.as} ${up ? 'up' : ''} ${place !== null && shown !== null && up ? 'counted' : ''}`}
            >
              <img src={emojiUrl(one.who)} alt="" draggable={false} />
            </span>
          )
        })}
      </div>
    </div>
  )
}
