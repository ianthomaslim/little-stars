/**
 * The Copycats, drawn in a picture 200 by 220 with their feet at the bottom. The mouth opens as far as `--mouth` says
 * (0 to 1, set while they talk), and the ears or the head lean in by `--ear` while they listen.
 */
import type { ReactNode } from 'react'
import type { Copycat } from './copycat'

const INK = '#2b2a4c'

function Eyes({ x1, x2, y, r = 11, lid }: { x1: number; x2: number; y: number; r?: number; lid: string }) {
  return (
    <g>
      {[x1, x2].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#fff" />
          <circle className="copy-look" cx={x} cy={y + r * 0.08} r={r * 0.62} fill={INK} />
          <circle className="copy-look" cx={x - r * 0.22} cy={y - r * 0.24} r={r * 0.22} fill="#fff" />
          <g className="copy-lid">
            <circle cx={x} cy={y} r={r * 1.06} fill={lid} />
            <path
              d={`M${x - r * 0.8} ${y}q${r * 0.8} ${r * 0.75} ${r * 1.6} 0`}
              fill="none"
              stroke={INK}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
          </g>
        </g>
      ))}
    </g>
  )
}

/** A mouth that is a small smile when it is shut, and a wide open one when it talks. */
function Mouth({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={`M${-w / 2} 0Q0 ${w * 0.42} ${w / 2} 0`}
        fill="none"
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <g className="copy-mouth">
        <path
          d={`M${-w / 2} 0Q0 ${w * 0.16} ${w / 2} 0Q${w * 0.46} ${h} 0 ${h}Q${-w * 0.46} ${h} ${-w / 2} 0z`}
          fill="#8c2036"
        />
        <path
          d={`M${-w * 0.26} ${h * 0.86}Q0 ${h * 0.42} ${w * 0.26} ${h * 0.86}Q0 ${h * 1.06} ${-w * 0.26} ${h * 0.86}z`}
          fill="#ff7d8f"
        />
      </g>
    </g>
  )
}

const Cheeks = ({ x1, x2, y, r = 9 }: { x1: number; x2: number; y: number; r?: number }) => (
  <g fill="#ff8fa3" opacity={0.55}>
    <ellipse cx={x1} cy={y} rx={r} ry={r * 0.7} />
    <ellipse cx={x2} cy={y} rx={r} ry={r * 0.7} />
  </g>
)

function Parrot() {
  return (
    <>
      <path d="M84 176 74 219 92 213 100 220 108 213 126 219 116 176z" fill="#2f8fe0" />
      <path d="M93 180 90 216 100 220 110 216 107 180z" fill="#1c6cb8" />
      <path d="M100 18C58 18 48 56 46 104c-2 48 18 86 54 86s56-38 54-86C152 56 142 18 100 18z" fill="#e8394a" />
      <path d="M100 100c-24 0-34 22-32 46 2 26 14 40 32 40s30-14 32-40c2-24-8-46-32-46z" fill="#ffcf4d" />
      <g className="copy-arm left">
        <path d="M54 92C34 108 28 146 42 176c18-10 28-44 24-76z" fill="#2f8fe0" />
        <path d="M54 92C43 101 37 117 36 134l28-12c2-8 2-15 2-22z" fill="#ffcf4d" />
      </g>
      <g className="copy-arm right">
        <path d="M146 92c20 16 26 54 12 84-18-10-28-44-24-76z" fill="#2f8fe0" />
        <path d="M146 92c11 9 17 25 18 42l-28-12c-2-8-2-15-2-22z" fill="#ffcf4d" />
      </g>
      <path d="M88 24C82 8 92 0 98 4c2-8 14-6 12 4 8-4 14 6 4 16z" fill="#c9243a" />
      <ellipse cx={74} cy={64} rx={21} ry={23} fill="#fff4ec" />
      <ellipse cx={126} cy={64} rx={21} ry={23} fill="#fff4ec" />
      <Eyes x1={75} x2={125} y={62} r={12} lid="#fff4ec" />
      <g className="copy-jaw">
        <path d="M84 86q16 8 32 0 0 20-16 26-16-6-16-26z" fill="#4a4562" />
        <path d="M91 90q9 5 18 0 0 10-9 14-9-4-9-14z" fill="#ff7d8f" />
      </g>
      <path d="M100 58c-16 0-24 12-22 30 10 4 14 4 22 14 8-10 12-10 22-14 2-18-6-30-22-30z" fill="#3b374f" />
      <path d="M100 62c-9 0-14 6-15 14 5-6 9-8 15-8s10 2 15 8c-1-8-6-14-15-14z" fill="#6b6684" />
      <g fill="none" stroke="#f4a63a" strokeWidth={6} strokeLinecap="round">
        <path d="M78 190v10M88 192v10M112 192v10M122 190v10" />
      </g>
    </>
  )
}

