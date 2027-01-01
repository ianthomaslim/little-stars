/** Houses, food, music and places, each in a square of 100, as they are known from the islands. */
import type { HartaId } from '../../data/nusantara'

/** The house of the Minangkabau: a roof like the horns of a buffalo. */
function Gadang() {
  return (
    <g strokeLinejoin="round">
      <path d="M18 78v14M32 78v14M68 78v14M82 78v14" stroke="#6d4a30" strokeWidth={4} strokeLinecap="round" />
      <path d="M12 54h76v24H12Z" fill="#b8392b" />
      <path d="M12 60h76M12 72h76" stroke="#f2b632" strokeWidth={2.4} strokeDasharray="3 3" />
      <path d="M18 62h9v9h-9ZM31 62h9v9h-9ZM60 62h9v9h-9ZM73 62h9v9h-9Z" fill="#4a2a18" stroke="#f2b632" />
      <path d="M2 14Q18 46 50 40 82 46 98 14L90 56H10Z" fill="#54402f" />
      <path d="M20 8Q30 40 50 36 70 40 80 8L76 50H24Z" fill="#6b5340" />
      <path d="M12 42q38 12 76 0M25 36q25 9 50 0" stroke="#8a6f58" strokeWidth={2} fill="none" />
      <path d="M36 30q14 24 28 0l2 24H34Z" fill="#54402f" />
      <path d="M40 54h20v24H40Z" fill="#8f2a20" />
      <path d="M50 42l11 12H39Z" fill="#f2b632" />
      <path d="M45 62h10v16H45Z" fill="#4a2a18" />
      <path d="M43 78h14l4 15H39Z" fill="#a87346" />
      <path d="M41.500 83h17M40 88h20" stroke="#6d4a30" strokeWidth={1.8} />
      <path d="M2 14l-.5-5M98 14l.5-5M20 8V3M80 8V3" stroke="#f2b632" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  )
}

/** Beef that has simmered in coconut milk until it is dark, on a banana leaf. */
function Rendang() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={50} cy={70} rx={46} ry={21} fill="#fff" />
      <ellipse cx={50} cy={68} rx={46} ry={20} fill="#eef2f6" />
      <path d="M10 64q16-20 42-16 28-6 40 12-6 20-38 22-36 0-44-18Z" fill="#4f9d4c" />
      <path d="M12 64q38-12 78-3M30 52l6 9M48 48l4 11M68 49l-2 10" stroke="#76bd6b" strokeWidth={2} fill="none" />
      <path d="M22 62q-2-16 14-18 14 0 15 13-1 13-15 14-12 0-14-9Z" fill="#6a3418" />
      <path d="M48 64q-2-17 14-19 16 1 16 15-2 13-16 14-12-1-14-10Z" fill="#5b2b13" />
      <path d="M34 50q-1-18 15-19 15 0 16 14-1 13-15 14-13 0-16-9Z" fill="#7b4020" />
      <path d="M40 42q3-7 10-6M27 56q2-6 8-7M54 57q2-6 8-7" stroke="#b0703c" strokeWidth={3.4} fill="none" />
      <circle cx={56} cy={46} r={1.8} fill="#c98a4e" />
      <circle cx={42} cy={63} r={1.8} fill="#c98a4e" />
      <circle cx={68} cy={64} r={1.8} fill="#c98a4e" />
      <path d="M70 46q8-10 18-8-2 9-15 12Z" fill="#e23c2e" />
      <path d="M87 38l4-4" stroke="#3f8a3c" strokeWidth={3.4} />
      <path d="M36 24q-4-6 0-11M50 22q-4-7 1-13M64 25q-4-6 0-11" stroke="#cfd6dd" strokeWidth={3} fill="none" />
    </g>
  )
}

const Stupa = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5 0q-1-9 5-10 6 1 5 10Z" fill="#a8a297" />
    <path d="M-6 0H6v2H-6ZM-.9-15H.9v6H-.9Z" fill="#857f74" />
  </g>
)

