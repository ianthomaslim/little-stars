/**
 * The animals of the Mix-Up Book, each in three pieces. All of them have their neck and their waist at the same
 * place, so that any head fits on any middle, and any middle on any legs.
 */
import type { ReactNode } from 'react'
import type { Beast, Mix, Strip } from './mixups'

const DARK = '#3a3654'
/** How high the three pieces are. All are 240 wide. */
const TALL: Record<Strip, number> = { 0: 120, 1: 105, 2: 105 }
const ABOVE: Record<Strip, number> = { 0: 0, 1: 120, 2: 225 }

/** The same on the left and on the right. */
const Both = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="matrix(-1 0 0 1 240 0)">{children}</g>
  </>
)

const Eyes = ({ y, gap = 18, r = 10 }: { y: number; gap?: number; r?: number }) => (
  <g className="flap-eyes">
    {[120 - gap, 120 + gap].map((x) => (
      <g key={x}>
        <circle cx={x} cy={y} r={r} fill="#fff" />
        <circle cx={x} cy={y + 1} r={r * 0.62} fill={DARK} />
        <circle cx={x + r * 0.22} cy={y - r * 0.2} r={r * 0.22} fill="#fff" />
      </g>
    ))}
  </g>
)

const Smile = ({ y, w = 12, color = DARK }: { y: number; w?: number; color?: string }) => (
  <path
    d={`M${120 - w} ${y}Q120 ${y + w} ${120 + w} ${y}`}
    fill="none"
    stroke={color}
    strokeWidth={4}
    strokeLinecap="round"
  />
)

const Cheeks = ({ y, gap }: { y: number; gap: number }) => (
  <g fill="#ff8fa3" opacity={0.7}>
    <ellipse cx={120 - gap} cy={y} rx={7} ry={4.5} />
    <ellipse cx={120 + gap} cy={y} rx={7} ry={4.5} />
  </g>
)

const NECK = 'M92 84H148V121H92Z'
const TRUNK = 'M92-1H148Q166 6 168 40Q170 76 164 106H76Q70 76 72 40Q74 6 92-1Z'

// ---------------------------------------------------------------- heads

