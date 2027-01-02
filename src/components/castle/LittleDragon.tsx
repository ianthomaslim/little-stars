/** The little dragon who has no home yet. */
export const DragonParts = () => (
  <>
    <path d="M70 80Q94 82 92 62Q91 54 85 55" fill="none" stroke="#4fb765" strokeWidth={8} strokeLinecap="round" />
    <path d="M78 55L86 42L93 56Q86 61 78 55Z" fill="#ff9f43" stroke="#ff9f43" strokeWidth={2} strokeLinejoin="round" />
    <g className="castle-wing is-left">
      <path d="M30 62Q10 60 4 42Q12 46 16 43Q18 50 24 47Q27 53 33 50Z" fill="#ffb562" />
    </g>
    <g className="castle-wing is-right">
      <path d="M70 62Q84 60 92 40Q85 45 81 42Q79 49 74 46Q72 53 67 50Z" fill="#ffb562" />
    </g>
    <path d="M50 46C70 46 77 64 75 78C74 90 64 94 50 94C36 94 26 90 25 78C23 64 30 46 50 46Z" fill="#5cc873" />
    <path d="M50 56C62 56 66 68 65 78C64 87 58 90 50 90C42 90 36 87 35 78C34 68 38 56 50 56Z" fill="#e6f7bd" />
    <path
      d="M37.5 70Q50 74 62.500 70M36.500 79Q50 83 63.500 79"
      fill="none"
      stroke="#c4e08c"
      strokeWidth={2.4}
      strokeLinecap="round"
    />
    <ellipse cx={36} cy={93} rx={10} ry={5} fill="#4fb765" />
    <ellipse cx={64} cy={93} rx={10} ry={5} fill="#4fb765" />
    <path d="M30 66Q24 70 27 77M70 66Q76 70 73 77" fill="none" stroke="#4fb765" strokeWidth={7} strokeLinecap="round" />
    <path
      d="M33 16Q26 10 27 1Q36 4 40 12ZM67 16Q74 10 73 1Q64 4 60 12Z"
      fill="#fff0c9"
      stroke="#e8cf92"
      strokeWidth={1}
    />
    <path d="M44 9L50 -1L56 9Z" fill="#ff9f43" stroke="#ff9f43" strokeWidth={2} strokeLinejoin="round" />
    <path d="M50 7C68 7 79 18 79 31C79 46 66 54 50 54C34 54 21 46 21 31C21 18 32 7 50 7Z" fill="#6bd483" />
    <ellipse cx={50} cy={41} rx={20} ry={11.5} fill="#a9ecae" />
    <ellipse cx={43.5} cy={37.5} rx={1.7} ry={2.2} fill="#2f8f49" />
    <ellipse cx={56.5} cy={37.5} rx={1.7} ry={2.2} fill="#2f8f49" />
    <path d="M42 43.500Q50 50 58 43.500" fill="none" stroke="#256b38" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M45.500 45.700L47.500 49L49 46.800Z" fill="#fff" />
    <ellipse cx={37} cy={26} rx={5.2} ry={6.4} fill="#26304a" />
    <ellipse cx={63} cy={26} rx={5.2} ry={6.4} fill="#26304a" />
    <circle cx={38.8} cy={23.6} r={1.9} fill="#fff" />
    <circle cx={64.8} cy={23.6} r={1.9} fill="#fff" />
    <ellipse cx={28.5} cy={36} rx={4.6} ry={3} fill="#ff9db0" opacity={0.75} />
    <ellipse cx={71.5} cy={36} rx={4.6} ry={3} fill="#ff9db0" opacity={0.75} />
  </>
)

export const LittleDragon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 -4 100 104" className={`castle-dragon ${className}`} aria-hidden="true">
    <DragonParts />
  </svg>
)
