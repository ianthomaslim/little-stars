/**
 * The friends of Picture Squares, as they stand at their windows: head, shoulders, and two paws on the sill. They are
 * alive: their eyes follow what happens, they blink, wave, sing and sleep. All of that is done by a class on whatever
 * holds the picture, so that the drawing itself is made only once.
 */
import { memo, type ReactNode } from 'react'
import type { Guest, HatId } from '../games/squares'

type Point = readonly [x: number, y: number]

type Face = {
  fur: string
  /** What the eyes are drawn on: that is the colour of the eyelids. */
  lid?: string
  ink: string
  eyes: readonly [Point, Point]
  /** How big an eye is, and its pupil. */
  eye: number
  pupil: number
  /** Where the mouth opens to sing. */
  mouth: Point
  paw?: string
  /** Everything behind the shoulders, then the head, then what lies on top of the eyes. */
  back?: ReactNode
  head: ReactNode
  front?: ReactNode
  smile: string
  /** Sings in another way than with a round mouth. */
  song?: ReactNode
  tummy?: string
}

const both = (shape: ReactNode): ReactNode => (
  <>
    {shape}
    <g transform="matrix(-1 0 0 1 100 0)">{shape}</g>
  </>
)

const cheeks = (x: number, y: number, r = 5) =>
  both(<ellipse cx={x} cy={y} rx={r} ry={r * 0.7} fill="#FF8FA3" opacity={0.55} />)

const MANE = Array.from({ length: 13 }, (_, i) => (i * 2 * Math.PI) / 13)

