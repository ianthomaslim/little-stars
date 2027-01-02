/**
 * Hide and Seek: Twinkle's friends hide under little cloths, all over a playroom, a kitchen, a garden, a farmyard or
 * a beach. She hears where somebody is and looks there. Under every other cloth is something small and funny, so
 * searching is fun, but listening is quicker.
 *
 * Later it is her turn: she hides a toy for Twinkle, tells Twinkle where somebody sits, puts three things away after
 * hearing it once, and reads where to look.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { Cloud, Cover, Friend, SideHand } from '../components/HideFriends'
import { HideScene } from '../components/HideScene'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { clothsFor } from '../data/hideCloths'
import { SAID } from '../data/hideThings'
import {
  COUNT_ALONG,
  countSay,
  HELLO,
  PARTY,
  READ_IT,
  STILL_WAITING,
  TAP_GREEN,
  TIDIED,
  TWINKLE_LOOKS,
  dancers,
  findSay,
  listFor,
  makeHideRound,
  poseAt,
  putSay,
  thisIs,
  wrongPut,
  wrongSeek,
  wrongTell,
  type FindId,
  type HideTask,
  type PutTask,
  type SeekTask,
  type Side,
  type Spot,
  type TellTask,
} from '../games/hide'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useNap, useSay } from '../lib/talk'
import { useJob, useJobs, type JobProps, type Say } from '../lib/task'
import { holdOn } from '../lib/hold'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** How long her eyes are shut between two questions, while everybody finds another place. */
const SHUT_MS = 450
const OPEN_MS = 400
/** How long what came out of a cloth is to be seen, before it is said where she looked. */
const FUNNY_MS = 900
/** After a wrong one nothing opens for a moment. */
const NAP_MS = 1500
/** Now and then somebody cannot keep still. */
const STIR_MS = 2600
const PARTY_MS = 4600
/** When somebody who was not asked is heard at the party. */
const GUEST_MS = 2000
/** How long she sees them run before her eyes are shut. */
const RUN_MS = 550
/** How long she looks around where nobody is. */
const NOBODY_MS = 1800
/** Two taps closer together than this are one. */
const BOUNCE_MS = 550
/** A finger that moves further than this is dragging, and not tapping. */
const DRAGGED = 10
/** What is dragged is held a little above the finger, so that she can see it. */
const LIFT = 34

