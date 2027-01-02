/** A place to look around in: everything in it can be tapped, and a photo of it goes into the album. */
import type { CSSProperties } from 'react'
import { Mascot } from '../components/Mascot'
import { emojiUrl } from '../data/emoji'
import { FlagArt } from './FlagArt'
import { PLACES, tripUrl, type PlaceId } from './globe'
import { SightArt } from './SightArt'

export type Thing = 'hello' | 'sight' | 'animal' | 'food'
/** These only put their head out of a bush. */
const SHY: readonly string[] = ['panda', 'fox', 'bear']
const colorsOf = (id: PlaceId) => {
  const { sky, ground } = PLACES[id]
  return { '--sky': sky[0], '--haze': sky[1], '--land': ground[0], '--soil': ground[1] } as CSSProperties
}

/** Who says hello there: a child that waves the flag. In the ice, it is a penguin. */
const Friend = ({ id }: { id: PlaceId }) => {
  const { friend, shirt } = PLACES[id]
  if (!friend) return <img src={emojiUrl('penguin')} alt="" draggable={false} />
  return (
    <svg viewBox="0 0 120 150" aria-hidden="true">
      <path d="M42 150L47 122H73L78 150Z" fill="#47568f" />
      <path d="M58 150L60 132L62 150Z" fill="#33406f" />
      <path d="M38 96L24 116" stroke={shirt} strokeWidth={13} strokeLinecap="round" />
      <circle cx={21} cy={120} r={6.5} fill="#ffc83d" />
      <g className="globe-wave">
        <path d="M100 76V10" stroke="#8a5a3a" strokeWidth={4} strokeLinecap="round" />
        <svg x={101} y={9} width={42} height={29} viewBox="0 8 60 44" preserveAspectRatio="none">
          <FlagArt id={id} />
        </svg>
        <rect x={101} y={9} width={42} height={29} fill="none" stroke="#fff" strokeWidth={2.4} />
        <path d="M80 96L97 80" stroke={shirt} strokeWidth={13} strokeLinecap="round" />
        <circle cx={100} cy={74} r={6.5} fill="#ffc83d" />
      </g>
      <path d="M34 100Q36 86 50 86H70Q84 86 86 100L82 130H38Z" fill={shirt} />
      <image href={emojiUrl(friend)} x={20} y={14} width={80} height={80} />
    </svg>
  )
}

type Props = {
  id: PlaceId
  /** What has just been tapped. */
  on: Thing | null
  turn: number
  onTap: (thing: Thing) => void
}
export function GlobeScene({ id, on, turn, onTap }: Props) {
  const { animal, food, title } = PLACES[id]
  const thing = (name: Thing, label: string, art: React.ReactNode) => (
    <button
      key={on === name ? `${name}-${turn}` : name}
      className={`globe-thing is-${name} ${on === name ? 'is-on' : ''}`}
      onClick={() => onTap(name)}
      aria-label={label}
    >
      {art}
    </button>
  )
  return (
    <div className={`globe-scene at-${id}`} style={colorsOf(id)}>
      <i className="globe-cloud" aria-hidden="true" />
      <i className="globe-ground" aria-hidden="true" />
      {id === 'antarctica' && <i className="globe-snow" aria-hidden="true" />}
      {thing('sight', `The sight of ${title}`, <SightArt id={id} />)}
      {thing('hello', 'Say hello', <Friend id={id} />)}
      {thing('food', 'Something to eat', <img src={tripUrl(food)} alt="" draggable={false} />)}
      {thing(
        'animal',
        'An animal',
        <>
          <img src={tripUrl(animal)} alt="" draggable={false} />
          {SHY.includes(animal) && (
            <svg className="globe-bush" viewBox="0 0 120 44" aria-hidden="true">
              <path
                d="M4 44Q-4 26 14 24Q16 8 34 14Q44 -2 60 10Q78 -2 86 14Q106 8 107 25Q124 28 116 44Z"
                fill="#3f9b4b"
              />
              <path
                d="M24 32q6-9 12 0M54 24q6-9 12 0M84 33q6-9 12 0"
                stroke="#6cc06a"
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          )}
        </>,
      )}
    </div>
  )
}

/** The photo: the sight, the animal, and Twinkle in front of them. */
export const Photo = ({ id }: { id: PlaceId }) => (
  <span className="globe-photo" style={colorsOf(id)}>
    <span>
      <SightArt id={id} />
      <img src={tripUrl(PLACES[id].animal)} alt="" draggable={false} />
      <Mascot mood="cheer" className="globe-me" />
    </span>
    <b>{PLACES[id].title}</b>
  </span>
)
