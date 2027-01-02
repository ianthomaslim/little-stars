/** What is drawn for Bawang Putih dan Bawang Merah: a shawl, a hut at the edge of the wood, and what is in the pumpkins. */
import { emojiUrl, type EmojiId } from '../../data/emoji'

const pic = (id: EmojiId, x: number, y: number, size: number, turn = 0) => (
  <image
    key={`${id}-${x}-${y}`}
    href={emojiUrl(id)}
    width={size}
    height={size}
    transform={`translate(${x} ${y}) rotate(${turn} ${size / 2} ${size / 2})`}
  />
)
const RED = '#e0453f'
const DARK = '#b32f33'
const GOLD = '#ffd34f'

/** Half a pumpkin that lies open, its hollow up; 200 wide, its rim at 60. */
const half = (
  <>
    <path d="M4 58Q0 142 100 146 200 142 196 58z" fill="#f28a24" />
    <path d="M46 62Q40 128 84 145M154 62Q160 128 116 145M100 64V146" stroke="#d86f12" strokeWidth={5} fill="none" />
    <ellipse cx={100} cy={58} rx={96} ry={24} fill="#ffb454" />
    <ellipse cx={100} cy={59} rx={82} ry={17} fill="#c9650f" />
  </>
)
/** The other half, leaning behind it like an open lid. */
const lid = (
  <g transform="translate(196 74) rotate(24)">
    <path d="M-6 50Q-60 20 -46 -40 -20 -76 14 -52 40 -10 22 40 8 58 -6 50z" fill="#f28a24" />
    <path d="M-10 42Q-52 14 -38 -36 -18 -64 8 -44 24 -8 10 34 0 48 -10 42z" fill="#ffb454" />
    <path d="M-12 30Q-40 8 -30 -30 -14 -50 2 -34 12 -6 2 24 -4 34 -12 30z" fill="#e8902c" />
  </g>
)
const coin = (x: number, y: number, r = 12) => (
  <g key={`${x}-${y}`}>
    <circle cx={x} cy={y} r={r} fill="#eda91c" />
    <circle cx={x - 1} cy={y - 1.5} r={r * 0.8} fill={GOLD} />
    <path
      d={`M${x - r * 0.4} ${y - r * 0.3}q${r * 0.3} -${r * 0.4} ${r * 0.8} -${r * 0.3}`}
      stroke="#fff3bd"
      strokeWidth={2.5}
      strokeLinecap="round"
      fill="none"
    />
  </g>
)
const jewel = (x: number, y: number, colour: string, shine: string, size = 1) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-13 -6L-7 -14H7L13 -6 0 13z" fill={colour} />
    <path
      d="M-13 -6H13M-7 -14L-4 -6 0 13 4 -6 7 -14"
      stroke={shine}
      strokeWidth={2}
      fill="none"
      strokeLinejoin="round"
    />
  </g>
)

export const BAWANG_ART = {
  selendang: (
    <>
      <path d="M8 10Q60 -4 112 10V44Q60 32 8 44z" fill={RED} />
      <path d="M8 36Q60 24 112 36" stroke={GOLD} strokeWidth={4} fill="none" />
      <path d="M8 17Q60 3 112 17" stroke={DARK} strokeWidth={3} fill="none" />
      <path d="M30 24h.1M60 20h.1M90 24h.1" stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
      <path d="M12 44v9M22 42v9M32 40v9M88 40v9M98 42v9M108 44v9" stroke={GOLD} strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  selendanghanyut: (
    <>
      <path d="M6 34Q34 8 66 24T126 20 168 22L176 42Q146 54 118 42T62 48 14 54z" fill={RED} />
      <path d="M12 47Q40 26 68 41T124 35 174 36" stroke={GOLD} strokeWidth={4} fill="none" />
      <path d="M40 30h.1M92 30h.1M144 28h.1" stroke={GOLD} strokeWidth={7} strokeLinecap="round" />
      <path
        d="M-4 58q12 -8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0"
        stroke="#a6e2f7"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  /** Of woven bamboo, on short posts, with a roof of palm leaves. */
  gubuk: (
    <>
      <path d="M36 150v22M104 150v22M172 150v22" stroke="#7c5130" strokeWidth={9} strokeLinecap="round" />
      <path d="M28 78H180V154H28z" fill="#dcb273" />
      <path
        d="M28 92H180M28 106H180M28 120H180M28 134H180M44 78V154M60 78V154M76 78V154M132 78V154M148 78V154M164 78V154"
        stroke="#c39353"
        strokeWidth={2.5}
      />
      <path d="M84 154V100Q84 92 92 92H116Q124 92 124 100V154z" fill="#7c5130" />
      <path d="M140 100h28v22h-28z" fill="#5d3f27" />
      <path d="M154 100v22M140 111h28" stroke="#dcb273" strokeWidth={3} />
      <path d="M20 154H188" stroke="#9a683c" strokeWidth={8} strokeLinecap="round" />
      <path
        d="M0 84L44 14H164L208 84 196 92 184 84 172 93 160 85 148 94 136 85 124 94 112 85 100 94 88 85 76 94 64 85 52 93 40 85 26 93 12 90z"
        fill="#a98a4e"
      />
      <path d="M44 14H164L172 27H36z" fill="#c4a663" />
      <path
        d="M56 32L34 76M82 32L68 78M104 32V78M126 32L140 78M152 32L174 76"
        stroke="#8c7040"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>
  ),
  labu: (
    <>
      <path d="M78 36Q74 14 90 4L102 9Q92 20 94 38z" fill="#6f9a3e" />
      <path d="M92 24Q116 4 138 18 122 34 96 30z" fill="#58a84e" />
      <ellipse cx={36} cy={92} rx={34} ry={50} fill="#e5791a" />
      <ellipse cx={124} cy={92} rx={34} ry={50} fill="#e5791a" />
      <ellipse cx={58} cy={92} rx={36} ry={55} fill="#f28a24" />
      <ellipse cx={102} cy={92} rx={36} ry={55} fill="#f28a24" />
      <ellipse cx={80} cy={92} rx={27} ry={57} fill="#fb9d3a" />
      <path d="M36 62Q24 76 24 96" stroke="#ffc27a" strokeWidth={6} strokeLinecap="round" fill="none" />
    </>
  ),
  labuemas: (
    <>
      {lid}
      {half}
      {[
        coin(44, 54),
        coin(68, 60),
        coin(94, 62),
        coin(122, 61),
        coin(150, 56),
        coin(58, 42),
        coin(84, 44, 13),
        coin(112, 45, 13),
        coin(138, 42),
        coin(98, 28, 13),
      ]}
      {[
        jewel(72, 30, '#4fb7f0', '#c3ecff', 1.1),
        jewel(124, 28, '#e7549b', '#ffc2de', 1.1),
        jewel(46, 66, '#54c274', '#c6f2cf'),
        jewel(152, 66, '#a877d8', '#e1ccf7'),
      ]}
    </>
  ),
  labukatak: (
    <>
      {lid}
      {half}
      {[pic('frog', 22, 14, 50, -10), pic('frog', 128, 12, 50, 12), pic('frog', 74, 0, 54)]}
      <path d="M8 62Q40 84 100 83T192 62L190 84Q150 102 100 102T10 84z" fill="#f28a24" />
      <path d="M8 60Q40 82 100 82T192 60" stroke="#ffb454" strokeWidth={7} fill="none" strokeLinecap="round" />
    </>
  ),
}
