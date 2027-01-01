import type { RawBook } from '../book'

/** A rhyme for bedtime. */
export const NIGHT: RawBook = {
  id: 'night',
  title: 'Good Night, Everyone',
  colour: '#5b57c4',
  cast: { girl: { called: 'Girl', art: 'girl', voice: 'girl', wears: 'dress-purple' } },
  cover: ['night', 'moon 78 40 30, <owl 24 76 24, hedgehog 60 92 18, star 48 32 9, star 32 22 6'],
  pages: [
    [
      'sunset',
      'bird 30 40 9 float, bird 38 33 7 float, rabbit:sit 26 92 40, <hedgehog 78 92 16',
      'The sun goes down behind the hill.',
      'The wind lies down. The trees are still.',
    ],
    [
      'river',
      'duck 40 78 20 bob, chick 56 77 10 bob, chick 66 77 10 bob, chick 76 77 10 bob, moon 82 26 14',
      'The duck has tucked her head away.',
      'She paddled in the pond all day.',
    ],
    [
      'wood',
      'tree 22 88 68, squirrel 22 62 22 bob, cave 74 86 56, bear:sleep 74 84 52 snore, zzz 60 42 12 float',
      'The squirrel curls up in her tree.',
      'The bear snores softly: one, two, three.',
    ],
    [
      'night',
      'moon 80 34 20, sheep 26 86 24 snore, sheep 50 90 24 snore, sheep 74 86 24 snore',
      'The little sheep stand side by side.',
      'The moon is out. The sky is wide.',
    ],
    [
      'night',
      'darktree 50 90 74, owl 50 55 24 bob, star 16 26 8 twinkle, star 84 32 7 twinkle, star 72 18 5 twinkle',
      'The owl wakes up. Her eyes are bright.',
      'She watches over us all night.',
    ],
    [
      'night',
      'hedgehog 44 90 24 walk, star 20 22 8 twinkle, star 42 34 6 twinkle, star 66 20 8 twinkle, star 86 36 6 twinkle',
      'The hedgehog walks without a sound.',
      'The stars are shining all around.',
    ],
    [
      'nightsea',
      'sailboat 46 74 42 bob, fish 76 90 11 float, fish 26 94 9 float, moon 84 30 16',
      'The boat is sleeping on the sea.',
      'The fish are quiet as can be.',
    ],
    [
      'bedtime',
      'teddy 22 92 26, robot 42 92 24, rabbit:doze 62 93 36, ball 80 93 14, castle 90 80 22',
      'The toys are sitting in a row.',
      'The little lamp has lost its glow.',
    ],
    [
      'bedtime',
      'bed 50 94 56, girl:sleep 49 78 70 snore, blanket 50 94 56, teddy 80 74 15, zzz 26 40 13 float',
      'The book is closed. The day is done.',
      'Good night, good night, to everyone.',
    ],
  ],
}
