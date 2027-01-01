/** Anybody or anything that the boat can carry. */
import { isWarga, type Muatan } from '../../data/nusantara'
import { HartaArt } from './HartaArt'
import { WargaArt } from './WargaArt'

export function MuatanArt({ what }: { what: Muatan }) {
  return isWarga(what) ? <WargaArt who={what} /> : <HartaArt what={what} />
}
