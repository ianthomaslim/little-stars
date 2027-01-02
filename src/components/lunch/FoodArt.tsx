/** The food, and where it grows. */
import { memo, type ReactNode } from 'react'
import { foodUrl, growsUrl, type FoodId, type GrowPlace, type GrowsId } from '../../data/lunch'

/** A picture in the middle of its place. */
export const Picture = ({ url }: { url: string }) => (
  <span className="lunch-art" aria-hidden="true">
    <img src={url} alt="" draggable={false} />
  </span>
)
export const Food = memo(function Food({ id }: { id: FoodId }) {
  return <Picture url={foodUrl(id)} />
})

/** A small face, as on a real bento: for when the box is ready. */
export const Smile = () => (
  <svg viewBox="0 0 40 24" className="lunch-smile" aria-hidden="true">
    <circle cx={9} cy={8} r={3.6} fill="#2b2a4c" />
    <circle cx={31} cy={8} r={3.6} fill="#2b2a4c" />
    <circle cx={10.2} cy={6.8} r={1.2} fill="#fff" />
    <circle cx={32.2} cy={6.8} r={1.2} fill="#fff" />
    <path d="M14 13q6 7 12 0" fill="none" stroke="#2b2a4c" strokeWidth={2.6} strokeLinecap="round" />
    <ellipse cx={4.5} cy={14.5} rx={3.4} ry={2.2} fill="#ff8f9f" opacity={0.75} />
    <ellipse cx={35.5} cy={14.5} rx={3.4} ry={2.2} fill="#ff8f9f" opacity={0.75} />
  </svg>
)

const SPOTS: Record<GrowPlace, readonly (readonly [x: number, y: number, s: number])[]> = {
  tree: [
    [36, 30, 21],
    [63, 25, 21],
    [52, 47, 21],
  ],
  plant: [
    [31, 36, 20],
    [66, 30, 20],
    [60, 58, 20],
  ],
  ground: [
    [23, 72, 22],
    [50, 76, 22],
    [77, 72, 22],
  ],
}
const SKY: Record<GrowPlace, string> = { tree: '#cdeefb', plant: '#d9f2ff', ground: '#d3f0ff' }

/** A tree, a plant in the garden, or the ground cut open; and what grows there, when it has been found. */
export function PlaceArt({ place, shows }: { place: GrowPlace; shows?: GrowsId }) {
  const scene: Record<GrowPlace, ReactNode> = {
    tree: (
      <>
        <path d="M0 84Q50 74 100 84V100H0Z" fill="#8fd07a" />
        <path d="M43 88Q48 68 45 50H57Q54 68 60 88Z" fill="#a8744a" />
        <path
          d="M50 6C66 2 82 12 81 27C92 33 90 52 76 55C68 64 54 62 50 58C42 64 28 62 23 54C9 51 8 34 19 27C17 12 34 2 50 6Z"
          fill="#58b368"
        />
        <path d="M30 18q8-8 17-6M62 14q9 2 11 10" stroke="#7bcb82" strokeWidth={4} strokeLinecap="round" fill="none" />
      </>
    ),
    plant: (
      <>
        <path d="M0 82H100V100H0Z" fill="#a8744a" />
        <path d="M0 82Q12 76 25 82T50 82T75 82T100 82V87H0Z" fill="#8f5f3a" />
        <path d="M50 84Q46 60 50 12" stroke="#4f9d57" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        <path d="M49 66Q34 60 29 44M50 44Q64 42 68 38M50 74Q62 74 64 66" stroke="#4f9d57" strokeWidth={3} fill="none" />
        {[
          [34, 22, -30],
          [66, 18, 30],
          [20, 54, -20],
          [80, 48, 25],
          [36, 72, -10],
          [78, 72, 12],
          [50, 12, 0],
        ].map(([x, y, turn]) => (
          <path
            key={`${x}${y}`}
            d={`M${x} ${y - 10}Q${x + 11} ${y} ${x} ${y + 10}Q${x - 11} ${y} ${x} ${y - 10}Z`}
            transform={`rotate(${turn * 2} ${x} ${y})`}
            fill="#6cbd6b"
          />
        ))}
        <path d="M12 86V40M88 86V34" stroke="#d9a866" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
    ground: (
      <>
        <path d="M0 46H100V100H0Z" fill="#a06a42" />
        <path d="M0 40Q25 34 50 40T100 40V50H0Z" fill="#7cc46c" />
        {[23, 50, 77].map((x) => (
          <g key={x} stroke="#3f8f4b" strokeWidth={4} strokeLinecap="round" fill="none">
            <path d={`M${x} 44V20M${x} 40Q${x - 10} 32 ${x - 11} 21M${x} 40Q${x + 10} 32 ${x + 11} 21`} />
          </g>
        ))}
        <path
          d="M12 58h6M36 64h7M62 57h6M88 64h5M10 90h7M37 93h6M64 91h7M90 86h4"
          stroke="#7f5030"
          strokeWidth={4}
          strokeLinecap="round"
        />
        {[23, 50, 77].map((x) => (
          <ellipse key={x} cx={x} cy={74} rx={12} ry={12} fill="#84532f" />
        ))}
      </>
    ),
  }
  return (
    <svg viewBox="0 0 100 100" className="lunch-place-art" aria-hidden="true">
      <rect width={100} height={100} rx={12} fill={SKY[place]} />
      {scene[place]}
      {shows &&
        SPOTS[place].map(([x, y, s], i) => (
          <image
            key={i}
            href={growsUrl(shows)}
            x={x - s / 2}
            y={y - s / 2}
            width={s}
            height={s}
            className="lunch-grown"
            style={{ animationDelay: `${i * 0.14}s` }}
          />
        ))}
    </svg>
  )
}
