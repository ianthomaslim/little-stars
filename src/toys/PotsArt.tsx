/** The room the wheel stands in, and the pictures on its buttons. */
import type { Tool } from './pots'

export type PotIconName =
  Exclude<Tool, 'dip'> | 'dip' | 'clay' | 'shelf' | 'left' | 'right' | 'turn' | 'gift' | 'shape' | 'paint' | 'bake'

const LINE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** A vase from the side: on more than one button. */
const VASE =
  'M9.2 4.5H14.8C14.4 7 14.5 8.4 16.6 10.6C19 13.2 18.2 17.6 15.6 20H8.4C5.8 17.6 5 13.2 7.4 10.6C9.5 8.4 9.6 7 9.2 4.5Z'

export function PotIcon({ name }: { name: PotIconName }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {name === 'clay' && (
        <>
          <path d="M5 17C4 11 7 7.5 12 7.5S20 11 19 17Z" fill="#b98a6c" />
          <path
            d="M7.5 12.5C9 10.5 11 10 13 10.2"
            stroke="#e2bfa6"
            strokeWidth={1.6}
            strokeLinecap="round"
            fill="none"
          />
          <rect x={3} y={17} width={18} height={3} rx={1.5} fill="#8a5a3c" />
        </>
      )}
      {name === 'shelf' && (
        <>
          <path d="M5.4 11.2C4.2 9.4 4.6 7 6 5.6H9C10.4 7 10.8 9.4 9.6 11.2Z" fill="#2f74cf" />
          <path d="M13.6 11.2L12.8 6.6H20.2L19.4 11.2Z" fill="#dd3f3f" />
          <rect x={2.5} y={11.2} width={19} height={2.3} rx={1} fill="#8a5a3c" />
          <path d="M8.2 19.6C6.6 18 6.6 16.4 7.4 15.2H11.4C12.2 16.4 12.2 18 10.6 19.6Z" fill="#ffc933" />
          <path d="M15 19.6V15.6H19.6V19.6Z" fill="#4f9f3e" />
          <rect x={2.5} y={19.6} width={19} height={2.3} rx={1} fill="#8a5a3c" />
        </>
      )}
      {name === 'left' && <path d="M15 5L8 12L15 19" {...LINE} strokeWidth={3.2} />}
      {name === 'right' && <path d="M9 5L16 12L9 19" {...LINE} strokeWidth={3.2} />}
      {name === 'turn' && (
        <>
          <ellipse cx={12} cy={15.2} rx={9} ry={4.2} fill="#c08a5d" />
          <ellipse cx={12} cy={14} rx={9} ry={4.2} fill="#dca877" />
          <path d="M5 7.4C8.6 4.4 15.4 4.4 19 7.4M19.4 3.6V7.8H15.2" {...LINE} strokeWidth={2.2} />
        </>
      )}
      {name === 'gift' && (
        <>
          <rect x={4} y={10.5} width={16} height={10} rx={1.4} fill="#f58bb5" />
          <rect x={3} y={7.4} width={18} height={4.4} rx={1.2} fill="#ff6f9f" />
          <path d="M10.6 7.4H13.4V20.5H10.6Z" fill="#ffe066" />
          <path
            d="M12 7.4C8 7.6 6.4 5.6 7.4 4C8.8 2.4 11.4 4 12 7.4C12.6 4 15.2 2.4 16.6 4C17.6 5.6 16 7.6 12 7.4Z"
            fill="none"
            stroke="#ffc933"
            strokeWidth={1.9}
            strokeLinejoin="round"
          />
        </>
      )}
      {name === 'shape' && (
        <>
          <path
            d="M7.4 5.6H16.6C15.8 9 16.2 11 17 13.4C17.6 15.6 17 17.6 15.4 18.6H8.6C7 17.6 6.4 15.6 7 13.4C7.8 11 8.2 9 7.4 5.6Z"
            fill="#b98a6c"
          />
          <ellipse cx={12} cy={5.6} rx={4.6} ry={1.3} fill="#8a5f45" />
          <rect x={3.4} y={18.6} width={17.2} height={2.6} rx={1.3} fill="#8a5a3c" />
          <path d="M1.6 9.4L5 12L1.6 14.6M22.4 9.4L19 12L22.4 14.6" {...LINE} strokeWidth={1.9} />
        </>
      )}
      {name === 'paint' && (
        <>
          <path d={VASE} fill="#f4e6ce" stroke="#cbb08a" strokeWidth={0.8} />
          <path
            d="M6.3 13.2C10 15 14 15 17.7 13.2M6.5 16.4C10 18.2 14 18.2 17.5 16.4"
            stroke="#2f74cf"
            strokeWidth={1.9}
            fill="none"
          />
          <path d="M22 3.4L15.4 11.2" stroke="#8a5a3c" strokeWidth={2} strokeLinecap="round" />
          <path d="M16.8 9.8L13.4 13.6C13 12 13.8 9.6 15.4 8.7Z" fill="#dd3f3f" />
        </>
      )}
      {name === 'bake' && (
        <>
          <path
            d="M12.4 2.5C13 6.4 18.6 8.6 18.6 14.6C18.6 18.8 15.6 21.5 12 21.5S5.4 18.8 5.4 14.8C5.4 11.8 7.2 10 8.2 7.8C9 9.4 9.6 10 10.4 10.4C11.6 8 10.8 5 12.4 2.5Z"
            fill="#f5862e"
          />
          <path
            d="M12.4 11C12.8 13.2 15.4 14 15.4 17C15.4 19.2 13.9 20.6 12 20.6S8.6 19.2 8.6 17.2C8.6 15.6 9.6 14.8 10.2 13.6C10.8 14.4 11 14.6 11.4 14.8C12 13.6 11.8 12.4 12.4 11Z"
            fill="#ffd64a"
          />
        </>
      )}
      {name === 'thin' && <path d="M4 16C8 6 12 19 20 8" {...LINE} stroke="var(--ink-of)" strokeWidth={2.2} />}
      {name === 'thick' && <path d="M4.5 15.5C8 7 12.5 18 19.5 8.5" {...LINE} stroke="var(--ink-of)" strokeWidth={6} />}
      {name === 'dot' && (
        <g fill="var(--ink-of)">
          <circle cx={6.6} cy={15.4} r={3.3} />
          <circle cx={12.4} cy={8} r={3.3} />
          <circle cx={17.8} cy={15.8} r={3.3} />
        </g>
      )}
      {name === 'star' && (
        <path
          d="M12 2.6L14.7 8.7L21.2 9.3L16.3 13.7L17.8 20.2L12 16.8L6.2 20.2L7.7 13.7L2.8 9.3L9.3 8.7Z"
          fill="var(--ink-of)"
        />
      )}
      {name === 'heart' && (
        <path
          d="M12 20.4C4 14.8 2.4 11.2 3.4 7.8C4.6 4.2 9.6 3.6 12 7.6C14.4 3.6 19.4 4.2 20.6 7.8C21.6 11.2 20 14.8 12 20.4Z"
          fill="var(--ink-of)"
        />
      )}
      {name === 'flower' && (
        <g fill="var(--ink-of)">
          {Array.from({ length: 5 }, (_, i) => (
            <circle key={i} cx={12} cy={6.8} r={4.2} transform={`rotate(${i * 72} 12 12)`} />
          ))}
          <circle cx={12} cy={12} r={2.8} fill="#ffe066" stroke="rgb(0 0 0 / 0.2)" strokeWidth={0.5} />
        </g>
      )}
      {name === 'leaf' && (
        <>
          <path d="M3.4 19C4 8 11 3.6 20.6 4.4C21 14.4 15.4 20.6 3.4 19Z" fill="var(--ink-of)" />
          <path
            d="M3.4 19C9 15.4 13 12 16.4 8"
            stroke="#fff"
            strokeOpacity={0.55}
            strokeWidth={1.4}
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {name === 'dip' && (
        <>
          <path d="M4 8.6H20L18.4 20A1.8 1.8 0 0 1 16.6 21.6H7.4A1.8 1.8 0 0 1 5.6 20Z" fill="#8f97b3" />
          <ellipse cx={12} cy={8.6} rx={8} ry={2.6} fill="#5d6480" />
          <ellipse cx={12} cy={9} rx={6.6} ry={1.9} fill="var(--ink-of)" />
          <path d="M7.6 9.6V14.4A1.3 1.3 0 0 0 10.2 14.4V11Z" fill="var(--ink-of)" />
          <path d="M4 8.6C4 1.6 20 1.6 20 8.6" fill="none" stroke="#6b7290" strokeWidth={1.4} />
        </>
      )}
    </svg>
  )
}

/** Behind it: a wall, a window, tools on their hooks, and the table. */
export function Workshop({ kiln, table }: { kiln: boolean; table: boolean }) {
  return (
    <div className={`pots-room ${kiln ? 'has-kiln' : ''} ${table ? 'has-table' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 120 110" className="pots-window">
        <rect x={6} y={6} width={108} height={92} rx={9} fill="#b67d4e" />
        <rect x={13} y={13} width={94} height={78} rx={4} fill="#bfe6fb" />
        <circle cx={86} cy={33} r={11} fill="#ffe27a" />
        <path d="M13 74C34 58 56 62 72 70S98 74 107 66V91H13Z" fill="#9fd08c" />
        <path d="M13 84C40 74 74 80 107 78V91H13Z" fill="#7fbb70" />
        <path d="M60 13V91M13 50H107" stroke="#b67d4e" strokeWidth={5} />
        <rect x={0} y={96} width={120} height={9} rx={3} fill="#a06a3e" />
      </svg>
      <svg viewBox="0 0 120 90" className="pots-hooks">
        <rect x={4} y={10} width={112} height={8} rx={4} fill="#a06a3e" />
        <g stroke="#7d5232" strokeWidth={2} fill="none">
          <path d="M22 18V26M48 18V26M74 18V26M100 18V26" />
        </g>
        <path d="M19 26H25V54H19Z" fill="#d6a06c" />
        <path d="M17 54H27L25 70Q22 76 19 70Z" fill="#e8795a" />
        <path d="M45.5 26H50.5V46H45.5Z" fill="#d6a06c" />
        <circle cx={48} cy={56} r={10} fill="none" stroke="#8f97b3" strokeWidth={3.4} />
        <path d="M71.5 26H76.5V50H71.5Z" fill="#d6a06c" />
        <path d="M68 50H80V72Q74 78 68 72Z" fill="#9aa3c0" />
        <path d="M90 26H110L106 56Q100 62 94 56Z" fill="#7fb7d8" />
        <path d="M100 30V54" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
      </svg>
    </div>
  )
}