/** How each of the small things comes out from under its cloth, and what is heard. */
const TRICKS: Record<FindId, { move: string; sound: () => void }> = {
  sock: { move: 'fly', sound: sfx.whoosh },
  ball: { move: 'roll', sound: sfx.boing },
  chicken: { move: 'hop', sound: sfx.cluck },
  balloon: { move: 'rise', sound: sfx.whoosh },
  trumpet: { move: 'toot', sound: sfx.toot },
  bell: { move: 'ring', sound: sfx.ding },
  robot: { move: 'march', sound: sfx.beep },
  butterfly: { move: 'flutter', sound: sfx.star },
  popcorn: { move: 'burst', sound: sfx.knock },
  banana: { move: 'fly', sound: sfx.boing },
  car: { move: 'zoom', sound: sfx.zoom },
  duck: { move: 'march', sound: sfx.quack },
  hat: { move: 'hop', sound: sfx.boing },
  bubbles: { move: 'rise', sound: sfx.bubble },
  drum: { move: 'toot', sound: sfx.knock },
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const SPARKS = [
  ['-4.6rem', '-2.6rem', '#ffc531'],
  ['-2.9rem', '-4.6rem', '#ff8fab'],
  ['-0.6rem', '-5.4rem', '#7cc4ff'],
  ['1.9rem', '-5rem', '#ffc531'],
  ['4rem', '-3.4rem', '#8fd97a'],
  ['5rem', '-1rem', '#c5a3ff'],
  ['-5.2rem', '-0.4rem', '#8fd97a'],
] as const

const Sparks = () => (
  <span className="hide-sparks" aria-hidden="true">
    {SPARKS.map(([dx, dy, paint]) => (
      <i key={dx} style={{ ['--dx' as string]: dx, ['--dy' as string]: dy, ['--paint' as string]: paint }} />
    ))}
  </span>
)

/** Two eyelids over the picture. */
const Lids = ({ shut, count = 0 }: { shut: boolean; count?: number }) => (
  <>
    <div className={`hide-lids ${shut ? 'shut' : ''}`} aria-hidden="true">
      <i />
      <i>
        {/* The lashes of an eye that is shut. */}
        <svg viewBox="0 0 200 60">
          <path
            d="M22 13Q100 34 178 13M40 18l-9 15M62 23l-5 17M87 26l-2 18M113 26l2 18M138 23l5 17M160 18l9 15"
            fill="none"
            stroke="#2f2259"
            strokeWidth={6}
            strokeLinecap="round"
          />
        </svg>
      </i>
    </div>
    {count > 0 && (
      <div className="hide-count" aria-hidden="true">
        <span key={count}>{count}</span>
      </div>
    )}
  </>
)

/** The star who cannot see: she has tied a scarf around her eyes, or taken it off to look. */
const Seeker = ({ blind, mood = 'happy' }: { blind: boolean; mood?: 'happy' | 'cheer' | 'think' }) => (
  <span className="hide-seeker">
    <Mascot mood={mood} />
    {blind && (
      <svg viewBox="0 0 100 96" aria-hidden="true">
        <path d="M78 45l17-10-2 11 6 8-19 1z" fill="#5361C4" />
        <path d="M20 37.500q30 7 60 0l1 16.500q-31 7-62 0z" fill="#7E8CF0" />
        <path d="M20 37.500q30 7 60 0M19 54q31 7 62 0" fill="none" stroke="#5361C4" strokeWidth={1.6} />
        <path
          d="M28 46.500q22 5 44 0"
          fill="none"
          stroke="#DDE1FF"
          strokeWidth={3.4}
          strokeDasharray="0.1 7.200"
          strokeLinecap="round"
        />
      </svg>
    )}
  </span>
)

/** Twinkle waits with her scarf on. She does not peep, but she can be tickled. */
function Waiting({ className }: { className: string }) {
  const { stir, stirUp } = useStir()
  return (
    <button
      className={className}
      tabIndex={-1}
      aria-label="Twinkle"
      onClick={() => {
        unlockAudio()
        sfx.giggle()
        stirUp(0)
      }}
    >
      <span key={stir.times} className={stir.times > 0 ? 'hide-sway' : ''}>
        <Seeker blind />
      </span>
    </button>
  )
}

type StageProps<T extends HideTask> = JobProps & { task: T; shut: boolean }

/** She has gone where she was sent, and there is nobody. */
const Peeker = () => (
  <span className="hide-peeker">
    <Seeker blind={false} mood="think" />
  </span>
)

/** Looks after one-off movements: the same thing touched twice moves twice. */
function useStir() {
  const [stir, setStir] = useState({ at: -1, times: 0 })
  const stirUp = useCallback((at: number) => setStir((now) => ({ at, times: now.times + 1 })), [])
  return { stir, stirUp }
}

/** She hears where somebody is, or reads it, and looks there. */
function SeekJob({ task, shut, ...round }: StageProps<SeekTask>) {
  const [cloths] = useState(() => clothsFor(task.scene, task.stands))
  const reading = task.kind === 'read'
  const [opened, setOpened] = useState<readonly number[]>([])
  const [peeping, setPeeping] = useState(false)
  /** Doing it together: first the thing, then the place. */
  const [step, setStep] = useState<'none' | 'thing' | 'place'>('none')
  /** Which one of a row is being counted. */
  const [counted, setCounted] = useState(-1)
  const { stir, stirUp } = useStir()
  const { dozing, sleep, wake } = useNap()
  const at = useRef({ opened: [] as readonly number[], opening: false, shows: 0 })
  const theSpot = task.spots[task.right]

  const { now, mood, coaching, say, wait, rest, alive, enjoy, slip, bar } = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      asked: () => {
        wake()
        sfx.star()
      },
    },
    round,
    (say) => void together(say),
  )

  async function together(say: Say) {
    const mine = ++at.current.shows
    /** Not any more, when she has found it by now or has asked for help once again. */
    const goesOn = () => alive() && !now.current.busy && at.current.shows === mine
    setPeeping(true)
    setStep('thing')
    setCounted(-1)
    let heard = await say(task.help[0], true)
    for (let i = 0; task.help[0] === COUNT_ALONG && i <= theSpot.at % 4 && heard && goesOn(); i++) {
      setCounted(i)
      heard = await say(countSay(i), true)
    }
    if (!goesOn()) return
    setStep('place')
    if (heard) void say(task.help[1], true)
  }

  // Now and then somebody cannot keep still. Only for a moment at a time: an endless wriggle would tire the eyes.
  const still = mood === 'happy' || coaching
  useEffect(() => {
    if (still) return
    const timer = setInterval(() => {
      const shut = task.spots.map((_, i) => i).filter((i) => !at.current.opened.includes(i))
      if (!at.current.opening && shut.length > 0) stirUp(shut[Math.floor(Math.random() * shut.length)])
    }, STIR_MS)
    return () => clearInterval(timer)
  }, [still, stirUp, task])

  const open = (i: number) => {
    at.current.opened = [...at.current.opened, i]
    setOpened(at.current.opened)
  }

  const look = (i: number) => {
    const s = now.current
    unlockAudio()
    if (s.busy) {
      // Whoever was found likes to be tickled.
      if (i === task.right) {
        sfx.giggle()
        stirUp(i)
      }
      return
    }
    if (at.current.opening || at.current.opened.includes(i)) {
      sfx.tap()
      return
    }
    if (s.coaching ? i !== task.right : dozing()) {
      // Not yet: whoever is there giggles, and stays where they are.
      stirUp(i)
      sfx.giggle()
      return
    }
    open(i)
    if (i === task.right) {
      setStep('none')
      setPeeping(false)
      sfx.giggle()
      enjoy(task.done, 3200)
      return
    }
    const find = task.finds[i]!
    TRICKS[find].sound()
    rest()
    at.current.opening = true
    sleep(Infinity)
    void Promise.all([say(findSay(find), true), pause(FUNNY_MS)]).then(() => {
      if (!alive()) return
      at.current.opening = false
      if (s.busy || s.coaching) return
      sleep(NAP_MS)
      // From now on it is read to her.
      if (reading) s.ask = task.sign ?? task.say
      void slip(wrongSeek(task, i)).then(() => {
        if (alive() && !s.busy) setPeeping(true)
      })
    })
  }

  const show = (spot: Spot, i: number) => {
    const cover =
      spot.word === 'above' ? <Cloud /> : <Cover cloth={cloths[(i + task.right + round.index) % cloths.length]} />
    if (!opened.includes(i)) {
      const stirred = stir.at === i
      return (
        <span key={stirred ? stir.times : 'still'} className={`hide-lump ${stirred ? 'stir' : ''}`}>
          {peeping && i === task.right && (
            <img className="hide-ears" src={emojiUrl(task.friend)} alt="" draggable={false} />
          )}
          {cover}
        </span>
      )
    }
    const gone =
      spot.word === 'above' ? (
        <span className="hide-cloth-front">{cover}</span>
      ) : (
        <span className="hide-gone">{cover}</span>
      )
    const find = task.finds[i]
    return (
      <>
        {i === task.right ? (
          <span
            key={stir.at === i ? stir.times : 'found'}
            className={`hide-who dance ${poseAt(task.stands[spot.at], spot.word)}`}
          >
            <Friend id={task.friend} />
          </span>
        ) : (
          find && <img className={`hide-find ${TRICKS[find].move}`} src={emojiUrl(find)} alt="" draggable={false} />
        )}
        {gone}
        {i === task.right && <Sparks />}
      </>
    )
  }

  const shelf = task.layout === 'shelves' ? Math.floor(theSpot.at / 4) : null
  const inRow = shelf !== null && task.stands[theSpot.at] !== null
  const lit = step !== 'thing' ? [] : shelf === null ? [theSpot.at] : counted >= 0 ? [shelf * 4 + counted] : []
  /** Says something short that belongs to the picture, but never into a question. */
  const tell = (words: string) => {
    if (now.current.busy || now.current.coaching || dozing()) return
    void speak(words)
    wait()
  }
  return (
    <div className="screen hide">
      <TopBar prompt={task.text} {...bar} />
      <main className="hide-body">
        <HideScene
          picture={task}
          show={show}
          onSpot={look}
          onThing={(stand) => tell(thisIs(stand))}
          lit={lit}
          litShelf={step === 'thing' && task.help[0] !== COUNT_ALONG ? shelf : null}
          pointed={coaching && step === 'place' ? task.right : null}
          className={reading ? 'signed' : ''}
        >
          {reading && (
            <button className="hide-sign" onClick={bar.onReplay} aria-label={READ_IT}>
              <span>{task.sign}</span>
            </button>
          )}
          {task.layout === 'sides' && <Sides which={['left', 'right']} tell={tell} />}
          {inRow && <Sides which={['left']} tell={tell} />}
        </HideScene>
        <Lids shut={shut} />
      </main>
    </div>
  )
}

