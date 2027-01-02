/**
 * Paint by numbers. Every part of the picture carries a number (or, on the
 * last level, a little sum) and every number has a colour. The game goes
 * through the numbers one at a time: "Find the number 2. Tap every 2 to
 * paint it blue."
 *
 * Help comes the same way as in the other games: the first time, a hand
 * points at a part to tap; a wrong part is explained; and if she waits, the
 * instruction is repeated and then the hand comes back.
 */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { COLORS, type ColorId } from '../data/shapes'
import { useAlive, useLater, useMount, whenIdle } from '../lib/hooks'
import { pick } from '../lib/random'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, markGuided, needsGuide, outcomeFor, type RoundResult } from '../lib/store'
import { exportPicture, regionAt } from './ink'
import { PageArt } from './PageArt'
import { makeTask, pagesFor, stepSay, stepText, togetherSay, wrongSay, type PaintTask } from './task'

/** How long she can go without a tap before the instruction is said again, and then before the hand shows a part. */
const IDLE_MS = [10000, 12000]
/** After a wrong tap the part shows for a moment what its sum makes. */
const TOLD_MS = 2600

/** The picture painted last, so that the next one is different. */
let lastPage = ''

function nextTask(): PaintTask {
  const level = getState().games.paint.level
  const pages = pagesFor(level)
  const fresh = pages.filter((p) => p.id !== lastPage)
  const page = pick(Math.random, fresh.length > 0 ? fresh : pages)
  lastPage = page.id
  return makeTask(page, level, Math.random)
}

type Props = {
  onFinish: (result: RoundResult, picture?: string) => void
  onHome: () => void
}

