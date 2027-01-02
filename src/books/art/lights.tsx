/** What is drawn for The Night the Lights Went Out: a dark room, a torch and its light, and shadows made with hands. */
import type { ReactNode } from 'react'

const SHADOW = '#4b3c63'

/** Somebody in the dark, of whom only the eyes can be seen. */
const eyes = (brow: string) => (
  <>
    {[20, 52].map((x) => (
      <g key={x}>
        <circle cx={x} cy={24} r={14} fill="#fff" />
        <circle cx={x + 2} cy={25} r={7.5} fill="#1c1b3a" />
        <circle cx={x + 4.5} cy={22} r={2.5} fill="#fff" />
      </g>
    ))}
    <path d={brow} stroke="#8d86c9" strokeWidth={4} strokeLinecap="round" fill="none" />
  </>
)

/** Over the room lies the dark. */
export const DARK = (
  <>
    <path d="M0 0H400V300H0z" fill="#171a4a" opacity={0.86} />
    <g stroke="#7f8ad6" strokeWidth={2.5} strokeLinecap="round" opacity={0.6}>
      <path d="M64 58l-4 12M84 54l-4 12M106 62l-4 12M72 84l-4 12M94 88l-4 12M116 92l-4 12" />
    </g>
  </>
)

/** A paw with its fingers, as two hands make it on a wall: both wings of a bird. */
const WING = 'M62 62Q48 20 10 8 8 20 16 26 6 28 8 38 14 42 20 42 14 48 20 56 28 60 36 58 46 72 60 78z'

export const LIGHTS_ART = {
  boydark: eyes('M10 6Q18 1 27 5M45 5Q54 1 62 6'),
  womandark: eyes('M8 4L10 9M17 2L18 7M54 7L55 2M62 9L64 4'),
  mandark: eyes('M8 7L28 4M44 4L64 7'),
  /** The light falls on the wall from a torch that lies on a stool. */
  beam: (
    <>
      <path d="M32 190L128 30Q200 -14 262 42T222 184L32 200z" fill="#ffe9a8" opacity={0.2} />
      <circle cx={190} cy={100} r={99} fill="#ffe9a8" opacity={0.35} />
      <circle cx={190} cy={100} r={91} fill="#fff1c4" />
      <circle cx={190} cy={100} r={70} fill="#fffae6" />
      <path d="M2 208H50M8 210V220M44 210V220" stroke="#8a5a3a" strokeWidth={7} strokeLinecap="round" />
      <g transform="rotate(-24 24 194)">
        <rect x={2} y={188} width={26} height={12} rx={4} fill="#e8483f" />
        <path d="M27 188L38 182V206L27 200z" fill="#a92a25" />
        <ellipse cx={38} cy={194} rx={3.5} ry={12} fill="#fffae6" />
        <rect x={10} y={186} width={8} height={4} rx={2} fill="#ffd449" />
      </g>
    </>
  ),
  shadowbear: (
    <g fill={SHADOW}>
      <circle cx={36} cy={22} r={15} />
      <circle cx={84} cy={22} r={15} />
      <ellipse cx={60} cy={42} rx={37} ry={33} />
      <ellipse cx={60} cy={100} rx={36} ry={40} />
      <ellipse cx={22} cy={84} rx={13} ry={25} transform="rotate(32 22 84)" />
      <ellipse cx={98} cy={84} rx={13} ry={25} transform="rotate(-32 98 84)" />
      <ellipse cx={34} cy={138} rx={22} ry={14} />
      <ellipse cx={86} cy={138} rx={22} ry={14} />
    </g>
  ),
  shadowbird: (
    <g fill={SHADOW}>
      <path d={WING} />
      <path d={WING} transform="translate(140 0) scale(-1 1)" />
      <ellipse cx={70} cy={62} rx={13} ry={28} />
      <circle cx={70} cy={30} r={11} />
      <path d="M58 84L50 104H90L82 84z" />
    </g>
  ),
  /** One hand, the thumb up for an ear. */
  shadowdog: (
    <>
      <path
        d="M22 124Q30 96 26 74 20 50 38 36L34 10Q46 8 54 28 70 26 82 36L126 48Q138 54 132 62 126 68 108 66L84 66 118 76Q126 82 118 88 104 92 80 88 74 104 78 124z"
        fill={SHADOW}
      />
      <circle cx={70} cy={48} r={5} fill="#fffae6" />
    </>
  ),
  shadowrabbit: (
    <>
      <path
        d="M38 124Q34 100 22 88 14 70 32 58 34 50 40 48 20 22 30 8 42 4 50 42 52 8 66 4 78 12 64 50 86 58 88 74 86 88 70 92 66 106 74 124z"
        fill={SHADOW}
      />
      <circle cx={62} cy={68} r={5} fill="#fffae6" />
    </>
  ),
  shadowpotato: (
    <path
      d="M14 92Q0 62 26 44 38 18 66 26 84 10 100 30 124 40 118 68 126 92 100 100 88 104 86 120H44Q42 104 30 102 20 100 14 92z"
      fill={SHADOW}
    />
  ),
} satisfies Record<string, ReactNode>
