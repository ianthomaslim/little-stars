/** What lies on the table: boxes of ten on the left, and single eggs on the right, as the digits of a number stand. */
import type { CSSProperties } from 'react'
import { BOX, type Lot } from '../../games/eggs'
import { unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'
import { Box, Egg } from './EggArt'
import { columns } from './places'

type Props = {
  /** Full boxes. */
  tens: number
  /** A box that is open, with so many eggs in it: it stands after the full ones. */
  open?: number | null
  /** Places for single eggs, and which of them are empty by now. */
  ones: number
  taken?: readonly number[]
  /** As big as if this lay here: two lots side by side are drawn to one measure. */
  like?: Lot
  /** One big box with the eggs under it, where the table is upright. */
  stacked?: boolean
  /** The number under it: each digit under what it stands for. */
  digits?: boolean
  pointed?: 'box' | 'egg' | null
  onBox?: () => void
  onEgg?: (place: number) => void
  boxLabel?: string
  eggLabel?: string
}

export function Stock({
  tens,
  open = null,
  ones,
  taken = [],
  like,
  stacked = false,
  digits = false,
  pointed = null,
  onBox,
  onEgg,
  boxLabel = 'The box',
  eggLabel = 'An egg',
}: Props) {
  const boxes = [...Array.from({ length: tens }, () => BOX), ...(open === null ? [] : [open])]
  const last = Array.from({ length: ones }, (_, i) => i).findLast((i) => !taken.includes(i))
  const style = {
    ...columns(like?.tens ?? boxes.length, like?.ones ?? ones, !!like),
    ['--share' as string]: boxes.length === 0 ? 0 : (like?.ones ?? ones) === 0 ? 1 : 0.55,
  } as CSSProperties
  return (
    <div className={`egg-stock ${stacked ? 'is-stacked' : ''} ${onEgg ? 'can-tap' : ''}`} style={style}>
      <div className={`egg-lot ${digits ? 'has-digits' : ''} ${ones > 0 ? '' : 'is-round'}`}>
        {boxes.length > 0 && (
          <div className="egg-part">
            <div className="egg-tens">
              {boxes.map((have, i) => {
                const inside = (
                  <>
                    <Box have={have} tone={i} />
                    {have === BOX && <b className="egg-ten">{BOX}</b>}
                    {pointed === 'box' && i === boxes.length - 1 && <Hand className="egg-points" />}
                  </>
                )
                return onBox ? (
                  <button
                    key={i}
                    className="egg-box"
                    aria-label={boxLabel}
                    onClick={() => {
                      unlockAudio()
                      onBox()
                    }}
                  >
                    {inside}
                  </button>
                ) : (
                  <span key={i} className={`egg-box ${have === BOX ? 'is-full' : ''}`}>
                    {inside}
                  </span>
                )
              })}
            </div>
            {digits && <b className="egg-digit is-tens">{tens}</b>}
          </div>
        )}
        {(ones > 0 || digits) && (
          <div className="egg-part">
            <div className="egg-ones">
              {Array.from({ length: ones }, (_, i) => {
                const inside = (
                  <>
                    <Egg tone={i * 3 + ones} />
                    {pointed === 'egg' && i === last && <Hand className="egg-points" />}
                  </>
                )
                const className = `egg-loose ${taken.includes(i) ? 'is-taken' : ''}`
                return onEgg ? (
                  <button
                    key={i}
                    className={className}
                    aria-label={eggLabel}
                    disabled={taken.includes(i)}
                    onClick={() => {
                      unlockAudio()
                      onEgg(i)
                    }}
                  >
                    {inside}
                  </button>
                ) : (
                  <span key={i} className={className}>
                    {inside}
                  </span>
                )
              })}
            </div>
            {digits && <b className="egg-digit is-ones">{ones - taken.length}</b>}
          </div>
        )}
      </div>
    </div>
  )
}
