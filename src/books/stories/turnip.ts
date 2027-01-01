import type { RawBook } from '../book'

/** After a Russian folk tale. */
export const TURNIP: RawBook = {
  id: 'turnip',
  title: 'The Enormous Turnip',
  colour: '#b35fc0',
  cast: {
    grandpa: { called: 'Grandpa', art: 'grandpa', voice: 'old' },
    grandma: { called: 'Grandma', art: 'grandma', voice: 'kind' },
    mia: { called: 'Mia', art: 'girl', voice: 'girl' },
    dog: { called: 'Dog', art: 'dog', voice: 'gruff' },
    cat: { called: 'Cat', art: 'cat', voice: 'cheeky' },
    mouse: { called: 'Mouse', art: 'mouse', voice: 'small', wears: 'scarf-blue' },
  },
  cover: ['garden', 'grandpa:pull 28 92 52, turnipin 68 94 52'],
  pages: [
    [
      'garden',
      'grandpa:hold 40 88 54, seeds 60 92 6, sprout 76 92 10 grow',
      'Grandpa put a little seed in the ground.',
      'grandpa: Grow, little seed. Grow big!',
    ],
    [
      'garden',
      'raincloud 30 40 26 float, turnipin 62 92 30 grow, bird 86 60 9 bob',
      'The sun came out. The rain came down.',
      'And the turnip grew.',
    ],
    [
      'garden',
      'grandpa:cheer 24 90 48 hop, turnipin 66 94 62 grow',
      'It grew, and it grew, and it grew.',
      'It was enormous!',
    ],
    [
      'garden',
      'grandpa:pull 40 92 50 pull, turnipin 74 94 54 sway',
      'Grandpa pulled and pulled.',
      'But the turnip did not come out.',
    ],
    [
      'garden',
      'grandma:pull 28 92 47 pull, grandpa:pull 46 92 50 pull, turnipin 77 94 54 sway',
      'grandpa: Grandma! Come and help me!',
      'They pulled and they pulled. But it did not come out.',
    ],
    [
      'garden',
      'mia:pull 16 92 38 pull, grandma:pull 32 92 47 pull, grandpa:pull 50 92 50 pull, turnipin 79 94 54 sway',
      'grandma: Mia! Come and help us!',
      'They pulled and they pulled. But it did not come out.',
    ],
    [
      'garden',
      'dog:pull 13 92 30 pull, mia:pull 26 92 38 pull, grandma:pull 40 92 47 pull, grandpa:pull 56 92 50 pull, turnipin 82 94 52 sway',
      'mia: Dog! Come and help us!',
      'They pulled and they pulled. But it did not come out.',
    ],
    [
      'garden',
      'cat:pull 9 92 25 pull, dog:pull 19 92 30 pull, mia:pull 31 92 38 pull, grandma:pull 44 92 47 pull, grandpa:pull 59 92 50 pull, turnipin 84 94 52 sway',
      'dog: Cat! Come and help us!',
      'They pulled and they pulled. But it did not come out.',
    ],
    [
      'garden',
      'mouse:wave 24 92 26 hop, cat:stand 58 92 46, turnipin 88 94 50',
      'mouse: May I help, too?',
      'cat: You? But you are so small!',
    ],
    [
      'garden',
      'mouse:pull 5 92 16 pull, cat:pull 13 92 25 pull, dog:pull 23 92 30 pull, mia:pull 34 92 38 pull, grandma:pull 46 92 47 pull, grandpa:pull 61 92 50 pull, turnipin 85 94 52 shake',
      'They pulled and they pulled and they pulled.',
      'And then... pop!',
    ],
    [
      'garden',
      'turnip 76 66 52 hop, mouse:cheer 6 94 16 hop, cat:sit 17 96 28, dog:sit 29 96 32, mia:cheer 41 94 38 hop, grandma:sit 53 96 46, grandpa:sit 68 98 50',
      'Out came the turnip!',
      'And everybody fell over.',
    ],
    [
      'kitchen',
      'grandpa:cheer 14 82 46, grandma:hold 30 82 44, mia:cheer 45 82 38, dog:hold 58 82 32, cat:hold 70 82 30, table 50 98 32, bowl 14 74 10, bowl 30 74 10, bowl 45 74 9, bowl 58 74 8, bowl 70 74 8, mouse:cheer 88 66 18 hop, bowl 88 75 15',
      'There was turnip soup for everybody.',
      'And the biggest bowl was for the little mouse.',
    ],
  ],
}
