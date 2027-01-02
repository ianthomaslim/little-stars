/** The workshop: where the cloth hangs, the pot it is dipped in, and the pictures on the buttons. */
import { useEffect, useRef, type CSSProperties } from 'react'
import { lawn } from '../worlds/outdoors'
import { pendopo } from '../worlds/indoors'
import { isStamp, type Dye, type Tool, type Way } from './batik'
import { deepOf, drawStamp, potOf } from './batikpaint'

const WAX = '#ffcf7d'

/** A pen for wax, drawn as it is used: a little copper pot with a spout, on a wooden handle. */
function PenIcon({ broad }: { broad: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M2.6 19.500q3.5-4.5 7-1.500t8-1.5"
        fill="none"
        stroke={WAX}
        strokeWidth={broad ? 4.6 : 1.9}
        strokeLinecap="round"
      />
      <path d="M12.5 9.500L20.5 2.5" stroke="#e3b27c" strokeWidth={2.8} strokeLinecap="round" />
      <path d="M6.4 9.600q5-3.4 7.6.8 0 4.2-4.4 4.2-3.4 0-3.2-5Z" fill="#d98a4e" />
      <path d="M7.2 12.600q-2.6.4-3 2.6" stroke="#d98a4e" strokeWidth={1.7} strokeLinecap="round" fill="none" />
    </svg>
  )
}

function StampIcon({ stamp }: { stamp: Exclude<Tool, 'fine' | 'broad'> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) drawStamp(ctx, stamp, 96, WAX)
  }, [stamp])
  return <canvas ref={canvas} width={96} height={96} aria-hidden="true" />
}

export const ToolIcon = ({ tool }: { tool: Tool }) =>
  isStamp(tool) ? <StampIcon stamp={tool} /> : <PenIcon broad={tool === 'broad'} />

/** A small pot of dye, or the big one with hot water. */
export function PotOf({ dye }: { dye: Dye | 'hot' }) {
  const [colour, deep] = dye === 'hot' ? ['#bfe6f5', '#8fcbe4'] : [potOf(dye), deepOf(dye)]
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {dye === 'hot' && (
        <g className="batik-steams" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none">
          <path d="M16 14q-4-4 0-8" />
          <path d="M25 13q-4-5 0-10" />
          <path d="M34 14q-4-4 0-8" />
        </g>
      )}
      <path d="M6 20h36q0 22-11 24H17Q6 42 6 20Z" fill={dye === 'hot' ? '#8d99a8' : '#9a6a47'} />
      <ellipse cx={24} cy={20} rx={19} ry={6.5} fill={dye === 'hot' ? '#b9c4d0' : '#c08a5d'} />
      <ellipse cx={24} cy={20} rx={15.5} ry={4.6} fill={deep} />
      <ellipse cx={24} cy={19} rx={14} ry={3.4} fill={colour} />
      {dye !== 'hot' && <path d="M17 27h14v9a7 7 0 0 1-14 0Z" fill={colour} stroke="#fff" strokeWidth={2} />}
      {dye === 'hot' && (
        <path d="M24 26q7 8 0 13-7-5 0-13Z" fill="#ff9d3c" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
      )}
    </svg>
  )
}