function Mouse() {
  return (
    <>
      <path
        d="M140 196c34 6 44-16 30-30s2-30 14-26"
        fill="none"
        stroke="#f2a7b5"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <g className="copy-ears">
        <circle cx={56} cy={56} r={34} fill="#b9afc6" />
        <circle cx={56} cy={57} r={23} fill="#ffc2cd" />
        <circle cx={144} cy={56} r={34} fill="#b9afc6" />
        <circle cx={144} cy={57} r={23} fill="#ffc2cd" />
      </g>
      <path d="M100 124c-32 0-44 26-44 52 0 26 18 40 44 40s44-14 44-40c0-26-12-52-44-52z" fill="#cdc4d6" />
      <path d="M100 146c-18 0-26 16-26 34 0 20 10 32 26 32s26-12 26-32c0-18-8-34-26-34z" fill="#f4f0f8" />
      <ellipse cx={78} cy={214} rx={18} ry={7} fill="#f2a7b5" />
      <ellipse cx={122} cy={214} rx={18} ry={7} fill="#f2a7b5" />
      <ellipse cx={100} cy={96} rx={54} ry={46} fill="#cdc4d6" />
      <ellipse cx={100} cy={114} rx={30} ry={22} fill="#f4f0f8" />
      <Eyes x1={76} x2={124} y={86} r={12} lid="#cdc4d6" />
      <Cheeks x1={60} x2={140} y={108} />
      <g stroke="#a79bb5" strokeWidth={2.4} strokeLinecap="round">
        <path d="M70 110 44 104M70 116 42 118M130 110 156 104M130 116 158 118" />
      </g>
      <ellipse cx={100} cy={101} rx={8} ry={6} fill="#ff8fa3" />
      <Mouth x={100} y={113} w={26} h={20} />
      <g className="copy-arm left">
        <path d="M62 152q-14 12-6 28" fill="none" stroke="#cdc4d6" strokeWidth={14} strokeLinecap="round" />
      </g>
      <g className="copy-arm right">
        <path d="M138 152q14 12 6 28" fill="none" stroke="#cdc4d6" strokeWidth={14} strokeLinecap="round" />
      </g>
    </>
  )
}

function Bear() {
  return (
    <>
      <g className="copy-ears">
        <circle cx={48} cy={38} r={23} fill="#a56953" />
        <circle cx={48} cy={39} r={13} fill="#f3ad61" />
        <circle cx={152} cy={38} r={23} fill="#a56953" />
        <circle cx={152} cy={39} r={13} fill="#f3ad61" />
      </g>
      <path d="M100 108c-46 0-64 30-64 62 0 32 26 46 64 46s64-14 64-46c0-32-18-62-64-62z" fill="#a56953" />
      <ellipse cx={100} cy={176} rx={38} ry={36} fill="#f3ad61" />
      <ellipse cx={62} cy={210} rx={24} ry={10} fill="#8c5543" />
      <ellipse cx={138} cy={210} rx={24} ry={10} fill="#8c5543" />
      <ellipse cx={100} cy={78} rx={66} ry={58} fill="#a56953" />
      <ellipse cx={100} cy={98} rx={36} ry={30} fill="#f3ad61" />
      <Eyes x1={72} x2={128} y={66} r={12} lid="#a56953" />
      <Cheeks x1={50} x2={150} y={92} r={10} />
      <path d="M84 80q16-9 32 0-3 14-16 14T84 80z" fill={INK} />
      <path d="M90 82q7-4 13-2" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      <Mouth x={100} y={101} w={36} h={25} />
      <g className="copy-arm left">
        <path d="M46 142q-20 14-12 40" fill="none" stroke="#a56953" strokeWidth={25} strokeLinecap="round" />
      </g>
      <g className="copy-arm right">
        <path d="M154 142q20 14 12 40" fill="none" stroke="#a56953" strokeWidth={25} strokeLinecap="round" />
      </g>
    </>
  )
}

