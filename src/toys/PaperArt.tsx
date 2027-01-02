/** Paper, scissors, and what there is to stick on. Everything is drawn in the measure of the picture. */
import { memo, type ReactNode } from 'react'
import { emojiUrl } from '../data/emoji'
import {
  BITS,
  inkOf,
  pathOf,
  PLAIN,
  PUNCHED,
  reachOf,
  SIZE,
  type BackId,
  type BitId,
  type Dot,
  type PaperId,
  type Piece,
  type Picture,
  type PunchId,
} from './paper'

/** The printed papers, once for everything on the screen. */
export const PaperPrints = () => (
  <svg className="paper-prints" width={0} height={0} aria-hidden="true">
    <defs>
      <linearGradient id="paper-crease">
        <stop offset="0" stopColor="rgb(40 30 60 / 0.34)" />
        <stop offset="1" stopColor="rgb(40 30 60 / 0)" />
      </linearGradient>
      <pattern id="paper-dots" width={90} height={90} patternUnits="userSpaceOnUse">
        <rect width={90} height={90} fill={PLAIN.dots} />
        <circle cx={22} cy={22} r={13} fill="#fff" />
        <circle cx={67} cy={67} r={13} fill="#fff" />
      </pattern>
      <pattern id="paper-batik" width={120} height={120} patternUnits="userSpaceOnUse">
        <rect width={120} height={120} fill={PLAIN.batik} />
        <g fill="#f2d8a4">
          <ellipse cx={30} cy={30} rx={29} ry={13} transform="rotate(45 30 30)" />
          <ellipse cx={90} cy={30} rx={29} ry={13} transform="rotate(-45 90 30)" />
          <ellipse cx={30} cy={90} rx={29} ry={13} transform="rotate(-45 30 90)" />
          <ellipse cx={90} cy={90} rx={29} ry={13} transform="rotate(45 90 90)" />
        </g>
        <g fill={PLAIN.batik}>
          <circle cx={30} cy={30} r={5} />
          <circle cx={90} cy={30} r={5} />
          <circle cx={30} cy={90} r={5} />
          <circle cx={90} cy={90} r={5} />
        </g>
        <g fill="#d98e3f">
          <circle cx={60} cy={60} r={7} />
          <circle cx={0} cy={0} r={7} />
          <circle cx={120} cy={0} r={7} />
          <circle cx={0} cy={120} r={7} />
          <circle cx={120} cy={120} r={7} />
          <circle cx={60} cy={0} r={5} />
          <circle cx={0} cy={60} r={5} />
          <circle cx={60} cy={120} r={5} />
          <circle cx={120} cy={60} r={5} />
        </g>
      </pattern>
    </defs>
  </svg>
)

