import type { RawBook } from '../book'

/** After a Chinese tale. */
export const MOON: RawBook = {
  id: 'moon',
  title: 'The Monkeys and the Moon',
  colour: '#3f5fb0',
  cast: {
    kiki: { called: 'The little monkey', art: 'monkey', voice: 'small', wears: 'scarf-yellow' },
    big: { called: 'The big monkey', art: 'monkey', voice: 'cheeky', wears: 'scarf-red' },
    old: { called: 'The old monkey', art: 'monkey', voice: 'old', wears: 'scarf-white' },
  },
  cover: ['lake', 'fullmoon 74 34 30, watermoon 74 86 16, kiki:sit 26 93 56'],
  pages: [
    [
      'lake',
      'kiki:sit 16 94 46 bob, watermoon 66 84 20 bob',
      'One night, a little monkey sat by the lake.',
      'He looked down into the water.',
    ],
    [
      'lake',
      'kiki:cheer 18 94 46 shake, watermoon 66 84 20 bob',
      'kiki: Help! Help!',
      'kiki: The moon has fallen into the lake!',
    ],
    [
      'lake',
      'kiki:cheer 12 94 38, big:run 30 92 50 run, old:walk 49 95 46 walk, watermoon 84 84 16 bob',
      'All the monkeys came running.',
      'big: Oh no! The moon will get cold in there!',
    ],
    [
      'lake',
      'old:wave 24 94 50, kiki:stand 46 94 36, watermoon 76 84 18 bob',
      'old: We must get it out. We will make a chain.',
    ],
    [
      'lake',
      'kiki:hang 50 93 21, big:hang 50 75 24, old:hang 50 54 25, watermoon 70 93 16 bob',
      'The old monkey held on to the tree. The big monkey held on to him.',
      'And at the very end hung the little monkey.',
    ],
    [
      'lake',
      'kiki:hang 62 82 62 swing, brokenmoon 66 90 26 shake',
      'He touched the moon with his toe. Splash!',
      'The moon broke into a hundred pieces.',
    ],
    [
      'lake',
      'kiki:sit 36 94 50, brokenmoon 70 90 22 bob',
      'kiki: Oh no! I broke the moon!',
      'Nobody said a word. They waited.',
    ],
    [
      'lake',
      'kiki:stand 30 94 46, big:cheer 12 94 46, watermoon 68 86 22 bob',
      'And look! All the pieces came back together.',
      'big: It is whole again!',
    ],
    [
      'lake',
      'fullmoon 76 38 30 twinkle, watermoon 76 88 15 bob, old:wave 38 94 54',
      'Then the old monkey looked up. And he laughed and laughed.',
      'old: Look up, everybody! Look up!',
    ],
    [
      'lake',
      'fullmoon 78 46 40 twinkle, watermoon 80 90 18 bob, kiki:cheer 24 94 46 bob',
      'There was the moon, high up in the sky.',
      'It had been there all the time.',
    ],
    [
      'lake',
      'fullmoon 80 36 26, watermoon 80 88 14 bob, kiki:stand 22 94 38, old:hold 42 94 50',
      'kiki: Then who is that in the water?',
      'old: That is only its picture. The lake is a mirror.',
    ],
    [
      'lake',
      'fullmoon 80 36 26, watermoon 80 88 14 bob, big:doze 12 93 46 snore, old:doze 31 95 48 snore, kiki:doze 48 96 38 snore',
      'So they sat by the lake and looked at two moons.',
      'And then they went to sleep.',
    ],
  ],
}
