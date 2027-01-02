/** The hen house: a wall of boards, hens on their perch or somebody who buys eggs, and the table in front. */
import type { ReactNode } from 'react'
import { Figure } from '../../books/Figure'
import type { Buyer } from '../../games/eggs'
import { Hen, NestEgg } from './EggArt'

type Props = {
  /** How far the egg in the nest has got. */
  cracks: number
  /** It is right, and everybody is glad. */
  glad: boolean
  buyer?: Buyer
  /** What they want, in a bubble. */
  want?: ReactNode
  /** What they have got already. */
  basket?: ReactNode
  children: ReactNode
}

export const Barn = ({ cracks, glad, buyer, want, basket, children }: Props) => (
  <div className="egg-barn">
    <div className="egg-wall">
      {!buyer && <i className="egg-window" />}
      {buyer ? (
        <div className="egg-buyer">
          <Figure who={buyer} pose={glad ? 'cheer' : 'stand'} />
          {want !== undefined && <b className="egg-want">{want}</b>}
          {basket}
        </div>
      ) : (
        <div className="egg-perch">
          <Hen look={0} glad={glad} />
          <Hen look={1} glad={glad} />
          <Hen look={2} glad={glad} />
        </div>
      )}
      <NestEgg cracks={cracks} />
    </div>
    <div className="egg-table">{children}</div>
  </div>
)
