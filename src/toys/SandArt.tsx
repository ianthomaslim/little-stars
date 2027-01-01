/** The pictures on the buttons of Magic Sand: what she pours, and the boxes she can pour it into. */
import { emojiUrl } from '../data/emoji'
import type { Tool } from './sand'
import type { FriendKind } from './sandlife'
import type { SceneId } from './sandscenes'

const Picture = ({ of }: { of: 'snowflake' | 'sun' | 'rock' | 'broom' | FriendKind }) => (
  <img src={emojiUrl(of)} alt="" draggable={false} />
)

/** `ink` is the colour of the sand, or several for the rainbow. */
export function ToolArt({ tool, ink, friend }: { tool: Tool; ink: readonly string[]; friend: FriendKind }) {
  switch (tool) {
    case 'sand':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          {ink.map((colour, i) => {
            const [top, bottom] = [i / ink.length, (i + 1) / ink.length]
            const at = (t: number) => `${20 - 3 - 14 * t} ${15 + 20 * t}`
            const to = (t: number) => `${20 + 3 + 14 * t} ${15 + 20 * t}`
            return <path key={colour} d={`M${at(top)}L${to(top)}L${to(bottom)}L${at(bottom)}Z`} fill={colour} />
          })}
          {[
            [20, 4],
            [18.5, 8.5],
            [21.5, 11.5],
          ].map(([x, y]) => (
            <circle key={y} cx={x} cy={y} r={1.7} fill={ink[0]} />
          ))}
        </svg>
      )
    case 'water':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 4C26 13 31 18 31 25A11 11 0 0 1 9 25C9 18 14 13 20 4Z" fill="#3f9fee" />
          <path d="M14 24A6.5 6.5 0 0 0 19 31" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" />
        </svg>
      )
    case 'seeds':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 31V15" stroke="#3f9d4d" strokeWidth={3} strokeLinecap="round" />
          <path d="M20 19C12 19 8 14 8 7C16 7 20 12 20 19ZM20 22C27 22 32 18 32 11C25 11 20 15 20 22Z" fill="#54b862" />
          <ellipse cx={20} cy={34} rx={6} ry={3.6} fill="#7a4a22" />
          <ellipse cx={8} cy={33} rx={3.2} ry={2.2} fill="#7a4a22" />
          <ellipse cx={33} cy={32} rx={3.2} ry={2.2} fill="#7a4a22" />
        </svg>
      )
    case 'snow':
      return <Picture of="snowflake" />
    case 'sun':
      return <Picture of="sun" />
    case 'stone':
      return <Picture of="rock" />
    case 'broom':
      return <Picture of="broom" />
    case 'friend':
      return <Picture of={friend} />
  }
}

const GLASS = { fill: '#eaf7fd', stroke: '#9fcfe4', strokeWidth: 3, strokeLinejoin: 'round' } as const

/** The boxes, small. */
export function SceneArt({ scene }: { scene: SceneId }) {
  return (
    <svg viewBox="0 0 80 90" aria-hidden="true">
      {scene === 'beach' && (
        <>
          <circle cx={60} cy={18} r={9} fill="#ffd64a" />
          <path d="M44 66H80V90H44Z" fill="#4aa6ee" />
          <path d="M0 60Q22 44 42 62T80 78V90H0Z" fill="#f6cf7a" />
          <image href={emojiUrl('duck')} x={50} y={44} width={24} height={24} />
        </>
      )}
      {scene === 'bottle' && (
        <>
          <path d="M31 6H49V24Q66 32 66 46V78Q66 84 60 84H20Q14 84 14 78V46Q14 32 31 24Z" {...GLASS} />
          <path d="M17 52Q40 46 63 52V62Q40 58 17 62Z" fill="#f6cf7a" />
          <path d="M17 62Q40 58 63 62V72Q40 69 17 72Z" fill="#f58bbb" />
          <path d="M17 72Q40 69 63 72V78Q63 81 60 81H20Q17 81 17 78Z" fill="#3f8fe6" />
        </>
      )}
      {scene === 'heart' && (
        <>
          <path d="M40 82C10 58 6 42 8 30C11 14 32 12 40 28C48 12 69 14 72 30C74 42 70 58 40 82Z" {...GLASS} />
          <path d="M40 78C23 64 15 53 12 44Q40 38 68 44C65 53 57 64 40 78Z" fill="#f58bbb" />
          <path d="M40 78C31 71 24 64 20 58Q40 53 60 58C56 64 49 71 40 78Z" fill="#8f63dd" />
        </>
      )}
      {scene === 'glass' && (
        <>
          <path d="M16 8H64Q64 32 43 45Q64 58 64 82H16Q16 58 37 45Q16 32 16 8Z" {...GLASS} />
          <path d="M22 22H58Q54 34 40 43Q26 34 22 22Z" fill="#f6cf7a" />
          <path d="M40 43V70" stroke="#f6cf7a" strokeWidth={2.4} />
          <path d="M19 79Q24 68 40 66T61 79Z" fill="#f6cf7a" />
        </>
      )}
      {scene === 'falls' && (
        <>
          <path
            d="M4 14H44Q48 14 48 20V36M76 38H34Q30 38 30 44V58M4 60H46Q50 60 50 66V80"
            stroke="#4aa6ee"
            strokeWidth={5}
            fill="none"
          />
          <path d="M0 18L44 24V31L0 26ZM80 38L30 46V53L80 47ZM0 60L48 67V74L0 68Z" fill="#8a7466" />
          <path d="M0 80H80V90H0Z" fill="#4aa6ee" />
        </>
      )}
      {scene === 'pots' && (
        <>
          <path d="M6 42H36L33 56H9ZM44 66H76L73 80H47Z" fill="#b5743c" />
          <path d="M6 42H36V46H7ZM44 66H76L75.4 70H44.8Z" fill="#8a5a38" />
          <path d="M21 42V24M60 66V46" stroke="#3f9d4d" strokeWidth={3} strokeLinecap="round" />
          <circle cx={21} cy={20} r={8} fill="#ff6b8d" />
          <circle cx={21} cy={20} r={3} fill="#ffe27a" />
          <circle cx={60} cy={42} r={8} fill="#ffcf33" />
          <circle cx={60} cy={42} r={3} fill="#7a4a22" />
          <path d="M44 14A7 7 0 0 1 57 12A6 6 0 0 1 66 20H40A5 5 0 0 1 44 14Z" fill="#fff" />
          <path d="M46 25V30M54 26V31M62 25V30" stroke="#4aa6ee" strokeWidth={2.4} strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
