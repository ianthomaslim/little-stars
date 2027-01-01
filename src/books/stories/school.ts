import type { RawBook } from '../book'

/** The first day at big school, as Twinkle tells it: what it is like, and what one can say there. */
export const SCHOOL: RawBook = {
  id: 'school',
  title: '{name} Goes to Big School',
  colour: '#e2685c',
  cast: {
    girl: { called: '{name}', art: 'girl', voice: 'girl', wears: 'dress-blue' },
    me: { called: 'Twinkle', art: 'twinkle', voice: 'twinkle' },
    rose: { called: 'Miss Rose', art: 'woman', voice: 'kind', wears: 'dress-pink' },
    bimo: { called: 'Bimo', art: 'boy', voice: 'cheeky', wears: 'shirt-blue' },
  },
  cover: ['schoolgate', 'girl:wave 38 95 62, bag 62 95 30, me:cheer 62 66 24'],
  pages: [
    [
      'bedroom',
      'girl:cheer 34 92 62 hop, trainers 62 94 18, bag 82 94 30, me 82 62 22 bob',
      'It was the first day of big school.',
      'girl: Will you come with me, Twinkle?',
    ],
    [
      'bedroom',
      'girl:give 32 92 62 bob, me:cheer 66 66 24 hop, bag 66 94 36',
      'I jumped into the bag, next to the pencils.',
      'me: Off we go!',
    ],
    [
      'schoolgate',
      'bimo:walk 76 76 26 walk, rabbit 92 80 14 hop, girl:shy 32 95 56 bob, me 52 90 18 bob',
      'There was a big gate, and there were so many children!',
      'girl: My tummy feels funny.',
    ],
    [
      'schoolgate',
      'girl:hold 36 95 60 bob, me 62 74 24 bob, butterfly 80 50 13 float',
      'me: That is a butterfly. It wants to come to school, too.',
      'We took one slow breath, and in we went.',
    ],
    [
      'classroom',
      'rose:wave 70 92 70 bob, girl:wave 30 95 54',
      'rose: Good morning! I am Miss Rose. What is your name?',
      'girl: My name is {name}. Good morning!',
    ],
    [
      'classroom',
      'rose:point 72 92 70 bob, girl:raise 28 95 54 bob, me:wink 48 95 18',
      'Miss Rose asked, and {name} put her hand up.',
      'girl: Is it seven?',
      'rose: Nearly! Try again. That is how we learn.',
    ],
    [
      'classroom',
      'girl:droop 28 94 56, bimo:give 70 94 58 bob, pencil 49 64 16',
      'Oh no! Her pencil broke.',
      'bimo: You can have this one. I have two!',
      'girl: Thank you! What is your name?',
    ],
    [
      'canteen',
      'bimo:hold 76 94 56, girl:hold 46 94 56 bob, rice 46 72 13, juice 76 72 13, rabbit:hold 17 94 50',
      'At break time, everybody stood in line.',
      'girl: One rice, please. Thank you!',
      'bimo: One juice, please. Thank you!',
    ],
    [
      'schoolyard',
      'girl:run 32 93 54 run, bimo:run 72 92 54 run, butterfly 52 34 12 float',
      'They ran, and they hopped, and they hid behind the tree.',
      'bimo: Again! Again!',
    ],
    [
      'classroom',
      'girl:raise 30 95 56 shake, rose:give 70 92 70 bob',
      'girl: Excuse me, where is the toilet, please?',
      'rose: Come, I will show you. It is good that you ask.',
    ],
    [
      'classroom',
      'girl:cheer 26 95 54 hop, star 54 66 34 bob, me:cheer 82 90 30 hop',
      'Then they all painted a picture.',
      'girl: Look, Twinkle! That is you!',
    ],
    [
      'schoolgate',
      'bell 84 28 20 swing, girl:wave 32 95 56 hop, bimo:wave 68 94 54 hop, rose:wave 51 78 34',
      'Ring, ring! It was time to go home.',
      'bimo: See you tomorrow, {name}!',
    ],
    [
      'bedtime',
      'girl:sit 34 93 62 bob, me:wink 66 90 30 bob, butterfly 78 40 11 float',
      'girl: Can we go again tomorrow?',
      'And the butterfly? It had a lovely day, too.',
    ],
  ],
}
