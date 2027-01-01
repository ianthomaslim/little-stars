/**
 * Dressing Up: what is worn on the head. A hat is drawn round 0, 0, the middle of the line on the forehead where it
 * ends, for a head that is 50 wide to each side there; something small stands on 0, 0.
 */
import type { ReactNode } from 'react'
import type { ThingId } from './dressup'
import type { Fit } from './dressfit'
import { Cut, Seam } from './DressInk'
import type { Inks } from './dressink'
import { heartPath } from './dressshape'

type Hat = {
  art: (inks: Inks, round: Fit['round']) => ReactNode
  /** Behind the head. */
  behind?: (inks: Inks) => ReactNode
}

const Petals = ({ x, y, r, colour, heart }: { x: number; y: number; r: number; colour: string; heart: string }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map((turn) => (
      <ellipse
        key={turn}
        cx={0}
        cy={-r * 0.62}
        rx={r * 0.44}
        ry={r * 0.54}
        fill={colour}
        transform={`rotate(${turn})`}
      />
    ))}
    <circle r={r * 0.34} fill={heart} />
  </g>
)

const HATS: Partial<Record<ThingId, Hat>> = {
  sunhat: {
    behind: ({ a }) => <path d="M-84 6C-70 -14 70 -14 84 6C60 16 -60 16 -84 6Z" fill={a.deep} data-part="a" />,
    art: ({ a, b }) => (
      <>
        <Cut d="M-51 -4C-52 -34 -32 -52 0 -52C32 -52 52 -34 51 -4Q0 8 -51 -4Z" ink={a} light="ball" />
        <Cut d="M-52 -20Q0 -6 52 -20L53 -3Q0 11 -53 -3Z" ink={b} light="none" />
        <Cut
          d="M-90 8C-86 -6 -66 -12 -52 -8Q0 6 52 -8C66 -12 86 -6 90 8C92 20 78 24 66 17C54 10 42 18 30 20C18 22 10 13 0 13C-10 13 -18 22 -30 20C-42 18 -54 10 -66 17C-78 24 -92 20 -90 8Z"
          ink={a}
        />
        <Seam d="M-80 9C-70 0 -58 -1 -48 0Q0 12 48 0C58 -1 70 0 80 9" ink={a} wide={1.7} />
        <Petals x={34} y={-13} r={14} colour="#fff" heart="#ffc42e" />
        <Petals x={19} y={-7} r={8} colour="#fff" heart="#ffc42e" />
      </>
    ),
  },
  woolly: {
    art: ({ a, b }) => (
      <>
        <Cut d="M-53 2C-56 -36 -32 -56 0 -56C32 -56 56 -36 53 2Z" ink={a} light="ball" />
        <Seam
          d="M-40 -6C-42 -28 -32 -42 -18 -52M-20 -5C-22 -28 -14 -44 -6 -54M0 -5V-54M20 -5C22 -28 14 -44 6 -54M40 -6C42 -28 32 -42 18 -52"
          ink={a}
          wide={2}
          opacity={0.45}
        />
        <Cut
          d="M-57 -6Q0 6 57 -6Q62 -6 61 4L60 10Q59 15 54 15Q0 27 -54 15Q-59 15 -60 10L-61 4Q-62 -6 -57 -6Z"
          ink={b}
        />
        <Seam
          d="M-48 0v12M-36 2v13M-24 3v14M-12 4v14M0 4v15M12 4v14M24 3v14M36 2v13M48 0v12"
          ink={b}
          wide={2}
          opacity={0.5}
        />
        <g>
          <Cut
            d="M0 -84C5 -84 7 -81 11 -80C16 -79 18 -74 18 -70C21 -66 20 -60 17 -57C16 -52 11 -49 6 -50C3 -47 -3 -47 -6 -50C-11 -49 -16 -52 -17 -57C-20 -60 -21 -66 -18 -70C-18 -74 -16 -79 -11 -80C-7 -81 -5 -84 0 -84Z"
            ink={b}
            light="ball"
          />
          <Seam d="M-8 -73l3 5M6 -76l-2 6M10 -64l-6 2M-9 -60l5 -2M1 -56l0 -5" ink={b} wide={1.8} opacity={0.5} />
        </g>
      </>
    ),
  },
  crown: {
    behind: ({ a }) => <path d="M-36 -2L-24 -20L0 -8L24 -20L36 -2Q0 -14 -36 -2Z" fill={a.deep} data-part="a" />,
    art: ({ a, b }) => (
      <>
        <Cut d="M-38 -32L-22 -15L0 -42L22 -15L38 -32L35 6Q0 18 -35 6Z" ink={a} />
        <Cut d="M-36 -3Q0 9 36 -3L35 7Q0 19 -35 7Z" ink={a} light="foot" />
        <Seam d="M-36 -3Q0 9 36 -3" ink={a} wide={1.8} />
        <g data-part="b">
          {[
            [-38, -34, 4.8],
            [0, -45, 6],
            [38, -34, 4.8],
          ].map(([x, y, r]) => (
            <g key={x}>
              <circle cx={x} cy={y} r={r} fill={b.main} />
              <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.32} fill="#fff" opacity={0.8} />
            </g>
          ))}
          <path d="M0 -20L8 -10L0 2L-8 -10Z" fill={b.main} stroke={b.deep} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M0 -20L8 -10H-8Z" fill={b.light} />
          <circle cx={-21} cy={5} r={3.2} fill={b.main} />
          <circle cx={21} cy={5} r={3.2} fill={b.main} />
          <circle cx={0} cy={9} r={3.2} fill={b.main} />
        </g>
      </>
    ),
  },
  wreath: {
    art: ({ a, b }, [middle, wide, high]) => {
      // From one side of the head over the top to the other.
      const at = (deg: number, out = 0): [number, number] => {
        const t = (deg * Math.PI) / 180
        return [Math.sin(t) * (wide + out), middle - Math.cos(t) * (high + out)]
      }
      return (
        <>
          <path
            d={`M${-wide} ${middle}A${wide} ${high} 0 0 1 ${wide} ${middle}`}
            fill="none"
            stroke="#5aa54c"
            strokeWidth={6}
            strokeLinecap="round"
          />
          {[-96, -74, -50, -25, 0, 25, 50, 74, 96].map((deg) =>
            [-1, 1].map((side) => {
              const [x, y] = at(deg + side * 9, side * 5)
              return (
                <path
                  key={`${deg} ${side}`}
                  d="M0 0C4 -7 12 -8 17 -3C12 4 5 5 0 0Z"
                  fill={side > 0 ? '#74c25e' : '#4f9a45'}
                  transform={`translate(${Math.round(x)} ${Math.round(y)}) rotate(${deg + (side > 0 ? -60 : 120)})`}
                />
              )
            }),
          )}
          {[-86, -61, -37, -12, 12, 37, 61, 86].map((deg, i) => {
            const [x, y] = at(deg)
            const ink = i % 2 ? b : a
            return (
              <g key={deg} data-part={ink.part}>
                <Petals
                  x={Math.round(x)}
                  y={Math.round(y)}
                  r={i % 2 ? 11 : 14}
                  colour={ink.main}
                  heart={ink.main === '#ffd24d' ? '#fff6d8' : '#ffd24d'}
                />
              </g>
            )
          })}
        </>
      )
    },
  },
  party: {
    art: ({ a, b }) => (
      <>
        <Cut d="M0 -66L29 3Q0 15 -29 3Z" ink={a} />
        <Cut
          d="M-30 -1Q-25 6 -20 4Q-14 11 -8 7Q0 13 8 7Q14 11 20 4Q25 6 30 -1Q33 8 27 10Q0 21 -27 10Q-33 8 -30 -1Z"
          ink={b}
          light="none"
        />
        <Cut
          d="M0 -76L4 -69L12 -71L8 -64L14 -58L6 -58L4 -50L0 -57L-4 -50L-6 -58L-14 -58L-8 -64L-12 -71L-4 -69Z"
          ink={b}
          light="ball"
        />
      </>
    ),
  },
  helmet: {
    art: ({ a, b }) => (
      <>
        <Cut
          d="M-58 4C-62 -36 -36 -54 0 -54C36 -54 62 -36 58 4C58 11 50 12 46 8Q0 -6 -46 8C-50 12 -58 11 -58 4Z"
          ink={a}
          light="ball"
        />
        <Cut d="M-9 -54Q0 -55 9 -54C13 -34 13 -16 12 2Q0 0 -12 2C-13 -16 -13 -34 -9 -54Z" ink={b} light="none" />
        <g fill={a.deep} opacity={0.75}>
          <path d="M-22 -44C-27 -32 -28 -20 -27 -8Q-22 -6 -19 -9C-20 -22 -18 -34 -15 -44Q-19 -48 -22 -44Z" />
          <path d="M22 -44C27 -32 28 -20 27 -8Q22 -6 19 -9C20 -22 18 -34 15 -44Q19 -48 22 -44Z" />
          <path d="M-40 -32C-45 -22 -46 -14 -45 -5Q-40 -3 -36 -7C-37 -18 -36 -26 -33 -34Q-37 -37 -40 -32Z" />
          <path d="M40 -32C45 -22 46 -14 45 -5Q40 -3 36 -7C37 -18 36 -26 33 -34Q37 -37 40 -32Z" />
        </g>
        <path
          d="M-44 -24C-38 -38 -30 -44 -20 -48"
          stroke="#fff"
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
          opacity={0.55}
        />
      </>
    ),
  },
  bow: {
    art: ({ a, b }) => (
      <g transform="translate(0 -8)">
        <Cut d="M-3 4L-20 27L-9 24L-3 32L7 8Z" ink={b} />
        <Cut d="M3 4L20 27L9 24L3 32L-7 8Z" ink={b} />
        <Cut d="M0 0C-14 -22 -42 -28 -46 -12C-50 8 -44 20 -32 18C-20 16 -8 10 0 0Z" ink={a} light="ball" />
        <Cut d="M0 0C14 -22 42 -28 46 -12C50 8 44 20 32 18C20 16 8 10 0 0Z" ink={a} light="ball" />
        <Seam d="M-10 -3Q-24 -8 -34 -6M-10 3Q-22 6 -31 10M10 -3Q24 -8 34 -6M10 3Q22 6 31 10" ink={a} wide={2} />
        <Cut d="M-9 -8Q0 -12 9 -8Q13 0 9 9Q0 13 -9 9Q-13 0 -9 -8Z" ink={b} light="ball" />
      </g>
    ),
  },
  straw: {
    behind: ({ a }) => <path d="M-82 4C-66 -14 66 -14 82 4C60 14 -60 14 -82 4Z" fill={a.deep} data-part="a" />,
    art: ({ a, b }) => (
      <>
        <Cut d="M-46 -4L-42 -40Q-40 -48 0 -49Q40 -48 42 -40L46 -4Q0 8 -46 -4Z" ink={a} />
        <Seam
          d="M-42 -38Q0 -28 42 -38M-44 -29Q0 -18 44 -29M-32 -44L-30 -22M-14 -46L-13 -20M6 -46L6 -20M24 -45L23 -21"
          ink={a}
          wide={1.6}
          opacity={0.6}
        />
        <Cut d="M-45 -19Q0 -7 45 -19L47 -3Q0 11 -47 -3Z" ink={b} light="none" />
        <Cut
          d="M-86 5C-80 -5 -62 -9 -47 -8Q0 6 47 -8C62 -9 80 -5 86 5L91 9L84 10L88 15L78 13L76 18L67 14Q0 30 -67 14L-76 18L-78 13L-88 15L-84 10L-91 9Z"
          ink={a}
        />
        <Seam
          d="M-74 7C-62 1 -52 0 -47 0Q0 13 47 0C52 0 62 1 74 7M-60 10Q0 23 60 10"
          ink={a}
          wide={1.7}
          opacity={0.6}
        />
      </>
    ),
  },
  chef: {
    art: ({ a, b }) => (
      <>
        <Cut
          d="M-48 -18C-70 -18 -78 -44 -58 -52C-62 -72 -34 -80 -24 -68C-16 -82 16 -82 24 -68C34 -80 62 -72 58 -52C78 -44 70 -18 48 -18Q0 -8 -48 -18Z"
          ink={a}
          light="ball"
        />
        <Seam
          d="M-26 -22C-30 -34 -28 -44 -22 -50M0 -20V-46M26 -22C30 -34 28 -44 22 -50"
          ink={a}
          wide={2.2}
          opacity={0.8}
        />
        <Cut d="M-52 -24Q0 -12 52 -24L53 4Q0 17 -53 4Z" ink={b} />
        <Seam d="M-52 -18Q0 -6 52 -18" ink={b} wide={1.6} />
      </>
    ),
  },
  peci: {
    art: ({ a, b }) => (
      <>
        <Cut d="M-52 2L-47 -36Q-46 -42 -40 -43Q0 -49 40 -43Q46 -42 47 -36L52 2Q0 15 -52 2Z" ink={a} />
        <path
          d="M-46 -37Q0 -28 46 -37"
          fill="none"
          stroke={a.light}
          strokeWidth={2}
          strokeLinecap="round"
          opacity={0.6}
        />
        <g data-part="b">
          <path d="M-51 -7Q0 6 51 -7" fill="none" stroke={b.main} strokeWidth={2.6} />
          {[-40, -27, -13.5, 0, 13.5, 27, 40].map((x) => (
            <path
              key={x}
              d="M0 -6L4.500 0L0 6L-4.500 0Z"
              fill={b.main}
              transform={`translate(${x} ${-10 + 5.5 * (1 - (x / 50) ** 2)})`}
            />
          ))}
        </g>
      </>
    ),
  },
}

