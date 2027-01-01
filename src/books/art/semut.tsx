/** What is drawn for Semut dan Merpati: the ant, the dove, a leaf that is a boat, and a net. They look to the right. */
import type { ReactNode } from 'react'
import { Face, Figure } from '../Figure'

const RED = '#b5493a'
const DARK = '#8e3329'

/** An ant's leg or arm, by its three points, on this side or on the far one. */
const leg = (d: string, far = false) => (
  <path
    key={d}
    d={d}
    stroke={far ? DARK : RED}
    strokeWidth={6}
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
  />
)

/** The head, with its middle at 0, 0. */
const antHead = (face: ReactNode) => (
  <>
    <path
      d="M-2 -20Q-4 -38 -18 -42M8 -20Q12 -38 27 -38"
      stroke={DARK}
      strokeWidth={4}
      strokeLinecap="round"
      fill="none"
    />
    <circle cx={-19} cy={-42} r={4.6} fill={DARK} />
    <circle cx={28} cy={-38} r={4.6} fill={DARK} />
    <circle r={23} fill={RED} />
    <ellipse cx={-8} cy={-10} rx={7} ry={5} fill="#cf6a58" transform="rotate(-30 -8 -10)" />
    {face}
  </>
)
const eyes = (r = 6.5, up = 0) => (
  <>
    {[-1, 15].map((x) => (
      <g key={x}>
        <circle cx={x} cy={-3} r={r} fill="#fff" />
        <circle cx={x + 1.5} cy={-2.5 - up} r={r * 0.56} fill="#2b1d22" />
        <circle cx={x + 2.8} cy={-4 - up} r={r * 0.2} fill="#fff" />
      </g>
    ))}
  </>
)
const HAPPY = (
  <>
    {eyes()}
    <ellipse cx={-9} cy={7} rx={4.5} ry={3} fill="#f08a78" />
    <path d="M1 8q7 7 14 0" stroke="#4d1b18" strokeWidth={3} strokeLinecap="round" fill="none" />
  </>
)
const LAUGHING = (
  <>
    {eyes(6.5, 1.5)}
    <ellipse cx={-9} cy={7} rx={4.5} ry={3} fill="#f08a78" />
    <path d="M0 7h16q-1 10 -8 10T0 7z" fill="#4d1b18" />
  </>
)
const AFRAID = (
  <>
    {eyes(7.5)}
    <ellipse cx={8} cy={12} rx={5} ry={6} fill="#4d1b18" />
  </>
)
/** Teeth like a pair of tongs, and brows to go with them. */
const BITING = (
  <>
    {eyes()}
    <path d="M-8 -14l12 4M23 -13l-9 4" stroke="#4d1b18" strokeWidth={3.4} strokeLinecap="round" />
    <path d="M14 9q14 -6 17 4 -8 0 -12 3zM12 16q10 10 17 2 -8 -3 -11 -5z" fill="#4d1b18" />
  </>
)

const back = (
  <>
    <ellipse cx={34} cy={56} rx={29} ry={22} fill={RED} transform="rotate(-12 34 56)" />
    <path d="M18 42Q14 56 22 72M34 37Q30 56 37 76" stroke={DARK} strokeWidth={4} strokeLinecap="round" fill="none" />
    <ellipse cx={70} cy={62} rx={16} ry={12} fill={RED} />
  </>
)
type Legs = readonly [far: readonly string[], near: readonly string[]]
const walking = ([far, near]: Legs, face: ReactNode) => (
  <>
    {far.map((d) => leg(d, true))}
    {back}
    {near.map((d) => leg(d))}
    <g transform="translate(98 46)">{antHead(face)}</g>
  </>
)
const STAND: Legs = [
  ['M62 66L54 82 56 99', 'M72 68L76 84 78 99', 'M80 66L100 82 104 99'],
  ['M60 68L44 84 42 102', 'M70 70L66 86 66 102', 'M80 68L90 86 92 102'],
]
const RUN: Legs = [
  ['M62 66L44 74 32 92', 'M72 68L88 80 86 98', 'M80 66L104 74 118 88'],
  ['M60 68L40 82 22 88', 'M70 70L58 86 62 102', 'M80 68L102 82 112 100'],
]

