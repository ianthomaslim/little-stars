/** What it looks like where she has landed. What can be tapped there is in `Thing`. */
import { emojiUrl } from '../data/emoji'
import { PlanetArt } from './SpaceArt'
import type { WorldId } from './space'

/** Two hills and the ground, from the back to the front. */
const GROUND: Partial<Record<WorldId, readonly [string, string, string]>> = {
  mercury: ['#8d857e', '#a49b92', '#b8afa5'],
  venus: ['#c0772f', '#d68f3c', '#e5a84f'],
  earth: ['#7fc98a', '#63b76a', '#55a95c'],
  moon: ['#a9abb8', '#c2c4cf', '#d9dae2'],
  mars: ['#a84a2c', '#c35f38', '#d8774a'],
}

export function SpaceLand({ id }: { id: WorldId }) {
  const ground = GROUND[id]
  return (
    <div className={`space-land is-${id}`} aria-hidden="true">
      {id !== 'earth' && id !== 'venus' && <div className="space-stars" />}
      {id === 'mercury' && <i className="space-bigsun" />}
      {id === 'earth' && <i className="space-daysun" />}
      {id === 'mars' && <i className="space-farsun" />}
      {(id === 'venus' || id === 'earth') && (
        <svg viewBox="0 0 400 90" className="space-clouds">
          {[
            [60, 40, 1],
            [210, 24, 0.8],
            [340, 48, 1.1],
          ].map(([x, y, scale]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${scale})`} fill={id === 'earth' ? '#fff' : '#f7dc98'}>
              <circle cx={-22} cy={6} r={14} />
              <circle cx={0} cy={-2} r={20} />
              <circle cx={24} cy={6} r={15} />
              <rect x={-36} y={4} width={74} height={17} rx={8.5} />
            </g>
          ))}
        </svg>
      )}
      {ground && (
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="space-hills">
          <path d="M0 34C40 20 70 6 120 16S210 40 260 22S360 4 400 20V100H0Z" fill={ground[0]} />
          <path d="M0 50C60 36 130 40 200 50S330 58 400 42V100H0Z" fill={ground[1]} />
          <path d="M0 68C80 58 170 64 240 68S350 70 400 62V100H0Z" fill={ground[2]} />
        </svg>
      )}
      {id === 'earth' && <img src={emojiUrl('palm')} alt="" className="space-tree" draggable={false} />}
      {(id === 'mercury' || id === 'moon') && (
        <>
          <Crater className="is-one" />
          <Crater className="is-two" />
        </>
      )}
      {id === 'mars' && (
        <svg viewBox="0 0 120 40" className="space-stones" fill="#9c4327">
          <path d="M4 34Q6 20 18 20Q32 22 32 36H4ZM44 38Q46 28 56 30Q64 32 64 38ZM84 36Q86 14 102 16Q118 20 116 36Z" />
        </svg>
      )}
    </div>
  )
}

const Crater = ({ className }: { className: string }) => (
  <svg viewBox="0 0 120 40" className={`space-crater ${className}`}>
    <ellipse cx={60} cy={20} rx={58} ry={18} fill="#fff" opacity={0.28} />
    <ellipse cx={60} cy={22} rx={50} ry={14} fill="#1b1d33" opacity={0.3} />
  </svg>
)

/** The one thing in each place that does something. */
export function Thing({ id }: { id: WorldId }) {
  switch (id) {
    case 'mercury':
      return (
        <svg viewBox="0 0 160 200" className="space-rockfall" aria-hidden="true">
          <ellipse cx={80} cy={172} rx={74} ry={22} fill="#d3cbc2" />
          <ellipse cx={80} cy={175} rx={60} ry={16} fill="#6f6862" />
          <g className="space-falling">
            <path d="M96 166L150 70L112 156Z" fill="#ffb13d" />
            <circle cx={92} cy={160} r={17} fill="#7d7280" />
          </g>
          <g className="space-poof" fill="#e8e1d9">
            <circle cx={46} cy={150} r={17} />
            <circle cx={80} cy={138} r={22} />
            <circle cx={116} cy={150} r={17} />
          </g>
        </svg>
      )
    case 'venus':
      return (
        <svg viewBox="0 0 200 200" className="space-volcano" aria-hidden="true">
          <g className="space-lava" fill="#ffcf4a">
            <circle cx={100} cy={70} r={11} />
            <circle cx={82} cy={78} r={8} fill="#ff8a3a" />
            <circle cx={120} cy={78} r={9} fill="#ff8a3a" />
          </g>
          <path d="M0 198Q56 168 76 84H124Q144 168 200 198Z" fill="#8d4f24" />
          <path
            d="M76 84H124Q128 104 134 118Q122 106 117 130Q108 104 101 132Q92 104 84 126Q78 110 66 118Q72 100 76 84Z"
            fill="#ff7a33"
          />
        </svg>
      )
    case 'earth':
      return (
        <span className="space-sea">
          <svg viewBox="0 0 200 110" aria-hidden="true">
            <path d="M4 66Q20 30 100 28T196 66Q186 106 100 108T4 66Z" fill="#3f9be8" />
            <path
              d="M34 62Q50 54 66 62M120 52Q136 44 152 52M84 88Q100 80 116 88"
              stroke="#bfe4fb"
              strokeWidth={5}
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <img src={emojiUrl('whale')} alt="" draggable={false} />
        </span>
      )
    case 'moon':
      return <PlanetArt id="earth" />
    case 'mars':
      return (
        <svg viewBox="0 0 170 120" className="space-rover" aria-hidden="true">
          <path d="M104 50V16" stroke="#8b93a8" strokeWidth={6} />
          <rect x={86} y={3} width={38} height={18} rx={6} fill="#eef1f7" />
          <circle cx={97} cy={12} r={5} fill="#2b2a4c" />
          <circle cx={113} cy={12} r={5} fill="#2b2a4c" />
          <path d="M20 46H116L126 60V78H20Z" fill="#eef1f7" />
          <path d="M14 38H78L86 48H8Z" fill="#3c62b8" />
          <path d="M30 40L26 47M48 40L46 47M66 40L68 47" stroke="#9fc0f5" strokeWidth={2.5} />
          <path d="M126 64H150L158 76" stroke="#8b93a8" strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={158} cy={79} r={6} fill="#e8483f" />
          {[32, 74, 116].map((x) => (
            <g key={x} className="space-wheel">
              <circle cx={x} cy={94} r={17} fill="#3a3f55" />
              <path d={`M${x - 11} 94H${x + 11}M${x} 83V105`} stroke="#c3cad9" strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
        </svg>
      )
    default:
      return <PlanetArt id={id} />
  }
}
