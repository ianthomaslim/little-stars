/** The kitchen in the morning: a window, a child who waits, and the lunch box on the table in front of it. */
import type { ReactNode, Ref } from 'react'
import { Figure } from '../../books/Figure'
import type { Pose } from '../../books/people'
import { foodOf, type FoodId } from '../../data/lunch'
import { Food, Smile } from './FoodArt'
import { colours, type Kid } from './kids'
import type { Packed, Place } from '../../games/lunch'

const PLACE_SIGNS: Record<Place, ReactNode> = {
  // A leaf, a flash, and an arrow that grows.
  green: <path d="M3 17C2 7 9 2 18 2C18 12 13 18 5 16M3 18Q7 11 12 8" />,
  grain: <path d="M12 1L4 11H9L7 19L16 8H11Z" />,
  grow: <path d="M10 2L17 10H13V18H7V10H3Z" />,
}

type Props = {
  kid: Kid
  pose: Pose
  /** What stands beside the child: a wish, or a note. */
  aside?: ReactNode
  className?: string
  children: ReactNode
  ref?: Ref<HTMLDivElement>
}
export const Kitchen = ({ kid, pose, aside, className = '', children, ref }: Props) => (
  <div className={`lunch-stage ${className}`} ref={ref} style={colours(kid)}>
    <div className="lunch-wall" aria-hidden="true">
      <svg viewBox="0 0 120 90" className="lunch-window">
        <rect width={120} height={90} rx={6} fill="#fff" />
        <rect x={6} y={6} width={108} height={78} rx={3} fill="#bfe8fb" />
        <circle cx={94} cy={26} r={11} fill="#ffd34d" />
        <path d="M6 62Q36 46 66 60T114 56V84H6Z" fill="#9ad58a" />
        <path d="M22 30a7 7 0 0 1 1-14 10 10 0 0 1 19-2 8 8 0 0 1 5 16Z" fill="#fff" />
        <path d="M60 6V84M6 45H114" stroke="#fff" strokeWidth={5} />
      </svg>
      <span className="lunch-kid">
        <Figure who={kid.who} wears={kid.wears} pose={pose} />
      </span>
    </div>
    {aside && <div className="lunch-aside">{aside}</div>}
    <div className="lunch-counter" aria-hidden="true" />
    {children}
  </div>
)

type BoxProps = {
  places: readonly Place[]
  packed: Packed
  shut?: readonly number[]
  /** All is in it: the food smiles. */
  happy?: boolean
  /** Then the lid comes down. */
  closed?: boolean
  kid: Kid
  className?: string
  /** What is in it can be taken out again. */
  onTake?: (place: number) => void
}
/** The box from above. Half of it is green, and the two corners are yellow and red. */
export const LunchBox = ({ places, packed, shut = [], happy, closed, kid, className = '', onTake }: BoxProps) => (
  <div
    className={`lunch-box ${className} ${happy ? 'is-happy' : ''} ${closed ? 'is-closed' : ''} ${places[2] === 'green' ? 'is-rainbow' : ''}`}
    style={colours(kid)}
  >
    {places.map((place, i) => {
      const food = packed[i]
      const inside = food && (
        <>
          <Food id={food} />
          {happy && <Smile />}
        </>
      )
      return food && onTake ? (
        <button
          key={i}
          data-place={i}
          className={`lunch-spot is-${place} at-${i}`}
          aria-label={`${foodOf(food).name}: out again`}
          onClick={() => onTake(i)}
        >
          {inside}
        </button>
      ) : (
        <span key={i} data-place={i} className={`lunch-spot is-${place} at-${i} ${shut.includes(i) ? 'is-shut' : ''}`}>
          {inside ?? (
            <svg viewBox="0 0 20 20" className="lunch-sign" aria-hidden="true">
              {PLACE_SIGNS[place]}
            </svg>
          )}
        </span>
      )
    })}
    <span className="lunch-lid" aria-hidden="true">
      <span>
        <Figure who={kid.who} pose="head" />
      </span>
    </span>
  </div>
)

/** What somebody does not eat, crossed out. */
export const Crossed = ({ foods }: { foods: readonly FoodId[] }) => (
  <span className="lunch-crossed">
    {foods.map((id) => (
      <span key={id}>
        <Food id={id} />
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx={20} cy={20} r={17} />
          <path d="M8 32L32 8" />
        </svg>
      </span>
    ))}
  </span>
)