/** Her own two hands, one in each corner: the left one makes an L and wears a ribbon. */
function Sides({ which, tell }: { which: readonly Side[]; tell: (words: string) => void }) {
  const { stir, stirUp } = useStir()
  return which.map((side, i) => (
    <button
      key={side}
      className={`hide-side ${side}`}
      onClick={() => {
        unlockAudio()
        sfx.tap()
        stirUp(i)
        tell(side === 'left' ? 'Left.' : 'Right.')
      }}
      aria-label={side === 'left' ? 'Left' : 'Right'}
    >
      <span key={stir.at === i ? stir.times : 0} className={stir.at === i ? 'hide-sway' : ''}>
        <SideHand side={side} />
      </span>
    </button>
  ))
}

type Carried = {
  pointer: number
  toy: number
  startX: number
  startY: number
  x: number
  y: number
  lift: number
  moved: boolean
}

/** She puts something where it belongs. One thing is looked at as soon as it is put down, three when she says so. */
function PutJob({ task, shut, ...round }: StageProps<PutTask>) {
  const three = task.toys.length > 1
  /** Where each toy is: the number of a place, or still with her. */
  const [places, setPlaces] = useState<readonly (number | null)[]>(() => task.toys.map(() => null))
  const [held, setHeld] = useState<number | null>(null)
  const [carried, setCarried] = useState<number | null>(null)
  /** What is in the wrong place: it shakes, and does not stand straight until it has been moved. */
  const [shaken, setShaken] = useState<readonly number[]>([])
  /** Where Twinkle is looking, once she may. */
  const [looking, setLooking] = useState<number | null>(null)
  const { stir, stirUp } = useStir()
  const { asleep, dozing, sleep, wake } = useNap()
  const float = useRef<HTMLImageElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const at = useRef({ places, held: null as number | null, carried: null as Carried | null })

  const { now, mood, coaching, say, wait, later, enjoy, slip, bar } = useJob(
    {
      key: task.key,
      say: task.say,
      guide: task.guide,
      asked: () => {
        wake()
        sfx.star()
      },
    },
    round,
    (say) => together(say),
  )

  const keep = (next: readonly (number | null)[]) => {
    at.current.places = next
    setPlaces(next)
  }
  const hold = (toy: number | null) => {
    at.current.held = toy
    setHeld(toy)
  }
  const right = (toy: number) => at.current.places[toy] === task.toys[toy].to
  /** The next one to put away, when they do it together. */
  const next = () => task.toys.findIndex((_, toy) => !right(toy))

  function together(say: Say) {
    // Everything stays where she has put it: the hand shows what still has to go somewhere else.
    hold(null)
    wake()
    const toy = next()
    void say(toy >= 0 ? putSay(task, toy) : TAP_GREEN, true)
  }

  const found = () => {
    hold(null)
    const target = task.toys[0].to
    if (three) {
      enjoy(TIDIED, 2600)
      return
    }
    // Twinkle takes off her scarf and looks: first somewhere else, then there.
    const other = task.spots.findIndex((spot, i) => i !== target && spot.at !== task.spots[target].at)
    if (other >= 0) later(() => setLooking(other), 250)
    later(() => {
      setLooking(target)
      sfx.giggle()
    }, 1150)
    enjoy(TWINKLE_LOOKS, 3000)
  }

  const put = (toy: number, spot: number) => {
    const s = now.current
    if (s.busy) return
    if (dozing() || (s.coaching && (toy !== next() || spot !== task.toys[toy].to))) {
      stirUp(toy)
      sfx.tap()
      hold(null)
      return
    }
    // A place holds one thing: what was there goes where this one came from, to the other place or back to her.
    const { places } = at.current
    const from = places[toy]
    const other = places.indexOf(spot)
    keep(places.map((place, i) => (i === toy ? spot : i === other ? from : place)))
    setShaken((before) => before.filter((one) => one !== toy && one !== other))
    hold(null)
    sfx.pop()
    if (s.coaching && next() >= 0) {
      void say(putSay(task, next()), true)
      return
    }
    if (three && !s.coaching) {
      wait()
      return
    }
    if (three || right(toy)) {
      found()
      return
    }
    sleep(NAP_MS)
    setShaken([toy])
    void slip(wrongPut(task, toy, spot))
  }

  /** All three are put away, and she says that it is right. */
  const check = () => {
    const s = now.current
    unlockAudio()
    if (s.busy) return
    // Not into the question, and a bouncing finger does not hand it in twice.
    if (s.coaching ? next() >= 0 : dozing()) {
      sfx.tap()
      return
    }
    if (at.current.places.includes(null)) {
      stirUp(at.current.places.indexOf(null))
      void say(STILL_WAITING, true)
      wait()
      return
    }
    const wrong = task.toys.map((_, toy) => toy).filter((toy) => !right(toy))
    if (wrong.length === 0) {
      found()
      return
    }
    sleep(NAP_MS)
    setShaken(wrong)
    void slip(wrongPut(task, wrong[0], at.current.places[wrong[0]]!))
  }

  const tapToy = (toy: number) => {
    sfx.tap()
    if (now.current.coaching ? toy !== next() : dozing()) {
      stirUp(toy)
      return
    }
    // A second tap does not put it down again: a small finger often taps twice.
    hold(toy)
    if (now.current.coaching) return
    void speak(task.toys[toy].name)
    wait()
  }

  const tapSpot = (spot: number) => {
    const { held, places } = at.current
    const there = places.indexOf(spot)
    // With one thing to put away there is no need to pick it up first.
    const toy = held ?? (three || places[0] === spot ? null : 0)
    if (toy !== null && toy !== there) put(toy, spot)
    else if (there >= 0) tapToy(there)
    else sfx.tap()
  }

  /** The place nearest to where she let go. A little beside it counts as well. */
  const nearest = (x: number, y: number): number | null => {
    let best: number | null = null
    let least = Infinity
    board.current?.querySelectorAll<HTMLElement>('[data-spot]').forEach((el) => {
      const { left, top, width, height } = el.getBoundingClientRect()
      const far = Math.hypot(x - left - width / 2, y - top - height / 2)
      if (far < least && far < Math.max(width, height) * 1.1) {
        least = far
        best = Number(el.dataset.spot)
      }
    })
    return best
  }

  const follow = () => {
    const c = at.current.carried
    const el = float.current
    if (!c || !el) return
    el.style.left = `${c.x}px`
    el.style.top = `${c.y}px`
    el.style.opacity = c.moved ? '1' : '0'
  }

  const grab = (e: PointerEvent<HTMLElement>, toy: number) => {
    if (now.current.busy || (at.current.carried && !e.isPrimary)) return
    unlockAudio()
    holdOn(e.currentTarget, e.pointerId)
    const lift = e.pointerType === 'mouse' ? 0 : LIFT
    at.current.carried = {
      pointer: e.pointerId,
      toy,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY - lift,
      lift,
      moved: false,
    }
    setCarried(toy)
  }
  const carry = (e: PointerEvent<HTMLElement>) => {
    const c = at.current.carried
    if (!c || c.pointer !== e.pointerId) return
    c.x = e.clientX
    c.y = e.clientY - c.lift
    if (Math.hypot(e.clientX - c.startX, e.clientY - c.startY) > DRAGGED && !c.moved) {
      c.moved = true
      hold(c.toy)
    }
    follow()
  }
  /** She lets go: a drag ends at the nearest place, and without one it was a tap. */
  const letGo = (e: PointerEvent<HTMLElement>, tapped: () => void) => {
    const c = at.current.carried
    if (!c || c.pointer !== e.pointerId) return
    at.current.carried = null
    setCarried(null)
    if (!c.moved) {
      tapped()
      return
    }
    const spot = nearest(c.x, c.y) ?? nearest(e.clientX, e.clientY)
    if (spot !== null && spot !== at.current.places[c.toy]) put(c.toy, spot)
    else hold(null)
  }
  const drop = (e: PointerEvent<HTMLElement>) => {
    if (at.current.carried?.pointer !== e.pointerId) return
    at.current.carried = null
    setCarried(null)
    hold(null)
  }
  useEffect(follow, [carried])

  const waiting = coaching ? task.toys.findIndex((toy, i) => places[i] !== toy.to) : -1
  /** Doing it together: the hand is on the toy, wherever it is, and then on its place. */
  const pointed = waiting < 0 ? null : held === waiting ? task.toys[waiting].to : places[waiting]
  /** Everything is there, and she only has to say so. */
  const ready = coaching && waiting < 0
  const picture = (toy: number, className = '') => (
    <img
      key={`${toy} ${stir.at === toy ? stir.times : ''}`}
      className={`hide-toy ${className} ${shaken.includes(toy) ? 'askew' : ''} ${shaken.includes(toy) && mood === 'no' ? 'no' : ''} ${stir.at === toy ? 'stir' : ''}`}
      src={emojiUrl(task.toys[toy].id)}
      alt=""
      draggable={false}
    />
  )

  return (
    <div className="screen hide">
      <TopBar prompt={three && !voiceOn() ? task.say : task.text} {...bar} />
      <main className="hide-body">
        <div className="hide-room">
          <div className={`hide-board ${asleep ? 'asleep' : ''}`} ref={board}>
            <HideScene
              picture={task}
              show={(_, i) => {
                const toy = places.indexOf(i)
                return (
                  <>
                    {toy < 0 && mood !== 'happy' && <i className={`hide-ring ${held !== null ? 'ready' : ''}`} />}
                    {toy < 0 && looking === i && <Peeker />}
                    {toy >= 0 &&
                      picture(
                        toy,
                        `there ${carried === toy && held === toy ? 'away' : ''} ${mood === 'happy' ? 'glad' : ''}`,
                      )}
                  </>
                )
              }}
              onSpot={() => {}}
              spotEvents={(i) => {
                const toy = places.indexOf(i)
                return {
                  onPointerDown: (e) => {
                    if (toy >= 0) grab(e, toy)
                  },
                  onPointerMove: carry,
                  onPointerUp: (e) => {
                    if (toy >= 0) letGo(e, () => tapSpot(i))
                    else if (!now.current.busy) {
                      unlockAudio()
                      tapSpot(i)
                    }
                  },
                  onPointerCancel: drop,
                  // Without a finger or a mouse: the keyboard.
                  onClick: (e) => {
                    if (e.detail === 0) tapSpot(i)
                  },
                }
              }}
              onThing={(stand) => {
                if (now.current.busy || now.current.coaching || dozing()) return
                void speak(thisIs(stand))
                wait()
              }}
              pointed={pointed}
              guest={
                looking === task.toys[0].to ? { at: looking, node: <Seeker blind={false} mood="cheer" /> } : undefined
              }
            ></HideScene>
          </div>
          <div className="hide-tray">
            {/* She sits by the toy and does not look, until it is hidden. */}
            {!three && <Waiting className={`hide-waits ${looking === null ? '' : 'off'}`} />}
            {three && mood === 'happy' && (
              <span className="hide-cheers">
                <Seeker blind={false} mood="cheer" />
                <Sparks />
              </span>
            )}
            {task.toys.map((toy, i) => (
              <button
                key={toy.name}
                className={`hide-slot ${held === i ? 'held' : ''} ${waiting === i && pointed === null ? 'pointed' : ''}`}
                disabled={places[i] !== null}
                onClick={(e) => e.detail === 0 && tapToy(i)}
                onPointerDown={(e) => grab(e, i)}
                onPointerMove={carry}
                onPointerUp={(e) => letGo(e, () => tapToy(i))}
                onPointerCancel={drop}
                aria-label={toy.name}
              >
                {places[i] === null && picture(i, carried === i && held === i ? 'away' : '')}
                {waiting === i && pointed === null && <Hand className="hide-hand" />}
              </button>
            ))}
            {three && (
              <button
                className={`feed-give ${places.includes(null) ? 'early' : ''} ${ready ? 'pointed' : ''}`}
                onClick={check}
                aria-label="It is all in its place"
                disabled={mood === 'happy'}
              >
                <Icon name="check" />
                {ready && <Hand className="hide-hand" />}
              </button>
            )}
          </div>
        </div>
        {carried !== null && (
          <img ref={float} className="hide-float" src={emojiUrl(task.toys[carried].id)} alt="" draggable={false} />
        )}
        <Lids shut={shut} />
      </main>
    </div>
  )
}