const HEADS: Record<Beast, ReactNode> = {
  crocodile: (
    <>
      <path d={NECK} fill="#57a845" />
      <Both>
        <circle cx={94} cy={30} r={19} fill="#57a845" />
      </Both>
      <ellipse cx={120} cy={52} rx={52} ry={31} fill="#57a845" />
      <path d="M62 64Q60 44 84 46H156Q180 44 178 64V80Q176 104 150 104H90Q64 104 62 80Z" fill="#7cc862" />
      <path d="M72 79Q120 92 168 79" fill="none" stroke="#35762b" strokeWidth={4} strokeLinecap="round" />
      <path
        d="M78 81l5 11 7-9ZM99 85.500l6 11 7-10ZM128 86.500l7 10 6-11ZM150 83l7 9 5-11Z"
        fill="#fff"
        stroke="#fff"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Both>
        <ellipse cx={107} cy={57} rx={4.5} ry={3.5} fill="#35762b" />
      </Both>
      <Eyes y={29} gap={26} r={12} />
    </>
  ),
  elephant: (
    <>
      <path d={NECK} fill="#9db4d2" />
      <Both>
        <ellipse cx={58} cy={54} rx={40} ry={44} fill="#8aa2c2" />
        <ellipse cx={60} cy={56} rx={27} ry={31} fill="#f4b9c8" />
      </Both>
      <circle cx={120} cy={54} r={45} fill="#9db4d2" />
      <path
        d="M112 12Q116 2 124 4M122 11Q128 2 134 6"
        fill="none"
        stroke="#7288a8"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Both>
        <path d="M97 72Q90 86 80 84Q88 74 90 66Z" fill="#fffdf4" />
      </Both>
      <path
        d="M120 60Q124 92 112 102Q100 110 92 100"
        fill="none"
        stroke="#7f97b8"
        strokeWidth={25}
        strokeLinecap="round"
      />
      <path d="M110 70h22M111 81h22M108 91l20 6" stroke="#657d9f" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      <Eyes y={45} gap={22} />
      <Cheeks y={60} gap={32} />
    </>
  ),
  kangaroo: (
    <>
      <path d={NECK} fill="#c98a52" />
      <Both>
        <ellipse cx={93} cy={27} rx={13} ry={28} transform="rotate(-18 93 27)" fill="#c98a52" />
        <ellipse cx={93} cy={29} rx={6.5} ry={19} transform="rotate(-18 93 29)" fill="#f4b9a2" />
      </Both>
      <ellipse cx={120} cy={66} rx={38} ry={37} fill="#c98a52" />
      <ellipse cx={120} cy={83} rx={25} ry={19} fill="#f0d0a6" />
      <ellipse cx={120} cy={73} rx={10} ry={7} fill={DARK} />
      <ellipse cx={117} cy={71} rx={3} ry={2} fill="#fff" opacity={0.7} />
      <path
        d="M120 79V85Q114 93 107 88M120 85Q126 93 133 88"
        fill="none"
        stroke={DARK}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Eyes y={55} gap={18} />
    </>
  ),
  octopus: (
    <>
      <path d="M68 58Q68 5 120 5T172 58Q172 90 148 102V121H92V102Q68 90 68 58Z" fill="#9b6bd6" />
      <g fill="#b891ea">
        <ellipse cx={94} cy={26} rx={10} ry={7} transform="rotate(-28 94 26)" />
        <circle cx={114} cy={17} r={5} />
        <circle cx={152} cy={36} r={7} />
        <circle cx={144} cy={22} r={4} />
        <circle cx={80} cy={44} r={4.5} />
      </g>
      <Eyes y={60} gap={22} r={15} />
      <Cheeks y={80} gap={38} />
      <circle cx={120} cy={90} r={7} fill="#5d3596" />
      <circle cx={120} cy={90} r={3.5} fill="#c79bf0" />
    </>
  ),
  dinosaur: (
    <>
      <g fill="#ffc94d">
        {Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI * (0.94 + (i * 1.12) / 8)
          return <circle key={i} cx={120 + 56 * Math.cos(a)} cy={60 + 50 * Math.sin(a)} r={9} />
        })}
      </g>
      <path d={NECK} fill="#3fae9a" />
      <ellipse cx={120} cy={60} rx={58} ry={50} fill="#ee7f45" />
      <ellipse cx={120} cy={62} rx={46} ry={40} fill="#f79d68" />
      <Both>
        <path d="M94 50Q82 34 86 12Q102 24 110 44Z" fill="#fff6dc" />
      </Both>
      <ellipse cx={120} cy={74} rx={36} ry={33} fill="#3fae9a" />
      <path d="M111 78Q118 66 119 54Q130 66 130 78Z" fill="#fff6dc" />
      <Eyes y={66} gap={22} />
      <path d="M100 88Q120 104 140 88Q134 106 120 106T100 88Z" fill="#2c8577" />
      <Cheeks y={82} gap={30} />
    </>
  ),
  butterfly: (
    <>
      <path d={NECK} fill="#ffd34e" />
      <Both>
        <path d="M108 34Q104 10 86 10" fill="none" stroke="#6b4fa0" strokeWidth={5} strokeLinecap="round" />
        <circle cx={83} cy={11} r={8} fill="#f0679f" />
      </Both>
      <circle cx={120} cy={67} r={38} fill="#ffd34e" />
      <path d="M86 52Q96 30 120 30T154 52Q138 42 120 42T86 52Z" fill="#6b4fa0" />
      <Eyes y={64} gap={17} r={11} />
      <Smile y={83} />
      <Cheeks y={78} gap={28} />
    </>
  ),
  unicorn: (
    <>
      <g fill="none" strokeWidth={13} strokeLinecap="round">
        <path d="M92 44Q70 62 74 100" stroke="#f0679f" />
        <path d="M88 62Q76 82 82 112" stroke="#ffb13d" />
        <path d="M148 44Q170 62 166 100" stroke="#55b7f0" />
        <path d="M152 62Q164 82 158 112" stroke="#8fd36a" />
      </g>
      <path d={NECK} fill="#fdf9ff" />
      <Both>
        <path d="M92 56Q82 34 92 22Q108 30 112 46Z" fill="#fdf9ff" />
        <path d="M94 48Q89 36 93 30Q102 36 105 46Z" fill="#ffc4d8" />
      </Both>
      <ellipse cx={120} cy={68} rx={35} ry={35} fill="#fdf9ff" />
      <ellipse cx={120} cy={90} rx={26} ry={17} fill="#ffd3e2" />
      <path d="M109 40L120 1L131 40Q120 46 109 40Z" fill="#ffcb3d" />
      <path d="M112 30l15-7M115 19l9-5M110 39l19-8" stroke="#e59f14" strokeWidth={3} strokeLinecap="round" />
      <path d="M104 42Q116 52 132 40Q126 58 108 54Z" fill="#b07be8" />
      <Eyes y={65} gap={19} />
      <Both>
        <circle cx={112} cy={87} r={2.6} fill="#d77b9b" />
      </Both>
      <Smile y={94} w={8} color="#c0567e" />
    </>
  ),
  ladybird: (
    <>
      <path d={NECK} fill="#3f3a5c" />
      <Both>
        <path d="M106 34Q100 16 86 12" fill="none" stroke="#3f3a5c" strokeWidth={5.5} strokeLinecap="round" />
        <circle cx={84} cy={12} r={7} fill="#ef4b4b" />
      </Both>
      <ellipse cx={120} cy={68} rx={44} ry={38} fill="#3f3a5c" />
      <Both>
        <circle cx={87} cy={45} r={6} fill="#fff" />
      </Both>
      <Eyes y={66} gap={18} r={12} />
      <Smile y={86} color="#fff" />
      <Cheeks y={82} gap={31} />
    </>
  ),
}