/** Borobudur, one of the largest temples in the world, in the morning. */
function Borobudur() {
  return (
    <g>
      <circle cx={50} cy={44} r={27} fill="#ffdf9a" />
      <path d="M0 84Q16 52 34 72 50 56 70 72 84 56 100 84Z" fill="#8fb8a8" />
      <path d="M42 42q-1-16 8-17 9 1 8 17Z" fill="#a8a297" />
      <path d="M49 13h2v13h-2Z" fill="#857f74" />
      <path d="M40 42h20v3H40Z" fill="#857f74" />
      <path d="M30 45h40v8H30Z" fill="#9c968a" />
      {[34, 42, 58, 66].map((x) => (
        <Stupa key={x} x={x} y={45} s={0.62} />
      ))}
      <path d="M21 53h58v9H21Z" fill="#8f897d" />
      {[25, 34, 43, 57, 66, 75].map((x) => (
        <Stupa key={x} x={x} y={53} s={0.68} />
      ))}
      <path d="M12 62h76v11H12Z" fill="#a09a8d" />
      <path d="M4 73h92v13H4Z" fill="#8b8579" />
      <path
        d="M16 65h5v6h-5ZM26 65h5v6h-5ZM36 65h5v6h-5ZM59 65h5v6h-5ZM69 65h5v6h-5ZM79 65h5v6h-5ZM10 76h6v8h-6ZM22 76h6v8h-6ZM34 76h6v8h-6ZM60 76h6v8h-6ZM72 76h6v8h-6ZM84 76h6v8h-6Z"
        fill="#6f6a60"
      />
      <path d="M45 53h10v33H45Z" fill="#b9b3a6" />
      <path d="M45 58h10M45 63h10M45 68h10M45 73h10M45 78h10M45 83h10" stroke="#8b8579" strokeWidth={1.6} />
      <path d="M0 86h100v8H0Z" fill="#6fae5d" />
    </g>
  )
}

/** The monument in Jakarta, with its golden flame. */
function Monas() {
  return (
    <g strokeLinejoin="round">
      <path d="M2 90V62h10V50h11v40ZM98 90V58H87V46H76v44Z" fill="#b9d3e6" />
      <path d="M6 68h3M6 75h3M16 56h3M16 64h3M81 52h3M81 60h3M91 65h3M91 73h3" stroke="#fff" strokeWidth={3} />
      <path d="M46 26h8l4 40H42Z" fill="#f3f4f2" />
      <path d="M50 26h4l4 40h-8Z" fill="#d9dddc" />
      <path d="M43 21h14l-2 6H45Z" fill="#e2e5e4" />
      <path d="M50 2q9 8 6 15-2 4-6 4t-6-4q-2-6 6-15Z" fill="#f6b821" />
      <path d="M50 9q4 4 2.500 8-3 3-5 0Q46 13 50 9Z" fill="#ffe07a" />
      <path d="M22 62q4 12 20 13h16q16-1 20-13-14 5-28 5t-28-5Z" fill="#e6e9e7" />
      <path d="M36 75h28v8H36Z" fill="#cfd4d2" />
      <path d="M26 83h48v8H26Z" fill="#e2e5e4" />
      <path d="M0 91h100v5H0Z" fill="#6fae5d" />
      <circle cx={17} cy={86} r={6} fill="#4f9d4c" />
      <circle cx={84} cy={86} r={6} fill="#4f9d4c" />
    </g>
  )
}

/** Bamboo that sounds when it is shaken. */
function Angklung() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 20h72M12 84h76" stroke="#9a6a2c" strokeWidth={6} />
      <path d="M18 12v76M50 26v60M82 32v56" stroke="#b98238" strokeWidth={4.6} />
      <path d="M25 24h11v46l-3 8h-5l-3-8ZM57 36h10v36l-3 6h-4l-3-6Z" fill="#e0b04f" />
      <path d="M38 40h7v32l-2 6h-3l-2-6ZM70 50h7v22l-2 6h-3l-2-6Z" fill="#edc873" />
      <path d="M25 48h11M57 54h10" stroke="#b98238" strokeWidth={2.6} />
      <path d="M28.500 26v14M60 38v10" stroke="#f8e2a8" strokeWidth={2.6} />
      <path d="M16 84h72" stroke="#c98f3e" strokeWidth={9} />
      <path d="M18 12l-5-6M18 12l5-6M18 12V4" stroke="#e2533f" strokeWidth={3} />
      <path d="M88 26q5 3 5 9M91 18q9 5 9 15M10 60q-5-4-5-10" stroke="#f08a3c" strokeWidth={2.8} fill="none" />
    </g>
  )
}