type HatProps = { id: ThingId; inks: Inks }
export const HatArt = ({ id, inks, round }: HatProps & { round: Fit['round'] }) => HATS[id]?.art(inks, round)
/** The part of its brim that is behind the head. */
export const HatBehind = ({ id, inks }: HatProps) => HATS[id]?.behind?.(inks)

/** Round the face and over the shoulders, measured on the figure itself: only the girl has one. */
export const Hijab = ({ a, b }: Inks) => (
  <>
    <Cut
      evenodd
      d="M0 6C38 6 62 32 61 68C60 92 48 108 42 120C50 134 -50 134 -42 120C-48 108 -60 92 -61 68C-62 32 -38 6 0 6ZM0 36C-28 36 -42 50 -42 72C-42 98 -24 113 0 113C24 113 42 98 42 72C42 50 28 36 0 36Z"
      ink={a}
      light="ball"
    />
    <path
      d="M-41 66C-39 46 -24 37 0 37C24 37 39 46 41 66C38 52 24 44 0 44C-24 44 -38 52 -41 66Z"
      fill={b.main}
      data-part="b"
    />
    <Seam d="M-52 54C-48 30 -28 16 -4 15M-54 74C-52 92 -42 106 -30 114" ink={a} wide={2} opacity={0.5} />
  </>
)
export const HijabDrape = ({ a, b }: Inks) => (
  <>
    <Cut d="M-42 106C-58 122 -62 146 -54 166Q-30 184 0 186Q30 184 54 166C62 146 58 122 42 106Q0 126 -42 106Z" ink={a} />
    <Seam
      d="M30 114C26 138 -6 158 -44 166M40 120C40 146 12 168 -18 178M-34 118C-36 130 -44 142 -52 148"
      ink={a}
      wide={2.4}
      opacity={0.5}
    />
    <g transform="translate(33 146)" data-part="b">
      <Petals x={0} y={0} r={10} colour={b.main} heart="#ffc42e" />
    </g>
  </>
)

