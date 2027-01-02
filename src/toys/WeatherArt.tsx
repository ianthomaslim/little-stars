/** The weather she makes, painted: the clouds with their faces, the hills with a windmill and a house, and the buttons. */
import { memo } from 'react'
import type { Heat } from './weather'

export type CloudMood = 'calm' | 'falls' | 'storm'

const PUFFS =
  'M27 66C10 66 4 54 8 44 11 35 19 32 25 33 26 18 40 8 54 11 64 13 70 19 73 26 86 22 99 30 99 43 108 45 112 52 109 59 106 65 99 66 92 66Z'

/** A cloud, white or dark. Its dark side is a layer of its own, so that it can get darker little by little. */
export const CloudArt = memo(function CloudArt({ mood }: { mood: CloudMood }) {
  return (
    <svg viewBox="0 0 116 74" aria-hidden="true">
      <path d={PUFFS} fill="#b9d2ea" transform="translate(0 4)" />
      <path d={PUFFS} fill="#fff" />
      <path
        d="M27 66C10 66 4 54 8 44 12 54 24 58 36 55 52 63 76 61 88 52 97 56 105 53 109 50 112 60 104 66 92 66Z"
        fill="#d8e8f7"
      />
      <g className="weather-gloom">
        <path d={PUFFS} fill="#4c5a7e" transform="translate(0 4)" />
        <path d={PUFFS} fill="#7787ab" />
        <path
          d="M27 66C10 66 4 54 8 44 12 54 24 58 36 55 52 63 76 61 88 52 97 56 105 53 109 50 112 60 104 66 92 66Z"
          fill="#62719a"
        />
      </g>
      <g fill="none" stroke="#3c4566" strokeLinecap="round">
        {mood === 'calm' ? (
          <path d="M38 41q5 5 10 0M64 41q5 5 10 0" strokeWidth={3.2} />
        ) : (
          <path d="M43 41h.01M69 41h.01" strokeWidth={7.4} />
        )}
        {mood === 'storm' ? (
          <>
            <path d="M36 32l11 4M76 32l-11 4" strokeWidth={3} />
            <ellipse cx={56} cy={53} rx={4.4} ry={5} fill="#3c4566" strokeWidth={1} />
          </>
        ) : (
          <path d={mood === 'calm' ? 'M52 50q4 3.500 8 0' : 'M49 49q7 8 14 0'} strokeWidth={2.8} />
        )}
      </g>
      <ellipse cx={33} cy={49} rx={5} ry={3.4} fill="#ff9fb6" opacity={0.6} />
      <ellipse cx={79} cy={49} rx={5} ry={3.4} fill="#ff9fb6" opacity={0.6} />
    </svg>
  )
})

/** The sun, and the moon for the night. */
export const OrbArt = ({ night }: { night: boolean }) =>
  night ? (
    <svg viewBox="-60 -60 120 120" aria-hidden="true">
      <circle r={56} fill="#fff6c9" opacity={0.16} />
      <circle r={36} fill="#fdf1c4" />
      <path d="M12 -34A36 36 0 1 1 -33 14 40 40 0 0 0 12 -34z" fill="#ecd993" opacity={0.55} />
      <circle cx={-15} cy={-15} r={5} fill="#e6d28a" opacity={0.7} />
      <circle cx={19} cy={19} r={4} fill="#e6d28a" opacity={0.7} />
      <g fill="none" stroke="#5a5570" strokeLinecap="round" strokeWidth={3.2}>
        <path d="M-15 2q5 4.500 10 0M7 2q5 4.500 10 0" />
        <path d="M-4 13q5 4 10 0" strokeWidth={2.6} />
      </g>
      <ellipse cx={-19} cy={10} rx={5} ry={3.4} fill="#ff9fb6" opacity={0.55} />
      <ellipse cx={22} cy={10} rx={5} ry={3.4} fill="#ff9fb6" opacity={0.55} />
    </svg>
  ) : (
    <svg viewBox="-60 -60 120 120" aria-hidden="true">
      <g className="weather-rays" stroke="#ffc531" strokeWidth={7} strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M0 -45V-54" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle r={37} fill="#ffc531" />
      <circle cx={-4} cy={-5} r={30} fill="#ffd862" />
      <path d="M-13 -3h.01M13 -3h.01" stroke="#4a3b2a" strokeWidth={8} strokeLinecap="round" />
      <path d="M-10 9q10 11 20 0" fill="none" stroke="#4a3b2a" strokeWidth={3.4} strokeLinecap="round" />
      <ellipse cx={-21} cy={7} rx={5.5} ry={3.8} fill="#ff8f6b" opacity={0.6} />
      <ellipse cx={21} cy={7} rx={5.5} ry={3.8} fill="#ff8f6b" opacity={0.6} />
    </svg>
  )