/** Somebody is to be seen, but Twinkle has a scarf over her eyes: she picks the word that says where. */
function TellJob({ task, shut, ...round }: StageProps<TellTask>) {
  /** The word in the gap. */
  const [chosen, setChosen] = useState<number | null>(null)
  /** Words that were tried and are not it. */
  const [tried, setTried] = useState<readonly number[]>([])
  const [looking, setLooking] = useState<number | null>(null)
  const { stir, stirUp } = useStir()
  const { asleep, dozing, sleep, wake } = useNap()
  const at = useRef({ chosen: null as number | null, since: 0, flying: false })

  const { now, mood, coaching, say, wait, rest, later, alive, enjoy, slip, bar } = useJob(
    { key: task.key, say: task.say, guide: task.guide, asked: () => wake() },
    round,
    (say) => {
      choose(null)
      setLooking(null)
      wake()
      void say(`${thisIs(task.stands[0]!)} ${sentenceWith(task.right)}`, true)
    },
  )

  function wordOf(card: number) {
    return SAID[task.spots[card].word]
  }
  function sentenceWith(card: number) {
    return `${task.sentence[0]} ${wordOf(card)} ${task.sentence[1]}`
  }
  function choose(card: number | null) {
    at.current.chosen = card
    at.current.since = performance.now()
    setChosen(card)
  }

  const answer = () => {
    const s = now.current
    const card = at.current.chosen
    if (s.busy || at.current.flying || card === null) return
    unlockAudio()
    if (card === task.right) {
      setLooking(card)
      sfx.giggle()
      enjoy(task.done, 3000)
      return
    }
    // Twinkle goes and looks where she was sent.
    rest()
    at.current.flying = true
    sleep(Infinity)
    setLooking(card)
    sfx.whoosh()
    later(() => {
      at.current.flying = false
      if (s.busy || s.coaching) return
      sleep(NAP_MS)
      setTried((before) => [...before, card])
      choose(null)
      void Promise.all([slip(wrongTell(task, card)), pause(NOBODY_MS)]).then(() => {
        if (alive() && !s.busy) setLooking(null)
      })
    }, 700)
  }

  const tap = (card: number) => {
    const s = now.current
    if (s.busy) return
    unlockAudio()
    if (dozing() || tried.includes(card) || (s.coaching && card !== task.right)) {
      sfx.tap()
      return
    }
    // The second tap on the same word is her answer, but not when a finger only bounced.
    if (at.current.chosen === card) {
      if (performance.now() - at.current.since > BOUNCE_MS) answer()
      return
    }
    sfx.flip()
    choose(card)
    setLooking(null)
    if (s.coaching) {
      void say(`${sentenceWith(card)} ${TAP_GREEN}`, true)
      return
    }
    void speak(wordOf(card))
    wait()
  }

  const word = chosen === null ? null : wordOf(chosen)
  return (
    <div className="screen hide">
      <TopBar prompt={task.text} {...bar} />
      <main className="hide-body">
        <div className="hide-room">
          <HideScene
            picture={task}
            open={task.spots[task.right].word === 'in'}
            peek={looking !== null && looking !== task.right && task.spots[looking].word === 'in'}
            show={(spot, i) =>
              i === task.right ? (
                <span
                  key={stir.times}
                  className={`hide-who ${mood === 'happy' || stir.times > 0 ? 'dance' : ''} ${poseAt(task.stands[spot.at], spot.word)}`}
                >
                  <Friend id={task.friend} />
                </span>
              ) : (
                looking === i && <Peeker />
              )
            }
            // Somebody who sits there and waits can be tickled.
            onSpot={(i) => {
              unlockAudio()
              sfx.giggle()
              stirUp(i)
            }}
            only={task.right}
            spotEvents={() => ({ 'aria-label': emojiName(task.friend) })}
            onThing={(stand) => {
              if (now.current.busy || now.current.coaching || dozing()) return
              void speak(thisIs(stand))
              wait()
            }}
            guest={looking === task.right ? { at: looking, node: <Seeker blind={false} mood="cheer" /> } : undefined}
          >
            {looking === null && <Waiting className="hide-star" />}
            {mood === 'happy' && <Sparks />}
          </HideScene>
          <section className="hide-words">
            <p className="hide-sentence">
              <span>{task.sentence[0]}</span>{' '}
              <span className={`hide-gap ${word ? 'full' : ''} ${mood === 'happy' ? 'right' : ''}`}>{word ?? ''}</span>{' '}
              <span>{task.sentence[1]}</span>
            </p>
            <div className={`hide-cards ${asleep ? 'asleep' : ''}`}>
              {task.spots.map((spot, i) => (
                <button
                  key={spot.word}
                  className={`hide-card ${chosen === i ? 'chosen' : ''} ${tried.includes(i) ? 'tried' : ''} ${coaching && i === task.right && chosen !== i ? 'pointed' : ''}`}
                  onClick={() => tap(i)}
                  disabled={mood === 'happy'}
                >
                  {SAID[spot.word]}
                  {coaching && i === task.right && chosen !== i && <Hand className="hide-hand" />}
                </button>
              ))}
            </div>
            <button
              className={`feed-give ${coaching && chosen === task.right ? 'pointed' : ''}`}
              onClick={answer}
              disabled={chosen === null || mood === 'happy'}
              aria-label="Tell Twinkle"
            >
              <Icon name="check" />
              {coaching && chosen === task.right && <Hand className="hide-hand" />}
            </button>
          </section>
        </div>
        <Lids shut={shut} />
      </main>
    </div>
  )
}

