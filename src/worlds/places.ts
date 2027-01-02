/** Which game is played where. Games that bring a whole world of their own are not in this list. */
import type { ReactNode } from 'react'
import type { GameId } from '../data/games'
import {
  bedroom,
  classroom,
  kitchen,
  library,
  moon,
  nightmarket,
  party,
  pendopo,
  playroom,
  temple,
  tower,
  workshop,
} from './indoors'
import {
  bees,
  evening,
  fair,
  farm,
  jungle,
  lawn,
  leaves,
  mountains,
  park,
  pond,
  railway,
  shops,
  street,
  town,
} from './outdoors'

export type Place = {
  /** What is behind everything, as a background. */
  sky: string
  /** What hangs or floats at the top: 1200 wide. */
  top?: ReactNode
  /** What stands at the bottom: 1200 wide, 400 high. */
  ground: ReactNode
}

export const PLACES: Partial<Record<GameId, Place>> = {
  numbers: railway,
  bonds: farm,
  sums: party,
  compare: leaves,
  shapes: street,
  patterns: bees,
  oddone: moon,
  letters: pond,
  wizard: tower,
  robot: workshop,
  tracing: classroom,
  feed: kitchen,
  dots: evening,
  puzzle: playroom,
  story: library,
  ladybird: lawn,
  bag: bedroom,
  puppets: fair,
  shop: shops,
  share: park,
  party,
  bridge: mountains,
  clock: town,
  dragon: temple,
  angklung: pendopo,
  satay: nightmarket,
  drums: jungle,
}
