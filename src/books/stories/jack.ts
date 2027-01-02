import type { RawBook } from '../book'

/** An old English tale. Here the hen was taken away from the farm, and she asks Jack to bring her home. */
export const JACK: RawBook = {
  id: 'jack',
  title: 'Jack and the Beanstalk',
  colour: '#3f9150',
  cast: {
    jack: { called: 'Jack', art: 'boy', voice: 'cheeky', wears: 'shirt-green' },
    mum: { called: 'Mum', art: 'woman', voice: 'kind', wears: 'dress-blue' },
    man: { called: 'The old man', art: 'grandpa', voice: 'old', wears: 'shirt-purple' },
    giant: { called: 'The giant', art: 'giant', voice: 'deep' },
    hen: { called: 'Hen', art: 'hen', voice: 'girl' },
  },
  cover: ['highsky', 'beanstalk 66 98 104, jack:cheer 38 90 46'],
  pages: [
    [
      'farmyard',
      'mum:shy 24 93 56, jack:stand 46 93 46, wholecow 78 93 46',
      'Jack and his mother had no money, and only one cow.',
      'mum: Jack, please sell her at the market.',
    ],
    [
      'meadow',
      'man:give 26 93 54, beans 45 66 12 bob, <jack:gasp 62 93 46, wholecow 86 91 38',
      'On the way, Jack met an old man.',
      'man: Five magic beans for your cow!',
      'jack: Magic? Yes, please!',
    ],
    [
      'kitchen',
      '<mum:raise 50 94 60, <jack:droop 76 94 48, beans 24 27 11 float',
      'mum: Beans? Only beans? Oh, Jack!',
      'And out of the window they went.',
    ],
    [
      'night',
      'beansprout 54 97 62 grow, moon 20 26 18, sparkles 72 40 12 twinkle',
      'In the night, something began to grow.',
      'It grew up, and up, and up!',
    ],
    [
      'meadow',
      'beanstalk 66 97 104, jack:gasp 32 94 50',
      'In the morning, it went all the way to the clouds.',
      'jack: I am going up!',
    ],
    [
      'highsky',
      'beanstalk 52 98 105, jack:pull 46 66 40 bob, bird 82 38 14 float, <bird 18 58 12 float',
      'He climbed past the birds.',
      'He climbed past the clouds.',
      'And still he climbed.',
    ],
    [
      'cloudland',
      'castle 62 80 66, jack:raise 18 92 26',
      'At the top stood a castle.',
      'Its door was as big as a house!',
    ],
    [
      'gianthall',
      'giant 58 78 78 bob, giantcup 22 95 42, <jack:shy 7 94 22',
      'giant: Fee, fi, fo, fum! I smell a boy! Yum, yum, yum!',
      'Quick! Jack hid behind a cup.',
    ],
    [
      'gianthall',
      'giant:asleep 62 78 54, zzz 84 26 14 snore, hen 30 95 28 bob, <jack:raise 48 95 24',
      'But the giant ate his porridge, and he fell asleep.',
      'hen: Psst! He took me from your farm. Please, take me home!',
    ],
    [
      'gianthall',
      'giant:awake 62 78 78 shake, <jack:run 26 95 26 run, hen 12 95 20 run',
      'Jack and the hen ran. Cluck, cluck, cluck!',
      'giant: Who is there?',
    ],
    [
      'highsky',
      'beanstalk 52 98 105, <jack:pull 57 74 40 bob, hen 63 38 14 bob, giant:cloud 84 34 34 shake',
      'Down, down, down they went.',
      'giant: Hey! Come back! That is my hen!',
      'hen: I am not!',
    ],
    [
      'meadow',
      'stalkdown 56 97 30, mum:raise 22 92 56 bob, axe 38 43 22, <jack:cheer 82 88 44 hop',
      'Chop, chop, chop! Crash!',
      'The beanstalk fell down, and nobody ever went up again.',
    ],
    [
      'farmyard',
      'hen 30 94 40 hop, goldegg 50 94 16 twinkle, <jack:gasp 70 94 44, <mum:cheer 88 92 54',
      'hen: Thank you, Jack. This is for you.',
      'It was an egg, and it was all gold!',
      'Now they could buy back their cow.',
    ],
  ],
}
