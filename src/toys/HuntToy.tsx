/**
 * Go and Find: a toy that is played away from the screen. Twinkle sends her off to find something red, or something
 * soft, waits for her, and wants to hear all about it. After five treasures everything goes back to its place.
 *
 * Nobody watches and nobody listens: there is no camera and no microphone in it. She shows it to Twinkle as she would
 * show it to a teddy.
 */
import { useEffect, useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { useLater, useMount } from '../lib/hooks'
import { pick } from '../lib/random'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { nextSeek, nextWay, PASTIMES, TREASURES, type Pastime, type Seek, type Way } from './hunt'
import { findSay, HUNT_ASKS, HUNT_SAYS, HUNT_THANKS } from './huntwords'
import type { ToyProps } from './types'
import '../styles/hunt.css'

type Stage = 'bag' | 'card' | 'show' | 'tell' | 'tidy' | 'five' | 'end'
/** Twinkle listens as long as she likes: she taps when she has told it. Much later it goes on by itself. */
const TELL_MS = 30_000
const SHOW_MS = 2600

export function HuntToy({ onBack }: ToyProps) {
  const [stage, setStage] = useState<Stage>('bag')
  const [seek, setSeek] = useState<Seek | null>(null)
  const [way, setWay] = useState<Way | null>(null)
  const [found, setFound] = useState<readonly Seek[]>([])
  const [pastime, setPastime] = useState<Pastime | null>(null)
  const [asked, setAsked] = useState('')
  const { say, talking, caption } = useSay()
  const later = useLater()
  const now = useRef({ stage, had: [] as string[], turn: 0, asks: [] as string[], warned: false })
  useEffect(() => {
    now.current.stage = stage
  })

  const go = (next: Stage) => {
    now.current.turn++
    now.current.stage = next
    setStage(next)
    return now.current.turn
  }

  useMount(() => void say(HUNT_SAYS.how, true))

  const draw = (before = '') => {
    const s = now.current
    const next = nextSeek(Math.random, s.had)
    const nextStep = nextWay(Math.random, way?.id ?? null)
    s.had.push(next.id)
    setSeek(next)
    setWay(nextStep)
    setPastime(null)
    const mine = go('card')
    sfx.flip()
    const first = s.warned ? '' : ` ${HUNT_SAYS.ask}`
    s.warned = true
    void say(`${before}${findSay(next)}${first} ${nextStep.say} ${HUNT_SAYS.wait}`).then(() =>
      later(() => {
        if (now.current.turn === mine) setPastime(pick(Math.random, PASTIMES))
      }, 2500),
    )
  }

  const take = () => {
    unlockAudio()
    if (stage !== 'bag') return
    draw()
  }

  const other = () => {
    unlockAudio()
    if (stage !== 'card') return
    draw(`${HUNT_SAYS.another} `)
  }

  const back = () => {
    unlockAudio()
    if (stage !== 'card' || !seek) return
    setPastime(null)
    const mine = go('show')
    sfx.awaken()
    const still = () => now.current.turn === mine
    void say(HUNT_SAYS.show, true).then(() =>
      later(() => {
        if (!still()) return
        sfx.star()
        // Each question once, before one of them comes again.
        const s = now.current
        if (s.asks.length === 0) s.asks = [...HUNT_ASKS].sort(() => Math.random() - 0.5)
        const ask = s.asks.pop()!
        setAsked(ask)
        const told = go('tell')
        void say(ask, true).then(() => later(() => now.current.turn === told && thank(), TELL_MS))
      }, SHOW_MS),
    )
  }

  /** She has told it, or taps to go on. */
  const thank = () => {
    if (now.current.stage !== 'tell' || !seek) return
    const all = [...found, seek]
    setFound(all)
    sfx.plop()
    const done = all.length === TREASURES
    go(done ? 'tidy' : 'bag')
    void say(`${pick(Math.random, HUNT_THANKS)}${done ? ` ${HUNT_SAYS.tidy}` : ''}`, true)
  }

  const tidy = () => {
    unlockAudio()
    if (stage !== 'tidy') return
    go('five')
    sfx.win()
    void say(HUNT_SAYS.five, true)
  }

  const highFive = () => {
    unlockAudio()
    if (stage !== 'five') return
    sfx.thump(0.4)
    sfx.star()
    const mine = go('end')
    void say(HUNT_SAYS.end, true).then(() =>
      later(() => {
        if (now.current.turn !== mine) return
        now.current.had = []
        setFound([])
        go('bag')
      }, 1800),
    )
  }

  const replay = () => {
    unlockAudio()
    if (stage === 'card' && seek && way) void say(`${findSay(seek)} ${way.say}`)
    else if (stage === 'show') void say(HUNT_SAYS.show, true)
    else if (stage === 'tell') void say(asked, true)
    else if (stage === 'tidy') void say(HUNT_SAYS.tidy, true)
    else if (stage === 'five') void say(HUNT_SAYS.five, true)
    else void say(HUNT_SAYS.how, true)
  }

  const mood =
    stage === 'show' || stage === 'five' || stage === 'end'
      ? 'cheer'
      : stage === 'card' && pastime === 'sleeps'
        ? 'sleep'
        : 'happy'

  return (
    <div className={`screen hunt at-${stage}`}>
      <TopBar back onHome={onBack} prompt="Go and Find" caption={caption} talking={talking} onReplay={replay} />
      <main className="hunt-room">
        <i className="hunt-wall" aria-hidden="true" />
        <Home />
        <ol className="hunt-found" aria-label={`${found.length} of ${TREASURES} found`}>
          {Array.from({ length: TREASURES }, (_, i) => (
            <li key={i} className={found[i] ? 'is-full' : ''}>
              {found[i] && <SeekArt seek={found[i]} />}
            </li>
          ))}
        </ol>

        {stage === 'card' && seek && way && (
          <div key={seek.id} className="hunt-card">
            <SeekArt seek={seek} />
            <b>{seek.what}</b>
            <span className="hunt-way">
              <img src={emojiUrl(way.id)} alt="" draggable={false} />
            </span>
          </div>
        )}

        <div className="hunt-floor">
          <span className={`hunt-star ${pastime ? `is-${pastime}` : ''}`}>
            <Mascot mood={mood} />
            {pastime === 'reads' && <img src={emojiUrl('book')} alt="" draggable={false} />}
            {pastime === 'sleeps' && <img src={emojiUrl('zzz')} alt="" draggable={false} />}
            {pastime === 'hums' && <Notes />}
            {stage === 'tell' && <Ear />}
          </span>
          {stage === 'bag' && (
            <button className="hunt-bag" onClick={take} aria-label="Take a card out of the bag">
              <BagArt />
              {found.length === 0 && <Hand className="hunt-hand" />}
            </button>
          )}
          {stage === 'five' && (
            <button className="hunt-five" onClick={highFive} aria-label="Give Twinkle five">
              <img src={emojiUrl('hand')} alt="" draggable={false} />
            </button>
          )}
        </div>
      </main>
      <div className="hunt-tools">
        {stage === 'card' && (
          <>
            <button className="hunt-btn" onClick={other} aria-label="Something else, please">
              <BagArt />
            </button>
            <button className="hunt-btn is-go" onClick={back} aria-label="I have it">
              <Icon name="check" />
            </button>
          </>
        )}
        {stage === 'tell' && (
          <button className="hunt-btn is-go" onClick={() => (unlockAudio(), thank())} aria-label="I have told you">
            <Icon name="check" />
            {found.length === 0 && <Hand className="hunt-told" />}
          </button>
        )}
        {stage === 'tidy' && (
          <button className="hunt-btn is-go" onClick={tidy} aria-label="Everything is tidy">
            <Icon name="check" />
          </button>
        )}
      </div>
    </div>
  )
}

function SeekArt({ seek: { shows } }: { seek: Seek }) {
  if ('things' in shows)
    return (
      <span className={`hunt-art of-${shows.things.length}`}>
        {shows.things.map((id, i) => (
          <img key={i} src={emojiUrl(id)} alt="" draggable={false} />
        ))}
      </span>
    )
  return (
    <span className="hunt-art">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {'tint' in shows && (
          <>
            <path
              d="M50 8C66 6 72 18 82 24 96 32 94 46 90 56 88 68 92 80 78 88 66 96 56 88 44 92 28 96 14 88 12 74 10 62 4 54 10 42 14 32 12 22 26 16 34 12 40 9 50 8Z"
              fill={shows.tint}
              stroke={shows.tint === '#ffffff' ? '#b9c3d6' : 'none'}
              strokeWidth={4}
            />
            <path
              d="M28 32Q36 22 48 22"
              fill="none"
              stroke="#fff"
              strokeWidth={7}
              strokeLinecap="round"
              opacity={0.6}
            />
          </>
        )}
        {'shape' in shows &&
          (shows.shape === 'circle' ? (
            <circle cx={50} cy={50} r={40} fill="#62b5ea" />
          ) : shows.shape === 'square' ? (
            <rect x={13} y={13} width={74} height={74} rx={6} fill="#8a63d2" />
          ) : (
            <g stroke="#f08a24" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M8 50H92M22 34L6 50 22 66M78 34L94 50 78 66" />
            </g>
          ))}
        {'letter' in shows && (
          <text x={50} y={54} className="hunt-letter">
            {shows.letter}
          </text>
        )}
      </svg>
    </span>
  )
}

/** The room she goes out of: a door that stands open, a picture and a window. */
const Home = () => (
  <div className="hunt-home" aria-hidden="true">
    <svg viewBox="0 0 104 196">
      <rect width={104} height={200} rx={6} fill="#C98D5A" />
      <rect x={9} y={9} width={86} height={190} fill="#8FC7E8" />
      <path d="M9 130Q38 106 95 124V200H9Z" fill="#8FD07A" />
      <path d="M42 200Q46 154 60 124L68 124Q64 156 80 200Z" fill="#F7E3B5" />
      <circle cx={76} cy={36} r={11} fill="#FFD166" />
      <path d="M9 9L46 26V186L9 194Z" fill="#E8875A" />
      <path d="M15 26L40 36V92L15 92ZM15 106L40 105V166L15 174Z" fill="#D06F43" />
      <circle cx={39} cy={99} r={4} fill="#FFD166" />
    </svg>
    <svg viewBox="0 0 54 44">
      <rect width={54} height={44} rx={5} fill="#FFD166" />
      <rect x={6} y={6} width={42} height={32} fill="#fff" />
      <path d="M27 32q-13-8-10-16 5-5 10 1 5-6 10-1 3 8-10 16Z" fill="#EF5350" />
    </svg>
    <svg viewBox="0 0 128 104">
      <rect x={6} y={6} width={116} height={96} rx={10} fill="#fff" />
      <rect x={15} y={15} width={98} height={78} rx={4} fill="#BFE6FA" />
      <path d="M15 72Q46 56 76 70T113 66V93H15Z" fill="#8FD07A" />
      <path d="M64 15V93M15 54H113" stroke="#fff" strokeWidth={7} />
      <path d="M0 0H128V10Q112 36 102 10 86 36 74 10 62 36 50 10 38 36 26 10 14 36 0 10Z" fill="#F4A7B9" />
    </svg>
  </div>
)

const BagArt = () => (
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M36 40Q60 -14 84 40" fill="none" stroke="#9a5b2a" strokeWidth={8} strokeLinecap="round" />
    <path d="M22 46Q60 30 98 46Q116 84 104 104Q98 116 60 116T16 104Q4 84 22 46Z" fill="#e08a4a" />
    <path d="M22 46Q60 30 98 46L101 56Q60 40 19 56Z" fill="#b9642a" />
    <path
      d="M60 58l6.500 13.200 14.500 2.100-10.500 10.200 2.500 14.500L60 91.200 47 98l2.500-14.500L39 73.300l14.500-2.100Z"
      fill="#ffd166"
      stroke="#ffd166"
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </svg>
)

const Notes = () => (
  <svg viewBox="0 0 60 60" className="hunt-notes" aria-hidden="true">
    <path d="M14 44V16L40 10V38" fill="none" stroke="#7a5bc7" strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={9} cy={45} rx={7} ry={5.5} fill="#7a5bc7" />
    <ellipse cx={35} cy={39} rx={7} ry={5.5} fill="#7a5bc7" />
  </svg>
)

/** All ears: three waves that come towards Twinkle. */
const Ear = () => (
  <svg viewBox="0 0 60 60" className="hunt-ear" aria-hidden="true">
    <g fill="none" stroke="#7a5bc7" strokeWidth={6} strokeLinecap="round">
      <path d="M12 22Q18 30 12 38" />
      <path d="M26 14Q38 30 26 46" />
      <path d="M40 6Q58 30 40 54" />
    </g>
  </svg>
)