/** An eye, and where it looks: a bit to one side, or straight at her. */
const ASIDE = 19
const Eye = ({ to = [0, 0] }: { to?: Dot }) => (
  <>
    <circle r={48} fill="#fff" stroke="#c9cede" strokeWidth={4} />
    <g className="paper-pupil" style={{ transform: `translate(${to[0] * ASIDE}px, ${to[1] * ASIDE}px)` }}>
      <g className="paper-black">
        <circle r={25} fill="#23233a" />
        <circle cx={-8} cy={-9} r={7} fill="#fff" />
      </g>
    </g>
  </>
)
const own: Partial<Record<BitId, ReactNode>> = {
  mouth: (
    <>
      <path d="M-70-20Q0 14 70-20Q58 48 0 48T-70-20Z" fill="#a3203a" />
      <path d="M-56-12Q0 14 56-12Q52 6 0 8T-56-12Z" fill="#fff" />
      <path d="M-34 38Q0 14 34 38Q18 48 0 48T-34 38Z" fill="#ff8a95" />
    </>
  ),
  nose: (
    <>
      <circle r={36} fill="#f0525a" />
      <circle cx={-12} cy={-13} r={9} fill="#fff" opacity={0.7} />
    </>
  ),
  moustache: (
    <path
      d="M0-8C-14-34-54-30-62-4C-68 14-86 14-94 4C-92 34-60 40-38 30C-20 22-8 12 0 4C8 12 20 22 38 30C60 40 92 34 94 4C86 14 68 14 62-4C54-30 14-34 0-8Z"
      fill="#3b2a2a"
    />
  ),
  button: (
    <>
      <circle r={42} fill="#2fa7a0" stroke="#1f807a" strokeWidth={5} />
      <circle r={29} fill="none" stroke="#1f807a" strokeWidth={3} opacity={0.6} />
      <g fill="#134f4b">
        <circle cx={-10} cy={-10} r={5.5} />
        <circle cx={10} cy={-10} r={5.5} />
        <circle cx={-10} cy={10} r={5.5} />
        <circle cx={10} cy={10} r={5.5} />
      </g>
    </>
  ),
}
const BitArt = ({ id, to }: { id: BitId; to?: Dot }) => {
  const picture = BITS[id]
  const r = reachOf(id)
  if (id === 'eye') return <Eye to={to} />
  return picture ? <image href={emojiUrl(picture)} x={-r} y={-r} width={r * 2} height={r * 2} /> : <>{own[id]}</>
}
/** One of them by itself, on a button. */
export const BitIcon = ({ id }: { id: BitId }) => {
  const r = reachOf(id) + 6
  return (
    <svg viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`} className="paper-bit" aria-hidden="true">
      <BitArt id={id} />
    </svg>
  )
}

/** A piece, lying in its place: with a soft shadow under paper, always on the same side however it is turned. */
export const PieceArt = memo(function PieceArt({
  piece,
  lit = false,
  look,
}: {
  piece: Piece
  lit?: boolean
  look?: Dot
}) {
  const { x, y, turn, grow } = piece
  const t = (-turn * Math.PI) / 180
  /** The way to what the eye looks at, as it is for an eye that is turned itself. */
  const to = ((): Dot | undefined => {
    if (!look) return undefined
    const [a, b] = [look[0] - x, look[1] - y]
    const long = Math.max(160, Math.hypot(a, b))
    return [(a * Math.cos(t) - b * Math.sin(t)) / long, (a * Math.sin(t) + b * Math.cos(t)) / long]
  })()
  const [dx, dy] = [(5 * Math.cos(t) - 9 * Math.sin(t)) / grow, (5 * Math.sin(t) + 9 * Math.cos(t)) / grow]
  const path = piece.k === 'cut' ? pathOf(piece.line) : ''
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${grow})`}>
      {piece.k === 'cut' ? (
        <>
          <path d={path} transform={`translate(${dx} ${dy})`} fill="rgb(30 30 60 / 0.2)" />
          <path
            d={path}
            fill={inkOf(piece.paper)}
            stroke="rgb(40 30 60 / 0.16)"
            strokeWidth={3 / grow}
            strokeLinejoin="round"
          />
          {lit && (
            <g fill="none" strokeLinejoin="round">
              <path d={path} stroke="#4b3fa8" strokeWidth={13 / grow} />
              <path d={path} stroke="#fff" strokeWidth={6 / grow} strokeDasharray={`${26 / grow} ${20 / grow}`} />
            </g>
          )}
        </>
      ) : (
        <>
          <circle r={Math.max(reachOf(piece.is), 50 / grow)} fill="transparent" />
          <BitArt id={piece.is} to={to} />
          {lit && (
            <g fill="none">
              <circle r={reachOf(piece.is) + 10} stroke="#4b3fa8" strokeWidth={13 / grow} />
              <circle
                r={reachOf(piece.is) + 10}
                stroke="#fff"
                strokeWidth={6 / grow}
                strokeDasharray={`${26 / grow} ${20 / grow}`}
              />
            </g>
          )}
        </>
      )}
    </g>
  )
})