/** Sitting up, arms in the air: on a leaf, or on somebody's back. */
const sitting = (face: ReactNode) => (
  <>
    {leg('M46 58L24 48 14 28', true)}
    {leg('M64 58L86 48 96 28', true)}
    <ellipse cx={46} cy={92} rx={25} ry={21} fill={RED} />
    <path d="M28 84Q38 96 34 110M44 78Q54 92 50 112" stroke={DARK} strokeWidth={4} strokeLinecap="round" fill="none" />
    <ellipse cx={56} cy={66} rx={12} ry={15} fill={RED} />
    {leg('M58 72L78 78 90 70')}
    {leg('M60 78L82 92 94 106')}
    {leg('M52 80L72 100 82 112')}
    <g transform="translate(58 40)">{antHead(face)}</g>
  </>
)

const DOVE = '#edf0fa'
const WING = '#b7c1de'
const BARS = '#8896c2'
/** The dove's head, with its middle at 0, 0. */
const doveHead = (eye: ReactNode) => (
  <>
    <circle r={20} fill={DOVE} />
    <path d="M17 -5Q31 -4 34 5 26 9 16 7z" fill="#f2a65a" />
    <ellipse cx={0} cy={10} rx={5} ry={3.4} fill="#f6b3b8" />
    {eye}
  </>
)
const AWAKE = (
  <>
    <circle cx={6} cy={-4} r={5.6} fill="#fff" stroke={WING} strokeWidth={1.5} />
    <circle cx={7.2} cy={-3.6} r={3.6} fill="#2b2233" />
    <circle cx={8.6} cy={-5} r={1.2} fill="#fff" />
  </>
)
const SHUT = <path d="M0 -3q6 5 12 0" stroke="#2b2233" strokeWidth={3} strokeLinecap="round" fill="none" />
/** Sitting on something. Asleep, the head sinks between the shoulders. */
const perched = (eye: ReactNode, asleep = false) => (
  <>
    <path d="M70 100V122M86 100V122M64 124H82M80 124H98" stroke="#e5837c" strokeWidth={5} strokeLinecap="round" />
    <path d="M44 74L2 104Q10 114 24 112L60 98z" fill={WING} />
    <path
      d={
        asleep
          ? 'M34 84C36 58 60 50 82 46 108 42 124 58 122 78 118 100 98 110 74 110 50 110 32 102 34 84z'
          : 'M34 84C36 58 66 58 84 42L122 40C128 56 126 76 118 90 106 106 92 110 74 110 50 110 32 102 34 84z'
      }
      fill={DOVE}
    />
    <path d="M108 54C124 62 124 78 117 90 108 103 97 108 84 110 102 96 110 76 108 54z" fill="#f6dde4" />
    <path d="M26 92C34 66 58 62 78 68 92 74 94 88 82 96 62 108 38 104 26 92z" fill={WING} />
    <path d="M40 94Q56 92 64 78M54 99Q70 96 78 84" stroke={BARS} strokeWidth={5} strokeLinecap="round" fill="none" />
    <g transform={asleep ? 'translate(104 48) rotate(14)' : 'translate(104 34)'}>{doveHead(eye)}</g>
  </>
)
const flying = (
  <>
    <path d="M100 74C84 52 84 22 104 2 112 22 134 32 138 56 140 68 134 76 126 82z" fill={BARS} />
    <path d="M46 88L2 74 10 92 0 104 48 106z" fill={WING} />
    <path d="M40 92C50 76 88 70 118 70 146 66 160 80 154 96 144 112 112 118 84 116 60 114 46 106 40 92z" fill={DOVE} />
    <path d="M156 86C154 100 140 110 116 115 134 106 142 96 144 78z" fill="#f6dde4" />
    <path d="M112 90C76 88 44 62 40 24 56 38 68 34 86 46 108 58 130 74 134 88z" fill={WING} />
    <path d="M58 44Q72 62 94 74M82 52Q94 66 110 76" stroke={BARS} strokeWidth={5} strokeLinecap="round" fill="none" />
    <path d="M92 114l-14 10M106 115l-12 11" stroke="#e5837c" strokeWidth={5} strokeLinecap="round" />
    <g transform="translate(160 68)">{doveHead(AWAKE)}</g>
  </>
)

