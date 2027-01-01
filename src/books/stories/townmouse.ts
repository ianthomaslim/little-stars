import type { RawBook } from '../book'

/** After Aesop. Here both of them are right. */
export const TOWN: RawBook = {
  id: 'townmouse',
  title: 'Town Mouse and Country Mouse',
  colour: '#a8554f',
  cast: {
    town: { called: 'Town Mouse', art: 'mouse', voice: 'cheeky', wears: 'shirt-red' },
    country: { called: 'Country Mouse', art: 'mouse', voice: 'small', wears: 'dress-green' },
    cat: { called: 'Cat', art: 'cat', voice: 'gruff' },
  },
  cover: ['field', 'town:wave 30 92 50, country:wave 70 92 48, corn 50 96 22'],
  pages: [
    [
      'field',
      'sunflower 16 90 52 sway, country:wave 54 92 46 bob, butterfly 82 40 10 float',
      'Country Mouse lived in a field.',
      'It was quiet there, and sunny.',
    ],
    [
      'field',
      'country:cheer 30 92 44 hop, town:wave 70 92 46',
      'One day, her cousin came to see her.',
      'town: Hello, cousin! I have come all the way from the town.',
    ],
    [
      'field',
      'country:give 24 92 44, corn 44 95 22, strawberry 56 95 14, strawberry 64 96 12, town:hips 82 92 46',
      'country: Here is our dinner! Corn, and sweet berries.',
      'town: Is that all? In the town we have cake!',
    ],
    [
      'street',
      'town:walk 34 92 42 walk, country:gasp 68 92 40 shake',
      'So they went to the town together.',
      'country: Oh! It is so big here, and so loud!',
    ],
    [
      'kitchen',
      'town:walk 34 94 34 walk, country:walk 62 94 32 walk',
      'On tiptoe, they went into a big kitchen.',
      'town: Ssh! Come with me!',
    ],
    [
      'kitchen',
      'table 50 92 32, cake 36 64 26, cheese 54 63 18, pie 68 63 20, country:cheer 10 94 34 hop, <town:raise 89 94 34',
      'There was cheese. There was pie. There was a very big cake!',
      'country: I have never seen so much food!',
    ],
    [
      'kitchen',
      'cat:hips 72 92 62, town:gasp 20 94 30 shake, country:gasp 38 94 28 shake',
      'But then the door opened.',
      'cat: Who is eating my cake?',
      'town: Run!',
    ],
    [
      'kitchen',
      'cat:stand 84 92 56, <town:run 42 95 30 run, <country:run 18 95 28 run',
      'They ran as fast as they could.',
      'country: Help! Where can we go?',
      'town: Behind the cupboard! Quick!',
    ],
    [
      'bedtime',
      'country:head 14 86 27 shake, <town:head 86 86 27, cupboard 50 90 50',
      'It was dark there. They did not make a sound.',
      'country: Does this happen every day?',
      'town: Oh yes. Every day!',
    ],
    [
      'sunset',
      'country:hug 34 92 44, town:droop 68 92 46',
      'country: Thank you, cousin. But I am going home.',
      'country: I like corn and quiet better than cake and cats!',
    ],
    [
      'field',
      'sunflower 82 90 52 sway, country:sit 40 92 40 bob, corn 62 96 20',
      'So Country Mouse was happy in her field.',
      'And Town Mouse was happy in his town.',
    ],
    [
      'field',
      'country:give 26 92 44 bob, corn 48 95 24, cheese 62 96 14, town:cheer 82 92 46 hop',
      'And every summer, they go to see each other.',
      'town: This corn is very good!',
      'country: And so is your cheese!',
    ],
  ],
}
