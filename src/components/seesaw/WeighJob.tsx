/**
 * How heavy is the cat? She puts blocks on the other side, one at a time, and
 * the seesaw goes along with every one of them. When it is level she says how
 * many there are.
 */
import { useRef, useState } from 'react'
import { emojiName } from '../../data/emoji'
import { yes } from '../../games/phrases'
import { COUNT_WITH_ME, ONE_AT_A_TIME, TAKE_ONE_OFF, wrongCountSay, type Weighing } from '../../games/seesaw'
import { useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { speak } from '../../lib/speech'
import { useNap } from '../../lib/talk'
import { useJob } from '../../lib/task'
import { FLY_MS, bobOf, spotOf, type Spot } from './flight'
import { NAP_MS, SEE_MS, refuse, sized, tickle, useLeaving, type JobOf } from './jobs'
import { Critter, Piles } from './Loads'
import { Flying, Piece } from './Piece'
import { Pointer, Scene } from './Scene'
import { Seesaw } from './Seesaw'
import { replay } from './sway'

/** So many blocks lie ready: always more than are needed. */
const LOOSE = Array.from({ length: 10 }, (_, id) => id)

const BLOCK = sized(5.6)
const LIGHT_MS = 130
/** One too many is how she finds out. When she has put on too many so often, they do it together. */
const TOO_OFTEN = 3

type Block = { id: number; from: Spot | null }

export function WeighJob({ task, sway, ...rest }: JobOf<Weighing>) {
  const { leaving, round } = useLeaving(rest, sway)
  const heft = task.who.heft
  const [here, setHere] = useState(false)
  /** The blocks on the seesaw, from the bottom up. */
  const [tower, setTower] = useState<Block[]>([])
  /** Where a block that was taken off comes back from. */
  const [home, setHome] = useState<Record<number, Spot | null>>({})
  const [step, setStep] = useState<'build' | 'count'>('build')
  const [counted, setCounted] = useState(0)
  const [shown, setShown] = useState(false)
  const [shaken, setShaken] = useState({ n: 0, k: 0 })
  const [won, setWon] = useState(false)
  const { asleep, dozing, sleep, wake } = useNap()
  const run = useRef({ tower, landed: 0, step, turn: 0, tooMany: 0 })
  const loose = useRef<(HTMLElement | null)[]>([])

  const { now, coaching, say, wait, later, alive, enjoy, slip, goOn, bar } = useJob(task, round, (say) => {
    if (run.current.step === 'count') void countTogether()
    else void say(run.current.tower.length > heft ? TAKE_ONE_OFF : ONE_AT_A_TIME, true)
  })

  useMount(() => {
    sway.clear()
    later(() => {
      setHere(true)
      later(() => sway.load(0, heft), FLY_MS)
    }, 350)
  })

  /** Looks at the seesaw when it has come to rest. With another block meanwhile, it waits for that one. */
  function look(ms: number, added: boolean) {
    const turn = ++run.current.turn
    later(() => {
      const r = run.current
      const s = now.current
      if (r.turn !== turn || s.busy) return
      if (r.tower.length === heft) level()
      else if (r.tower.length > heft) {
        if (added) r.tooMany++
        if (r.tooMany >= TOO_OFTEN && !s.coaching) bar.onShowMe()
        else void say(TAKE_ONE_OFF, true)
      }
    }, ms)
  }

  const add = (id: number, from: Spot | null) => {
    const s = now.current
    const r = run.current
    if (s.busy || r.step !== 'build' || r.tower.some((block) => block.id === id)) return
    if (s.coaching && r.tower.length >= heft) {
      refuse(loose.current[id])
      return
    }
    r.tower = [...r.tower, { id, from }]
    setTower(r.tower)
    sfx.pop()
    const n = r.tower.length
    later(() => {
      r.landed++
      sway.load(1, 1)
      if (s.coaching) void speak(String(n))
    }, FLY_MS)
    look(FLY_MS + SEE_MS, true)
    if (!s.coaching) wait()
  }

  /** The one on top goes back to the others. */
  const takeOff = (el: HTMLElement) => {
    const s = now.current
    const r = run.current
    if (s.busy || r.step !== 'build' || r.landed < r.tower.length || (s.coaching && r.tower.length <= heft)) {
      refuse(el)
      return
    }
    const top = r.tower[r.tower.length - 1]
    setHome({ ...home, [top.id]: spotOf(el.querySelector<HTMLElement>(`[data-block="${top.id}"]`)) })
    r.tower = r.tower.slice(0, -1)
    r.landed--
    setTower(r.tower)
    sfx.flip()
    sway.unload(1, 1)
    look(SEE_MS + 300, false)
    if (!s.coaching) wait()
  }

  function level() {
    run.current.step = 'count'
    setStep('count')
    sfx.star()
    goOn(task.question)
    if (now.current.coaching) {
      void countTogether()
      return
    }
    void say(task.question).then(wake)
    wait()
  }

  async function countTogether() {
    const turn = ++run.current.turn
    const over = () => !alive() || run.current.turn !== turn || now.current.busy
    sleep(Infinity)
    let heard = await say(COUNT_WITH_ME, true)
    for (let n = 1; n <= heft && heard; n++) {
      if (over()) return
      setCounted(n)
      sfx.hop(n)
      heard = await say(String(n), true)
    }
    if (over()) return
    setCounted(heft)
    setShown(true)
    wake()
    // Cut short by a tap on the bubble: then the question is being said again, and the hand is enough.
    if (heard) void say(task.show, true)
  }

  const choose = (n: number, el: HTMLElement) => {
    const s = now.current
    if (s.busy) return
    unlockAudio()
    // While the question is asked, and while the hand shows another one, it only nods.
    if (dozing() || (s.coaching && n !== heft)) {
      replay(el, 'nod')
      sfx.tap()
      return
    }
    if (n === heft) {
      setShown(false)
      setWon(true)
      enjoy(`${yes(Math.random)} ${task.done}`, 3600)
      // The blocks light up one after the other: so many they are. Then the two sides ride.
      for (let lit = counted + 1; lit <= heft; lit++) later(() => setCounted(lit), 250 + lit * LIGHT_MS)
      later(() => sway.ride(2600), 400 + heft * LIGHT_MS)
      return
    }
    setShaken({ n, k: Date.now() })
    sleep(NAP_MS)
    void slip(wrongCountSay(n))
  }

  /** With the hand: the next block to put on, or the pile when there are too many on it. */
  const helped = coaching && step === 'build'
  const next = LOOSE.find((id) => !tower.some((block) => block.id === id))

  return (
    <Scene
      bar={bar}
      text={step === 'build' ? task.text : 'How many blocks?'}
      look={`${leaving ? 'leaving' : ''} ${won ? 'won' : ''}`}
    >
      <Seesaw
        sway={sway}
        glad={step === 'count'}
        seats={[
          here && (
            <Piece
              label={emojiName(task.who.id)}
              className="dropping"
              style={sized(task.who.size)}
              onTap={(el) => tickle(el, task.who, sway, 0)}
            >
              <Critter id={task.who.id} />
            </Piece>
          ),
          tower.length > 0 && (
            <Piece
              label="Take a block off"
              className="seesaw-tower"
              style={BLOCK}
              onTap={takeOff}
              onPull={takeOff}
              over={helped && tower.length > heft && <Pointer />}
            >
              <Piles>
                {tower.map(({ id, from }, i) => (
                  <Flying key={id} from={from} tipped={sway.tipped}>
                    <i data-block={id} className={`seesaw-block ${i < counted ? 'counted' : ''}`} />
                  </Flying>
                ))}
              </Piles>
            </Piece>
          ),
        ]}
      />
      <div className="seesaw-front seesaw-tray">
        <span className="seesaw-blanket" />
        {step === 'build' ? (
          <div className="seesaw-loose">
            {LOOSE.map((id) => (
              <span key={id} className="seesaw-spot">
                {!tower.some((block) => block.id === id) && (
                  <Piece
                    label="Block"
                    from={home[id]}
                    hold={(el) => {
                      loose.current[id] = el
                    }}
                    onTap={(el) => add(id, spotOf(bobOf(el)))}
                    onDrop={(at) => {
                      if (sway.sideAt(at.x, at.y) !== null) add(id, at)
                    }}
                    over={helped && tower.length < heft && id === next && <Pointer />}
                  >
                    <i className="seesaw-block" />
                  </Piece>
                )}
              </span>
            ))}
          </div>
        ) : (
          <div className={`seesaw-keys ${asleep && !won ? 'asleep' : ''}`}>
            {task.choices.map((n) => {
              const me = [shaken.n === n && 'shake', shown && n === heft && 'lit', won && n === heft && 'right'].filter(
                Boolean,
              )
              return (
                <button
                  key={`${n}-${shaken.n === n ? shaken.k : 0}`}
                  className={`numkey seesaw-key ${me.join(' ')}`}
                  aria-label={String(n)}
                  onClick={(e) => choose(n, e.currentTarget)}
                >
                  {n}
                  {shown && n === heft && <Pointer />}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </Scene>
  )
}
