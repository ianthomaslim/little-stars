/** The nest with an egg in it. Every song makes the egg wobble and crack a little more, and after the fifth somebody comes out. */
import type { Tone } from '../../data/tones'
import { BirdArt } from './Bird'

const CRACKS = [
  'M50 30L46 37L51 42',
  'M51 42L45 48L50 54',
  'M50 30L57 34L61 31',
  'M45 48L37 46L33 51',
  'M50 54L58 51L63 56L69 53',
]

export function NestArt({ cracks, hatched }: { cracks: number; hatched?: Tone }) {
  return (
    <svg viewBox="0 0 100 92" className="tone-nest-art" aria-hidden="true">
      <path d="M10 62Q50 48 90 62L84 70H16Z" fill="#7A4E2A" />
      {hatched ? (
        <>
          <g className="tone-chick">
            <svg x={19} y={-2} width={62} height={62} viewBox="0 0 100 100" overflow="visible">
              <BirdArt tone={hatched} open />
            </svg>
          </g>
          <path
            d="M27 52L33 44L40 51L47 43L54 51L61 43L67 50L73 45C75 62 66 76 50 76C34 76 25 64 27 52Z"
            fill="#FFF6E2"
            stroke="#E3CFA6"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </>
      ) : (
        <g key={cracks} className={cracks > 0 ? 'tone-egg does-wobble' : 'tone-egg'}>
          <path
            d="M50 14C64 14 74 34 74 51C74 66 63 76 50 76C37 76 26 66 26 51C26 34 36 14 50 14Z"
            fill="#FFF6E2"
            stroke="#E3CFA6"
            strokeWidth={1.6}
          />
          {[
            [40, 30, 3.2],
            [60, 25, 2.4],
            [64, 43, 3],
            [36, 56, 2.6],
          ].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} fill="#A9D8C6" />
          ))}
          {CRACKS.slice(0, cracks).map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="#8A6A45"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>
      )}
      <path d="M8 60Q28 70 50 69T92 60Q90 90 50 91Q10 90 8 60Z" fill="#A9713E" />
      <path
        d="M14 68L40 76M30 73L62 72M52 76L86 66M18 77L48 84M44 80L80 75M60 85L78 80M5 64L22 62M78 62L96 65M10 72L3 69M88 72L97 74"
        stroke="#7A4E2A"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <path
        d="M24 71L36 80M58 77L70 70M36 86L58 82M70 82L84 72"
        stroke="#D39A5F"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </svg>
  )
}
