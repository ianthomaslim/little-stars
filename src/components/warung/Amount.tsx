/** Amounts to read: on a tag, and as beads, one for every thousand. */
import { written } from '../../data/warung'
import type { Run } from './beads'

/** The thousands are large, the noughts after them small: 3.000 is a three first of all. */
export function Amount({ of }: { of: number }) {
  const rest = of % 1000
  if (of < 1000 || rest > 0) return <b className="warung-amount">{written(of)}</b>
  return (
    <b className="warung-amount">
      {of / 1000}
      <small>.000</small>
    </b>
  )
}

/** Beads in a row, five and five, as on a counting frame. A five hundred is half a bead. */
export function Beads({ runs }: { runs: readonly Run[] }) {
  const beads = runs.flatMap(({ as, amount }) => [
    ...Array.from({ length: Math.floor(amount / 1000) }, () => ({ as, half: false })),
    ...(amount % 1000 ? [{ as, half: true }] : []),
  ])
  return (
    <span className={`warung-beads ${beads.length > 10 ? 'many' : ''}`} aria-hidden="true">
      {beads.map(({ as, half }, i) => (
        <i key={i} className={`${as} ${half ? 'half' : ''}`} />
      ))}
    </span>
  )
}
