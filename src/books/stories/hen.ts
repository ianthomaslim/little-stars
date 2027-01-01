import type { RawBook } from '../book'

/** After an old folk tale, with a kinder end. */
export const HEN: RawBook = {
  id: 'hen',
  title: 'The Little Red Hen',
  colour: '#e2574c',
  cast: {
    hen: { called: 'Hen', art: 'hen', voice: 'kind' },
    cat: { called: 'Cat', art: 'cat', voice: 'cheeky' },
    dog: { called: 'Dog', art: 'dog', voice: 'gruff' },
    duck: { called: 'Duck', art: 'duck', voice: 'small' },
  },
  cover: ['field', 'wheat 14 90 52, wheat 86 90 52, hen 50 92 62'],
  pages: [
    [
      'garden',
      'hen 40 88 38 bob, seeds 64 92 8',
      'Little Red Hen found some seeds.',
      'hen: Who will help me plant the seeds?',
    ],
    ['garden', 'cat:stand 20 90 42, dog:stand 50 90 44, duck 80 90 24', 'cat: Not I!', 'dog: Not I!', 'duck: Not I!'],
    [
      'garden',
      'hen 40 88 38 bob, sprout 62 92 9 grow, sprout 76 92 9 grow, sprout 90 92 9 grow',
      'hen: Then I will do it myself.',
      'And she did.',
    ],
    [
      'field',
      'wheat 10 90 46 sway, wheat 24 92 50 sway, wheat 76 92 50 sway, wheat 90 90 46 sway, hen 50 92 36 bob',
      'The seeds grew into tall, yellow wheat.',
      'hen: Who will help me cut the wheat?',
    ],
    [
      'field',
      'wheat 92 90 44 sway, cat:sit 20 92 44, dog:sit 48 92 46, duck 76 92 24',
      'cat: Not I!',
      'dog: Not I!',
      'duck: Not I!',
    ],
    [
      'field',
      'wheat 12 90 46 sway, hen 44 92 38 bob, basket 72 93 26, wheat 73 82 26, basket 90 93 20',
      'hen: Then I will do it myself.',
      'And she did.',
    ],
    [
      'kitchen',
      'stove 80 92 44, hen 42 92 42 bob, sack 16 93 26',
      'She took the wheat home and made it into flour.',
      'hen: Who will help me bake the bread?',
    ],
    ['kitchen', 'cat:sit 20 94 44, dog:doze 50 94 46, duck 80 94 24', 'cat: Not I!', 'dog: Not I!', 'duck: Not I!'],
    [
      'kitchen',
      'stove 74 92 48, hen 34 92 42 bob, bread 74 60 17 bob, sparkles 74 40 12 twinkle',
      'hen: Then I will do it myself.',
      'And she did. Oh, it smelled so good!',
    ],
    [
      'kitchen',
      'hen 14 94 36, bread 34 95 17, cat:cheer 54 94 42 hop, dog:cheer 74 94 44 hop, duck 92 95 22 hop',
      'hen: Who will help me eat the bread?',
      'cat: I will!',
      'dog: I will!',
      'duck: I will!',
    ],
    [
      'kitchen',
      'hen 18 94 38, bread 38 95 17, cat:hold 58 94 40, dog:hold 76 94 42, duck 93 95 20',
      'hen: But you did not help me.',
      'The three friends looked at their feet.',
      'cat: We are sorry, Hen.',
    ],
    [
      'kitchen',
      'dog:hold 66 82 44, cat:hold 84 82 40, hen 22 82 38, table 52 98 32, bread 44 74 17, duck 95 95 20 bob',
      'hen: Come and sit down. There is bread for all of us.',
      'It was the best bread in the world.',
    ],
    [
      'field',
      'wheat 8 88 44 sway, wheat 92 88 44 sway, dog:walk 76 92 42 bob, cat:hold 58 92 40 bob, duck 40 93 20 bob, hen 21 92 36 hop',
      'And the next day, everybody helped.',
      'hen: Many hands make light work!',
    ],
  ],
}