export const RainbowArt = () => (
  <svg viewBox="0 0 200 104" aria-hidden="true">
    <g fill="none" strokeWidth={6.6}>
      {['#ff6b6b', '#ffa64d', '#ffe066', '#6fd58a', '#5fb8ff', '#5f7fe8', '#a98bf5'].map((colour, i) => (
        <path
          key={colour}
          d={`M${5 + i * 6} 106A${95 - i * 6} ${95 - i * 6} 0 0 1 ${195 - i * 6} 106`}
          stroke={colour}
        />
      ))}
    </g>
  </svg>
)

const FAR = 'M0 14C10 2 22 2 33 10 44 18 54 4 66 4 80 4 88 15 100 8V60H0Z'
const NEAR = 'M0 27C14 19 30 19 46 24 62 29 80 20 100 24V60H0Z'

/** The hills. The same ones once more in white, for the snow on them. */
export const HillsArt = ({ near, snow }: { near: boolean; snow: boolean }) => (
  <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true" className={snow ? 'weather-white' : ''}>
    <path d={near ? NEAR : FAR} fill={snow ? (near ? '#fbfdff' : '#e3eefa') : near ? '#7ecb6a' : '#a5dc8b'} />
    {near && <path d="M0 40C20 33 40 40 60 38S88 34 100 38V60H0Z" fill={snow ? '#eef5fd' : '#6fbf5d'} />}
  </svg>
)

/** Its sails are turned from outside: `.weather-sails`. */
export const WindmillArt = () => (
  <svg viewBox="0 0 120 170" aria-hidden="true">
    <path d="M42 168L48 74h24l6 94Z" fill="#fdf3e3" />
    <path d="M62 74h10l6 94H64Z" fill="#ecdcc4" />
    <path d="M44 76Q60 44 76 76Z" fill="#d9584f" />
    <path d="M60 52Q72 58 76 76H62Z" fill="#b9433c" />
    <rect x={53} y={136} width={15} height={32} rx={7.5} fill="#8a5a3a" />
    <circle cx={60} cy={108} r={6.5} fill="#7cc4ee" stroke="#8a5a3a" strokeWidth={2.4} />
    <path className="weather-white" d="M42 78Q44 70 51 62 60 50 69 62 76 70 78 78 60 70 42 78Z" fill="#fff" />
    <g className="weather-sails">
      {[0, 90, 180, 270].map((turn) => (
        <g key={turn} transform={`rotate(${turn} 60 70)`}>
          <path d="M60 70V12" stroke="#8a5a3a" strokeWidth={4} strokeLinecap="round" />
          <path d="M62 54V14h15v34Z" fill="#fff" stroke="#c9b293" strokeWidth={2} strokeLinejoin="round" />
          <path d="M62 27h15M62 40h15M69.500 14v37" stroke="#dfcdb2" strokeWidth={1.6} />
        </g>
      ))}
      <circle cx={60} cy={70} r={6} fill="#d9584f" />
    </g>
  </svg>
)

