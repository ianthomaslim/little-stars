/** One toy, out of the box. When it is put back, the box is there again, or a break if it is time for one. */
import { useEffect } from 'react'
import type { ToyId } from '../data/toys'
import { goInstead } from '../lib/router'
import { breakDue } from '../lib/session'
import { stopSpeaking } from '../lib/speech'
import { AuthorToy } from '../toys/AuthorToy'
import { BandToy } from '../toys/BandToy'
import { BooksToy } from '../toys/BooksToy'
import { CopycatToy } from '../toys/CopycatToy'
import { DanceToy } from '../toys/DanceToy'
import { DinoToy } from '../toys/DinoToy'
import { GlobeToy } from '../toys/GlobeToy'
import { WeatherToy } from '../toys/WeatherToy'
import { SpaceToy } from '../toys/SpaceToy'
import { CongklakToy } from '../toys/CongklakToy'
import { RowsToy } from '../toys/RowsToy'
import { SnakesToy } from '../toys/SnakesToy'
import { DoctorToy } from '../toys/DoctorToy'
import { DressToy } from '../toys/DressToy'
import { FireworksToy } from '../toys/FireworksToy'
import { GardenToy } from '../toys/GardenToy'
import { HouseToy } from '../toys/HouseToy'
import { HuntToy } from '../toys/HuntToy'
import { KitchenToy } from '../toys/KitchenToy'
import { MarblesToy } from '../toys/MarblesToy'
import { MirrorToy } from '../toys/MirrorToy'
import { MixupsToy } from '../toys/MixupsToy'
import { BlocksToy } from '../toys/BlocksToy'
import { PetToy } from '../toys/PetToy'
import { PotsToy } from '../toys/PotsToy'
import { BatikToy } from '../toys/BatikToy'
import { PaperToy } from '../toys/PaperToy'
import { CardsToy } from '../toys/CardsToy'
import { FlipToy } from '../toys/FlipToy'
import { SnowToy } from '../toys/SnowToy'
import { SandToy } from '../toys/SandToy'
import { TankToy } from '../toys/TankToy'
import { SingToy } from '../toys/SingToy'
import { TheatreToy } from '../toys/TheatreToy'
import { TrainToy } from '../toys/TrainToy'

type Props = {
  toy: ToyId
  /** Called instead of going back when the play timer has run out. */
  onBreak: () => void
}

const PARTS = {
  books: BooksToy,
  author: AuthorToy,
  pet: PetToy,
  house: HouseToy,
  garden: GardenToy,
  dinos: DinoToy,
  space: SpaceToy,
  globe: GlobeToy,
  weather: WeatherToy,
  snakes: SnakesToy,
  rows: RowsToy,
  congklak: CongklakToy,
  doctor: DoctorToy,
  dance: DanceToy,
  dressup: DressToy,
  copycat: CopycatToy,
  theatre: TheatreToy,
  marbles: MarblesToy,
  pots: PotsToy,
  batik: BatikToy,
  paper: PaperToy,
  cards: CardsToy,
  flip: FlipToy,
  snow: SnowToy,
  hunt: HuntToy,
  mixups: MixupsToy,
  blocks: BlocksToy,
  sand: SandToy,
  train: TrainToy,
  fireworks: FireworksToy,
  mirror: MirrorToy,
  band: BandToy,
  sing: SingToy,
  kitchen: KitchenToy,
  tank: TankToy,
} satisfies Record<ToyId, unknown>

export function Toy({ toy, onBreak }: Props) {
  // The device's own Back button leaves too, and what was being said must not go on over the next screen.
  useEffect(() => stopSpeaking, [])
  const back = () => {
    stopSpeaking()
    if (breakDue()) onBreak()
    else goInstead('/toys')
  }
  const Part = PARTS[toy]
  return <Part onBack={back} />
}
