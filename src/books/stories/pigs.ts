import type { RawBook } from '../book'

/** After an English fairy tale; nobody is eaten. */
export const PIGS: RawBook = {
  id: 'pigs',
  title: 'The Three Little Pigs',
  colour: '#ff8fa3',
  cast: {
    piga: { called: 'The first pig', art: 'pig', voice: 'cheeky', wears: 'scarf-yellow' },
    pigb: { called: 'The second pig', art: 'pig', voice: 'small', wears: 'shirt-blue' },
    pigc: { called: 'The third pig', art: 'pig', voice: 'kind', wears: 'overalls-red' },
    wolf: { called: 'Wolf', art: 'wolf', voice: 'deep' },
  },
  cover: ['meadow', 'brickhouse 74 84 50, piga:cheer 17 92 44, pigb:cheer 36 94 44, pigc:wave 55 92 44'],
  pages: [
    [
      'meadow',
      'piga:walk 26 90 44 walk, pigb:walk 50 92 44 walk, pigc:walk 74 90 44 walk',
      'Three little pigs went out to build their own houses.',
    ],
    [
      'meadow',
      'strawhouse 66 84 54, piga:cheer 26 92 44 hop, straw 44 94 11',
      'The first pig made a house of straw. It was quick and easy.',
      'piga: Now I can play all day!',
    ],
    [
      'wood',
      'stickhouse 66 84 54, pigb:cheer 26 92 44 hop, sticks 44 94 11',
      'The second pig made a house of sticks.',
      'pigb: Now I can play, too!',
    ],
    [
      'field',
      'brickhouse 66 84 58, pigc:hold 28 92 44 bob, bricks 44 95 13',
      'The third pig made a house of bricks.',
      'It was hard work. It took a long, long time.',
    ],
    [
      'meadow',
      'strawhouse 72 84 54, piga:head 72 83 30 bob, wolf:walk 26 92 58 bob',
      'One day, a big wolf came by.',
      'wolf: Little pig, little pig, let me in!',
      'piga: No, no, no! I will not let you in!',
    ],
    [
      'meadow',
      'strawhouse 78 84 52 shake, wolf:cheer 22 92 58 bob, whoosh 50 66 26 blow',
      'wolf: Then I will huff, and I will puff, and I will blow your house down!',
    ],
    [
      'wood',
      'straw 14 94 14 shake, whoosh 24 66 20 blow, piga:run 46 90 44 run, stickhouse 84 82 50',
      'Whoosh! Down came the straw.',
      'The first pig ran to the house of sticks.',
    ],
    [
      'wood',
      'stickhouse 78 84 52 shake, wolf:cheer 22 92 58 bob, whoosh 48 66 26 blow',
      'wolf: Little pigs, little pigs, let me in!',
      'wolf: Or I will huff, and I will puff, and I will blow your house down!',
    ],
    [
      'field',
      'sticks 12 95 14 shake, piga:run 32 92 42 run, pigb:run 54 92 42 run, brickhouse 84 84 52',
      'Whoosh! Down came the sticks.',
      'The two pigs ran to the house of bricks.',
    ],
    [
      'field',
      'brickhouse 76 88 66, piga:head 63 69 23 bob, pigb:head 89 69 23 bob, pigc:head 76 87 32, wolf:cheer 24 94 58 bob, whoosh 46 62 24 blow',
      'The wolf huffed. The wolf puffed. He huffed and he puffed.',
      'But the bricks did not move at all.',
    ],
    [
      'field',
      'brickhouse 78 84 56, piga:head 67 68 20 bob, pigb:head 89 68 20 bob, pigc:head 78 83 27, wolf:doze 30 94 58 snore',
      'The wolf had no more puff.',
      'wolf: Bricks! I am too tired for bricks.',
      'And he went home, and he never came back.',
    ],
    [
      'kitchen',
      'piga:cheer 24 84 48 hop, pigb:cheer 50 84 48 hop, pigc:hold 76 84 48, table 50 98 32, bowl 26 75 12, soup 50 76 20, bowl 75 75 12',
      'The three little pigs danced and had hot soup.',
      'pigc: Good work takes time.',
    ],
  ],
}