/** With a light in the window for the night, and smoke when it is cold. */
export const HouseArt = () => (
  <svg viewBox="0 0 120 110" aria-hidden="true">
    <rect x={84} y={14} width={13} height={30} fill="#b9634e" />
    <rect x={18} y={48} width={84} height={60} rx={3} fill="#ffe3b8" />
    <rect x={62} y={48} width={40} height={60} rx={3} fill="#f7d29c" />
    <path
      d="M8 53L60 12l52 41-7 5L60 24 15 58Z"
      fill="#d9584f"
      stroke="#d9584f"
      strokeWidth={4}
      strokeLinejoin="round"
    />
    <path d="M18 54L60 21l42 33Z" fill="#e8746a" />
    <path className="weather-white" d="M6 54L60 11l54 43-9 1Q96 46 86 49 76 36 60 36T34 49Q24 46 15 55Z" fill="#fff" />
    <rect x={30} y={72} width={20} height={36} rx={10} fill="#8a5a3a" />
    <circle cx={45} cy={91} r={1.8} fill="#ffd862" />
    <rect x={64} y={68} width={26} height={22} rx={4} fill="#9ad8f2" stroke="#fff" strokeWidth={3} />
    <path d="M77 68v22M64 79h26" stroke="#fff" strokeWidth={2.4} />
  </svg>
)
/** Only the light in its window: it lies over the dark. */
export const WindowLight = () => (
  <svg viewBox="0 0 120 110" aria-hidden="true">
    <rect x={54} y={58} width={46} height={42} rx={14} fill="#ffd862" opacity={0.35} />
    <rect x={64} y={68} width={26} height={22} rx={4} fill="#ffe48a" stroke="#fff3cf" strokeWidth={3} />
    <path d="M77 68v22M64 79h26" stroke="#fff3cf" strokeWidth={2.4} />
  </svg>
)

export const TreeArt = () => (
  <svg viewBox="0 0 120 150" aria-hidden="true">
    <path d="M52 148Q56 116 52 92h16Q64 116 70 148Z" fill="#8a5a3a" />
    <path d="M60 110Q76 100 82 88" stroke="#8a5a3a" strokeWidth={6} strokeLinecap="round" fill="none" />
    <g className="weather-crown">
      <circle cx={60} cy={44} r={38} fill="#4fae5c" />
      <circle cx={31} cy={68} r={27} fill="#4fae5c" />
      <circle cx={89} cy={68} r={27} fill="#459e52" />
      <circle cx={60} cy={76} r={26} fill="#4fae5c" />
      <circle cx={48} cy={38} r={22} fill="#63c26d" />
      <g fill="#ff7d6e">
        <circle cx={35} cy={72} r={5} />
        <circle cx={76} cy={50} r={5} />
        <circle cx={88} cy={80} r={5} />
        <circle cx={56} cy={84} r={5} />
      </g>
      <path
        className="weather-white"
        d="M22 42Q30 4 60 5T98 42Q106 42 113 56 104 50 96 55 88 42 78 48 68 32 56 44 44 38 36 52 26 46 8 58 10 46 22 42Z"
        fill="#fff"
      />
    </g>
  </svg>
)

/** Water, and ice over it. */
export const PondArt = () => (
  <svg viewBox="0 0 200 60" aria-hidden="true">
    <ellipse cx={100} cy={31} rx={99} ry={28} fill="#5aa84c" />
    <ellipse cx={100} cy={30} rx={92} ry={24} fill="#4fb3e8" />
    <ellipse cx={92} cy={26} rx={74} ry={16} fill="#7ccdf3" />
    <path
      d="M44 30q8 -4 16 0M118 38q9 -4 18 0M92 22q7 -3 14 0"
      stroke="#fff"
      strokeWidth={2.6}
      strokeLinecap="round"
      fill="none"
      opacity={0.8}
    />
    <g className="weather-ice">
      <ellipse cx={100} cy={30} rx={92} ry={24} fill="#d3effb" />
      <path
        d="M36 32L58 18M52 38L92 15M120 44L156 22M140 44L164 29"
        stroke="#fff"
        strokeWidth={4}
        strokeLinecap="round"
      />
    </g>
  </svg>
)

export const FlowerArt = ({ colour }: { colour: string }) => (
  <svg viewBox="0 0 40 70" aria-hidden="true">
    <path d="M20 69V34" stroke="#3f9a4b" strokeWidth={4} strokeLinecap="round" />
    <path d="M20 60Q6 58 5 44 18 46 20 60ZM20 54Q34 52 35 39 22 41 20 54Z" fill="#4fae5c" />
    <g fill={colour}>
      {[0, 72, 144, 216, 288].map((turn) => (
        <ellipse key={turn} cx={20} cy={9.5} rx={7} ry={8.5} transform={`rotate(${turn} 20 20)`} />
      ))}
    </g>
    <circle cx={20} cy={20} r={6} fill="#ffe066" />
  </svg>
)