/** A temple at the edge of a mountain lake in Bali. */
function Pura() {
  const roofs = [0, 1, 2, 3, 4, 5, 6]
  return (
    <g strokeLinejoin="round">
      <path d="M0 66Q16 34 34 52 54 22 76 50 88 40 100 56v20H0Z" fill="#9cc3b6" />
      <path d="M0 74h100v20q-50 6-100 0Z" fill="#7fc4dd" />
      <path d="M8 82h20M70 80h22M12 89h26M58 88h30" stroke="#c4e7f2" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M22 72h56l6 9H16Z" fill="#8a8377" />
      <path d="M30 66h40v7H30Z" fill="#b5651d" />
      {roofs.map((i) => {
        const [wide, y] = [33 - i * 4, 62 - i * 8]
        return (
          <g key={i}>
            <path d={`M${50 - wide * 0.45} ${y - 1}h${wide * 0.9}v6h${-wide * 0.9}Z`} fill="#c98b3c" />
            <path
              d={`M${50 - wide} ${y}Q${50 - wide * 0.4} ${y - 2} ${50 - wide * 0.32} ${y - 7}h${wide * 0.64}Q${50 + wide * 0.4} ${y - 2} ${50 + wide} ${y}Z`}
              fill={i % 2 ? '#4a4038' : '#5a4e44'}
            />
          </g>
        )
      })}
      <path d="M50 1v6" stroke="#f2b632" strokeWidth={3} strokeLinecap="round" />
      <path d="M46 66h8v7h-8Z" fill="#4a2a18" />
      <path d="M12 72q-4-10 2-18 7 8 4 18ZM88 72q-5-9 0-16 6 7 4 16Z" fill="#4f9d4c" />
    </g>
  )
}

const Dancer = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round">
    <path d="M-7 4Q-15-6-11-18M7 4Q15-6 11-18" stroke="#a9683f" strokeWidth={5} fill="none" />
    <path d="M-9 3h18l3 15h-24Z" fill="#a9683f" />
    <path d="M-10 9h20l3 11h-26Z" fill="#fff" />
    <path d="M-10 9h5v5h-5ZM0 9h5v5H0ZM-5.500 14h5v6h-5ZM5 14h6v6H5ZM-12 14h1v6h-1Z" fill="#2c2c33" />
    <circle cy={-6} r={8} fill="#b87547" />
    <path d="M-8-6q-1-9 8-9t8 9q-8-5-16 0Z" fill="#2b1d14" />
    <circle cx={8} cy={-9} r={2.8} fill="#e23c2e" />
    <circle cx={-2.8} cy={-5} r={1.1} fill="#2b1d14" />
    <circle cx={2.8} cy={-5} r={1.1} fill="#2b1d14" />
    <ellipse cy={-1.3} rx={2} ry={1.7} fill="#7c2f22" />
  </g>
)

/** Many voices and no instrument: the kecak dance, round a fire in the evening. */
function Kecak() {
  return (
    <g>
      <path d="M10 6h80q6 0 6 6v76q0 6-6 6H10q-6 0-6-6V12q0-6 6-6Z" fill="#3b3470" />
      <circle cx={78} cy={18} r={6} fill="#ffe9a8" />
      <ellipse cx={50} cy={74} rx={44} ry={18} fill="#6b5390" />
      <Dancer x={30} y={40} s={0.84} />
      <Dancer x={52} y={35} s={0.84} />
      <Dancer x={72} y={42} s={0.84} />
      <path d="M50 50q11 9 6 18H44q-5-9 6-18Z" fill="#f2782a" />
      <path d="M50 57q6 6 3 11h-6q-3-5 3-11Z" fill="#ffd34d" />
      <path d="M42 70l16-3M42 67l16 3" stroke="#8a5a34" strokeWidth={3} strokeLinecap="round" />
      <Dancer x={19} y={70} />
      <Dancer x={81} y={70} />
      <Dancer x={50} y={79} s={0.9} />
    </g>
  )
}

