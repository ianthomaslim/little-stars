/** Draws a picture to colour: as a small preview, as the page for painting by numbers, or in layers under and over the paint. */
import { COLORS, type ColorId } from '../data/shapes'
import { LINE, LINE_WIDTH, PAPER } from './ink'
import type { Page } from './pages'

type ArtProps = {
  page: Page
  /** The colour of each part, where it has one. */
  fills?: (ColorId | null)[]
  /** What is written on each part; nothing is written on a part that has been painted. */
  labels?: string[]
  /** How big a label of more than three signs is, in page units. */
  longSize?: number
  /** A part to shake gently: "not that one". */
  shake?: number | null
  className?: string
}

/** Lines that every part hides: drawn first, or cut away where a part lies over them. */
function Behind({ page, mask }: { page: Page; mask?: string }) {
  if (!page.back) return null
  return (
    <g mask={mask}>
      {page.back.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={LINE} strokeWidth={LINE_WIDTH} strokeLinecap="round" />
      ))}
    </g>
  )
}

function Extras({ page }: { page: Page }) {
  return (
    <>
      {page.lines?.map((d, i) => (
        <path key={`l${i}`} d={d} fill="none" stroke={LINE} strokeWidth={LINE_WIDTH} strokeLinecap="round" />
      ))}
      {page.solids?.map((d, i) => (
        <path key={`s${i}`} d={d} fill={LINE} />
      ))}
    </>
  )
}

/** The whole picture in one drawing. Each part hides what lies behind it. */
export function PageArt({ page, fills, labels, longSize = 5, shake, className }: ArtProps) {
  return (
    <svg className={`page-art ${className ?? ''}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <Behind page={page} />
      {page.regions.map((region, i) => (
        <path
          key={i}
          d={region.d}
          fill={fills?.[i] ? COLORS[fills[i]] : PAPER}
          stroke={LINE}
          strokeWidth={LINE_WIDTH}
          strokeLinejoin="round"
        />
      ))}
      <Extras page={page} />
      {labels &&
        page.regions.map((region, i) =>
          fills?.[i] ? null : (
            <text
              key={i}
              className={`page-label ${shake === i ? 'shake' : ''}`}
              x={region.at[0]}
              y={region.at[1]}
              fontSize={labels[i].length > 3 ? longSize : labels[i].length > 1 ? 5.8 : 9}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {labels[i]}
            </text>
          ),
        )}
    </svg>
  )
}

/** Just the colours, to go underneath the paint. */
export function PageFills({ page, fills }: { page: Page; fills: (ColorId | null)[] }) {
  return (
    <svg className="page-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {page.regions.map((region, i) => (
        <path key={i} d={region.d} fill={fills[i] ? COLORS[fills[i]] : PAPER} />
      ))}
    </svg>
  )
}

/**
 * Just the lines, to go on top of the paint. A line that another part covers
 * must not show through, so each part's outline is masked by the parts above it.
 */
export function PageLines({ page }: { page: Page }) {
  const id = (i: number) => `page-${page.id}-over-${i}`
  return (
    <svg className="page-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <mask id={id(-1)} maskUnits="userSpaceOnUse" x={-5} y={-5} width={110} height={110}>
          <rect x={-5} y={-5} width={110} height={110} fill="#fff" />
          {page.regions.map((above, j) => (
            <path key={j} d={above.d} fill="#000" />
          ))}
        </mask>
        {page.regions.map((_, i) => (
          <mask key={i} id={id(i)} maskUnits="userSpaceOnUse" x={-5} y={-5} width={110} height={110}>
            <rect x={-5} y={-5} width={110} height={110} fill="#fff" />
            {page.regions.slice(i + 1).map((above, j) => (
              <path key={j} d={above.d} fill="#000" />
            ))}
          </mask>
        ))}
      </defs>
      <Behind page={page} mask={`url(#${id(-1)})`} />
      {page.regions.map((region, i) => (
        <path
          key={i}
          d={region.d}
          fill="none"
          stroke={LINE}
          strokeWidth={LINE_WIDTH}
          strokeLinejoin="round"
          mask={`url(#${id(i)})`}
        />
      ))}
      <Extras page={page} />
    </svg>
  )
}
