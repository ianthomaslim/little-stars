/**
 * Bridge Builder: put in the plank that fits, and the animals walk home over
 * it. A wrong one is tried as well: too short and it falls in the river, too
 * long and it does not go in.
 */
import { useRef, useState } from 'react'
import { BridgeScene } from '../components/BridgeScene'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import {
  BRIDGES,
  SCENE_WIDTH,
  bridgeSay,
  makeBridgeRound,
  solve,
  total,
  tryPlank,
  unitOf,
  wrongPlankSay,
  type Bridge,
  type Verdict,
} from '../games/bridge'
import { yes } from '../games/phrases'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'
import '../styles/bridge.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const IDLE_MS = [11000, 12000]
/** How long a plank that does not do is to be seen. */
const TRIAL_MS = 1900
/** The planks sleep at least this long after a wrong one. */
const NAP_MS = 1700
/** This many wrong planks in a round, and it was trying every plank: no stars for that. */
const WILD = 6
const CROSS_MS = 2600

export function BridgeGame({ onFinish, onHome }: Props) {
  const [round] = useState<Bridge[]>(() => makeBridgeRound(getState().games.bridge.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<number[]>([])
  const [trial, setTrial] = useState<{ at: number; verdict: Verdict } | null>(null)
  const [crossing, setCrossing] = useState(false)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => Array.from({ length: BRIDGES }, () => null))
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { say, talking, caption } = useSay()
  const { asleep, dozing, sleep, wake } = useNap()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    chosen: [] as number[],
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    busy: true,
    done: false,
    marks: Array.from({ length: BRIDGES }, () => null) as (boolean | null)[],
  })

  const bridge = () => round[now.current.index]
  const guideOf = (one: Bridge) => `bridge-${one.kind}`

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void say(stage >= 1 ? `${bridge().say} ${bridge().hint}` : bridge().say)
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.chosen = []
    s.clean = true
    s.misses = 0
    s.busy = false
    s.firstTime = needsGuide(guideOf(round[i]))
    setIndex(i)
    setChosen([])
    setTrial(null)
    setCrossing(false)
    setGlow(false)
    setGuiding(s.firstTime)
    sleep(Infinity)
    const words = s.firstTime ? `${round[i].say} ${round[i].hint}` : round[i].say
    void say(words).then(() => {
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
      asked: BRIDGES,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(BRIDGES, clean),
      earned: !wild && clean * 5 >= BRIDGES * 3,
    })
  }

  /** The bridge is whole: over it they go. */
  const cross = () => {
    const s = now.current
    const one = bridge()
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
      sfx.correct()
      buzz()
      setCrossing(true)
      for (const step of [0, 1, 2]) later(() => sfx.hop(step * 2), 350 + step * 380)
    }, 450)
    const over = new Promise<void>((resolve) => later(resolve, CROSS_MS))
    void Promise.all([say(`${yes(Math.random)} ${bridgeSay(one, s.chosen)}`, true), over]).then(() =>
      later(() => (s.index + 1 < round.length ? start(s.index + 1) : finish()), 350),
    )
  }

  const tap = (at: number) => {
    const s = now.current
    if (s.done || s.busy || dozing() || s.chosen.includes(at)) return
    unlockAudio()
    const one = bridge()
    const verdict = tryPlank(one, s.chosen, at)
    if (verdict === 'fits' || verdict === 'goes') {
      s.chosen = [...s.chosen, at]
      s.misses = 0
      setChosen(s.chosen)
      setGlow(false)
      later(() => sfx.knock(), 260)
      if (verdict === 'fits') {
        cross()
        return
      }
      const left = one.gap - total(s.chosen.map((i) => one.planks[i]))
      void say(`${one.planks[at]}. ${left} more to go.`)
      wait()
      return
    }
    const words = wrongPlankSay(one, s.chosen, at)
    s.misses++
    s.wrong++
    if (!s.firstTime) s.clean = false
    const stuck = s.misses >= 2
    setTrial({ at, verdict })
    later(() => (verdict === 'short' ? sfx.splash() : sfx.wrong()), verdict === 'short' ? 900 : 350)
    sleep(NAP_MS)
    later(() => {
      if (bridge() !== one || now.current.busy) return
      setTrial(null)
      if (stuck) setGlow(true)
    }, TRIAL_MS)
    void say(stuck ? `${words} ${one.hint}` : words, true)
    wait(stuck ? 1 : 0)
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    void say(bridge().say).then(() => {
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
    void say(bridge().hint, true)
    wait(1)
  }

  const current = round[index]
  const unit = unitOf(current)
  // The next plank that leads to the end: after a first choice, one that goes with it.
  const open = current.planks.map((_, i) => i).filter((i) => !chosen.includes(i))
  const left = current.gap - total(current.laid) - total(chosen.map((i) => current.planks[i]))
  const next = solve(
    left,
    open.map((i) => current.planks[i]),
    current.need - chosen.length,
  )?.[0]
  const drawn = current.cards === 'planks' || current.cards === 'blocks'

  return (
    <div className="screen bridge">
      <TopBar
        onHome={onHome}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={Math.min(index, BRIDGES - 1)}
      />
      <main className="bridge-body">
        <div className="bridge-view" key={index}>
          <BridgeScene bridge={current} chosen={chosen} trial={trial} crossing={crossing} />
        </div>
        <div className={`planks ${drawn ? 'drawn' : 'tags'} ${asleep ? 'asleep' : ''}`}>
          {current.planks.map((length, i) => {
            const used = chosen.includes(i) || chosen.length === current.need
            const lit = (glow || guiding) && !asleep && length === next && !used
            return (
              <button
                key={`${index}-${i}`}
                className={`plank ${used ? 'gone' : ''} ${trial?.at === i ? 'tried' : ''} ${lit ? 'lit' : ''}`}
                style={{ ['--share' as string]: (length * unit) / SCENE_WIDTH, ['--blocks' as string]: length }}
                onClick={() => tap(i)}
                disabled={used}
                aria-label={
                  drawn
                    ? `A plank as long as ${length} blocks`
                    : `${length}${current.cards === 'cm' ? ' centimetres' : ' blocks'}`
                }
              >
                {current.cards === 'blocks' ? (
                  Array.from({ length }, (_, block) => <i key={block} />)
                ) : drawn ? null : (
                  <b>
                    {length}
                    {current.cards === 'cm' && <small> cm</small>}
                  </b>
                )}
                {guiding && lit && <Hand className="plank-hand" />}
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