function Robot() {
  return (
    <>
      <g className="copy-ears">
        <path d="M100 30V12" stroke="#8fa3b8" strokeWidth={6} strokeLinecap="round" />
        <circle className="copy-lamp" cx={100} cy={10} r={9} fill="#ffcf3f" />
        <rect x={24} y={58} width={16} height={34} rx={7} fill="#f0555b" />
        <rect x={160} y={58} width={16} height={34} rx={7} fill="#f0555b" />
      </g>
      <rect x={72} y={120} width={56} height={16} fill="#8fa3b8" />
      <rect x={46} y={132} width={108} height={70} rx={18} fill="#7fc4e8" />
      <rect x={60} y={146} width={80} height={38} rx={10} fill="#e9f6fd" />
      <circle cx={78} cy={165} r={8} fill="#f0555b" />
      <circle cx={100} cy={165} r={8} fill="#ffcf3f" />
      <circle cx={122} cy={165} r={8} fill="#3fbf74" />
      <rect x={60} y={200} width={28} height={18} rx={6} fill="#5b7f99" />
      <rect x={112} y={200} width={28} height={18} rx={6} fill="#5b7f99" />
      <rect x={36} y={28} width={128} height={96} rx={26} fill="#a9dcf3" />
      <rect x={48} y={40} width={104} height={72} rx={18} fill="#e9f6fd" />
      <Eyes x1={76} x2={124} y={63} r={13} lid="#e9f6fd" />
      <rect x={68} y={86} width={64} height={20} rx={8} fill={INK} />
      <g className="copy-bars" fill="#6ff0b0">
        {[75, 84, 93, 102, 111, 120].map((x, i) => (
          <rect
            key={x}
            x={x}
            y={89}
            width={5.5}
            height={14}
            rx={2.4}
            style={{ ['--bar' as string]: [0.5, 0.8, 1, 0.9, 0.7, 0.45][i] }}
          />
        ))}
      </g>
      <g className="copy-arm left">
        <path d="M44 146q-22 8-18 34" fill="none" stroke="#8fa3b8" strokeWidth={11} strokeLinecap="round" />
        <circle cx={26} cy={184} r={11} fill="#f0555b" />
      </g>
      <g className="copy-arm right">
        <path d="M156 146q22 8 18 34" fill="none" stroke="#8fa3b8" strokeWidth={11} strokeLinecap="round" />
        <circle cx={174} cy={184} r={11} fill="#f0555b" />
      </g>
    </>
  )
}

