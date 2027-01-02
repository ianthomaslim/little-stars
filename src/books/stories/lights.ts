import type { RawBook } from '../book'

/** An evening without electricity: what shadows are, why they grow, and where the stars are when the lamps are on. */
export const LIGHTS: RawBook = {
  id: 'lights',
  title: 'The Night the Lights Went Out',
  colour: '#4a4f9c',
  cast: {
    ben: { called: 'Ben', art: 'boy', voice: 'small', wears: 'shirt-red' },
    mama: { called: 'Mama', art: 'woman', voice: 'kind', wears: 'dress-green' },
    papa: { called: 'Papa', art: 'man', voice: 'deep', wears: 'shirt-blue' },
  },
  cover: ['darkroom', 'beam 50 92 92, shadow:bird 64 50 34, ben:cheer 22 97 46'],
  pages: [
    [
      'roomnight',
      'papa:hold 24 93 60, book 24 76 14, mama:stand 52 93 58, ben:sit 80 86 50, teddy 92 94 20',
      'It was a rainy evening.',
      'Papa was reading, Mama was singing, and Ben was playing with Teddy.',
    ],
    [
      'darkroom',
      'ben:dark 74 82 16, mama:dark 48 62 16, papa:dark 24 56 16',
      'Then... click! Everything was dark.',
      'ben: Who did that?',
      'papa: Nobody, Ben. The power is out.',
    ],
    [
      'darkroom',
      'beam 50 92 92, <mama:point 90 95 58, ben:hug 68 95 46',
      'Mama found the torch. Click!',
      'A big, round light danced on the wall.',
      'mama: There you are!',
    ],
    [
      'darkroom',
      'beam 50 92 92, shadow:bear 64 74 60 bob, teddy 22 92 22, ben:gasp 46 96 44 shake, <papa:point 90 95 58',
      'ben: Papa! There is a monster on the wall!',
      'papa: Look behind you, Ben. Who is standing in front of the torch?',
    ],
    [
      'darkroom',
      'beam 50 92 92, shadow:bear 62 60 30, teddy 46 94 24, ben:cheer 84 95 46 hop',
      'It was only Teddy! The torch made his shadow.',
      'ben: Close to the torch, he is big. Far away, he is small!',
    ],
    [
      'darkroom',
      'beam 50 92 92, shadow:bird 64 52 36 sway, papa:raise 20 95 58, ben:cheer 90 95 44 bob',
      'Papa held up his hands, and a bird flew over the wall.',
      'ben: How did you do that?',
    ],
    [
      'darkroom',
      'beam 50 92 92, shadow:dog 64 54 38 bob, mama:raise 20 95 58, ben:cheer 90 95 44 hop',
      'Mama made a dog.',
      'mama: Woof! Woof!',
    ],
    [
      'darkroom',
      'beam 50 92 92, shadow:potato 64 54 32 bob, ben:raise 20 95 46, mama:stand 90 95 56',
      'Then it was Ben who held up his hands.',
      'mama: Is it a potato?',
      'ben: No! It is a snail. He is asleep.',
    ],
    [
      'night',
      'papa:point 24 94 58, ben:cheer 50 95 44 bob, <mama:stand 76 94 56, sparkles 40 20 10 twinkle, sparkles 66 14 12 twinkle',
      'The rain stopped, and they went outside.',
      'ben: Oh! Look at all the stars!',
    ],
    [
      'night',
      'ben:raise 36 95 46, <mama:hug 64 94 60, star 20 22 9 twinkle, star 50 12 7 twinkle, star 82 24 8 twinkle',
      'ben: Are they new?',
      'mama: No, they are always there. But when all the lamps are on, we cannot see them.',
    ],
    [
      'roomnight',
      'papa:cheer 24 93 60, mama:cheer 50 93 58, ben:droop 78 95 46, bulb 52 18 16 twinkle',
      'Click! The lights were back.',
      'papa: Hooray!',
      'ben: Oh. Is it over?',
    ],
    [
      'darkroom',
      'beam 50 92 92, shadow:rabbit 64 54 40 hop, papa:raise 16 95 56, ben:cheer 74 96 42 hop, <mama:stand 91 95 54 bob',
      'So Mama turned the lights off again.',
      'papa: And now, a rabbit!',
      'ben: Again, Papa! Again!',
    ],
  ],
}