/** One long house for many families, on high stilts. */
function Betang() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 88q50-8 100 0v8H0Z" fill="#6fae5d" />
      <path d="M14 62v28M27 62v28M40 62v28M60 62v28M73 62v28M86 62v28" stroke="#6d4a30" strokeWidth={4} />
      <path d="M8 44h84v20H8Z" fill="#a8713f" />
      <path d="M8 50h84M8 57h84" stroke="#8a5a30" strokeWidth={1.6} />
      <path d="M15 47h9v10h-9ZM31 47h9v10h-9ZM60 47h9v10h-9ZM76 47h9v10h-9Z" fill="#4a2f1c" />
      <path d="M45 46h10v18H45Z" fill="#4a2f1c" />
      <path d="M12 24h76l10 21H2Z" fill="#7d5b3c" />
      <path d="M10 31h80M6 38h88" stroke="#98765a" strokeWidth={2} />
      <path d="M12 24L6 12M12 24L18 12M88 24l6-12M88 24l-6-12" stroke="#e2a73b" strokeWidth={4} />
      <path d="M50 24q-7-4-4-11 4-4 4-9 0 5 4 9 3 7-4 11Z" fill="#e2a73b" />
      <path d="M2 62h96v4H2Z" fill="#8a5a30" />
      <path d="M46 66l-7 25M54 66l-7 25" stroke="#d9a866" strokeWidth={3} />
      <path d="M44 72h8M42 79h8M40 86h8" stroke="#d9a866" strokeWidth={2.6} />
    </g>
  )
}

/** The floating market: every stall is a boat. */
function Pasar() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 34Q20 22 40 32t60-4v26H0Z" fill="#8cc78a" />
      <path d="M12 30q-2-12 8-16M12 30Q4 22-2 24M12 30q8-8 16-4" stroke="#4f9d4c" strokeWidth={4} fill="none" />
      <path d="M0 46h100v46q-50 6-100 0Z" fill="#7cc6de" />
      <path d="M6 54h16M76 52h18M4 86h22M70 88h24" stroke="#c4e7f2" strokeWidth={2.6} />
      <path d="M45 34q-12 3-14 30h32q1-26-10-30Z" fill="#e0526a" />
      <path d="M38 46q-8 8-4 16M58 44q10 6 8 16" stroke="#d99a6c" strokeWidth={5.4} fill="none" />
      <circle cx={49} cy={29} r={8.6} fill="#d99a6c" />
      <path d="M26 27Q36 9 49 8q14 1 24 19-24-7-47 0Z" fill="#e8c77a" />
      <path d="M49 8v15M37 14l-3 11M61 14l4 11" stroke="#c79c48" strokeWidth={1.8} />
      <circle cx={46} cy={30} r={1.2} fill="#2b1d14" />
      <circle cx={53} cy={30} r={1.2} fill="#2b1d14" />
      <path d="M46.500 33.500q3 2 6 0" stroke="#8d4a2b" strokeWidth={1.6} fill="none" />
      <circle cx={16} cy={61} r={6} fill="#f08a24" />
      <circle cx={27} cy={60} r={6} fill="#f08a24" />
      <circle cx={21} cy={53} r={6} fill="#ffa63d" />
      <path d="M70 62q0-10 9-10t9 10Z" fill="#4f9d4c" />
      <path d="M68 56q2-9 9-7M88 57q3-7-3-10" stroke="#f6c62f" strokeWidth={4.4} fill="none" />
      <path d="M2 60h96q-6 18-20 19H22Q8 78 2 60Z" fill="#8f5a2e" />
      <path d="M6 66h88" stroke="#b67a45" strokeWidth={2.6} />
    </g>
  )
}