const FACES: Record<Guest['friend'], Face> = {
  lion: {
    fur: '#F9C75B',
    ink: '#7A3E16',
    eyes: [
      [39, 46],
      [61, 46],
    ],
    eye: 7.2,
    pupil: 4.7,
    mouth: [50, 69],
    tummy: '#FDE9BC',
    back: (
      <>
        {MANE.map((turn) => (
          <circle key={turn} cx={50 + 31 * Math.sin(turn)} cy={51 - 31 * Math.cos(turn)} r={11.5} fill="#CC6F27" />
        ))}
        <circle cx={50} cy={51} r={33} fill="#DB8133" />
        {both(
          <>
            <circle cx={27} cy={25} r={8.5} fill="#F9C75B" />
            <circle cx={27.5} cy={26} r={4.6} fill="#CC6F27" />
          </>,
        )}
      </>
    ),
    head: (
      <>
        <ellipse cx={50} cy={52} rx={28} ry={28} fill="#F9C75B" />
        <ellipse cx={50} cy={64} rx={15} ry={11.5} fill="#FDE9BC" />
        {cheeks(29, 58)}
      </>
    ),
    front: (
      <path d="M44.500 55.500h11l-5.500 6z" fill="#7A3E16" stroke="#7A3E16" strokeWidth={2.4} strokeLinejoin="round" />
    ),
    smile: 'M50 62v3.500M41.500 66q4.300 5 8.500 0q4.200 5 8.500 0',
  },
  elephant: {
    fur: '#9DB6DC',
    ink: '#4A628C',
    eyes: [
      [38, 43],
      [62, 43],
    ],
    eye: 6.8,
    pupil: 4.5,
    mouth: [36, 68],
    tummy: '#BCCEEA',
    back: both(
      <>
        <path d="M32 24Q6 14 3 42Q2 74 26 74Q36 66 36 48z" fill="#839FCB" />
        <path d="M29 32Q12 26 10 44Q9 65 25 65Q31 58 31 47z" fill="#F4BFCB" />
      </>,
    ),
    head: (
      <>
        <ellipse cx={50} cy={46} rx={28} ry={29} fill="#9DB6DC" />
        {cheeks(29, 57)}
      </>
    ),
    front: (
      <>
        <path
          d="M50 56C50 74 46 86 57 89Q67 90 67 80"
          fill="none"
          stroke="#7C98C6"
          strokeWidth={17}
          strokeLinecap="round"
        />
        <path
          d="M50 54C50 74 46 86 57 89Q67 90 67 80"
          fill="none"
          stroke="#A9C0E3"
          strokeWidth={14}
          strokeLinecap="round"
        />
        <path
          d="M44 64q6 3 12 0M43.500 72q6 3 11.500 0M45 80q5 2 10-2"
          fill="none"
          stroke="#7C98C6"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <ellipse cx={67} cy={75} rx={5} ry={2.6} fill="#F4BFCB" />
      </>
    ),
    smile: 'M30 64q4 7 11 5',
  },
  frog: {
    fur: '#7CCB5B',
    ink: '#3B7A2A',
    eyes: [
      [28, 34],
      [72, 34],
    ],
    eye: 10.5,
    pupil: 6.4,
    mouth: [50, 69],
    tummy: '#DDF2B4',
    head: (
      <>
        {both(<circle cx={28} cy={35} r={15.5} fill="#7CCB5B" />)}
        <ellipse cx={50} cy={60} rx={39} ry={27} fill="#7CCB5B" />
        <ellipse cx={50} cy={47} rx={18} ry={8} fill="#93DB70" opacity={0.8} />
        {cheeks(20, 65, 5.5)}
        {both(<circle cx={45.5} cy={53} r={1.5} fill="#3B7A2A" />)}
      </>
    ),
    smile: 'M25 62Q50 84 75 62',
  },
  pig: {
    fur: '#FBB6C5',
    ink: '#A9445F',
    eyes: [
      [36, 46],
      [64, 46],
    ],
    eye: 7.2,
    pupil: 4.7,
    mouth: [50, 77],
    tummy: '#FDD3DC',
    back: both(
      <>
        <path
          d="M20 12q17 1 24 17l-18 14q-13-14-6-31z"
          fill="#F08FA8"
          stroke="#F08FA8"
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M23 19q9 2 13 11l-10 7q-6-8-3-18z" fill="#D96C8A" />
      </>,
    ),
    head: (
      <>
        <ellipse cx={50} cy={53} rx={33} ry={31} fill="#FBB6C5" />
        {cheeks(25, 60)}
      </>
    ),
    front: (
      <>
        <ellipse cx={50} cy={61} rx={14.5} ry={10.5} fill="#F08FA8" />
        <ellipse cx={50} cy={58.5} rx={10} ry={4.5} fill="#F7A9BC" />
        {both(<ellipse cx={45} cy={61.5} rx={2.3} ry={3.6} fill="#A9445F" />)}
      </>
    ),
    smile: 'M41 75q9 7 18 0',
  },
  rabbit: {
    fur: '#FFFFFF',
    ink: '#7C7398',
    eyes: [
      [38, 55],
      [62, 55],
    ],
    eye: 7.2,
    pupil: 4.9,
    mouth: [50, 74],
    tummy: '#F3EFFB',
    back: both(
      <>
        <path d="M30 42Q18 4 32 1Q46 2 45 38z" fill="#fff" stroke="#CFC7E4" strokeWidth={2.4} />
        <path d="M32.500 34Q25.500 10 33 7.500Q40.500 9 39.500 33z" fill="#FBC1CE" />
      </>,
    ),
    head: (
      <>
        <ellipse cx={50} cy={60} rx={29} ry={25.5} fill="#fff" stroke="#CFC7E4" strokeWidth={2.4} />
        {cheeks(28, 66)}
        <ellipse cx={50} cy={69} rx={13} ry={9} fill="#F3EFFB" />
      </>
    ),
    front: (
      <path d="M46.500 61.500h7l-3.500 4z" fill="#F2799A" stroke="#F2799A" strokeWidth={2.5} strokeLinejoin="round" />
    ),
    smile: 'M50 66.500v3M42.500 69.500q3.700 4.500 7.500 0q3.800 4.500 7.500 0',
  },
  monkey: {
    fur: '#9A6240',
    lid: '#F8D7B0',
    ink: '#6B3D22',
    eyes: [
      [39, 46],
      [61, 46],
    ],
    eye: 7,
    pupil: 4.7,
    mouth: [50, 69],
    tummy: '#F8D7B0',
    back: both(
      <>
        <circle cx={16} cy={50} r={13} fill="#9A6240" />
        <circle cx={17} cy={50} r={8} fill="#F8D7B0" />
      </>,
    ),
    head: (
      <>
        <path d="M40 20Q40 6 47 13Q49 3 55 12Q62 7 60 20z" fill="#7E4D30" />
        <circle cx={50} cy={49} r={32} fill="#9A6240" />
        {both(<circle cx={39} cy={45} r={14.5} fill="#F8D7B0" />)}
        <ellipse cx={50} cy={64} rx={24} ry={16} fill="#F8D7B0" />
        {cheeks(31, 60)}
        {both(<ellipse cx={47} cy={57} rx={1.6} ry={2.1} fill="#6B3D22" />)}
      </>
    ),
    smile: 'M37 64.500q13 12 26 0',
  },
  giraffe: {
    fur: '#FAD970',
    ink: '#8A5A2C',
    eyes: [
      [37, 42],
      [63, 42],
    ],
    eye: 7,
    pupil: 4.7,
    mouth: [50, 74],
    tummy: '#FCEBC1',
    back: (
      <>
        {both(
          <>
            <path d="M33 36Q12 18 4 32Q12 47 33 42z" fill="#FAD970" />
            <path d="M28 36Q15 26 10 33Q16 41 28 39z" fill="#F0B79A" />
            <path d="M42 26 40 11" stroke="#FAD970" strokeWidth={6} strokeLinecap="round" />
            <circle cx={39.5} cy={8.5} r={5.5} fill="#8A5A2C" />
          </>,
        )}
      </>
    ),
    head: (
      <>
        <path d="M27 44Q27 18 50 18T73 44Q73 62 68 72H32Q27 62 27 44z" fill="#FAD970" />
        <path
          d="M43 19q7 9 14 0q-2 13-7 13t-7-13zM28 50q7 1 7 7t-5 7q-3-7-2-14zM72 50q-7 1-7 7t5 7q3-7 2-14z"
          fill="#DB9A45"
        />
        <ellipse cx={50} cy={70} rx={22} ry={14} fill="#FCEBC1" />
        {both(<ellipse cx={42.5} cy={65} rx={2} ry={2.6} fill="#8A5A2C" />)}
      </>
    ),
    smile: 'M39 73q11 8 22 0',
  },
  panda: {
    fur: '#FFFFFF',
    lid: '#3A3947',
    ink: '#3A3947',
    eyes: [
      [37, 49],
      [63, 49],
    ],
    eye: 6.5,
    pupil: 4.3,
    mouth: [50, 74],
    paw: '#3A3947',
    tummy: '#FFFFFF',
    back: both(
      <>
        <circle cx={23} cy={25} r={12.5} fill="#3A3947" />
        <circle cx={24} cy={26} r={6} fill="#5C5A6E" />
      </>,
    ),
    head: (
      <>
        <ellipse cx={50} cy={53} rx={34} ry={31} fill="#fff" stroke="#CDCBDA" strokeWidth={2.4} />
        {both(<ellipse cx={36} cy={50} rx={11} ry={14} fill="#3A3947" transform="rotate(28 36 50)" />)}
        {cheeks(25, 68)}
      </>
    ),
    front: <ellipse cx={50} cy={63} rx={5.2} ry={3.7} fill="#3A3947" />,
    smile: 'M50 66v3M42.500 69q3.700 5 7.500 0q3.800 5 7.500 0',
  },
  penguin: {
    fur: '#3D4C74',
    lid: '#FFFFFF',
    ink: '#3D4C74',
    eyes: [
      [39.5, 27],
      [60.5, 27],
    ],
    eye: 7.4,
    pupil: 4.8,
    mouth: [50, 41],
    head: (
      <>
        <path d="M50 3C72 3 83 22 86 50Q90 80 86 104H14Q10 80 14 50C17 22 28 3 50 3z" fill="#3D4C74" />
        <path
          d="M50 20Q43 11 34 15Q25 20 28 32Q30 42 40 44Q22 50 20 76Q20 94 26 104H74Q80 94 80 76Q78 50 60 44Q70 42 72 32Q75 20 66 15Q57 11 50 20z"
          fill="#fff"
        />
        {cheeks(33, 38, 4)}
      </>
    ),
    front: <path d="M43 34q7-5 14 0q-2 8-7 8t-7-8z" fill="#FF9E2C" />,
    smile: '',
    song: <path d="M43.5 38.5q6.5 15 13 0z" fill="#E07B14" />,
  },
}

