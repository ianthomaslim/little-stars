/** The small things of Round the World: the plane from above, the camera, the album. */

/** From above, and its nose points up. */
export const PlaneArt = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 30L96 62Q98 70 90 69L50 58L10 69Q2 70 4 62Z" fill="#ef5350" />
    <path d="M50 30L96 62Q98 70 90 69L50 58Z" fill="#d53f3d" />
    <path d="M50 74L68 88Q70 94 64 93L50 89L36 93Q30 94 32 88Z" fill="#ef5350" />
    <path d="M50 4Q62 14 61 40L57 84Q50 98 43 84L39 40Q38 14 50 4Z" fill="#fff" stroke="#d6dbe8" strokeWidth={2} />
    <path d="M42 26Q50 14 58 26Q50 31 42 26Z" fill="#4db6e8" />
    <path
      d="M50 38l3.300 6.700 7.400 1.100-5.400 5.200 1.300 7.400L50 54.900l-6.600 3.500 1.300-7.400-5.400-5.200 7.400-1.100Z"
      fill="#ffc928"
    />
  </svg>
)
export const CameraArt = () => (
  <svg viewBox="0 0 100 80" aria-hidden="true">
    <path d="M32 14L38 4H62L68 14Z" fill="#3c3f63" />
    <rect x={4} y={13} width={92} height={63} rx={13} fill="#4d5180" />
    <rect x={4} y={30} width={92} height={22} fill="#ef5350" />
    <circle cx={50} cy={44} r={23} fill="#fff" />
    <circle cx={50} cy={44} r={17} fill="#2b2a4c" />
    <circle cx={50} cy={44} r={11} fill="#4db6e8" />
    <path d="M43 41Q45 35 51 35" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
    <circle cx={82} cy={22} r={4.5} fill="#ffd54a" />
  </svg>
)
export const AlbumArt = () => (
  <svg viewBox="0 0 100 80" aria-hidden="true">
    <rect x={6} y={4} width={88} height={72} rx={9} fill="#c2410c" />
    <rect x={14} y={4} width={8} height={72} fill="#9a3412" />
    <g transform="rotate(-6 58 42)">
      <rect x={33} y={17} width={50} height={46} rx={4} fill="#fff" />
      <rect x={38} y={22} width={40} height={29} rx={2} fill="#9bdcf7" />
      <path d="M38 51L52 35L62 45L68 39L78 51Z" fill="#6dbb5a" />
      <circle cx={70} cy={30} r={4} fill="#ffd54a" />
    </g>
  </svg>
)
export const GlobeIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx={50} cy={50} r={43} fill="#4aa8e8" />
    <path
      d="M22 30Q36 14 52 22Q58 34 44 40Q42 52 30 50Q16 46 22 30ZM58 44Q76 34 88 48Q86 72 70 80Q58 72 62 60Q52 54 58 44ZM34 64Q46 60 48 72Q44 84 36 82Q28 74 34 64Z"
      fill="#8ccf6a"
    />
    <path d="M24 26Q34 14 46 13" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
  </svg>
)