/** The house of the Toraja: a roof like a great boat. */
function Tongkonan() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 90q50-6 100 0v6H0Z" fill="#6fae5d" />
      <path d="M32 66v25M44 66v25M56 66v25M68 66v25" stroke="#6d4a30" strokeWidth={4.6} />
      <path d="M28 42h44l-3 26H31Z" fill="#a5342a" />
      <path d="M29 50h42M30 59h40" stroke="#f2b632" strokeWidth={2} />
      <path d="M35 46l2-2 2 2-2 2ZM61 46l2-2 2 2-2 2ZM35 55l2-2 2 2-2 2ZM61 55l2-2 2 2-2 2Z" fill="#fff" />
      <path d="M44 44h12v24H44Z" fill="#2f2420" />
      <path d="M46 48h8v11h-8Z" fill="#f2b632" />
      <path d="M48 50h4v9h-4Z" fill="#5b2b13" />
      <path d="M1 8Q22 30 50 29 78 30 99 8 92 44 72 46H28Q8 44 1 8Z" fill="#8a5a38" />
      <path d="M1 8Q22 30 50 29 78 30 99 8 80 38 50 37 20 38 1 8Z" fill="#6b4329" />
      <path d="M17 32q33 14 66 0" stroke="#b07d52" strokeWidth={2.4} fill="none" />
      <path d="M8 26v64M92 26v64" stroke="#8a5a38" strokeWidth={3.4} />
      <path d="M42 72q8 9 16 0M42 80q8 9 16 0" stroke="#e9dfcc" strokeWidth={3.4} fill="none" />
    </g>
  )
}

/** A ship with seven sails, built by hand on the beach. */
function Pinisi() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M36 70V8M62 70V14" stroke="#7a4a22" strokeWidth={3.4} />
      <path d="M36 14L4 66M36 24L16 66M4 66l6 6" stroke="#9a7a58" strokeWidth={1.6} />
      <path d="M31 22Q20 44 5 62q12-1 20-5Z" fill="#fff" stroke="#d9cfbc" />
      <path d="M33 30Q28 48 19 61q9 0 14-4Z" fill="#f7f0e0" stroke="#d9cfbc" />
      <path d="M38 24q14 4 20 12l1 24H38Z" fill="#fff" stroke="#d9cfbc" />
      <path d="M38 9l15 15-15-2Z" fill="#e2533f" />
      <path d="M64 30q16 4 24 14l2 16H64Z" fill="#fff" stroke="#d9cfbc" />
      <path d="M64 15l14 14-14-2Z" fill="#e2533f" />
      <path d="M2 64q8 5 20 5h66l8-4q-2 20-16 22H28Q12 84 2 64Z" fill="#8a4a22" />
      <path d="M12 74h76" stroke="#f4ead2" strokeWidth={3} />
      <path d="M74 62h14v7H74Z" fill="#b0703c" />
      <path d="M0 86q12-5 25 0t25 0 25 0 25 0v9H0Z" fill="#58b3d6" />
      <path d="M10 91q8-3 16 0M58 91q8-3 16 0" stroke="#bfe6f2" strokeWidth={2.2} fill="none" />
    </g>
  )
}

/** Three lakes on one mountain, each in its own colour. */
function Kelimutu() {
  return (
    <g strokeLinejoin="round">
      <path d="M6 4h88q4 0 4 4v84q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z" fill="#bfe3f0" />
      <circle cx={80} cy={17} r={7} fill="#ffdc6b" />
      <path d="M10 22q6-7 13-2 7-2 9 4H10ZM50 14q6-6 12-1 6-1 8 4H50Z" fill="#fff" />
      <path d="M2 46Q20 24 38 38 58 18 76 36 88 30 98 42v50q0 4-4 4H6q-4 0-4-4Z" fill="#a89078" />
      <path d="M2 58Q30 40 52 52 76 40 98 54v38q0 4-4 4H6q-4 0-4-4Z" fill="#8f7862" />
      <ellipse cx={27} cy={52} rx={20} ry={9} fill="#6e5a48" />
      <ellipse cx={27} cy={54} rx={16.5} ry={6.5} fill="#38c5c0" />
      <ellipse cx={72} cy={54} rx={20} ry={9.5} fill="#6e5a48" />
      <ellipse cx={72} cy={56} rx={16.5} ry={7} fill="#2f7d4f" />
      <ellipse cx={48} cy={78} rx={28} ry={12} fill="#6e5a48" />
      <ellipse cx={48} cy={80.5} rx={23.5} ry={9} fill="#8a3b2a" />
      <path
        d="M17 53h9M62 55h10M36 79h14M52 83h8"
        stroke="#fff"
        strokeWidth={2.4}
        opacity={0.6}
        strokeLinecap="round"
      />
      <path d="M85 84l4-9 4 9ZM78 89l4-8 4 8ZM8 76l4-9 4 9Z" fill="#4f9d4c" />
    </g>
  )
}