/** Each with a shape of its own: a pointed one, one with a peak, and a crown. */
const HAT_ART: Record<HatId, ReactNode> = {
  red: (
    <>
      <path d="M50-16 69 25Q50 33 31 25z" fill="#E5484D" stroke="#E5484D" strokeWidth={3} strokeLinejoin="round" />
      {[
        [50, 1],
        [43, 14],
        [57, 13],
        [50, 24],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={3.2} fill="#fff" />
      ))}
      <circle cx={50} cy={-16} r={6.5} fill="#FFE0E2" />
    </>
  ),
  blue: (
    <>
      <path d="M26 24Q26-6 50-6T74 24z" fill="#2F7FE0" />
      <path d="M50-6V24M38-3Q33 8 34 24M62-3Q67 8 66 24" fill="none" stroke="#1F5FB4" strokeWidth={2} />
      <path d="M24 24Q50 15 74 24Q96 25 100 33Q78 36 62 31Q42 27 24 30z" fill="#1F5FB4" />
      <circle cx={50} cy={-7} r={3.6} fill="#1F5FB4" />
    </>
  ),
  yellow: (
    <>
      <path
        d="M29 25 24-7 38 7 50-13 62 7 76-7 71 25Q50 32 29 25z"
        fill="#FFCB2E"
        stroke="#D99A00"
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <circle cx={50} cy={15} r={4} fill="#F2799A" />
      {both(<circle cx={37} cy={15} r={3} fill="#5BB8E8" />)}
    </>
  ),
}

