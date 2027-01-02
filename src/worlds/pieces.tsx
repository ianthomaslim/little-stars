/** What the places are painted with. The ground is 1200 wide and 400 high; on a phone the middle 540 of it are seen. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'

type At = { x: number; y: number; s?: number }
const at = ({ x, y, s = 1 }: At) => `translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}`

/** Something that stands on the ground at a place, and what it does when an answer was right. */
export function Put({ x, y, s, does, children }: At & { does?: string; children: ReactNode }) {
  return (
    <g transform={at({ x, y, s })}>
      <g className={does}>{children}</g>
    </g>
  )
}

/** A friend or a thing from the picture library, standing with its feet at this place. */
export function Friend({ is, x, y, size, does }: { is: EmojiId; x: number; y: number; size: number; does?: string }) {
  return (
    <Put x={x} y={y} does={does}>
      <image href={emojiUrl(is)} x={-size / 2} y={-size} width={size} height={size} />
    </Put>
  )
}

export function Cloud(place: At) {
  return (
    <Put {...place} does="w-drift">
      <path d="M-34 8a13 13 0 0 1 2-26 20 20 0 0 1 37-5 15 15 0 0 1 25 10 11 11 0 0 1 2 21Z" fill="#fff" />
    </Put>
  )
}

export function Tree({ leaf = '#7cc98a', dark = '#62b374', ...place }: At & { leaf?: string; dark?: string }) {
  return (
    <Put {...place} does="w-sway">
      <path d="M-6 2L-4-44h8L6 2Z" fill="#a97a52" />
      <circle cx={-20} cy={-62} r={24} fill={dark} />
      <circle cx={20} cy={-60} r={23} fill={dark} />
      <circle cx={0} cy={-80} r={29} fill={leaf} />
      <circle cx={-4} cy={-56} r={20} fill={leaf} />
    </Put>
  )
}

export function Pine({ leaf = '#6fbb8c', ...place }: At & { leaf?: string }) {
  return (
    <Put {...place}>
      <path d="M-5 2v-16h10V2Z" fill="#a97a52" />
      <path d="M0-112L24-70H13L32-38H19L38-10H-38L-19-38H-32L-13-70H-24Z" fill={leaf} />
    </Put>
  )
}

export function Bush({ leaf = '#86cf8e', ...place }: At & { leaf?: string }) {
  return (
    <Put {...place}>
      <path d="M-52 2a22 22 0 0 1 8-40 26 26 0 0 1 44-14 24 24 0 0 1 42 14 21 21 0 0 1 10 40Z" fill={leaf} />
    </Put>
  )
}

export function Flower({ c = '#ff8fab', heart = '#ffd84d', ...place }: At & { c?: string; heart?: string }) {
  return (
    <Put {...place} does="w-sway">
      <path d="M0 2V-26" stroke="#5ead6b" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M0-8q10-10 15-4-5 8-15 7Z" fill="#6dbd79" />
      {[0, 72, 144, 216, 288].map((turn) => (
        <circle key={turn} cx={0} cy={-39} r={6.6} fill={c} transform={`rotate(${turn} 0 -31)`} />
      ))}
      <circle cx={0} cy={-31} r={5.4} fill={heart} />
    </Put>
  )
}

export function Grass({ c = '#6dbd79', ...place }: At & { c?: string }) {
  return (
    <Put {...place}>
      <path d="M-10 1Q-12-12-18-18-4-12-4 1ZM-4 1Q-3-18 1-26 6-14 5 1ZM4 1Q6-12 16-17 11-8 11 1Z" fill={c} />
    </Put>
  )
}

/** Hills: a wavy line from edge to edge, and everything below it. */
export function Hills({ line, c }: { line: string; c: string }) {
  return <path d={`M0 420V${line}V420Z`} fill={c} />
}

export function Fence({ from, to, y, c = '#fff6e6' }: { from: number; to: number; y: number; c?: string }) {
  const posts = Array.from({ length: Math.floor((to - from) / 26) + 1 }, (_, i) => from + i * 26)
  return (
    <g fill={c} stroke="#dcc9a8" strokeWidth={1.6}>
      <path d={`M${from - 8} ${y - 34}H${to + 8}v8H${from - 8}ZM${from - 8} ${y - 16}H${to + 8}v8H${from - 8}Z`} />
      {posts.map((x) => (
        <path key={x} d={`M${x - 7} ${y}V${y - 44}l7-8 7 8V${y}Z`} />
      ))}
    </g>
  )
}

type HouseProps = At & {
  wall: string
  roof: string
  w?: number
  h?: number
  kind?: 'point' | 'round' | 'flat'
  door?: string
}

/** A small house: its window is lit up when an answer was right. */
export function House({ wall, roof, w = 84, h = 76, kind = 'point', door = '#b07d56', ...place }: HouseProps) {
  const half = w / 2
  return (
    <Put {...place}>
      <rect x={-half} y={-h} width={w} height={h + 2} fill={wall} />
      {kind === 'point' && <path d={`M${-half - 9}${-h + 2}L0${-h - 46}L${half + 9} ${-h + 2}Z`} fill={roof} />}
      {kind === 'round' && (
        <path d={`M${-half - 6} ${-h + 2}A${half + 6} 44 0 0 1 ${half + 6} ${-h + 2}Z`} fill={roof} />
      )}
      {kind === 'flat' && <rect x={-half - 6} y={-h - 10} width={w + 12} height={13} rx={3} fill={roof} />}
      <path d={`M${-half + 12} 2v-34a11 11 0 0 1 22 0V2Z`} fill={door} />
      <g className="w-glow" fill="#cdeafd" stroke="#fff" strokeWidth={4}>
        {kind === 'round' ? (
          <circle cx={half - 22} cy={-h + 26} r={11} />
        ) : (
          <rect x={half - 34} y={-h + 14} width={22} height={24} rx={2} />
        )}
      </g>
    </Put>
  )
}