/** The hunter's own face, but with brows up and a cry of "Aduh!": his picture only knows how to smile. */
const OUCH = (
  <>
    <Face who="man" asleep={false} />
    <ellipse cx={33} cy={51} rx={11} ry={6} fill="#ffc83d" />
    <ellipse cx={33} cy={53} rx={6.5} ry={7} fill="#7d2b33" />
    <path d="M29 57q4 -4 8 0 -4 4 -8 0z" fill="#ff8b9a" />
  </>
)

export const SEMUT_ART = {
  semut: walking(STAND, HAPPY),
  semutlari: walking(RUN, BITING),
  semutkaget: walking(STAND, AFRAID),
  semutduduk: sitting(LAUGHING),
  /** In the water, with only his head and his arms out of it. */
  semuthanyut: (
    <>
      <clipPath id="semut-water">
        <path d="M-20 -30H150V74Q120 82 96 76T44 76 -20 74z" />
      </clipPath>
      <g clipPath="url(#semut-water)">
        {leg('M52 74L30 56 20 34', true)}
        {leg('M80 74L102 56 112 32')}
        <ellipse cx={66} cy={74} rx={16} ry={14} fill={RED} />
        <g transform="translate(66 46)">{antHead(AFRAID)}</g>
      </g>
      <path
        d="M10 82q12 -7 24 0M52 86q14 -7 28 0M96 82q12 -7 24 0"
        stroke="#a6e2f7"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <g fill="#c8edfb">
        <circle cx={6} cy={44} r={4} />
        <circle cx={18} cy={18} r={3} />
        <circle cx={126} cy={42} r={4} />
        <circle cx={116} cy={16} r={3} />
      </g>
    </>
  ),
  merpati: perched(AWAKE),
  merpatitidur: perched(SHUT, true),
  merpatiterbang: flying,
  /** A leaf with its edges turned up: a boat for somebody very small. */
  daunperahu: (
    <>
      <path d="M4 10Q30 26 84 24 138 24 158 4 156 40 96 46 24 48 4 10z" fill="#5fb85a" />
      <path d="M4 10Q30 26 84 24 138 24 158 4 148 28 92 32 30 34 4 10z" fill="#3f9440" />
      <path d="M156 6L172 -4" stroke="#3f9440" strokeWidth={5} strokeLinecap="round" />
      <path
        d="M46 42Q52 36 52 33M84 46Q88 38 88 33M120 41Q122 34 120 30"
        stroke="#86d07c"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  /** A net on a long stick. */
  jaring: (
    <>
      <path d="M44 62L96 196" stroke="#a06a42" strokeWidth={9} strokeLinecap="round" />
      <path
        d="M6 40Q-10 96 26 116 62 110 68 30M14 62Q40 76 66 56M12 84Q36 98 62 82M18 34L24 112M36 36Q40 76 28 114M54 32Q56 76 36 112"
        stroke="#e9dcc0"
        strokeWidth={3.4}
        strokeLinecap="round"
        fill="none"
      />
      <ellipse
        cx={37}
        cy={34}
        rx={33}
        ry={17}
        fill="none"
        stroke="#8a5a3a"
        strokeWidth={6}
        transform="rotate(-14 37 34)"
      />
    </>
  ),
  /** ...and let go of, in the grass. */
  jaringjatuh: (
    <>
      <path d="M74 40L196 62" stroke="#a06a42" strokeWidth={9} strokeLinecap="round" />
      <path
        d="M8 32Q-4 66 28 72 66 74 74 44M12 46Q40 60 70 52M16 58Q40 68 62 62M26 40L22 70M42 44L44 72M58 42L62 68"
        stroke="#f6ecd6"
        strokeWidth={3.4}
        strokeLinecap="round"
        fill="none"
      />
      <ellipse
        cx={42}
        cy={34}
        rx={34}
        ry={15}
        fill="none"
        stroke="#8a5a3a"
        strokeWidth={6}
        transform="rotate(8 42 34)"
      />
    </>
  ),
  manaduh: <Figure who="man" pose="gasp" wears="shirt-brown" face={OUCH} inside />,
  manlompat: <Figure who="man" pose="run" wears="shirt-brown" face={OUCH} inside />,
}