/** Somebody at a window. What they do is up to the class of whoever holds them: see the styles. */
export const Friend = memo(function Friend({ guest }: { guest: Guest }) {
  const face = FACES[guest.friend]
  const { fur, ink, eyes, eye, pupil, mouth } = face
  const paw = face.paw ?? fur
  const standing = guest.number === undefined
  const edge = fur === '#FFFFFF' && !face.paw ? { stroke: '#CFC7E4', strokeWidth: 2.4 } : {}
  return (
    <svg className="squares-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {/* Those with a hat on are a little smaller, so that there is room for it. */}
      <g transform={guest.hat ? 'translate(9 18) scale(0.82)' : undefined}>
        {standing && (
          <>
            <ellipse cx={50} cy={106} rx={33} ry={30} fill={paw} {...edge} />
            <ellipse cx={50} cy={110} rx={20} ry={26} fill={face.tummy} />
          </>
        )}
        {face.back}
        {face.head}
        {guest.hat && HAT_ART[guest.hat]}
        <g className="squares-eyes">
          {eyes.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={eye} fill="#fff" />
          ))}
          <g className="squares-pupils">
            {eyes.map(([x, y]) => (
              <g key={x}>
                <circle cx={x} cy={y} r={pupil} fill="#2B2A4C" />
                <circle cx={x + pupil * 0.34} cy={y - pupil * 0.38} r={pupil * 0.34} fill="#fff" />
              </g>
            ))}
          </g>
        </g>
        <g className="squares-lids">
          {eyes.map(([x, y]) => (
            <g key={x}>
              <circle cx={x} cy={y} r={eye + 0.6} fill={face.lid ?? fur} />
              <path
                d={`M${x - eye * 0.8} ${y}q${eye * 0.8} ${eye * 0.85} ${eye * 1.6} 0`}
                fill="none"
                stroke={face.lid === '#3A3947' ? '#fff' : ink}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
        {face.front}
        <path
          className="squares-smile"
          d={face.smile}
          fill="none"
          stroke={ink}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
        <g className="squares-song">
          {face.song ?? (
            <>
              <ellipse cx={mouth[0]} cy={mouth[1]} rx={6} ry={6.8} fill="#7A2D3F" />
              <ellipse cx={mouth[0]} cy={mouth[1] + 3.6} rx={3.8} ry={2.8} fill="#FF8FA3" />
            </>
          )}
        </g>
        {guest.number !== undefined && (
          <text className="squares-number" x={50} y={92} textAnchor="middle">
            {guest.number}
          </text>
        )}
        {standing && (
          <>
            <ellipse cx={27} cy={97} rx={10.5} ry={7} fill={paw} {...edge} />
            <ellipse className="squares-rest" cx={73} cy={97} rx={10.5} ry={7} fill={paw} {...edge} />
          </>
        )}
        <g className="squares-arm">
          <path
            d={standing ? 'M74 110Q95 94 89 62' : 'M80 78Q97 68 92 42'}
            fill="none"
            stroke={edge.stroke ?? paw}
            strokeWidth={edge.stroke ? 16.5 : 13}
            strokeLinecap="round"
          />
          <path
            d={standing ? 'M74 110Q95 94 89 62' : 'M80 78Q97 68 92 42'}
            fill="none"
            stroke={paw}
            strokeWidth={12.5}
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  )
})