/** How the pattern lies, shown with a leaf: turned over, side by side, or in steps. */
export function WayIcon({ way }: { way: Way }) {
  const leaf = 'M-4 5C-7-1-3-7 4-7 7 0 3 5-4 5ZM-4 5l-2 3'
  const places: [number, number, number, number][] =
    way === 'mirror'
      ? [
          [13, 13, 1, 1],
          [35, 13, -1, 1],
          [13, 35, 1, -1],
          [35, 35, -1, -1],
        ]
      : way === 'side'
        ? [
            [13, 13, 1, 1],
            [35, 13, 1, 1],
            [13, 35, 1, 1],
            [35, 35, 1, 1],
          ]
        : [
            [12, 12, 1, 1],
            [12, 34, 1, 1],
            [36, 23, 1, 1],
            [36, 1, 1, 1],
            [36, 45, 1, 1],
          ]
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M24 3V45" stroke="#d9c7a3" strokeWidth={2} strokeDasharray="3 4" />
      {way !== 'step' && <path d="M3 24H45" stroke="#d9c7a3" strokeWidth={2} strokeDasharray="3 4" />}
      {places.map(([x, y, sx, sy]) => (
        <path
          key={`${x} ${y}`}
          d={leaf}
          transform={`translate(${x} ${y}) scale(${sx * 1.25} ${sy * 1.25})`}
          fill="#3f9a5d"
          stroke="#3f9a5d"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

export function BatikIcon({ name }: { name: 'cloth' | 'line' | 'gift' | 'heart' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {name === 'cloth' && (
        <>
          <path d="M4.5 5.500h15v13q-2.5 2-5 0t-5 0-5 0Z" fill="#fdf8ec" stroke="#b89b72" strokeWidth={1.5} />
          <path d="M2.5 5.300h19" stroke="#8a5a3c" strokeWidth={2.6} strokeLinecap="round" />
        </>
      )}
      {name === 'line' && (
        <>
          <path d="M1.5 5q10.5 4 21 0" stroke="#8a5a3c" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <path d="M3.6 6.200l6 1.200v11h-6Z" fill="#2f74cf" />
          <path d="M14 7.200l6.4-1v11.600H14Z" fill="#e2564e" />
          <path d="M5 10h3M5 14h3M15.5 10h3.400M15.5 14h3.4" stroke="#fff" strokeWidth={1.7} strokeLinecap="round" />
        </>
      )}
      {name === 'heart' && (
        <path
          d="M12 20.5C3 14 2.5 8.5 5.5 5.8 8 3.6 11 4.8 12 7.6 13 4.8 16 3.6 18.5 5.8 21.5 8.5 21 14 12 20.5Z"
          fill="#ff5f8f"
        />
      )}
      {name === 'gift' && (
        <>
          <rect x={4} y={10.5} width={16} height={10} rx={1.4} fill="#f58bb5" />
          <rect x={3} y={7.4} width={18} height={4.4} rx={1.2} fill="#ff6f9f" />
          <path d="M10.6 7.400H13.400V20.500H10.600Z" fill="#ffe066" />
          <path
            d="M12 7.400C8 7.6 6.4 5.6 7.4 4 8.8 2.4 11.4 4 12 7.4 12.6 4 15.2 2.4 16.6 4 17.6 5.6 16 7.6 12 7.400Z"
            fill="none"
            stroke="#ffc933"
            strokeWidth={1.9}
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  )
}

/** Behind the cloth: a pavilion to work in, or the garden for what was made. */
export function Yard({ garden }: { garden: boolean }) {
  const place = garden ? lawn : pendopo
  return (
    <div className="batik-yard" style={{ background: place.sky }} aria-hidden="true">
      <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice">
        {place.ground}
      </svg>
    </div>
  )
}

/** The pot the cloth goes into. Its back stands behind the cloth, and its front before it. */
export function Vat({ dye }: { dye: Dye | 'hot' }) {
  const [colour, deep] = dye === 'hot' ? ['#bfe6f5', '#8fcbe4'] : [potOf(dye), deepOf(dye)]
  return (
    <>
      <svg className="batik-vat is-back" viewBox="0 0 300 130" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx={150} cy={30} rx={146} ry={28} fill={dye === 'hot' ? '#7c8897' : '#8a5a3c'} />
        <ellipse cx={150} cy={31} rx={136} ry={22} fill={colour} />
      </svg>
      <div
        className="batik-vat is-front"
        style={{ '--dye': colour, '--deep': deep } as CSSProperties}
        aria-hidden="true"
      >
        <svg viewBox="0 0 300 130" preserveAspectRatio="none">
          <path d="M4 30a146 29 0 0 0 292 0a146 17 0 0 1-292 0Z" fill={deep} />
          <path
            d="M4 30a146 28 0 0 0 292 0Q298 104 262 130H38Q2 104 4 30Z"
            fill={dye === 'hot' ? '#98a5b4' : '#b57a4d'}
          />
          <path d="M4 30a146 28 0 0 0 292 0l-1 12a146 28 0 0 1-290 0Z" fill={dye === 'hot' ? '#c3ced9' : '#d39a6a'} />
        </svg>
        {[16, 30, 44, 58, 71, 84].map((left, i) => (
          <i key={left} style={{ left: `${left}%`, animationDelay: `${0.5 + (i % 3) * 0.22}s` }} />
        ))}
      </div>
      {dye === 'hot' && (
        <div className="batik-steam" aria-hidden="true">
          {[20, 42, 62, 80].map((left, i) => (
            <i key={left} style={{ left: `${left}%`, animationDelay: `${i * 0.35}s` }} />
          ))}
        </div>
      )}
    </>
  )
}
