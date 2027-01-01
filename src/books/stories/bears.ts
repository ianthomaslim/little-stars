import type { RawBook } from '../book'

/** After an English fairy tale; here she says sorry. */
export const BEARS: RawBook = {
  id: 'bears',
  title: 'Goldilocks and the Three Bears',
  colour: '#c98a4b',
  cast: {
    goldilocks: { called: 'Goldilocks', art: 'girl', voice: 'girl', wears: 'dress-blue' },
    father: { called: 'Father Bear', art: 'bear', voice: 'deep', wears: 'shirt-green' },
    mother: { called: 'Mother Bear', art: 'bear', voice: 'kind', wears: 'apron-white' },
    baby: { called: 'Baby Bear', art: 'bear', voice: 'small', wears: 'overalls-red' },
  },
  cover: ['wood', 'father:stand 18 90 60, mother:stand 42 92 52, baby:wave 63 94 36, goldilocks:wave 85 93 48'],
  pages: [
    [
      'wood',
      'house 18 70 46, father:stand 44 92 60, mother:stand 66 92 50, baby:wave 84 92 34 bob',
      'Three bears lived in a house in the wood.',
      'A big father bear, a mother bear, and a little baby bear.',
    ],
    [
      'kitchen',
      'father:stand 22 84 58, mother:hold 50 84 50, baby:cheer 76 84 36, table 50 98 32, hotbowl 24 75 20, hotbowl 50 75 16, hotbowl 74 75 12',
      'One morning, their porridge was too hot.',
      'father: Let us go for a walk.',
    ],
    [
      'wood',
      'house 70 76 56, goldilocks:walk 34 92 46 walk',
      'A girl came to the house. Her name was Goldilocks.',
      'Knock, knock! Nobody was there. So she went in.',
    ],
    [
      'kitchen',
      'goldilocks:cheer 50 80 48, table 50 98 32, hotbowl 24 75 20, bowl 50 75 11, smallbowl 74 75 9',
      'goldilocks: This porridge is too hot. This one is too cold.',
      'goldilocks: And this one is just right!',
    ],
    ['kitchen', 'goldilocks:hold 50 88 52 bob, table 50 98 28, emptybowl 50 77 12', 'And she ate it all up.'],
    [
      'room',
      'chair 18 90 50, chair 46 90 40, brokenchair 82 95 17, goldilocks:sit 74 95 46 shake',
      'goldilocks: This chair is too hard. This one is too soft. And this one is just right!',
      'Crack! The little chair broke.',
    ],
    [
      'bedroom',
      'bed 24 80 38, bed 78 80 32, bed 48 97 28, goldilocks:sleep 47 88 40 snore, blanket 48 97 28, zzz 24 60 10 float',
      'Goldilocks was tired. So she lay down on the smallest bed.',
      'And soon she was fast asleep.',
    ],
    [
      'kitchen',
      'father:stand 20 84 58, mother:hold 48 84 50, baby:cheer 76 84 36 shake, table 50 98 32, bowl 24 75 15, bowl 50 75 11, emptybowl 74 75 9',
      'father: Who has been eating my porridge?',
      'mother: Who has been eating my porridge?',
      'baby: Somebody has eaten mine all up!',
    ],
    [
      'room',
      'chair 12 88 50, father:stand 30 92 58, chair 47 86 40, mother:stand 60 92 50, baby:cheer 80 92 34 shake, brokenchair 93 95 14',
      'father: Who has been sitting in my chair?',
      'mother: Who has been sitting in my chair?',
      'baby: Somebody has broken mine!',
    ],
    [
      'bedroom',
      'bed 46 95 38, goldilocks:sleep 45 82 46 snore, blanket 46 95 38, father:stand 12 92 58, mother:stand 88 92 50, baby:cheer 74 95 34 hop',
      'baby: Somebody is sleeping in my bed!',
      'baby: And here she is!',
    ],
    [
      'wood',
      'house 20 72 48, father:wave 26 86 36, mother:stand 38 88 32, baby:wave 48 90 24, goldilocks:run 78 92 44 run',
      'Goldilocks woke up. Three bears! Oh, dear!',
      'She ran all the way home.',
    ],
    [
      'wood',
      'house 20 72 48, baby:cheer 34 92 34 hop, chair 58 92 26, goldilocks:hold 78 92 46',
      'The next day, she came back with a new little chair.',
      'goldilocks: I am sorry. Next time, I will ask first.',
    ],
    [
      'kitchen',
      'father:stand 16 84 56, mother:hold 38 84 50, baby:cheer 60 84 36 hop, goldilocks:hold 82 84 44, table 50 98 32, bowl 18 75 14, bowl 38 75 11, smallbowl 60 75 9, bowl 82 75 10',
      'And then they all had porridge together.',
      'It was just right.',
    ],
  ],
}
