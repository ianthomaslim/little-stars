/** The street: a row of houses, or two rows on a tall screen, with Twinkle at one of the doors. Every house can be tapped. */
import { useRef, useState } from 'react'
import { nameOf } from '../../data/post'
import { factOf, FACTS, type House, type StreetTask } from '../../games/post'
import { emojiUrl } from '../../data/emoji'
import { sfx, unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'
import type { Mood } from '../Mascot'
import { HouseArt } from './HouseArt'
import { Bike, Neighbour } from './People'
import { useRide, type Spot } from './ride'

/** Where the order of the houses matters, they always stand in one row. */
const IN_ORDER = ['number', 'place']

/** What can be seen of a house, for those who cannot see it. */
function labelOf(house: House, kind: StreetTask['kind'], told: boolean): string {
  if (kind === 'looks') return `A house with ${FACTS.map((fact) => factOf(house, fact)).join(', ')}`
  if (house.front === 'face') return `${nameOf(house.who)} at the window`
  if (house.front === 'shut') return 'A house with the curtains drawn'
  return house.lost && !told ? 'A house, its sign has fallen off' : `A house, the sign says ${house.sign}`
}

/** Twinkle at a door: she has ridden there from where she was before. */
export function Rider({ from, mood, left, rides }: { from: Spot | null; mood: Mood; left: boolean; rides: boolean }) {
  const el = useRef<HTMLSpanElement>(null)
  useRide(el, from)
  return (
    <span ref={el} className="post-rides">
      <Bike mood={mood} left={left} rides={rides} />
    </span>
  )
}

/** Not part of the work: a butterfly that flies up, and a snail that pulls its head in. */
function Little({ id, name, sound }: { id: 'butterfly' | 'snail'; name: string; sound: () => unknown }) {
  const [hops, setHops] = useState(0)
  return (
    <button
      className={`post-little is-${id}`}
      aria-label={name}
      onClick={() => {
        unlockAudio()
        sound()
        setHops(hops + 1)
      }}
    >
      <img key={hops} className={hops > 0 ? 'goes' : ''} src={emojiUrl(id)} alt="" draggable={false} />
    </button>
  )
}

/** Somebody looks down from a balloon. It goes up a little when it is tapped. */
function Balloon() {
  const [hops, setHops] = useState(0)
  return (
    <button
      className="post-little is-balloon"
      aria-label="A hot-air balloon"
      onClick={() => {
        unlockAudio()
        sfx.whoosh()
        setHops(hops + 1)
      }}
    >
      <svg key={hops} className={hops > 0 ? 'goes' : ''} viewBox="0 0 80 110" aria-hidden="true" focusable="false">
        <path d="M30 76L33 90M50 76L47 90" stroke="#8a5a3b" strokeWidth={2} />
        <path d="M40 3C64 3 77 20 77 38C77 56 60 66 52 77H28C20 66 3 56 3 38C3 20 16 3 40 3Z" fill="#ff8a8d" />
        <path d="M40 3C52 3 58 20 58 38C58 56 51 66 47 77H33C29 66 22 56 22 38C22 20 28 3 40 3Z" fill="#ffd85e" />
        <path d="M40 3C45 3 47 20 47 38C47 56 45 66 43 77H37C35 66 33 56 33 38C33 20 35 3 40 3Z" fill="#fff" />
        <image href={emojiUrl('chick')} x={31} y={75} width={18} height={18} />
        <path d="M31 89H49L47 104H33Z" fill="#c98b4e" stroke="#8a5a3b" strokeWidth={1.5} strokeLinejoin="round" />
      </svg>
    </button>
  )
}

type Props = {
  task: StreetTask
  /** Where Twinkle is, and where she came from. */
  at: number
  from: Spot | null
  left: boolean
  rides: boolean
  mood: Mood
  /** This door is open, and whoever lives there is in it. */
  open: number
  /** Their signs are known by now. */
  told: readonly number[]
  /** These are being looked at; `only`: the others step back. */
  lit: readonly number[]
  only: boolean
  /** The first letters are red. */
  first: boolean
  hand: number
  no: { at: number; n: number }
  solved: boolean
  onHouse: (at: number) => void
}

export function Street({
  task,
  at,
  from,
  left,
  rides,
  mood,
  open,
  told,
  lit,
  only,
  first,
  hand,
  no,
  solved,
  onHouse,
}: Props) {
  const { houses, kind, answer } = task
  return (
    <section
      className={`post-street of-${houses.length} ${IN_ORDER.includes(kind) ? 'in-order' : ''} ${solved ? 'solved' : ''}`}
    >
      <span className="post-sun" aria-hidden="true" />
      <span className="post-cloud one" aria-hidden="true" />
      <span className="post-cloud two" aria-hidden="true" />
      <svg className="post-hills" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 60C60 20 130 20 190 55S330 20 400 45V100H0Z" fill="#B9DFA0" />
        <path d="M0 80C80 50 150 60 230 78S350 60 400 74V100H0Z" fill="#9FD08A" />
      </svg>
      <Little id="butterfly" name="A butterfly" sound={sfx.flutter} />
      <Balloon />
      <div className="post-row">
        {houses.map((house, i) => (
          <div key={i} className={`post-plot ${lit.includes(i) ? 'lit' : only ? 'out' : ''}`}>
            <button
              data-house={i}
              className="post-house"
              onClick={() => onHouse(i)}
              aria-label={labelOf(house, kind, told.includes(i))}
            >
              <span key={no.at === i ? no.n : 0} className={`post-stands ${no.at === i ? 'shakes' : ''}`}>
                <HouseArt house={house} open={open === i} told={told.includes(i)} first={first} />
              </span>
              {hand === i && <Hand className="post-hand" />}
            </button>
            {open === i && <Neighbour who={house.who} className={`at-door ${i === answer ? 'glad' : 'no'}`} />}
            {at === i && <Rider from={from} mood={mood} left={left} rides={rides} />}
          </div>
        ))}
      </div>
      <Little id="snail" name="A snail" sound={sfx.boop} />
    </section>
  )
}
