/**
 * The question games, each with something to fill: a train, a nest, a cake. Every question adds one more, and when the
 * round is over it does what it is there for.
 */
import type { QuizGameId } from './games'

export type RideId = 'train' | 'eggs' | 'cake' | 'caterpillar' | 'houses' | 'flowers' | 'rocket' | 'ducks'

export type Ride = {
  id: RideId
  /** Said before the first question, the first time she sees it. */
  hello: string
  /** Said while it sets off. */
  end: string
}

export const RIDES: Record<QuizGameId, Ride> = {
  numbers: { id: 'train', hello: "Let's fill the train!", end: 'The train is full. Off it goes!' },
  bonds: { id: 'eggs', hello: "Let's hatch the eggs!", end: 'All the chicks are out!' },
  sums: { id: 'cake', hello: "Let's light the candles!", end: 'What a lovely cake! Make a wish!' },
  compare: { id: 'caterpillar', hello: "Let's help the caterpillar grow!", end: 'Look! Now it is a butterfly!' },
  shapes: { id: 'houses', hello: "Let's switch on the lights!", end: 'Everybody is home!' },
  patterns: { id: 'flowers', hello: "Let's grow some flowers!", end: 'What a lovely garden!' },
  oddone: { id: 'rocket', hello: "Let's fill the rocket!", end: 'Three, two, one, lift off!' },
  letters: { id: 'ducks', hello: "Let's find the little ducks!", end: 'Here are all the little ducks!' },
}

/** All that can be said about them, for the recordings. */
export const RIDE_SAYS: string[] = Object.values(RIDES).flatMap(({ hello, end }) => [hello, end])