/** A kite with a face, on its string. */
export const KiteArt = () => (
  <svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M8 118Q50 112 66 74" fill="none" stroke="#fff" strokeWidth={2} />
    <g transform="rotate(24 78 42)">
      <path d="M78 4l26 34-26 42-26-42Z" fill="#ff7d6e" />
      <path d="M78 4l26 34H78Z" fill="#ffd862" />
      <path d="M78 80l26-42H78Z" fill="#62c6f5" />
      <path d="M78 4L52 38h26Z" fill="#ff9fc4" />
      <path d="M70 33h.01M86 33h.01" stroke="#3c4566" strokeWidth={6} strokeLinecap="round" />
      <path d="M72 43q6 6 12 0" fill="none" stroke="#3c4566" strokeWidth={2.6} strokeLinecap="round" />
      <path
        className="weather-kitetail"
        d="M78 80q8 8 0 16t0 16"
        fill="none"
        stroke="#ff7d6e"
        strokeWidth={4}
        strokeLinecap="round"
      />
    </g>
  </svg>
)

/** Three lines of wind, with a curl at the end. */
export const GustArt = () => (
  <svg viewBox="0 0 120 60" aria-hidden="true">
    <g fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round">
      <path d="M6 22H82q14 0 14-10t-10-9-8 9" />
      <path d="M20 36h84q10 0 10 8t-8 8-7-6" />
      <path d="M2 50h58" />
    </g>
  </svg>
)

// ---------------------------------------------------------------- buttons

/** It blows: a cloud with round cheeks. */
export const BlowArt = () => (
  <svg viewBox="0 0 116 84" aria-hidden="true">
    <path d={PUFFS} fill="#a9c6e2" transform="translate(-4 8) scale(.8)" />
    <path d={PUFFS} fill="#fff" transform="translate(-4 4) scale(.8)" />
    <path d="M26 34q4 4 8 0M48 34q4 4 8 0" fill="none" stroke="#3c4566" strokeWidth={3.2} strokeLinecap="round" />
    <circle cx={60} cy={45} r={4.5} fill="#3c4566" />
    <ellipse cx={24} cy={43} rx={5} ry={3.6} fill="#ff9fb6" />
    <g fill="none" stroke="#4d9fe0" strokeWidth={4} strokeLinecap="round">
      <path d="M72 44h24q9 0 9-8t-8-7" />
      <path d="M74 55h30q8 0 8 7t-7 7" />
      <path d="M70 66h20" />
    </g>
  </svg>
)

/** A thermometer: blue and low, green, or red and high. */
export const HeatArt = ({ heat }: { heat: Heat }) => {
  const [colour, top] = { cold: ['#4d9fe0', 50], warm: ['#45b36b', 34], hot: ['#ef5350', 14] }[heat] as [string, number]
  return (
    <svg viewBox="0 0 90 84" aria-hidden="true">
      <rect x={17} y={4} width={18} height={62} rx={9} fill="#fff" stroke="#b9c6dc" strokeWidth={3} />
      <circle cx={26} cy={66} r={14} fill="#fff" stroke="#b9c6dc" strokeWidth={3} />
      <circle cx={26} cy={66} r={9.5} fill={colour} />
      <rect x={22} y={top} width={8} height={62 - top} rx={4} fill={colour} />
      {heat === 'cold' ? (
        <g stroke="#4d9fe0" strokeWidth={4} strokeLinecap="round">
          {[0, 60, 120].map((turn) => (
            <path
              key={turn}
              d="M64 24v32M58.500 27l5.500 5 5.500-5M58.500 53l5.500-5 5.500 5"
              fill="none"
              transform={`rotate(${turn} 64 40)`}
            />
          ))}
        </g>
      ) : heat === 'warm' ? (
        <g>
          <path d="M64 62V38" stroke="#3f9a4b" strokeWidth={4} strokeLinecap="round" />
          <path d="M64 56Q50 54 49 42 62 43 64 56ZM64 50Q78 48 79 36 66 37 64 50Z" fill="#45b36b" />
        </g>
      ) : (
        <g>
          <g stroke="#ffb020" strokeWidth={4.5} strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} d="M64 20v-4" transform={`rotate(${i * 45} 64 40)`} />
            ))}
          </g>
          <circle cx={64} cy={40} r={13} fill="#ffc531" />
        </g>
      )}
    </svg>
  )
}