/** A row of friends who like to be touched. They dance, or run off to hide. */
function Friends({ ids, dance, off }: { ids: readonly EmojiId[]; dance?: boolean; off?: boolean }) {
  const { stir, stirUp } = useStir()
  return (
    <div className={`hide-friends ${off ? 'off' : ''}`}>
      {ids.map((id, i) => (
        <button
          key={id}
          onClick={() => {
            unlockAudio()
            sfx.giggle()
            stirUp(i)
          }}
          tabIndex={-1}
          aria-label={id}
        >
          <span
            key={stir.at === i ? stir.times : 0}
            className={`hide-who ${dance || stir.at === i ? 'dance' : ''}`}
            style={{ animationDelay: stir.at === i ? '0s' : `${i * 0.12}s` }}
          >
            <Friend id={id} />
          </span>
        </button>
      ))}
    </div>
  )
}

type EdgeProps = { round: readonly HideTask[]; marks: (boolean | null)[]; onHome: () => void }

/**
 * Before the first question: everybody is there, and off they run to hide. She just sees them go, and then she shuts
 * her eyes and counts. When it is her who hides something, there is nothing to count for.
 */
function Hello({ round, marks, onHome, onGo }: EdgeProps & { onGo: (eyesShut: boolean) => void }) {
  const { say, talking, caption } = useSay()
  const alive = useAlive()
  const [off, setOff] = useState(false)
  const [shut, setShut] = useState(false)
  const [count, setCount] = useState(0)
  const [task] = round
  const words = HELLO[listFor(task)]

  const go = async () => {
    await Promise.all([say(words), pause(1700)])
    if (!alive()) return
    setOff(true)
    sfx.patter()
    const counts = task.kind !== 'put'
    await pause(counts ? RUN_MS : RUN_MS * 2)
    if (!alive()) return
    if (!counts) {
      onGo(false)
      return
    }
    setShut(true)
    for (const n of [1, 2, 3]) {
      await pause(n === 1 ? 350 : 80)
      if (!alive()) return
      setCount(n)
      await Promise.all([say(`${n}.`), pause(480)])
    }
    if (alive()) onGo(true)
  }
  useMount(() => void go())

  return (
    <div className="screen hide">
      <TopBar onHome={onHome} prompt={words} caption={caption} talking={talking} marks={marks} current={0} />
      <main className="hide-body">
        <HideScene picture={{ ...task, spots: [] }} show={() => null}>
          <Friends ids={dancers(round)} off={off} />
        </HideScene>
        <Lids shut={shut} count={count} />
      </main>
    </div>
  )
}

