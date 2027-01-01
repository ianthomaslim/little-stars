/** The boat is there: a postcard of what there is to see. */
import { PULAU, type Muatan, type PulauId } from '../../data/nusantara'
import { Outline } from './Deck'
import { MuatanArt } from './MuatanArt'

export function Arrival({ id, what }: { id: PulauId; what: Muatan }) {
  return (
    <div className={`pulau-card at-${id}`}>
      <span className="pulau-card-land">
        <Outline id={id} />
      </span>
      <span className="pulau-card-art">
        <MuatanArt what={what} />
      </span>
      <b>{PULAU[id].name}</b>
    </div>
  )
}
