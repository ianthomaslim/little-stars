/**
 * Frog Hop: the frog crosses the pond one row of lily pads at a time. Each
 * row has three pads with numbers; the one that comes next in the pattern
 * holds, and the others sink with a splash and send the frog back.
 *
 * A splash says the rule again but not the answer. One splash on a crossing
 * is forgiven; hopping on any pad to see what happens wins nothing.
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import {
  HOPS,
  SLIPS_ALLOWED,
  crossedSay,
  makeHopRound,
  nextAsk,
  nextTold,
  splashHint,
  togetherSay,
  type Crossing,
} from '../games/hop'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** With no hop: the rule again, then the pad to hop on lights up. */
const IDLE_MS = [10000, 11000]
/** This many splashes in a round, and it was hopping anywhere to see what happens: no stars for that. */
const WILD = 6
/** How long the frog sits in the water before climbing back. */
const SPLASH_MS = 620
/** How long it sits on the far bank, at the least. */
const LAND_MS = 2700

export function HopGame({ onFinish, onHome }: Props) {
  const [round] = useState<Crossing[]>(() => makeHopRound(getState().games.hop.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  /** Hops made on this pond: 0 on the near bank, HOPS on the last pad, HOPS + 1 on the far bank. */
  const [at, setAt] = useState(0)
  const [sunk, setSunk] = useState<string[]>([])
  const [splash, setSplash] = useState<{ row: number; col: number } | null>(null)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()
  const pond = useRef<HTMLElement>(null)
  const frog = useRef<HTMLDivElement>(null)
  const pondShown = useRef(-1)

  const now = useRef({
    index: 0,
    at: 0,
    slips: 0,
    wrong: 0,
    firstTime: false,
    /** The pad to hop on is lit up. */
    lit: false,
    /** The frog is in the air or in the water, or the next pond is on its way. */
    busy: false,
    done: false,
    marks: round.map(() => null) as (boolean | null)[],
  })

  /** Puts the frog on the pad (or bank) it should be on, wherever the screen has put that. */
  const place = () => {
    const water = pond.current
    const body = frog.current
    if (!water || !body) return
    const where = splash
      ? `${splash.row}-${splash.col}`
      : at === 0
        ? 'start'
        : at > HOPS
          ? 'goal'
          : `${at - 1}-${round[index].rights[at - 1]}`
    const spot = water.querySelector<HTMLElement>(`[data-pad="${where}"]`)
    if (!spot) return
    const a = spot.getBoundingClientRect()
    const b = water.getBoundingClientRect()
    // On a new pond the frog is simply there: it only hops from pad to pad.
    const fresh = pondShown.current !== index
    pondShown.current = index
    if (fresh) body.style.transition = 'none'
    body.style.transform = `translate(${a.left - b.left + a.width / 2}px, ${a.top - b.top + a.height / 2}px)`
    if (fresh) {
      void body.offsetWidth
      body.style.transition = ''
    }
  }
  // The newest `place`, for when the screen is turned or resized between two hops.
  const placeNow = useRef(place)
  useLayoutEffect(() => {
    placeNow.current = place
    place()
  })
  useMount(() => {
    const again = () => placeNow.current()
    window.addEventListener('resize', again)
    // The pond can settle a moment after the window does: follow the pond itself too.
    const watcher = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(again)
    if (pond.current) watcher?.observe(pond.current)
    return () => {
      window.removeEventListener('resize', again)
      watcher?.disconnect()
    }
  })

  const crossing = () => round[now.current.index]
  const standingOn = () => crossing().path[now.current.at]

  /** Shows the pad. It counts once, however long she then looks at it. */
  const light = () => {
    const s = now.current
    if (!s.firstTime && !s.lit) s.slips++
    s.lit = true
    setGlow(true)
  }

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) light()
        void say(nextAsk(crossing(), standingOn()), true)
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.at = 0
    s.slips = 0
    s.lit = false
    s.busy = false
    s.firstTime = needsGuide(round[i].guide)
    setIndex(i)
    setAt(0)
    setSunk([])
    setSplash(null)
    setGlow(false)
    setGuiding(s.firstTime)
    void say(s.firstTime && round[i].guide !== 'hop' ? togetherSay(round[i]) : round[i].say)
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
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(round.length, clean),
      // The sticker is for two ponds in three crossed with hardly a splash.
      earned: !wild && clean * 3 >= round.length * 2,
    })
  }

  /** The last pad is reached: on to the far bank, and the whole pattern is said. */
  const land = () => {
    const s = now.current
    s.busy = true
    rest()
    s.at = HOPS + 1
    setAt(HOPS + 1)
    const crossed = s.slips <= SLIPS_ALLOWED
    s.marks = s.marks.map((m, i) => (i === s.index ? crossed : m))
    recordItem(crossing().key, !crossed)
    setMarks(s.marks)
    sfx.correct()
    buzz()
    // The numbers are heard to the end: the pattern is what the pond was for.
    const moment = new Promise<void>((resolve) => later(resolve, LAND_MS))
    void Promise.all([say(crossedSay(crossing(), Math.random), true), moment]).then(() =>
      later(() => {
        if (s.index + 1 < round.length) start(s.index + 1)
        else finish()
      }, 300),
    )
  }

  const hop = (row: number, col: number) => {
    const s = now.current
    if (s.done || s.busy || row !== s.at) return
    unlockAudio()
    const number = crossing().rows[row][col]
    if (col === crossing().rights[row]) {
      if (s.firstTime) {
        markGuided(crossing().guide)
        s.firstTime = false
        setGuiding(false)
      }
      s.at = row + 1
      setAt(s.at)
      s.lit = false
      setGlow(false)
      sfx.pop()
      void say(String(number))
      if (s.at >= HOPS) {
        s.busy = true
        later(land, 650)
      } else {
        wait()
      }
      return
    }
    // Not that one: the pad sinks, the frog gets wet and climbs back.
    const from = standingOn()
    if (!s.firstTime) s.slips++
    s.wrong++
    s.busy = true
    rest()
    setSplash({ row, col })
    sfx.splash()
    later(() => {
      setSplash(null)
      setSunk((list) => [...list, `${row}-${col}`])
      s.busy = false
      void say(splashHint(crossing(), from, number), true)
      wait()
    }, SPLASH_MS)
  }

  const replay = () => {
    const s = now.current
    // On the far bank there is nothing to ask, and the cheer is still being said.
    if (s.done || s.busy || s.at >= HOPS) return
    unlockAudio()
    void say(nextAsk(crossing(), standingOn()))
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy || s.at >= HOPS) return
    unlockAudio()
    light()
    void say(nextTold(crossing(), standingOn(), crossing().path[s.at + 1]), true)
    wait(1)
  }

  const current = round[index]
  return (
    <div className="screen hop">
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
      <main className="hop-pond" ref={pond}>
        <div className="hop-bank hop-near">
          <span className="hop-stone" data-pad="start" />
          <span className="hop-sign" role="img" aria-label={current.rule}>
            {current.sign}
          </span>
        </div>
        {current.rows.map((row, r) => (
          <div key={`${index}-${r}`} className={`hop-row ${r === at ? 'now' : r < at ? 'behind' : 'ahead'}`}>
            {row.map((number, c) => {
              const id = `${r}-${c}`
              const right = c === current.rights[r]
              const isSunk = sunk.includes(id)
              const lit = r === at && right && (glow || guiding)
              return (
                <button
                  key={id}
                  data-pad={id}
                  className={`hop-pad ${isSunk ? 'sunk' : ''} ${lit ? 'lit' : ''} ${r < at && right ? 'held' : ''}`}
                  onClick={() => hop(r, c)}
                  disabled={isSunk}
                  aria-label={`Lily pad ${number}`}
                >
                  <span>{number}</span>
                  {r === at && right && guiding && <Hand className="hop-hand" />}
                </button>
              )
            })}
          </div>
        ))}
        <div className={`hop-bank hop-far ${at > HOPS ? 'reached' : ''}`}>
          <span className="hop-goal" data-pad="goal">
            <img src={emojiUrl('crown')} alt="" draggable={false} />
          </span>
        </div>
        <div className={`hop-frog ${splash ? 'wet' : ''} ${at > HOPS ? 'home' : ''}`} ref={frog}>
          <img key={`${index}-${at}-${splash ? 's' : ''}`} src={emojiUrl('frog')} alt="" draggable={false} />
          {splash && (
            <>
              <i className="hop-ripple" />
              <i className="hop-ripple" />
            </>
          )}
          {/* The number the frog is on, since the frog sits on top of it. */}
          {!splash && at <= HOPS && <b>{current.path[at]}</b>}
        </div>
      </main>
    </div>
  )
}