/** A harp in a bowl of palm leaf. */
function Sasando() {
  const folds = [-64, -48, -32, -16, 0, 16, 32, 48, 64]
  return (
    <g strokeLinecap="round" strokeLinejoin="round" transform="translate(12 10) scale(0.76 0.88)">
      {folds.map((turn) => (
        <path
          key={turn}
          d="M50 88Q36 50 41 14l9-8 9 8Q64 50 50 88Z"
          fill={turn % 32 ? '#e0bd6d' : '#edd190'}
          stroke="#c29a45"
          strokeWidth={1.2}
          transform={`rotate(${turn * 0.9} 50 88)`}
        />
      ))}
      <path d="M43 10h14v78H43Z" fill="#a86a2c" />
      <path d="M43 10h5v78h-5Z" fill="#c98a42" />
      <path d="M41 8h18v6H41ZM41 82h18v8H41Z" fill="#6d4220" />
      <path d="M46 16v64M50 16v64M54 16v64" stroke="#fdf6df" strokeWidth={1.3} />
      <path d="M45 30h3M49 42h3M53 34h3M45 54h3M49 64h3M53 56h3" stroke="#4a2a18" strokeWidth={2.6} />
    </g>
  )
}

const Clove = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M-2.500-2h5L1.500 14h-3Z" fill="#6a3a1e" />
    <path d="M-5-4l3 3h4l3-3-1 5h-8Z" fill="#7d4727" />
    <circle cy={-5} r={3.6} fill="#9a5f36" />
  </g>
)

/** Cloves: the buds of a flower, fresh on their branch and dried. */
function Cengkih() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M50 74Q48 50 50 34M50 52l-14-10M50 52l14-10M50 40l-6-14M50 40l7-14"
        stroke="#5f8f3a"
        strokeWidth={3.4}
        fill="none"
      />
      <path d="M50 60Q20 66 8 46q22-10 42 14ZM50 60q30 6 42-14-22-10-42 14Z" fill="#3f8f45" />
      <path d="M50 60Q28 52 14 48M50 60q22-8 36-12" stroke="#7cc06f" strokeWidth={1.8} fill="none" />
      {[
        [36, 38, -40],
        [64, 38, 40],
        [43, 22, -18],
        [58, 22, 18],
        [50, 30, 0],
      ].map(([x, y, turn]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path d="M-3.500 6L-5-5H5L3.500 6Q0 9-3.500 6Z" fill="#e0526a" />
          <circle cy={-8} r={5.6} fill="#ffb7a8" />
          <path d="M-5-5l-2-4 4 1ZM5-5l2-4-4 1Z" fill="#c43a52" />
        </g>
      ))}
      <Clove x={30} y={76} turn={-62} />
      <Clove x={50} y={80} turn={8} />
      <Clove x={70} y={77} turn={60} />
    </g>
  )
}

/** Nutmeg: a yellow fruit, and in it the red lace round the nut. */
function Pala() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M52 18Q56 6 68 4" stroke="#7a5a34" strokeWidth={4} fill="none" />
      <path d="M58 12Q74-2 94 10 80 26 58 12Z" fill="#4f9d4c" />
      <path d="M60 12q16-2 30-2" stroke="#86c77c" strokeWidth={1.8} fill="none" />
      <path d="M50 16Q18 16 14 50q2 36 36 42 34-6 36-42-4-34-36-34Z" fill="#f2c04a" />
      <path d="M50 24Q26 25 22 52q3 28 28 33 25-5 28-33-4-27-28-28Z" fill="#fdf0c8" />
      <path d="M50 30Q33 32 31 54q3 22 19 26 16-4 19-26-2-22-19-24Z" fill="#d8322c" />
      <path
        d="M50 35q-5 5-3 11-6-4-9 1 4 4 2 9-5 1-4 7 6-1 8 4-1 5 2 9 1-6 4-6t4 6q3-4 2-9 2-5 8-4 1-6-4-7-2-5 2-9-3-5-9-1 2-6-3-11Z"
        fill="#7a4424"
      />
      <path d="M45 52q3-5 8-4" stroke="#a86a42" strokeWidth={2.6} fill="none" />
      <path d="M22 36q5-10 15-13" stroke="#fbe08f" strokeWidth={4} fill="none" />
    </g>
  )
}