const ground: Record<BackId, ReactNode> = {
  white: <rect width={SIZE} height={SIZE} fill="#fffdf8" />,
  sky: (
    <>
      <rect width={SIZE} height={SIZE} fill="#bfe6fb" />
      <g fill="#fff" opacity={0.75}>
        <path d="M90 220q10-62 78-48q32-52 88-10q62-4 56 58Z" />
        <path d="M640 130q8-46 60-36q26-40 68-8q48-2 42 44Z" />
      </g>
    </>
  ),
  meadow: (
    <>
      <rect width={SIZE} height={SIZE} fill="#c8ebfb" />
      <path d="M0 640Q260 540 520 630T1000 600V1000H0Z" fill="#9bd67c" />
      <path d="M0 760Q300 690 560 770T1000 740V1000H0Z" fill="#82c764" />
    </>
  ),
  sea: (
    <>
      <rect width={SIZE} height={SIZE} fill="#4db4e6" />
      <path d="M0 0H1000V250Q750 190 500 260T0 240Z" fill="#7fd0f2" />
      <path d="M0 880Q200 830 420 884T1000 860V1000H0Z" fill="#f2dfa6" />
    </>
  ),
  sand: (
    <>
      <rect width={SIZE} height={SIZE} fill="#bde8fb" />
      <rect y={380} width={SIZE} height={240} fill="#4aaee0" />
      <path d="M0 560Q250 620 500 570T1000 590V1000H0Z" fill="#f7e2ab" />
    </>
  ),
  night: (
    <>
      <rect width={SIZE} height={SIZE} fill="#26315f" />
      <g fill="#ffe9a3">
        {[
          [110, 130, 7],
          [260, 300, 5],
          [420, 90, 8],
          [600, 230, 5],
          [780, 110, 7],
          [900, 330, 6],
          [150, 520, 5],
          [860, 620, 5],
          [520, 480, 4],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <path d="M0 880Q260 820 520 886T1000 860V1000H0Z" fill="#1b2449" />
    </>
  ),
}
export const BackArt = ({ id }: { id: BackId }) => <>{ground[id]}</>

/** A whole picture, as it hangs on the wall. */
export const PictureArt = memo(function PictureArt({ picture }: { picture: Picture }) {
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="paper-small" aria-hidden="true">
      <BackArt id={picture.back} />
      {picture.pieces.map((piece, i) => (
        <PieceArt key={i} piece={piece} />
      ))}
    </svg>
  )
})

/** One half of the scissors: its point at 0, 0, and its handle to the left, with a light edge that is seen on every paper. */
const Blade = ({ up }: { up: boolean }) => (
  <g transform={up ? undefined : 'scale(1 -1)'}>
    <g className="paper-blade">
      <g stroke="#fff" strokeLinecap="round" fill="none">
        <path d="M-100-6L-136 20" strokeWidth={27} />
        <ellipse cx={-158} cy={42} rx={28} ry={21} strokeWidth={25} transform="rotate(-38 -158 42)" />
      </g>
      <path
        d="M4 0L-96-16L-112 4Z"
        fill={up ? '#dfe5f2' : '#f2f5fb'}
        stroke="#8a93ad"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <g stroke="#e5484d" strokeLinecap="round" fill="none">
        <path d="M-100-6L-136 20" strokeWidth={16} />
        <ellipse cx={-158} cy={42} rx={28} ry={21} strokeWidth={14} transform="rotate(-38 -158 42)" />
      </g>
    </g>
  </g>
)
/** The scissors. Their point is at 0, 0, and they look to the right. */
export const Scissors = () => (
  <g>
    <Blade up />
    <Blade up={false} />
    <circle cx={-98} r={6} fill="#6b7288" />
  </g>
)

/** A sheet of paper on its button, with one corner turned up. */
export const SheetIcon = ({ paper }: { paper: PaperId }) => (
  <svg viewBox="0 0 320 320" aria-hidden="true">
    <path d="M30 30H290V220L220 290H30Z" fill={inkOf(paper)} stroke="rgb(40 30 60 / 0.18)" strokeWidth={6} />
    <path d="M290 220H220V290Z" fill="#fff" stroke="rgb(40 30 60 / 0.25)" strokeWidth={6} strokeLinejoin="round" />
  </svg>
)
/** A shape that the scissors cut by themselves. */
export const PunchIcon = ({ id, paper }: { id: PunchId; paper: PaperId }) => (
  <svg viewBox="130 130 740 740" aria-hidden="true">
    <path
      d={pathOf(PUNCHED[id])}
      fill={inkOf(paper)}
      stroke="#4a4366"
      strokeWidth={22}
      strokeDasharray="52 34"
      strokeLinejoin="round"
    />
  </svg>
)

export type PaperSignName = 'turn' | 'smaller' | 'bigger' | 'twin' | 'papers' | 'fold' | 'wall' | 'picture'
const line = {
  fill: 'none',
  stroke: '#3a3654',
  strokeWidth: 3.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const
const signs: Record<PaperSignName, ReactNode> = {
  turn: (
    <>
      <rect x={15} y={17} width={18} height={18} rx={3} fill="#ffcf3f" transform="rotate(20 24 26)" />
      <path d="M9 21A17 17 0 0 1 38 14M39 5V15H29" {...line} />
    </>
  ),
  smaller: (
    <>
      <circle cx={24} cy={24} r={8} fill="#4f9be8" />
      <path d="M5 5L14 14M14 6V14H6M43 43L34 34M34 42V34H42" {...line} />
    </>
  ),
  bigger: (
    <>
      <circle cx={24} cy={24} r={11} fill="#4f9be8" />
      <path d="M14 14L5 5M5 13V5H13M34 34L43 43M43 35V43H35" {...line} />
    </>
  ),
  twin: (
    <>
      <path d="M16 30C4 22 4 15 9 12Q14 9 16 15Q18 9 23 12C28 15 28 22 16 30Z" fill="#f0525a" />
      <path d="M31 42C19 34 19 27 24 24Q29 21 31 27Q33 21 38 24C43 27 43 34 31 42Z" fill="#ff8a90" />
      <path d="M37 6V16M32 11H42" {...line} />
    </>
  ),
  papers: (
    <>
      <rect x={7} y={10} width={26} height={30} rx={2} fill="#4a90ea" transform="rotate(-10 20 25)" />
      <rect x={12} y={9} width={26} height={30} rx={2} fill="#ffd23f" />
      <rect x={17} y={10} width={26} height={30} rx={2} fill="#f0525a" transform="rotate(10 30 25)" />
    </>
  ),
  fold: (
    <>
      <path d="M24 8H41V40H24Z" fill="#ffcf3f" />
      <path d="M24 8L11 14V45L24 40Z" fill="#f0a92b" />
      <path d="M24 7V41" {...line} strokeDasharray="4.5 5.5" />
      <path d="M8 10Q12 3 20 4M15 1L20 4L16 9" {...line} strokeWidth={3} />
    </>
  ),
  wall: (
    <>
      <path d="M12 14L24 4L36 14" {...line} strokeWidth={2.6} />
      <rect x={5} y={13} width={38} height={29} rx={3} fill="#c08a52" />
      <rect x={10} y={18} width={28} height={19} fill="#bfe6fb" />
      <path d="M10 37L20 26L27 33L31 29L38 37Z" fill="#54b96a" />
    </>
  ),
  picture: (
    <>
      <rect x={5} y={7} width={38} height={34} rx={4} fill="#bfe6fb" stroke="#3a3654" strokeWidth={2.6} />
      <path d="M24 35C12 27 12 19 17 16Q22 13 24 19Q26 13 31 16C36 19 36 27 24 35Z" fill="#f0525a" />
      <circle cx={20.5} cy={22} r={2.8} fill="#fff" />
      <circle cx={27.5} cy={22} r={2.8} fill="#fff" />
      <circle cx={20.5} cy={22.6} r={1.3} fill="#23233a" />
      <circle cx={27.5} cy={22.6} r={1.3} fill="#23233a" />
    </>
  ),
}
export const PaperSign = ({ name }: { name: PaperSignName }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    {signs[name]}
  </svg>
)
