/** Something that has come to life: a fish, ten birds, or a mouth on a kite. It moves each time `go` changes. */
import type { CSSProperties } from 'react'
import { Look } from '../components/Look'
import type { Life } from '../data/brush'
import { emojiUrl, type EmojiId } from '../data/emoji'

type Place = [x: number, y: number, size: number]

/** How many stand side by side, row after row. */
const ROWS: Record<number, number[]> = {
  2: [2],
  3: [1, 2],
  4: [2, 2],
  5: [2, 3],
  6: [3, 3],
  7: [3, 4],
  8: [3, 2, 3],
  9: [3, 3, 3],
  10: [3, 4, 3],
}

/** Where each of them is, in parts of a hundred of a box that is half as wide again as it is high. */
function flock(count: number): Place[] {
  const rows = ROWS[count]
  const most = Math.max(...rows)
  const size = Math.min(92 / most, 62 / rows.length)
  return rows.flatMap((n, row) =>
    Array.from({ length: n }, (_, i): Place => {
      // Not in rank and file: every other one is a little higher.
      const up = ((i + row) % 2 ? 1 : -1) * 4
      const x = 50 + (i - (n - 1) / 2) * (100 / most) + (row % 2 && n === most ? 3 : 0)
      return [x, ((row + 0.5) / rows.length) * 100 + up, size]
    }),
  )
}

const Picture = ({ of }: { of: EmojiId }) => <img src={emojiUrl(of)} alt="" draggable={false} />

/** A mouth, a hand or a heart has no legs to stand on. It is painted on a kite and flies. */
function Kite({ of }: { of: EmojiId }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 78q-9 5 0 9t-2 9" fill="none" stroke="#C8372D" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M49 86l-9-4v8zM49 86l9-4v8zM48 96l-7-3v6zM48 96l7-3v6z" fill="#F2A93B" />
      <path d="M50 1 91 38 50 79 9 38z" fill="#FFF6DF" stroke="#8C5A2B" strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M50 1 91 38H9z" fill="#F7C9A8" opacity={0.75} />
      <path d="M50 1v78M9 38h82" stroke="#8C5A2B" strokeWidth={1.4} opacity={0.5} />
      <image href={emojiUrl(of)} x={28} y={17} width={44} height={44} />
    </svg>
  )
}

/** A gate in a garden wall. Its doors swing open, and somebody is behind them. */
function Gate() {
  return (
    <svg className="living-gate" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M12 98V34h76v64z" fill="#E9DFC9" stroke="#8C7B62" strokeWidth={2.4} />
      <path d="M24 98V42h52v56z" fill="#5B7F6B" />
      <image className="living-guest" href={emojiUrl('cat')} x={29} y={51} width={42} height={42} />
      <g className="living-door left">
        <path d="M24 42h26v56H24z" fill="#C8472F" stroke="#7E2317" strokeWidth={2} />
        <circle cx={45} cy={71} r={2.8} fill="#F2C14E" />
      </g>
      <g className="living-door right">
        <path d="M50 42h26v56H50z" fill="#C8472F" stroke="#7E2317" strokeWidth={2} />
        <circle cx={55} cy={71} r={2.8} fill="#F2C14E" />
      </g>
      <path d="M2 34q16-4 22-20h52q6 16 22 20l-3 7H5z" fill="#4F6475" stroke="#33434F" strokeWidth={2} />
      <path d="M18 27h64M24 20h52" stroke="#7A90A0" strokeWidth={2} />
    </svg>
  )
}

function Body({ life: { picture, count, art, kite } }: { life: Life }) {
  if (art === 'gate') return <Gate />
  if (art) return <Look look={{ view: art }} />
  if (kite) return <Kite of={picture} />
  if (!count || count === 1) return <Picture of={picture} />
  return flock(count).map(([x, y, size], i) => (
    <span
      key={i}
      className="living-one"
      style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, '--nth': i } as CSSProperties}
    >
      <Picture of={picture} />
    </span>
  ))
}

type Props = {
  life: Life
  /** Counts how often it was woken. At 0 it is still. */
  go: number
  /** It is being born: black as ink at first, and then its colours come. */
  born?: boolean
}

export function Living({ life, go, born }: Props) {
  const many = (life.count ?? 1) > 1
  return (
    <span key={go} className={`living ${many ? 'many' : ''} ${go ? `goes ${life.move}` : ''} ${born ? 'born' : ''}`}>
      <span className="living-body">
        <Body life={life} />
      </span>
      {born && (
        <span className="living-body ink" aria-hidden="true">
          <Body life={life} />
        </span>
      )}
    </span>
  )
}
