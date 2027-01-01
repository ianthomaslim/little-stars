/**
 * The shop, seen from the street: Bu Bebek behind her counter, whoever has come in front of it, and what is being
 * bought between them. It is morning when the round begins, and the lamp is lit when it ends. Nearly everything
 * answers a finger: the lizard runs off, the packets swing, the lid jumps from the tin.
 */
import { useState, type ReactNode } from 'react'
import type { Guest, Spoken } from '../../data/warung'
import { fewestNotes, type Ware } from '../../games/warung'
import { sfx, unlockAudio } from '../../lib/sfx'
import { Amount } from './Amount'
import { GoodArt } from './GoodArt'
import { MoneyArt } from './MoneyArt'
import { noises } from './noises'
import { BuBebek, CatOnRice, Gecko, GuestArt, type Mood } from './People'
import { Awning, Jar, Packets, Tin } from './Things'

/** Something that is only there for fun. Each tap sets it going afresh. */
function Fun({
  name,
  label,
  sound,
  children,
}: {
  name: string
  label: string
  sound: () => void
  children: ReactNode
}) {
  const [taps, setTaps] = useState(0)
  return (
    <button
      className={`warung-fun ${name}`}
      onClick={() => {
        unlockAudio()
        sound()
        setTaps((n) => n + 1)
      }}
      aria-label={label}
    >
      <span key={taps} className={taps > 0 ? 'warung-goes' : ''}>
        {children}
      </span>
    </button>
  )
}

/** The lizard is never in one place for long: on the wall, under the roof, on the front of the counter. */
const SPOTS = 3

function Lizard() {
  const [at, setAt] = useState(0)
  return (
    <button
      className={`warung-gecko at-${at}`}
      onClick={() => {
        unlockAudio()
        noises.gecko()
        setAt((n) => (n + 1) % SPOTS)
      }}
      aria-label="A little lizard"
    >
      <Gecko />
    </button>
  )
}

/** The street behind the guest: a road, a palm, a hill, and the sky of the hour. */
function Street() {
  return (
    <svg className="warung-street" viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className="warung-sun" cx={62} cy={92} r={21} fill="#ffe08a" />
      <path d="M-100 214q70-60 150-26t160-14 120 20v110H-100Z" fill="#9ed08c" />
      <path d="M-100 236q90-34 190-8t210-12v90H-100Z" fill="#7fbf74" />
      <path d="M22 244q-7-46 6-92" fill="none" stroke="#9a7044" strokeWidth={8} strokeLinecap="round" />
      <g fill="none" stroke="#3f9a5a" strokeWidth={8} strokeLinecap="round">
        <path d="M28 150q-20-16-42 2M28 150q-4-24-28-26M28 150q12-22 34-14M28 150q24-6 36 16M28 150q-16 4-24 24" />
      </g>
      <circle cx={25} cy={157} r={5} fill="#7a4a28" />
      <circle cx={33} cy={158} r={5} fill="#8f5932" />
      <path d="M-100 262H400v60H-100Z" fill="#e6cfa4" />
      <path d="M-100 262H400v6H-100Z" fill="#d4b986" />
    </svg>
  )
}

type Props = {
  guest: Guest
  mood: Mood
  /** What was said last in Bahasa. */
  line: Spoken | null
  talking: boolean
  onHear: () => void
  wares?: readonly Ware[]
  /** What was bought is with the guest now. */
  given?: boolean
  /** 0 in the morning, 4 when the lamp is lit. */
  hour: number
  /** What the guest has laid on the counter, to pay with. */
  handed?: number
  /** In place of the things on the counter. */
  children?: ReactNode
}

export function Shop({
  guest,
  mood,
  line,
  talking,
  onHear,
  wares = [],
  given = false,
  hour,
  handed = 0,
  children,
}: Props) {
  return (
    <section className={`warung-shop hour-${hour}`}>
      <Street />
      <div className="warung-wall" aria-hidden="true">
        <span className="warung-shelf" />
        <span className="warung-lamp" />
      </div>
      <span className="warung-sign" aria-hidden="true">
        Warung
        <br />
        Bu Bebek
      </span>
      <Fun name="jars" label="Two jars of sweets" sound={noises.sweets}>
        <Jar of={0} />
        <Jar of={1} />
      </Fun>
      <Lizard />
      <Fun name="packets" label="Little packets of snacks" sound={noises.rustle}>
        {[0, 1, 2].map((of) => (
          <Packets key={of} of={of} />
        ))}
      </Fun>
      <button
        className={`warung-seller ${line?.who === 'ibu' && talking ? 'talks' : ''}`}
        onClick={() => {
          unlockAudio()
          sfx.quack()
        }}
        aria-label="Bu Bebek, the shopkeeper"
      >
        <BuBebek mood={mood} />
      </button>
      <Fun name="tin" label="A tin of crackers" sound={noises.lid}>
        <Tin />
      </Fun>
      <div className="warung-counter" aria-hidden="true" />
      <div className={`warung-wares of-${wares.length} ${given ? 'given' : ''}`}>
        {children ??
          wares.map(({ good, price }) => (
            <span key={good} className="warung-ware">
              <GoodArt good={good} />
              {price > 0 && (
                <span className="warung-tag">
                  <Amount of={price} />
                </span>
              )}
            </span>
          ))}
        {fewestNotes(handed).map((money) => (
          <span key={money} className="warung-handed">
            <MoneyArt money={money} />
          </span>
        ))}
      </div>
      <Fun name="cat" label="The cat on the sack of rice" sound={sfx.purr}>
        <CatOnRice />
      </Fun>
      <div
        className={`warung-guest ${line?.who === 'guest' && talking ? 'talks' : ''} ${mood === 'happy' ? 'happy' : ''}`}
      >
        <GuestArt who={guest} />
      </div>
      <Awning />
      {line && (
        <button key={line.text} className={`warung-bubble from-${line.who}`} onClick={onHear} aria-label={line.text}>
          {line.text}
        </button>
      )}
    </section>
  )
}