export function NumberPainter({ onFinish, onHome }: Props) {
  const [task] = useState(nextTask)
  const { page, steps } = task
  const [painted, setPainted] = useState<boolean[]>(() => page.regions.map(() => false))
  const [step, setStep] = useState(0)
  /** One per number: true once it is done with no slip, false if it needed help. */
  const [marks, setMarks] = useState<(boolean | null)[]>(() => steps.map(() => null))
  /** The part the hand is pointing at. */
  const [shown, setShown] = useState<number | null>(null)
  const [shake, setShake] = useState<number | null>(null)
  const [told, setTold] = useState<number | null>(null)
  const [caption, setCaption] = useState<string | null>(null)
  const [talking, setTalking] = useState(false)

  // What the callbacks below need to know when they run later, after speech or a wait.
  const now = useRef({
    painted,
    step: 0,
    clean: steps.map(() => true),
    finished: false,
    firstTime: false,
    /** Wrong parts one after another. */
    misses: 0,
  })
  const script = useRef(0)
  const voice = useRef(0)
  const idle = useRef<(() => void) | null>(null)
  const later = useLater()
  const alive = useAlive()

  const begin = () => ++script.current
  const current = (id: number) => alive() && script.current === id
  const pause = (ms: number) => new Promise<void>((resolve) => later(resolve, ms))

  /** Says something; help is also shown as words, and stays up long enough to read when the voice is off. */
  const say = (text: string, words = false) => {
    const mine = ++voice.current
    setTalking(true)
    setCaption(words ? text : null)
    const read = words && !voiceOn() ? pause(Math.min(4500, 1000 + text.length * 45)) : Promise.resolve()
    return Promise.all([speak(text), read]).then(() => {
      if (alive() && voice.current === mine) setTalking(false)
    })
  }

  const rest = () => {
    idle.current?.()
    idle.current = null
  }

  /** A part that still needs this step's colour. */
  const waiting = (index: number) => steps[index].regions.find((r) => !now.current.painted[r]) ?? null

  /** How many numbers the hand would hide if it pointed at this part: it reaches down and a little to the right. */
  const hides = (region: number) => {
    const [x, y] = page.regions[region].at
    return page.regions.filter(
      (other, i) =>
        i !== region &&
        !now.current.painted[i] &&
        other.at[0] > x - 13 &&
        other.at[0] < x + 15 &&
        other.at[1] > y + 3 &&
        other.at[1] < y + 31,
    ).length
  }

  /** Points at a part to tap: the one where the hand is least in the way. Being shown means that number was not done alone. */
  const point = (helped: boolean) => {
    if (helped) now.current.clean[now.current.step] = false
    const open = steps[now.current.step].regions.filter((r) => !now.current.painted[r])
    const best = open.reduce<number | null>((a, b) => (a === null || hides(b) < hides(a) ? b : a), null)
    setShown(best)
    return best
  }

  /** Waits for a tap: first the instruction again, then the hand. */
  const watch = (stage = 0) => {
    rest()
    idle.current = whenIdle(
      () => {
        idle.current = null
        if (!alive() || now.current.finished) return
        const id = begin()
        if (stage >= 1) point(true)
        void say(stepSay(task, now.current.step), stage >= 1).then(() => {
          if (current(id)) watch(stage + 1)
        })
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  /** Starts on a number: says what to look for, and the very first time shows a part to tap. */
  const start = (index: number, lead = '') => {
    now.current.step = index
    setStep(index)
    setShown(null)
    const id = begin()
    rest()
    void say(`${lead}${stepSay(task, index)}`).then(() => {
      if (!current(id)) return
      if (!now.current.firstTime) {
        watch()
        return
      }
      const region = point(false)
      if (!task.sums || region === null) {
        watch()
        return
      }
      void say(togetherSay(task, region), true).then(() => {
        if (current(id)) watch()
      })
    })
  }

  useMount(() => {
    now.current.firstTime = needsGuide(task.guide)
    start(0, `Let's paint the ${page.name}. `)
    return () => {
      script.current++
      rest()
    }
  })

  const finish = () => {
    now.current.finished = true
    rest()
    const id = begin()
    const clean = now.current.clean.filter(Boolean).length
    const result: RoundResult = {
      asked: steps.length,
      firstTry: clean,
      stars: Math.max(1, clean),
      outcome: outcomeFor(steps.length, clean),
      // Trying every part until one takes the colour is not painting by numbers: that is no reason to go up a level.
      earned: clean * 2 >= steps.length,
    }
    const fills: (ColorId | null)[] = page.regions.map((_, i) => steps[task.stepOf[i]].colour)
    const blank = document.createElement('canvas')
    const picture = exportPicture({ w: 100, h: 100, ink: blank, page, fills })
    void Promise.all([say(`You painted the ${page.name}!`, true), pause(1700)]).then(() => {
      if (current(id)) onFinish(result, picture || undefined)
    })
  }

  const tap = (region: number) => {
    const state = now.current
    if (state.finished || state.painted[region]) return
    unlockAudio()
    rest()
    if (task.stepOf[region] !== state.step) {
      // Not this number: say what it is and what to look for. Nothing is painted and nothing is lost.
      state.clean[state.step] = false
      sfx.wrong()
      setShake(region)
      later(() => setShake(null), 500)
      if (task.sums) {
        setTold(region)
        later(() => setTold((now) => (now === region ? null : now)), TOLD_MS)
      }
      const id = begin()
      const lost = ++state.misses >= 3
      void say(wrongSay(task, region, state.step), true).then(() => {
        if (!current(id)) return
        // Tapping here and there keeps the clock from ever coming to the hand: then it comes now.
        if (lost) point(true)
        watch()
      })
      return
    }
    const next = state.painted.map((done, i) => done || i === region)
    state.painted = next
    setPainted(next)
    setShown(null)
    state.misses = 0
    sfx.pop()
    if (state.firstTime) {
      state.firstTime = false
      markGuided(task.guide)
    }
    if (waiting(state.step) !== null) {
      begin()
      setCaption(null)
      watch()
      return
    }
    // That number is finished.
    sfx.correct()
    buzz()
    const clean = state.clean[state.step]
    setMarks((m) => m.map((mark, i) => (i === state.step ? clean : mark)))
    const order = steps.map((_, i) => (state.step + 1 + i) % steps.length)
    const todo = order.find((i) => waiting(i) !== null)
    if (todo === undefined) finish()
    else start(todo, 'Well done! ')
  }

  const press = (event: PointerEvent<HTMLDivElement>) => {
    const area = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - area.left) / area.width) * 100
    const y = ((event.clientY - area.top) / area.height) * 100
    const region = regionAt(page, x, y)
    if (region >= 0) tap(region)
  }

  /** Tapping a colour on the key goes to that number. */
  const choose = (index: number) => {
    if (now.current.finished || waiting(index) === null) return
    unlockAudio()
    sfx.tap()
    start(index)
  }

  const showMe = () => {
    if (now.current.finished) return
    unlockAudio()
    rest()
    const id = begin()
    point(true)
    void say(stepSay(task, now.current.step), true).then(() => {
      if (current(id)) watch(1)
    })
  }

  const replay = () => {
    if (now.current.finished) return
    unlockAudio()
    const id = begin()
    void say(stepSay(task, now.current.step)).then(() => {
      if (current(id)) watch()
    })
  }

  const fills = page.regions.map((_, i) => (painted[i] ? steps[task.stepOf[i]].colour : null))
  const labels =
    told === null ? task.labels : task.labels.map((l, i) => (i === told ? `= ${steps[task.stepOf[i]].number}` : l))
  const spot = shown === null ? null : page.regions[shown].at

  return (
    <div className="screen paint paint-numbers">
      <TopBar
        onHome={onHome}
        prompt={stepText(task, step)}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={step}
      />
      <main className="paint-body">
        <div className="paint-stage">
          <div
            className="paint-sheet"
            style={{ '--ar': 1 } as CSSProperties}
            onPointerDown={press}
            role="img"
            aria-label={`A picture of ${page.name} to paint by numbers`}
          >
            <div className="paint-clip">
              <PageArt page={page} fills={fills} labels={labels} longSize={task.longSize} shake={shake} />
            </div>
            {spot && (
              // The fingertip rests just under the number, so that the number can still be read.
              <span className="paint-spot" style={{ left: `${spot[0]}%`, top: `${spot[1] + 5}%` }}>
                <Hand />
              </span>
            )}
          </div>
        </div>
        <div className="paint-keys" style={{ '--n': steps.length } as CSSProperties}>
          {steps.map((s, i) => {
            const done = s.regions.every((r) => painted[r])
            return (
              <button
                key={i}
                className={`paint-key ${i === step ? 'on' : ''} ${done ? 'done' : ''}`}
                style={{ '--chip': COLORS[s.colour] } as CSSProperties}
                onClick={() => choose(i)}
                aria-label={`${s.number} is ${s.colour}${done ? ', finished' : ''}`}
                aria-pressed={i === step}
              >
                <span className="paint-key-number">{done ? <Icon name="check" /> : s.number}</span>
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
