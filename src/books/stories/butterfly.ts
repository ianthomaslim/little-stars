import type { RawBook } from '../book'

/** No tale, but what really happens: how a butterfly grows. */
export const BUTTERFLY: RawBook = {
  id: 'butterfly',
  title: 'From Egg to Butterfly',
  colour: '#c2668f',
  cast: {},
  called: { chrysalisopen: 'chrysalis' },
  cover: ['garden', 'eatenleaf 30 92 34, caterpillar 32 78 26, butterfly 70 56 40'],
  pages: [
    ['garden', 'eggleaf 50 84 62', 'Look! There is a tiny egg on this leaf.'],
    [
      'garden',
      'sun 84 24 20 bob, eggleaf 50 92 54, caterpillar 52 62 16 bob',
      'One warm morning, the egg opens.',
      'Out comes a little caterpillar!',
    ],
    [
      'garden',
      'eatenleaf 50 90 58, caterpillar 34 58 20 bob',
      'It is very hungry. First it eats its egg.',
      'Then it eats the leaf. Munch, munch, munch!',
    ],
    [
      'garden',
      'eatenleaf 26 90 40, eatenleaf 76 94 40, caterpillar 50 74 32 bob',
      'It eats, and it grows. Soon its skin is too small.',
      'So it takes off the old skin. There is a new one under it!',
    ],
    ['garden', 'caterpillar 50 90 62 bob', 'Now it is big and fat.', 'It has eaten enough.'],
    [
      'wood',
      'twig 50 26 16, chrysalis 52 74 52',
      'It hangs upside down on a twig, and makes a hard case.',
      'This is called a chrysalis.',
    ],
    [
      'night',
      'moon 82 28 16, twig 46 26 16, chrysalis 48 74 52',
      'It looks as if it is asleep.',
      'But inside, something wonderful is happening.',
    ],
    [
      'wood',
      'raincloud 78 30 24 float, twig 42 26 16, chrysalis 44 74 52 sway',
      'Two weeks go by. There is sun, and there is rain.',
    ],
    ['wood', 'twig 50 26 16, chrysalisopen 52 74 52 shake', 'Then the case opens. Who is coming out?'],
    [
      'wood',
      'twig 50 26 16, chrysalisopen 36 72 46, butterfly 64 80 42 bob',
      'It is a butterfly! Its wings are still soft and wet.',
      'It waits for the sun to dry them.',
    ],
    [
      'garden',
      'sunflower 24 94 54 sway, tulip 80 96 36 sway, butterfly 50 52 34 float',
      'And then it flies, from flower to flower.',
      'It drinks the sweet juice inside them.',
    ],
    [
      'garden',
      'eggleaf 40 90 54, butterfly 72 50 34 float',
      'One day, it lays a tiny egg on a leaf.',
      'And then it all begins again!',
    ],
  ],
}
