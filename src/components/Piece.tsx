/** One piece of a drawing that is put together out of plain shapes. */
import { emojiUrl } from '../data/emoji'
import { COLORS, SHAPE_PATHS, type ColorId } from '../data/shapes'
import type { Part } from '../games/types'

/** The outline of a piece that fills its box from edge to edge. */
function outline({ shape, x, y, w, h }: Part): string {
  const right = x + w
  const bottom = y + h
  switch (shape) {
    case 'circle':
      return `M${x} ${y + h / 2}A${w / 2} ${h / 2} 0 1 1 ${right} ${y + h / 2}A${w / 2} ${h / 2} 0 1 1 ${x} ${y + h / 2}Z`
    case 'triangle':
      return `M${x + w / 2} ${y}L${right} ${bottom}H${x}Z`
    case 'corner':
      return `M${x} ${y}L${right} ${bottom}H${x}Z`
    case 'half circle':
      return `M${x} ${bottom}A${w / 2} ${h} 0 0 1 ${right} ${bottom}Z`
    case 'quarter circle':
      return `M${x} ${y}A${w} ${h} 0 0 1 ${right} ${bottom}H${x}Z`
    case 'arrow':
      return `M${x + w / 2} ${y}L${right} ${y + h * 0.46}H${x + w * 0.7}V${bottom}H${x + w * 0.3}V${y + h * 0.46}H${x}Z`
    default:
      return `M${x} ${y}H${right}V${bottom}H${x}Z`
  }
}

export function Piece({ part }: { part: Part }) {
  const { shape, x, y, w, h, turn } = part
  const fill = part.fill.startsWith('#') ? part.fill : COLORS[part.fill as ColorId]
  const look = part.dashed ? { className: 'piece-empty' } : { className: 'piece', fill }
  const turned = part.flip
    ? `translate(${x * 2 + w} 0) scale(-1 1)`
    : turn
      ? `rotate(${turn} ${x + w / 2} ${y + h / 2})`
      : ''
  if (shape === 'text') {
    const [from, to] = part.mark ?? [0, 0]
    return (
      <text
        className="piece-text"
        x={x + w / 2}
        y={y + h / 2}
        fontSize={h}
        fill={fill}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {part.text?.slice(0, from)}
        <tspan className="lit">{part.text?.slice(from, to)}</tspan>
        {part.text?.slice(to)}
      </text>
    )
  }
  if (shape === 'picture') {
    return part.picture ? <image href={emojiUrl(part.picture)} x={x} y={y} width={w} height={h} /> : null
  }
  if (shape === 'pill' || shape === 'tile') {
    const round = Math.min(w, h) * (shape === 'pill' ? 0.5 : 0.16)
    return <rect {...look} x={x} y={y} width={w} height={h} rx={round} transform={turned || undefined} />
  }
  if (shape === 'star' || shape === 'heart') {
    // These two are drawn with a little room round them: 8 to 92 of 100 or so.
    const scale = Math.min(w, h) / 84
    return (
      <path
        {...look}
        d={SHAPE_PATHS[shape]}
        transform={`${turned} translate(${x + w / 2 - 50 * scale} ${y + h / 2 - 50 * scale}) scale(${scale})`}
      />
    )
  }
  return <path {...look} d={outline(part)} transform={turned || undefined} />
}