/** A round house with a thick roof: in the mountains of Papua the nights are cold. */
function Honai() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 74L22 34l14 18L62 20l38 54Z" fill="#8fb3c4" />
      <path d="M62 20l-9 11 6 3 5-3 6 4 1-3ZM22 34l-5 9 5 2 6-3Z" fill="#fff" />
      <path d="M0 72h100v22H0Z" fill="#7fb95f" />
      <path d="M24 60h52v28q-26 6-52 0Z" fill="#a8713f" />
      <path d="M31 62v27M38 62v28M45 62v29M62 62v28M69 62v27" stroke="#8a5a30" strokeWidth={2} />
      <path d="M50 22Q18 24 12 62q38 12 76 0-6-38-38-40Z" fill="#d1a14f" />
      <path
        d="M50 24v42M40 26q-8 18-9 38M60 26q8 18 9 38M31 32Q20 46 18 62M69 32q11 14 13 30"
        stroke="#b07f34"
        strokeWidth={2.2}
        fill="none"
      />
      <path d="M44 24q6-8 12 0Z" fill="#8a5a30" />
      <path d="M43 68h14v21q-7 2-14 0Z" fill="#4a2f1c" />
      <path d="M56 14q-5-5 0-10 4-3 1-6" stroke="#e9eef2" strokeWidth={4} fill="none" />
      <path d="M8 88l2-8M12 88v-7M88 90l2-8M92 90v-7" stroke="#4f9d4c" strokeWidth={2.6} />
    </g>
  )
}

/** A bag knotted from the bark of trees, carried from the head. */
function Noken() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 44Q26 4 50 4t28 40" fill="none" stroke="#a5713c" strokeWidth={6} />
      <path d="M14 42q36-8 72 0 10 48-36 52Q4 90 14 42Z" fill="#c9924c" />
      <path d="M13 54q37 9 74 0l1 12q-38 9-76 0Z" fill="#d8453a" />
      <path d="M13 72q37 9 74 0-2 6-6 11-31 8-62 0-4-5-6-11Z" fill="#3f8f5a" />
      <path
        d="M20 42l10 48M32 40l10 52M44 39l10 54M56 39l8 50M68 40l6 42M80 42l2 30M80 42L70 88M68 40L58 92M56 39L46 93M44 39L36 90M32 40l-6 42M20 42l-4 30"
        stroke="#8a5a2a"
        strokeWidth={1.4}
        opacity={0.75}
      />
      <path d="M14 42q36-8 72 0-36 9-72 0Z" fill="#7d4e22" />
      <path d="M28 41q4-14 12-9 6-10 13-1 9-6 14 9-20 6-39 1Z" fill="#5fae58" />
      <circle cx={44} cy={37} r={5} fill="#f08a24" />
    </g>
  )
}

const ART: Record<HartaId, () => React.ReactNode> = {
  gadang: Gadang,
  rendang: Rendang,
  borobudur: Borobudur,
  monas: Monas,
  angklung: Angklung,
  pura: Pura,
  kecak: Kecak,
  betang: Betang,
  pasar: Pasar,
  tongkonan: Tongkonan,
  pinisi: Pinisi,
  kelimutu: Kelimutu,
  sasando: Sasando,
  cengkih: Cengkih,
  pala: Pala,
  honai: Honai,
  noken: Noken,
}

export function HartaArt({ what }: { what: HartaId }) {
  const Art = ART[what]
  return (
    <svg className="pulau-art" viewBox="0 0 100 100" aria-hidden="true">
      <Art />
    </svg>
  )
}