/** Little flags on a line, from side to side. */
export function Bunting({ from, to, y, sag = 26 }: { from: number; to: number; y: number; sag?: number }) {
  const many = Math.round((to - from) / 34)
  const colours = ['#ff8f8f', '#ffd166', '#7fd1ae', '#7db8ff', '#c79bff']
  const drop = (share: number) => y + sag * 4 * share * (1 - share)
  return (
    <g className="w-flutter">
      <path
        d={`M${from} ${y}Q${(from + to) / 2} ${y + sag * 2} ${to} ${y}`}
        fill="none"
        stroke="#c9b8a0"
        strokeWidth={2}
      />
      {Array.from({ length: many }, (_, i) => {
        const share = (i + 0.5) / many
        const x = from + (to - from) * share
        return <path key={i} d={`M${x - 11} ${drop(share)}h22l-11 22Z`} fill={colours[i % colours.length]} />
      })}
    </g>
  )
}

/** A window in a wall with the sky outside, or the night. */
export function Window({ night, w = 92, h = 84, ...place }: At & { night?: boolean; w?: number; h?: number }) {
  return (
    <Put {...place}>
      <rect
        x={-w / 2}
        y={-h}
        width={w}
        height={h}
        rx={6}
        fill={night ? '#5b6bb5' : '#bfe6fb'}
        stroke="#fff"
        strokeWidth={7}
      />
      {night ? (
        <path d="M14-62a16 16 0 1 0 12 24 13 13 0 0 1-12-24Z" fill="#ffe9a3" />
      ) : (
        <>
          <circle cx={w / 2 - 22} cy={-h + 24} r={10} fill="#ffdf7a" />
          <path d={`M${-w / 2 + 4} -4V-24q22-16 44-4t${w - 52}-2V-4Z`} fill="#a9dc9c" />
        </>
      )}
      <path d={`M0${-h}V0M${-w / 2}${-h / 2}H${w / 2}`} stroke="#fff" strokeWidth={5} />
      <rect x={-w / 2 - 8} y={-3} width={w + 16} height={9} rx={4} fill="#f1e3cb" />
    </Put>
  )
}

/** A board on the wall, and what stands on it. */
export function Shelf({ w = 150, children, ...place }: At & { w?: number; children?: ReactNode }) {
  return (
    <Put {...place}>
      {children}
      <rect x={-w / 2} y={0} width={w} height={9} rx={4} fill="#cfa274" />
      <path d={`M${-w / 2 + 16} 9v12M${w / 2 - 16} 9v12`} stroke="#b98b5e" strokeWidth={5} strokeLinecap="round" />
    </Put>
  )
}

export function Books({ x = 0, y = 0, tall = 34 }: { x?: number; y?: number; tall?: number }) {
  const spines = ['#ff9f8f', '#8ecbff', '#ffd27a', '#a9dca0', '#c9a8f0', '#ff9fc4']
  return (
    <g transform={`translate(${x} ${y})`}>
      {spines.map((c, i) => (
        <rect key={c} x={i * 11} y={-(tall - (i % 3) * 5)} width={10} height={tall - (i % 3) * 5} rx={1.5} fill={c} />
      ))}
    </g>
  )
}

/** Boards of a floor, from this height down. */
export function Floor({ y, c = '#f0d3ab', line = '#e0bd8d' }: { y: number; c?: string; line?: string }) {
  return (
    <g>
      <rect x={0} y={y} width={1200} height={420 - y} fill={c} />
      <path
        d={`M0 ${y}H1200M0 ${y + 42}H1200M0 ${y + 94}H1200M150 ${y}v42M430 ${y}v42M690 ${y}v42M980 ${y}v42M290 ${y + 42}v52M560 ${y + 42}v52M840 ${y + 42}v52`}
        stroke={line}
        strokeWidth={3}
        fill="none"
      />
    </g>
  )
}

/** Broad stripes on a wall, all the way up. */
export function Stripes({ c, upTo }: { c: string; upTo: number }) {
  return (
    <path
      d={Array.from({ length: 15 }, (_, i) => `M${i * 80 + 10} -600h40V${upTo}h-40Z`).join('')}
      fill={c}
      opacity={0.5}
    />
  )
}

export function Lantern({ c = '#f0695e', ...place }: At & { c?: string }) {
  return (
    <Put {...place} does="w-ring">
      <path d="M0 0v16M0 58v14" stroke="#d9a441" strokeWidth={3} />
      <ellipse cx={0} cy={37} rx={24} ry={21} fill={c} />
      <path d="M-9 17q-7 20 0 40M9 17q7 20 0 40" stroke="#ffd98a" strokeWidth={2.4} fill="none" />
      <path d="M-11 15h22v5h-22ZM-11 55h22v5h-22Z" fill="#e9b64a" />
    </Put>
  )
}
