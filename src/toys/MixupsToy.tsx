/**
 * The Mix-Up Book: a book whose pages are cut in three. She turns the head, the middle or the legs, and out comes an
 * animal nobody has seen, with a name to match: a crocofly. Whom she likes moves into her mixed-up zoo.
 *
 * Twinkle can wish for one by its name: then she listens for the three beats and finds them in the book.
 */
import { useEffect, useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { keepToy, loadToy } from './keep'
import { MixedUp, Piece } from './MixArt'
import {
  beatsOf,
  isReal,
  moveIn,
  nameOf,
  nameSay,
  sameMix,
  shuffled,
  STRIPS,
  turned,
  wished,
  zooFrom,
  type Beast,
  type Mix,
  type Strip,
} from './mixups'
import { MIX_SAYS, realSay } from './mixwords'
import type { ToyProps } from './types'
import '../styles/mixups.css'

const STRIP_NAMES = ['head', 'middle', 'legs'] as const
/** How long a page lies still before its name is said: she may be turning on. */
const SETTLES_MS = 700
/** So far a finger moves before it is turning the page, and not tapping on it. */
const SWIPE = 26
/** A page on its way over. */
type Leaf = { n: number; was: Beast; by: 1 | -1 }

export function MixupsToy({ onBack }: ToyProps) {
  const [mix, setMix] = useState<Mix>(['crocodile', 'butterfly', 'kangaroo'])
  const [leaves, setLeaves] = useState<readonly (Leaf | null)[]>([null, null, null])
  const [wish, setWish] = useState<Mix | null>(null)
  const [dancing, setDancing] = useState(0)
  const [zoo, setZoo] = useState<readonly Mix[]>([])
  const [inZoo, setInZoo] = useState(false)
  const [hopping, setHopping] = useState<{ n: number; who: number } | null>(null)
  const [touched, setTouched] = useState(false)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const s = useRef({ turn: 0, n: 0, from: 0, swiped: false })
  const now = useRef({ mix, wish, inZoo })
  useEffect(() => {
    now.current = { mix, wish, inZoo }
  })

  useMount(() => {
    const kept = zooFrom(loadToy('mixups'))
    setZoo(kept)
    const first = shuffled(Math.random, mix)
    now.current.mix = first
    setMix(first)
    void say(MIX_SAYS.how, true)
  })

  const dance = () => {
    setDancing((n) => n + 1)
    sfx.boing()
  }

  /** Says who has come out, when the pages lie still. */
  const settle = () => {
    const mine = ++s.current.turn
    later(() => {
      if (s.current.turn !== mine || now.current.inZoo) return
      const { mix: here, wish: wanted } = now.current
      if (wanted && sameMix(here, wanted)) {
        now.current.wish = null
        sfx.win()
        dance()
        void say(`${nameSay(here)} ${MIX_SAYS.made}`, true).then(() =>
          later(() => s.current.turn === mine && setWish(null), 900),
        )
        return
      }
      if (isReal(here)) sfx.star()
      void say(isReal(here) ? `${nameSay(here)} ${realSay(here[0])}` : nameSay(here), isReal(here))
    }, SETTLES_MS)
  }

  const show = (next: Mix, by: 1 | -1) => {
    const was = now.current.mix
    now.current.mix = next
    setMix(next)
    setTouched(true)
    setLeaves((all) => all.map((old, i) => (was[i] === next[i] ? old : { n: ++s.current.n, was: was[i], by })))
    settle()
  }

  const turn = (strip: Strip, by: 1 | -1) => {
    unlockAudio()
    sfx.flip()
    show(turned(now.current.mix, strip, by), by)
  }

  const mixAll = () => {
    unlockAudio()
    sfx.whoosh()
    show(shuffled(Math.random, now.current.mix), 1)
  }

  const askWish = () => {
    unlockAudio()
    sfx.pop()
    s.current.turn++
    const wanted = now.current.wish ?? wished(Math.random, now.current.mix)
    now.current.wish = wanted
    setWish(wanted)
    void say(`${MIX_SAYS.wish} ${nameSay(wanted)}`, true)
  }

  const callName = () => {
    unlockAudio()
    s.current.turn++
    dance()
    void say(nameSay(now.current.mix))
  }

  // ---------------------------------------------------------------- the zoo

  const enter = (who: number) => {
    s.current.turn++
    now.current.inZoo = true
    setInZoo(true)
    setHopping(who < 0 ? null : { n: ++s.current.n, who })
  }

  const toZoo = () => {
    unlockAudio()
    const all = moveIn(zoo, now.current.mix)
    setZoo(all)
    keepToy('mixups', all)
    enter(all.length - 1)
    sfx.grow(2)
    void say(`${nameSay(now.current.mix)} ${MIX_SAYS.zoo}`, true)
  }

  const visit = () => {
    unlockAudio()
    sfx.flip()
    enter(-1)
    void say(MIX_SAYS.zoo, true)
  }

  const greet = (who: number) => {
    unlockAudio()
    setHopping({ n: ++s.current.n, who })
    sfx.hop(who)
    void say(nameSay(zoo[who]))
  }

  const leave = () => {
    unlockAudio()
    if (!now.current.inZoo) {
      onBack()
      return
    }
    sfx.flip()
    now.current.inZoo = false
    setInZoo(false)
  }

  const replay = () => {
    unlockAudio()
    if (wish && !inZoo) void say(`${MIX_SAYS.wish} ${nameSay(wish)}`, true)
    else void say(inZoo ? MIX_SAYS.zoo : MIX_SAYS.how, true)
  }

  const beats = beatsOf(mix)
  const wanted = wish && beatsOf(wish)

  return (
    <div className={`screen flap ${inZoo ? 'in-zoo' : ''} ${wanted ? 'has-wish' : ''}`}>
      <TopBar back onHome={leave} prompt="Mix-Up Book" caption={caption} talking={talking} onReplay={replay} />
      {inZoo ? (
        <main className="flap-zoo" aria-label="The mixed-up zoo">
          <ZooLand />
          <div className={`flap-herd flap-of-${zoo.length}`}>
            {zoo.map((one, i) => (
              <button
                key={one.join()}
                className="flap-pet"
                onClick={() => greet(i)}
                aria-label={nameOf(one)}
                style={{ animationDelay: `${-i * 0.7}s` }}
              >
                <span key={hopping?.who === i ? hopping.n : 0} className={hopping?.who === i ? 'is-hopping' : ''}>
                  <MixedUp mix={one} />
                </span>
              </button>
            ))}
          </div>
        </main>
      ) : (
        <>
          <main className="flap-desk">
            <div key={dancing} className={`flap-book ${dancing ? 'is-dancing' : ''}`}>
              <i className="flap-rings" aria-hidden="true" />
              {STRIPS.map((strip) => {
                const leaf = leaves[strip]
                return (
                  <div key={strip} className={`flap-strip flap-of-${strip}`}>
                    <button
                      className="flap-page"
                      aria-label={`Turn the ${STRIP_NAMES[strip]}`}
                      onPointerDown={(event) => {
                        s.current.from = event.clientX
                        s.current.swiped = false
                      }}
                      onPointerUp={(event) => {
                        const far = event.clientX - s.current.from
                        if (Math.abs(far) < SWIPE) return
                        s.current.swiped = true
                        turn(strip, far < 0 ? 1 : -1)
                      }}
                      onClick={() => {
                        if (!s.current.swiped) turn(strip, 1)
                        s.current.swiped = false
                      }}
                    >
                      <Piece strip={strip} beast={mix[strip]} />
                    </button>
                    {leaf && (
                      <span
                        key={leaf.n}
                        className={`flap-leaf ${leaf.by > 0 ? 'is-on' : 'is-back'}`}
                        onAnimationEnd={() => setLeaves((all) => all.map((one) => (one === leaf ? null : one)))}
                      >
                        <Piece strip={strip} beast={leaf.was} />
                      </span>
                    )}
                    <button
                      className="flap-arrow is-back"
                      onClick={() => turn(strip, -1)}
                      aria-label={`The ${STRIP_NAMES[strip]} before`}
                    >
                      <Icon name="back" />
                    </button>
                    <button
                      className="flap-arrow is-on"
                      onClick={() => turn(strip, 1)}
                      aria-label={`The next ${STRIP_NAMES[strip]}`}
                    >
                      <Icon name="next" />
                    </button>
                    {!touched && strip === 1 && <Hand className="flap-hand" />}
                  </div>
                )
              })}
            </div>
          </main>
          <div className="flap-side">
            {wanted && (
              <button className="flap-wish" onClick={askWish} aria-label={`Twinkle wishes for a ${nameOf(wish)}`}>
                <Mascot mood={sameMix(wish, mix) ? 'cheer' : 'think'} />
                <Beats beats={wanted} right={STRIPS.map((strip) => wish[strip] === mix[strip])} />
              </button>
            )}
            <button className="flap-name" onClick={callName} aria-label={nameOf(mix)}>
              <Beats beats={beats} />
            </button>
            <div className="flap-tools">
              <button className="flap-btn" onClick={mixAll} aria-label="Mix them all">
                <MixIcon />
              </button>
              <button className="flap-btn" onClick={askWish} aria-label="What would Twinkle like to see?">
                <WishIcon />
              </button>
              {zoo.length > 0 && (
                <button className="flap-btn" onClick={visit} aria-label="Visit the zoo">
                  <GateIcon />
                </button>
              )}
              <button className="flap-btn is-go" onClick={toZoo} aria-label="Into the zoo with it">
                <GateIcon adds />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/** The name in the colours of its three pages. */
const Beats = ({ beats, right }: { beats: readonly string[]; right?: readonly boolean[] }) => (
  <span className="flap-beats">
    {beats.map((beat, i) => (
      <b key={i} className={`flap-of-${i} ${right?.[i] ? 'is-right' : ''}`}>
        {beat}
      </b>
    ))}
  </span>
)

const MixIcon = () => (
  <svg
    viewBox="0 0 48 48"
    aria-hidden="true"
    fill="none"
    strokeWidth={4.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 14h8c11 0 11 20 22 20h7" stroke="#e0457b" />
    <path d="M37 28l6 6-6 6" stroke="#e0457b" />
    <path d="M5 34h8c4 0 6.500-2.500 8.500-6M26 20c2-3.500 5-6 9-6h7" stroke="#2f7fd6" />
    <path d="M37 8l6 6-6 6" stroke="#2f7fd6" />
  </svg>
)

const WishIcon = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path
      d="M10 6h28a7 7 0 0 1 7 7v13a7 7 0 0 1-7 7H24l-9 9v-9h-5a7 7 0 0 1-7-7V13a7 7 0 0 1 7-7Z"
      fill="#fff"
      stroke="#7a5bc7"
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path
      d="M24 10.500l2.900 5.900 6.500.9-4.700 4.600 1.100 6.500-5.800-3.100-5.800 3.100 1.100-6.500-4.700-4.600 6.500-.9Z"
      fill="#ffc531"
      stroke="#ffc531"
      strokeWidth={2}
      strokeLinejoin="round"
    />
  </svg>
)

const GateIcon = ({ adds = false }: { adds?: boolean }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M5 44V15M43 44V15" stroke="#8a5a3a" strokeWidth={6} strokeLinecap="round" />
    <path d="M3 9Q24-1 45 9V19Q24 9 3 19Z" fill="#ffcb3d" stroke="#e9a91c" strokeWidth={2} strokeLinejoin="round" />
    <path
      d="M14 43V25M24 43V22M34 43V25M6 33H42"
      stroke={adds ? '#fff' : '#b98556'}
      strokeWidth={4}
      strokeLinecap="round"
    />
    {adds && (
      <g>
        <circle cx={36} cy={36} r={11} fill="#fff" />
        <path d="M36 30v12M30 36h12" stroke="#1f9d55" strokeWidth={4} strokeLinecap="round" />
      </g>
    )}
  </svg>
)

const ZooLand = () => (
  <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="flap-land" aria-hidden="true">
    <rect width={400} height={400} fill="#bfe6fa" />
    <path d="M0 120Q90 50 190 110T400 80V400H0Z" fill="#a9dc8c" />
    <path d="M0 170Q120 120 230 165T400 150V400H0Z" fill="#8fd07a" />
    <path d="M0 290Q150 250 400 300V400H0Z" fill="#7cc265" />
  </svg>
)
