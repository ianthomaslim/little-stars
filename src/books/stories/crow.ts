import type { RawBook } from '../book'

/** After Aesop: whoever thinks, drinks. She can try it herself with a glass and some stones. */
export const CROW: RawBook = {
  id: 'crow',
  title: 'The Clever Crow',
  colour: '#3f6fb5',
  cast: {
    crow: { called: 'Crow', art: 'crow', voice: 'cheeky' },
    frog: { called: 'Frog', art: 'frog', voice: 'deep' },
  },
  cover: ['garden', 'jugmid 66 92 56, <crow 32 92 46, stones 50 97 9'],
  pages: [
    ['field', 'sun 82 26 24 bob, crow 42 92 42', 'It was a hot, hot day.', 'crow: I am so thirsty!'],
    [
      'meadow',
      'sun 84 24 20, <crow 40 62 36 float',
      'She looked for water here. She looked for water there.',
      'But there was no water.',
    ],
    ['garden', 'juglow 68 92 56, <crow 28 93 42 hop', 'Then she saw a tall jug in a garden.', 'crow: Water! At last!'],
    [
      'garden',
      'juglow 42 92 56, crow:drink 54 49 36 bob',
      'She put her beak in the jug. But the water was too low.',
      'crow: I cannot reach it!',
    ],
    [
      'garden',
      'juglow 32 92 56 shake, crow 70 93 42 shake',
      'She pushed the jug. But it was too heavy.',
      'crow: Oh no! What can I do?',
    ],
    [
      'garden',
      'juglow 82 90 50, crow 46 92 42, stones 20 96 13',
      'Crow sat down, and she thought.',
      'Then she saw some little stones.',
      'crow: I have an idea!',
    ],
    [
      'garden',
      'juglow 60 92 56, <crow 26 92 42 hop, stones 84 96 9',
      'Plop! She dropped a stone into the jug.',
      'crow: Look! The water came up a little bit.',
    ],
    [
      'garden',
      'jugmid 60 92 56, <crow 26 92 42 hop, stones 84 96 7',
      'Plop! Plop! Plop! In went two, three, four, five, six stones.',
      'Up came the water. Up, up, up!',
    ],
    [
      'garden',
      'jugfull 44 92 56, crow:drink 56 46 36 bob',
      'Now the water was at the top, and Crow had a long, cool drink.',
      'crow: Mmm! That is good!',
    ],
    [
      'garden',
      'jugfull 48 92 54, crow 82 92 42 bob, frog:wave 18 93 42 bob',
      'frog: Hello, Crow! May I have some water too?',
      'crow: Of course! There is enough for both of us.',
    ],
    [
      'garden',
      'jugmid 50 92 50, <crow 20 92 42 hop, frog:cheer 82 93 44 hop',
      'frog: You are so clever!',
      'crow: I only had to stop, and think.',
      'crow: Now you try it, with stones and a glass of water!',
    ],
  ],
}
