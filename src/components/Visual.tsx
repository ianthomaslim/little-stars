/**
 * Draws a Visual (letter, picture, shape, or a group of them) as one SVG, so
 * it scales to fill whatever box it is given on any screen.
 */
import type { ReactNode } from 'react'
import { emojiUrl } from '../data/emoji'
import { COLORS, SHAPE_PATHS } from '../data/shapes'
import { describe } from '../games/describe'
import type { Visual } from '../games/types'
import { Piece } from './Piece'

const CELL = 100

/** Draws one visual inside the square at (x, y) with the given size. */
function draw(visual: Visual, x: number, y: number, size: number, key: string): ReactNode {
  switch (visual.kind) {
    case 'glyph': {
      const small = /[a-z]/.test(visual.text) && visual.text.length === 1
      const fontSize = size * (visual.text.length > 2 ? 0.46 : visual.text.length > 1 ? 0.6 : 0.74)
      // Small letters share one baseline so tall letters and tails keep their meaning (b, p, d, q).
      const baseline = y + size * (small ? 0.68 : 0.5) + (small ? 0 : fontSize * 0.36)
      return (
        <text key={key} className="visual-glyph" x={x + size / 2} y={baseline} fontSize={fontSize} textAnchor="middle">
          {visual.text}
        </text>
      )
    }
    case 'emoji':
      return (
        <image
          key={key}
          href={emojiUrl(visual.id)}
          x={x + size * 0.06}
          y={y + size * 0.06}
          width={size * 0.88}
          height={size * 0.88}
        />
      )
    case 'shape': {
      const scale = ((size * 0.84) / 100) * (visual.scale ?? 1)
      return (
        <path
          key={key}
          d={SHAPE_PATHS[visual.shape]}
          fill={COLORS[visual.color]}
          stroke="rgba(20, 20, 50, 0.18)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          transform={`translate(${x + size / 2} ${y + size / 2}) rotate(${visual.turn ?? 0}) scale(${scale}) translate(-50 -50)`}
        />
      )
    }
    case 'sized': {
      const inner = size * visual.scale
      // Stand both sizes on the same ground line.
      return draw(visual.item, x + (size - inner) / 2, y + size * 0.96 - inner, inner, key)
    }
    case 'group': {
      const { cols } = groupGrid(visual)
      return Array.from({ length: visual.count }, (_, i) =>
        draw(visual.item, x + (i % cols) * CELL, y + Math.floor(i / cols) * CELL, CELL, `${key}-${i}`),
      )
    }
    case 'drawing': {
      const scale = size / Math.max(visual.width, visual.height)
      const left = x + (size - visual.width * scale) / 2
      const top = y + (size - visual.height * scale) / 2
      return (
        <g key={key} transform={`translate(${left} ${top}) scale(${scale})`}>
          {visual.parts.map((part, i) => (
            <Piece key={i} part={part} />
          ))}
        </g>
      )
    }
  }
}

function groupGrid(visual: Extract<Visual, { kind: 'group' }>): { cols: number; rows: number } {
  const cols = visual.cols ?? Math.min(5, Math.max(1, visual.count))
  const rows = visual.rows ?? Math.max(1, Math.ceil(visual.count / cols))
  return { cols, rows }
}

type Props = {
  visual: Visual
  className?: string
}

export function VisualView({ visual, className }: Props) {
  let width = CELL
  let height = CELL
  if (visual.kind === 'group') {
    const { cols, rows } = groupGrid(visual)
    width = cols * CELL
    height = rows * CELL
  }
  // A drawing keeps its own shape, so that a long thing can use the whole width of a button.
  if (visual.kind === 'drawing') {
    width = visual.width
    height = visual.height
  }
  return (
    <svg
      className={`visual ${className ?? ''}`}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={describe(visual)}
      focusable="false"
    >
      {visual.kind === 'drawing'
        ? visual.parts.map((part, i) => <Piece key={i} part={part} />)
        : draw(visual, 0, 0, CELL, 'v')}
    </svg>
  )
}