/** Small and funny, and not to be kept away from a party. */
const GUESTS = ['chicken', 'duck', 'robot', 'car'] as const satisfies readonly FindId[]

/** The end: everybody comes out and dances, and something from under a cloth comes by as well. */
function Party({ round, marks, onHome, onDone }: EdgeProps & { onDone: () => void }) {
  const { say, talking, caption } = useSay()
  const alive = useAlive()
  const later = useLater()
  const [guest] = useState(() => pick(Math.random, GUESTS))
  const last = round[round.length - 1]
  const words = PARTY[listFor(last)]
  useMount(() => {
    sfx.win()
    later(TRICKS[guest].sound, GUEST_MS)
    void Promise.all([say(words, true), pause(PARTY_MS)]).then(() => {
      if (alive()) onDone()
    })
  })
  return (
    <div className="screen hide">
      <TopBar onHome={onHome} prompt={words} caption={caption} talking={talking} marks={marks} current={round.length} />
      <main className="hide-body">
        <HideScene picture={{ ...last, spots: [] }} show={() => null} className="party">
          <Friends ids={dancers(round)} dance />
          <Sparks />
          <img className="hide-parade" src={emojiUrl(guest)} alt="" draggable={false} />
        </HideScene>
      </main>
    </div>
  )
}

export function HideGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeHideRound(getState().games.hide.level, Math.random, itemWeight))
  const [stage, setStage] = useState<'hello' | 'play' | 'party'>('hello')
  const [shut, setShut] = useState(true)
  const later = useLater()
  const result = useRef<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, (done) => {
    result.current = done
    setStage('party')
  })
  /** Once only: the party goes on behind the celebration. */
  const done = () => {
    if (!result.current) return
    onFinish(result.current)
    result.current = null
  }
  const open = () => later(() => setShut(false), OPEN_MS)

  /** She shuts her eyes for a moment, and then everybody is somewhere else. */
  const onNext = () => {
    setShut(true)
    sfx.patter()
    later(() => {
      jobs.onNext()
      open()
    }, SHUT_MS)
  }

  const edge = { round, marks: jobs.marks }
  if (stage === 'hello')
    return (
      <Hello
        {...edge}
        onHome={onHome}
        onGo={(eyesShut) => {
          setStage('play')
          if (eyesShut) open()
          else setShut(false)
        }}
      />
    )
  // Going home from the party is the end of a round that is over: its stars are hers.
  if (stage === 'party') return <Party {...edge} onHome={done} onDone={done} />

  const task = round[jobs.index]
  const props = { ...jobs, onNext, shut }
  return task.kind === 'put' ? (
    <PutJob key={jobs.index} task={task} {...props} />
  ) : task.kind === 'tell' ? (
    <TellJob key={jobs.index} task={task} {...props} />
  ) : (
    <SeekJob key={jobs.index} task={task} {...props} />
  )
}