function Owl() {
  return (
    <>
      {/* It looks out of a hollow tree, where everything comes back from the walls. */}
      <path d="M14 220C30 180 22 90 30 0V-500H170V0c8 90 0 180 16 220z" fill="#8a5a3c" />
      <path
        d="M44 10c2 50-2 130-8 200M158 8c-2 50 4 140 8 204M30 120c-2 30-4 50-8 70"
        fill="none"
        stroke="#6f4630"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <ellipse cx={100} cy={116} rx={68} ry={92} fill="#6f4630" />
      <ellipse cx={100} cy={118} rx={60} ry={84} fill="#3a2436" />
      <path d="M100 52c-40 0-52 30-52 70 0 46 20 74 52 74s52-28 52-74c0-40-12-70-52-70z" fill="#b98a5e" />
      <g className="copy-ears" fill="#8f6643">
        <path d="M56 78 52 42 86 58zM144 78l4-36-34 16z" />
      </g>
      <path d="M100 118c-22 0-32 18-32 40 0 24 14 36 32 36s32-12 32-36c0-22-10-40-32-40z" fill="#f1d9b5" />
      <g fill="none" stroke="#c9a273" strokeWidth={4} strokeLinecap="round">
        <path d="M84 150q5 6 10 0M106 150q5 6 10 0M95 166q5 6 10 0M84 180q5 6 10 0M106 180q5 6 10 0" />
      </g>
      <circle cx={77} cy={92} r={25} fill="#f1d9b5" />
      <circle cx={123} cy={92} r={25} fill="#f1d9b5" />
      <Eyes x1={78} x2={122} y={92} r={17} lid="#f1d9b5" />
      <path d="M91 108h18q1 14-9 18-10-4-9-18z" fill="#8c2036" />
      <g className="copy-jaw half">
        <path d="M90 116q10 5 20 0 0 13-10 17-10-4-10-17z" fill="#c9771d" />
      </g>
      <path d="M100 98c-9 0-13 8-12 18 6 2 8 3 12 8 4-5 6-6 12-8 1-10-3-18-12-18z" fill="#f4a63a" />
      <path d="M36 196q64 24 128 0l6 24H30z" fill="#8a5a3c" />
      <g fill="none" stroke="#f4a63a" strokeWidth={6} strokeLinecap="round">
        <path d="M80 194v10M90 196v10M110 196v10M120 194v10" />
      </g>
    </>
  )
}

function Bat() {
  return (
    <>
      {/* It hangs from its branch with its head down, so everything comes out the wrong way round. */}
      <path
        d="M-900 -10Q-300 26 0 14q60 12 104 4t96 2Q500 30 1100 -10"
        fill="none"
        stroke="#8a5a3c"
        strokeWidth={13}
        strokeLinecap="round"
      />
      <path d="M160 18q14 10 24 8-2-12-18-14zM30 20q-10 12-22 10 2-14 16-16z" fill="#7cc35a" />
      <g transform="rotate(180 100 110)">
        <g className="copy-arm left">
          <path d="M66 96C34 74 8 92 2 132c12-8 20-8 28 0 8-8 18-8 26 2 4-6 8-8 14-8z" fill="#4d3a78" />
        </g>
        <g className="copy-arm right">
          <path d="M134 96c32-22 58-4 64 36-12-8-20-8-28 0-8-8-18-8-26 2-4-6-8-8-14-8z" fill="#4d3a78" />
        </g>
        <g className="copy-ears" fill="#6a529e">
          <path d="M58 52 50 4 92 32z" />
          <path d="M62 42 58 18 78 32z" fill="#ffb0c4" />
          <path d="M142 52l8-48-42 28z" />
          <path d="M138 42l4-24-20 14z" fill="#ffb0c4" />
        </g>
        <path d="M100 92c-28 0-40 22-40 48s16 46 40 46 40-20 40-46-12-48-40-48z" fill="#6a529e" />
        <ellipse cx={100} cy={146} rx={24} ry={30} fill="#a692d1" />
        <path d="M84 182v24M116 182v24" stroke="#6a529e" strokeWidth={9} strokeLinecap="round" />
        <ellipse cx={100} cy={70} rx={52} ry={44} fill="#6a529e" />
        <Eyes x1={78} x2={122} y={62} r={14} lid="#6a529e" />
        <Cheeks x1={58} x2={142} y={82} r={8} />
        <path d="M94 76h12l-6 7z" fill="#ffb0c4" />
        <Mouth x={100} y={87} w={32} h={20} />
        <path d="M89 89l4 8 4-7zM103 90l4 7 4-8z" fill="#fff" />
      </g>
    </>
  )
}

const ART: Record<Copycat, () => ReactNode> = {
  parrot: Parrot,
  mouse: Mouse,
  bear: Bear,
  robot: Robot,
  owl: Owl,
  bat: Bat,
}

export function CopycatArt({ who }: { who: Copycat }) {
  const Art = ART[who]
  return (
    <svg className={`copy-art ${who}`} viewBox="0 0 200 220" aria-hidden="true">
      <Art />
    </svg>
  )
}