/** Earmuffs: a band over the top of the head from `x, y` on one side to the other. */
export function MuffBand({ b, x, y, top }: Inks & { x: number; y: number; top: number }) {
  const d = `M${-x} ${y}C${-x - 2} ${top - 16} ${x + 2} ${top - 16} ${x} ${y}`
  return (
    <g fill="none" strokeLinecap="round" data-part="b">
      <path d={d} stroke={b.deep} strokeWidth={9} />
      <path d={d} stroke={b.main} strokeWidth={6} />
    </g>
  )
}
/** And what keeps the ears warm. */
export const Muffs = ({ a, x, y }: Inks & { x: number; y: number }) => (
  <>
    {[-1, 1].map((side) => (
      <g key={side} transform={`translate(${side * (x + 1)} ${y})`}>
        <Cut
          d="M0 -21C5 -22 8 -19 11 -17C16 -16 18 -11 18 -7C21 -3 20 4 18 7C18 12 14 16 10 17C7 21 2 21 0 20C-3 21 -8 20 -10 17C-14 16 -18 12 -18 7C-20 4 -21 -3 -18 -7C-18 -11 -16 -16 -11 -17C-8 -19 -5 -22 0 -21Z"
          ink={a}
          light="ball"
        />
        <path d={heartPath(0, 0, 6)} fill={a.light} opacity={0.7} data-part="a" />
      </g>
    ))}
  </>
)
