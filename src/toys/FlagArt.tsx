/** The flags, simple enough to be known in a small circle. Each fills a square of 60 by 60; the middle is what counts. */
import type { ReactNode } from 'react'
import type { PlaceId } from './globe'

const star = (x: number, y: number, r: number, turn = 0) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 + (turn * Math.PI) / 180
    const far = i % 2 ? r * 0.4 : r
    return `${(x + Math.sin(a) * far).toFixed(1)} ${(y - Math.cos(a) * far).toFixed(1)}`
  }).join('L')}Z`

const Down = ({ colors }: { colors: readonly string[] }) => (
  <>
    {colors.map((fill, i) => (
      <rect key={i} x={(60 / colors.length) * i} width={60 / colors.length + 0.3} height={60} fill={fill} />
    ))}
  </>
)
const Across = ({ colors }: { colors: readonly string[] }) => (
  <>
    {colors.map((fill, i) => (
      <rect key={i} y={(60 / colors.length) * i} width={60} height={60 / colors.length + 0.3} fill={fill} />
    ))}
  </>
)
const Jack = () => (
  <>
    <rect width={60} height={60} fill="#26397d" />
    <path d="M0 0L60 60M60 0L0 60" stroke="#fff" strokeWidth={13} />
    <path d="M0 0L60 60M60 0L0 60" stroke="#d52b3a" strokeWidth={5} />
    <path d="M30 0V60M0 30H60" stroke="#fff" strokeWidth={19} />
    <path d="M30 0V60M0 30H60" stroke="#d52b3a" strokeWidth={11} />
  </>
)

const ART: Record<PlaceId, ReactNode> = {
  indonesia: <Across colors={['#e0313c', '#fff']} />,
  china: (
    <>
      <rect width={60} height={60} fill="#de2e28" />
      <path d={star(22, 27, 12)} fill="#ffde3c" />
      <path
        d={[star(39, 13, 4.5, 20), star(46, 22, 4.5, 45), star(46, 34, 4.5), star(39, 43, 4.5, 20)].join('')}
        fill="#ffde3c"
      />
    </>
  ),
  japan: (
    <>
      <rect width={60} height={60} fill="#fff" />
      <circle cx={30} cy={30} r={15} fill="#d3223c" />
    </>
  ),
  india: (
    <>
      <Across colors={['#ff9a36', '#fff', '#1c8a3c']} />
      <circle cx={30} cy={30} r={7} fill="none" stroke="#22308c" strokeWidth={2} />
      <path
        d={Array.from({ length: 6 }, (_, i) => {
          const a = (i * Math.PI) / 6
          const [x, y] = [Math.sin(a) * 7, Math.cos(a) * 7]
          return `M${30 - x} ${30 - y}L${30 + x} ${30 + y}`
        }).join('')}
        stroke="#22308c"
        strokeWidth={1}
      />
    </>
  ),
  australia: (
    <>
      <rect width={60} height={60} fill="#1f3a8a" />
      <svg x={4} y={6} width={28} height={22} viewBox="0 0 60 60" preserveAspectRatio="none">
        <Jack />
      </svg>
      <path
        d={[star(19, 43, 7), star(44, 14, 4), star(52, 27, 4), star(37, 30, 4), star(44, 46, 4)].join('')}
        fill="#fff"
      />
    </>
  ),
  egypt: (
    <>
      <Across colors={['#d0202e', '#fff', '#1d1d1b']} />
      <path d="M30 22Q24 24 23 31Q26 29 27 31L27 37H33L33 31Q34 29 37 31Q36 24 30 22Z" fill="#c8962e" />
    </>
  ),
  kenya: (
    <>
      <Across colors={['#1d1d1b', '#c22b35', '#1f7a3c']} />
      <path d="M0 19H60M0 41H60" stroke="#fff" strokeWidth={3.5} />
      <path d="M19 12L41 48M41 12L19 48" stroke="#fff" strokeWidth={2.6} />
      <path d="M30 14Q40 30 30 46Q20 30 30 14Z" fill="#c22b35" />
      <path d="M30 14Q33 30 30 46Q27 30 30 14Z" fill="#fff" />
    </>
  ),
  italy: <Down colors={['#1f9a4c', '#fff', '#d43540']} />,
  france: <Down colors={['#26419a', '#fff', '#e03a45']} />,
  britain: <Jack />,
  brazil: (
    <>
      <rect width={60} height={60} fill="#1f9a4a" />
      <path d="M30 9L55 30L30 51L5 30Z" fill="#ffdc2e" />
      <circle cx={30} cy={30} r={11} fill="#27358a" />
      <path d="M19.500 27Q31 25 40.500 33" stroke="#fff" strokeWidth={2.6} fill="none" />
    </>
  ),
  usa: (
    <>
      <Across colors={['#c8313e', '#fff', '#c8313e', '#fff', '#c8313e', '#fff', '#c8313e', '#fff', '#c8313e']} />
      <rect width={34} height={33.3} fill="#2f3c7e" />
      <path
        d={[
          [12, 12],
          [22, 12],
          [17, 19],
          [27, 19],
          [12, 26],
          [22, 26],
        ]
          .map(([x, y]) => star(x, y, 3.2))
          .join('')}
        fill="#fff"
      />
    </>
  ),
  mexico: (
    <>
      <Down colors={['#1b7a4b', '#fff', '#cf2b36']} />
      <path d="M24 33Q25 23 32 23Q37 24 36 31Q35 36 29 36Q25 36 24 33Z" fill="#8a5a2b" />
      <path d="M23 36Q30 42 37 36" stroke="#3f9a4b" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </>
  ),
  antarctica: (
    <>
      <rect width={60} height={60} fill="#3a8ad0" />
      <path d="M14 30Q16 16 29 18T46 24T44 40T27 42T14 30Z" fill="#fff" />
    </>
  ),
}

export const FlagArt = ({ id }: { id: PlaceId }) => (
  <svg viewBox="0 0 60 60" aria-hidden="true">
    {ART[id]}
  </svg>
)