// ---------------------------------------------------------------- middles

const arm = (d: string, stroke: string, strokeWidth: number) => (
  <path d={d} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
)

const MIDDLES: Record<Beast, ReactNode> = {
  crocodile: (
    <>
      <Both>
        {arm('M84 26Q56 32 48 58', '#4b9639', 21)}
        <path
          d="M37 62l3 13 7-10 3 12 7-11 6 8 1-12Z"
          fill="#fff"
          stroke="#fff"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </Both>
      <path d={TRUNK} fill="#57a845" />
      <path d="M100-1H140Q152 20 150 54T142 106H98Q90 84 90 54T100-1Z" fill="#cfe9a6" />
      <path d="M96 20h48M92 40h56M91 60h58M93 80h54" stroke="#a6cf78" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  elephant: (
    <>
      <Both>
        {arm('M76 26Q46 34 42 72', '#8aa2c2', 30)}
        <path d="M32 84q5-6 9 0M43 86q5-6 9 0" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      </Both>
      <path d="M92-1H148Q184 8 184 50Q182 84 164 106H76Q58 84 56 50Q56 8 92-1Z" fill="#9db4d2" />
      <ellipse cx={120} cy={58} rx={42} ry={41} fill="#c3d3e8" />
      <path d="M114 68l12 12M126 68l-12 12" stroke="#8aa2c2" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  kangaroo: (
    <>
      <path d={TRUNK} fill="#c98a52" />
      <path d="M104-1H136Q150 30 148 70T140 106H100Q92 100 92 70T104-1Z" fill="#f0d0a6" />
      <Both>
        <ellipse cx={110} cy={30} rx={4} ry={9} transform="rotate(-16 110 30)" fill="#dba06a" />
      </Both>
      <circle cx={120} cy={48} r={15} fill="#dba06a" />
      <circle cx={114} cy={46} r={2.6} fill={DARK} />
      <circle cx={126} cy={46} r={2.6} fill={DARK} />
      <ellipse cx={120} cy={52} rx={3.4} ry={2.4} fill={DARK} />
      <path d="M86 58Q120 70 154 58Q156 98 120 99T86 58Z" fill="#e2b27e" />
      <path d="M86 58Q120 70 154 58" fill="none" stroke="#a96d38" strokeWidth={4} strokeLinecap="round" />
      <Both>{arm('M82 20Q58 30 66 50Q70 58 82 56', '#b97a43', 15)}</Both>
    </>
  ),
  octopus: (
    <>
      <Both>
        {arm('M86 20Q46 8 34 30Q26 50 44 52', '#8a58c8', 16)}
        {arm('M82 54Q46 50 34 72Q28 92 50 92', '#8a58c8', 16)}
        <g fill="#d9bff5">
          <circle cx={68} cy={17} r={3.5} />
          <circle cx={52} cy={18} r={3.5} />
          <circle cx={38} cy={28} r={3.5} />
          <circle cx={66} cy={54} r={3.5} />
          <circle cx={50} cy={58} r={3.5} />
          <circle cx={38} cy={70} r={3.5} />
        </g>
      </Both>
      <path d={TRUNK} fill="#9b6bd6" />
      <ellipse cx={120} cy={56} rx={31} ry={42} fill="#c9a6f0" />
      <circle cx={88} cy={34} r={5} fill="#b891ea" />
      <circle cx={154} cy={76} r={6} fill="#b891ea" />
    </>
  ),
  dinosaur: (
    <>
      <path d={TRUNK} fill="#3fae9a" />
      <path d="M100-1H140Q154 24 152 58T142 106H98Q90 90 88 58T100-1Z" fill="#ffe3a8" />
      <path d="M95 22h50M91 42h58M90 62h60M92 82h56" stroke="#f2c474" strokeWidth={4} strokeLinecap="round" />
      <g fill="#2c8577">
        <circle cx={80} cy={34} r={5} />
        <circle cx={160} cy={38} r={6} />
        <circle cx={78} cy={82} r={6} />
        <circle cx={161} cy={78} r={4.5} />
      </g>
      <Both>
        {arm('M80 22Q54 26 60 50', '#359583', 16)}
        <path d="M52 52l2 10 6-7 5 8 4-10Z" fill="#fff6dc" stroke="#fff6dc" strokeWidth={2} strokeLinejoin="round" />
      </Both>
    </>
  ),
  butterfly: (
    <>
      <Both>
        <path d="M108 40Q84-2 36 3Q2 8 12 38Q24 60 108 52Z" fill="#ff8a5b" />
        <path d="M108 50Q52 54 32 72Q26 102 60 102Q96 98 108 62Z" fill="#4fb3f6" />
        <circle cx={42} cy={26} r={12} fill="#ffd34e" />
        <circle cx={70} cy={30} r={7} fill="#fff" opacity={0.85} />
        <circle cx={56} cy={82} r={9} fill="#fff" opacity={0.85} />
      </Both>
      <path d="M92-1H148Q156 12 152 50Q152 86 164 106H76Q88 86 88 50Q84 12 92-1Z" fill="#6b4fa0" />
      <path
        d="M90 20Q120 30 150 20M89 46Q120 56 151 46M88 72Q120 82 152 72"
        fill="none"
        stroke="#ffd34e"
        strokeWidth={9}
      />
    </>
  ),
  unicorn: (
    <>
      <Both>
        {arm('M84 24Q56 32 52 62', '#efe6fa', 19)}
        <path d="M41 62h22l2 14H39Z" fill="#ffcb3d" stroke="#ffcb3d" strokeWidth={4} strokeLinejoin="round" />
      </Both>
      <path d={TRUNK} fill="#fdf9ff" />
      <path d="M120 74Q90 54 97 36Q108 24 120 38Q132 24 143 36Q150 54 120 74Z" fill="#f0679f" />
      <path d="M104 42Q106 36 111 36" fill="none" stroke="#ffc4d8" strokeWidth={4} strokeLinecap="round" />
      <g fill="#b07be8">
        <circle cx={86} cy={84} r={4} />
        <circle cx={152} cy={88} r={4} />
        <circle cx={156} cy={22} r={3} />
      </g>
    </>
  ),
  ladybird: (
    <>
      <Both>
        {arm('M76 26Q48 22 40 40', '#3f3a5c', 9)}
        {arm('M70 62Q44 60 36 80', '#3f3a5c', 9)}
      </Both>
      <path d={TRUNK} fill="#3f3a5c" />
      <Both>
        <path d="M118 2Q60-2 54 54Q54 92 78 106H118Z" fill="#ef4b4b" />
        <circle cx={92} cy={28} r={9} fill="#3f3a5c" />
        <circle cx={76} cy={58} r={9} fill="#3f3a5c" />
        <circle cx={102} cy={68} r={10} fill="#3f3a5c" />
        <circle cx={84} cy={92} r={7} fill="#3f3a5c" />
      </Both>
      <path d="M120 0V106" stroke="#3f3a5c" strokeWidth={5} />
    </>
  ),
}

// ---------------------------------------------------------------- legs

const HIPS = 'M76-1H164Q172 30 156 48H84Q68 30 76-1Z'

const LEGS: Record<Beast, ReactNode> = {
  crocodile: (
    <>
      <path d="M150 4Q204 12 210 62Q211 82 226 92Q196 98 184 72Q172 48 146 46Z" fill="#4b9639" />
      <path
        d="M176 12l14-6-1 16ZM196 30l15-1-6 14ZM206 54l14 4-9 10Z"
        fill="#7cc862"
        stroke="#7cc862"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path d={HIPS} fill="#57a845" />
      <path d="M98-1H142Q144 34 120 38T98-1Z" fill="#cfe9a6" />
      <Both>
        {arm('M96 34L90 78', '#57a845', 32)}
        <path d="M58 94Q60 78 84 78T110 94Q110 100 84 100T58 94Z" fill="#4b9639" />
        <path d="M60 98l6-10 6 10ZM76 100l6-11 6 11ZM93 99l6-10 6 10Z" fill="#fff" />
      </Both>
    </>
  ),
  elephant: (
    <>
      <path d="M164 14Q190 20 194 50" fill="none" stroke="#8aa2c2" strokeWidth={6} strokeLinecap="round" />
      <path d="M188 48h13l-5 16Z" fill="#657d9f" />
      <path d="M76-1H164Q176 26 166 52H74Q64 26 76-1Z" fill="#9db4d2" />
      <Both>
        <path d="M66 30H116V90Q116 100 106 100H74Q62 100 62 90Z" fill="#9db4d2" />
        <path d="M67 99q7-14 14 0ZM82 99q7-14 14 0ZM97 99q7-14 14 0Z" fill="#fff" />
      </Both>
      <path d="M120 44V98" stroke="#7f97b8" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  kangaroo: (
    <>
      <path d="M146 6Q196 18 206 62T234 96Q196 104 182 74Q172 50 144 44Z" fill="#b97a43" />
      <path d={HIPS} fill="#c98a52" />
      <path d="M100-1H140Q140 30 120 34T100-1Z" fill="#f0d0a6" />
      <Both>
        <ellipse cx={88} cy={42} rx={25} ry={36} transform="rotate(12 88 42)" fill="#c98a52" />
        {arm('M80 66L92 88', '#b97a43', 15)}
        <path d="M34 92Q36 80 56 82H94Q108 84 108 92T94 101H44Q34 100 34 92Z" fill="#b97a43" />
        <path d="M44 92h12M44 86h10" stroke="#8f5826" strokeWidth={3} strokeLinecap="round" />
      </Both>
    </>
  ),
  octopus: (
    <>
      <Both>
        {arm('M88 22Q70 46 48 52Q24 60 30 80Q38 92 50 82', '#8a58c8', 18)}
        {arm('M104 30Q94 60 78 74Q64 90 78 97Q88 98 92 90', '#9b6bd6', 18)}
        <g fill="#d9bff5">
          <circle cx={62} cy={46} r={3.8} />
          <circle cx={45} cy={54} r={3.8} />
          <circle cx={31} cy={66} r={3.8} />
          <circle cx={92} cy={58} r={3.8} />
          <circle cx={80} cy={72} r={3.8} />
          <circle cx={71} cy={86} r={3.8} />
        </g>
      </Both>
      {arm('M120 30Q116 56 124 72Q130 92 118 94', '#8a58c8', 18)}
      <path d="M76-1H164Q166 36 120 42T76-1Z" fill="#9b6bd6" />
      <circle cx={100} cy={14} r={5} fill="#b891ea" />
      <circle cx={142} cy={20} r={6} fill="#b891ea" />
    </>
  ),
  dinosaur: (
    <>
      <path d="M94 4Q44 8 34 54Q30 76 12 86Q44 98 58 70Q68 46 98 44Z" fill="#359583" />
      <path
        d="M64 10L54-1L50 18ZM44 28L30 22L33 42ZM32 56L17 54L26 70Z"
        fill="#ee7f45"
        stroke="#ee7f45"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path d={HIPS} fill="#3fae9a" />
      <path d="M98-1H142Q144 30 120 34T98-1Z" fill="#ffe3a8" />
      <Both>
        <path d="M74 20Q72 54 76 84H110Q116 54 118 30Z" fill="#3fae9a" />
        <path d="M64 94Q66 80 90 80T116 94Q116 101 90 101T64 94Z" fill="#359583" />
        <path d="M67 99q7-13 14 0ZM83 101q7-13 14 0ZM99 99q7-13 14 0Z" fill="#fff6dc" />
      </Both>
    </>
  ),
  butterfly: (
    <>
      <Both>
        {arm('M104 40L98 82', '#6b4fa0', 9)}
        <path d="M74 92Q76 80 92 80H104V98H80Q74 98 74 92Z" fill="#f0679f" />
        <path d="M74 97H106" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      </Both>
      <path d="M76-1H164Q162 46 120 60Q78 46 76-1Z" fill="#6b4fa0" />
      <path d="M78 12Q120 24 162 12M86 32Q120 46 154 32" fill="none" stroke="#ffd34e" strokeWidth={9} />
    </>
  ),
  unicorn: (
    <>
      <g fill="none" strokeWidth={11} strokeLinecap="round">
        <path d="M156 10Q200 6 206 44Q208 66 222 74" stroke="#f0679f" />
        <path d="M156 18Q190 18 196 50Q198 72 210 84" stroke="#ffb13d" />
        <path d="M156 27Q180 30 186 58Q188 78 198 91" stroke="#55b7f0" />
      </g>
      <path d={HIPS} fill="#fdf9ff" />
      <Both>
        <path d="M78 20Q80 54 78 84H108Q114 54 116 34Z" fill="#fdf9ff" />
        <path d="M76 82H110L114 101H72Z" fill="#ffcb3d" stroke="#ffcb3d" strokeWidth={3} strokeLinejoin="round" />
      </Both>
      <path d="M120 40V76" stroke="#e5d8f4" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  ladybird: (
    <>
      <Both>
        {arm('M102 40L90 82', '#3f3a5c', 10)}
        <path d="M66 92Q68 78 88 78H98V99H72Q66 99 66 92Z" fill="#ffcb3d" />
        {arm('M80 22Q52 34 48 66', '#3f3a5c', 9)}
      </Both>
      <path d="M76-1H164Q166 40 120 60Q74 40 76-1Z" fill="#ef4b4b" />
      <path d="M120 0V58" stroke="#3f3a5c" strokeWidth={5} />
      <Both>
        <circle cx={98} cy={20} r={9} fill="#3f3a5c" />
      </Both>
    </>
  ),
}

const PIECES: Record<Strip, Record<Beast, ReactNode>> = { 0: HEADS, 1: MIDDLES, 2: LEGS }

/** One piece, as it lies on its page. */
export const Piece = ({ strip, beast }: { strip: Strip; beast: Beast }) => (
  <svg viewBox={`0 0 240 ${TALL[strip]}`} aria-hidden="true">
    {PIECES[strip][beast]}
  </svg>
)

/** The whole animal. */
export const MixedUp = ({ mix }: { mix: Mix }) => (
  <svg viewBox="0 0 240 330" aria-hidden="true">
    {([2, 1, 0] as const).map((strip) => (
      <g key={strip} className={`flap-part-${strip}`} transform={`translate(0 ${ABOVE[strip]})`}>
        {PIECES[strip][mix[strip]]}
      </g>
    ))}
  </svg>
)
