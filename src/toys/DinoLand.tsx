/** Where the dinosaurs live: a volcano that only smokes, hills, ferns and palm trees. */
export function DinoLand({ lake }: { lake?: boolean }) {
  return (
    <div className="dino-land" aria-hidden="true">
      <i className="dino-sun" />
      <svg className="dino-volcano" viewBox="0 0 200 130">
        <g className="dino-smoke" fill="#fff" opacity={0.85}>
          <circle cx={103} cy={25} r={7} />
          <circle cx={111} cy={17} r={9} />
          <circle cx={124} cy={11} r={10.5} />
          <circle cx={140} cy={9} r={8} />
          <circle cx={152} cy={11} r={5} />
        </g>
        <path d="M0 130Q62 108 82 34H120Q140 108 200 130Z" fill="#a98bb0" />
        <path d="M82 34H120Q124 50 129 62Q118 54 113 68Q105 48 99 66Q91 52 75 62Q80 48 82 34Z" fill="#f0845a" />
      </svg>
      <svg className="dino-hills" viewBox="0 0 400 100" preserveAspectRatio="none">
        <path d="M0 30C50 4 110 8 170 26S300 34 400 10V100H0Z" fill="#a8d88c" />
        <path d="M0 60C70 40 140 44 210 58S340 62 400 46V100H0Z" fill="#8ecb74" />
      </svg>
      {lake && (
        <svg className="dino-lake" viewBox="0 0 200 50" preserveAspectRatio="none">
          <ellipse cx={100} cy={25} rx={98} ry={23} fill="#7cc6ea" />
          <path d="M40 20H78M110 32H150M88 14H116" stroke="#c9ecfa" strokeWidth={3} strokeLinecap="round" />
        </svg>
      )}
      <Palm className="dino-palm is-left" />
      <Palm className="dino-palm is-right" />
      <Fern className="dino-fern is-left" />
      <Fern className="dino-fern is-right" />
    </div>
  )
}

const Palm = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 120 180">
    <path d="M52 180Q62 110 56 52L68 52Q76 112 74 180Z" fill="#a97a4c" />
    <path d="M56 84L70 82M58 104L72 102M58 124L74 122M56 146L74 144" stroke="#7f5630" strokeWidth={3} />
    <g fill="#4ea85a">
      <path d="M62 54Q32 18 4 42Q34 36 62 54Z" />
      <path d="M62 54Q38 46 12 82Q40 62 62 54Z" />
      <path d="M62 54Q92 18 118 42Q90 36 62 54Z" />
      <path d="M62 54Q88 46 112 82Q84 62 62 54Z" />
      <path d="M62 54Q48 12 66 2Q76 26 62 54Z" />
    </g>
    <circle cx={56} cy={58} r={6} fill="#8a5a34" />
    <circle cx={69} cy={59} r={6} fill="#8a5a34" />
  </svg>
)

const Fern = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 120 80">
    <g fill="none" stroke="#3c9150" strokeWidth={5} strokeLinecap="round">
      <path d="M60 80Q56 30 22 14M60 80Q62 24 64 6M60 80Q66 34 100 16M60 80Q44 52 6 50M60 80Q78 54 114 52" />
    </g>
    <g fill="#57b765">
      <path d="M22 14Q20 32 38 34Q36 18 22 14ZM64 6Q50 18 62 34Q76 20 64 6ZM100 16Q102 34 84 36Q86 20 100 16ZM6 50Q18 66 34 58Q22 48 6 50ZM114 52Q102 68 88 60Q98 50 114 52Z" />
    </g>
  </svg>
)

/** A piece of meat on the bone, a branch full of leaves, and a fish. */
export function FoodArt({ food }: { food: 'leaves' | 'meat' | 'fish' }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      {food === 'leaves' && (
        <>
          <path d="M8 52Q30 40 50 10" stroke="#8a5a34" strokeWidth={4} strokeLinecap="round" fill="none" />
          <path
            d="M50 10Q34 8 32 24Q48 26 50 10ZM40 26Q24 18 18 34Q34 42 40 26ZM38 28Q54 24 56 40Q42 46 38 28ZM26 40Q8 30 5 44Q16 54 26 40ZM26 42Q42 42 40 56Q26 58 26 42Z"
            fill="#55b95f"
            stroke="#35883f"
            strokeWidth={1.6}
          />
        </>
      )}
      {food === 'meat' && (
        <>
          <path d="M36 40L50 53" stroke="#fdf3dc" strokeWidth={8} strokeLinecap="round" />
          <circle cx={54} cy={50} r={4.6} fill="#fdf3dc" />
          <circle cx={48} cy={56} r={4.6} fill="#fdf3dc" />
          <path d="M8 24Q8 6 27 6Q45 8 46 25Q46 44 30 45Q10 44 8 24Z" fill="#b6523c" />
          <path d="M14 22Q15 12 26 12" stroke="#e48a70" strokeWidth={5} strokeLinecap="round" fill="none" />
        </>
      )}
      {food === 'fish' && (
        <>
          <path d="M40 30L57 16Q52 30 57 44Z" fill="#3f8fc6" />
          <path d="M3 31Q16 11 34 18Q43 23 45 30Q42 39 33 43Q16 49 3 31Z" fill="#5fb0e4" />
          <path d="M22 17Q30 6 38 14L34 20ZM24 44Q30 52 35 45L33 42Z" fill="#3f8fc6" />
          <circle cx={14} cy={28} r={4} fill="#fff" />
          <circle cx={13.4} cy={28} r={2.3} fill="#2b2a4c" />
          <path d="M24 24Q29 31 24 38M31 25Q35 31 31 37" stroke="#3f8fc6" strokeWidth={2} fill="none" />
        </>
      )}
    </svg>
  )
}

/** A heap of sand with a shovel in it. */
export function MoundArt() {
  return (
    <svg viewBox="0 0 100 74" aria-hidden="true">
      <path d="M62 6L72 2L78 12L70 17L58 48L50 45Z" fill="#a9744f" />
      <path d="M44 42L62 49Q58 66 46 64Q36 58 44 42Z" fill="#9fb0c3" />
      <path d="M2 72Q14 44 36 40Q52 32 68 44Q90 50 98 72Z" fill="#efcf8f" />
      <path d="M16 66Q34 50 54 52Q40 58 34 66M62 54Q76 58 82 68" stroke="#d3a65b" strokeWidth={3} fill="none" />
      <path d="M22 58l10 -7" stroke="#a88b5f" strokeWidth={8} strokeLinecap="round" />
      <path
        d="M22 58l10 -7M20.500 55.500h0.010M24 61h0.010M30 48.500h0.010M34 53h0.010"
        stroke="#f9f0dc"
        strokeWidth={5.4}
        strokeLinecap="round"
      />
    </svg>
  )
}
