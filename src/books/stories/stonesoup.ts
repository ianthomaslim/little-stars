import type { RawBook } from '../book'

/** After an old tale that is told all over Europe: everybody brings a little, and then there is enough for all. */
export const STONESOUP: RawBook = {
  id: 'stonesoup',
  title: 'Stone Soup',
  colour: '#c96f3b',
  cast: {
    rosa: { called: 'Rosa', art: 'woman', voice: 'kind', wears: 'dress-green' },
    ben: { called: 'Ben', art: 'boy', voice: 'cheeky', wears: 'overalls-red' },
    farmer: { called: 'The farmer', art: 'man', voice: 'gruff', wears: 'overalls-blue' },
    granny: { called: 'Granny', art: 'grandma', voice: 'old', wears: 'dress-purple' },
    ivy: { called: 'Ivy', art: 'girl', voice: 'small', wears: 'dress-yellow' },
  },
  cover: ['hamlet', 'rosa:raise 24 94 58, potstone 56 96 56, <ben:gasp 84 94 48'],
  pages: [
    [
      'hamlet',
      'rosa:walk 34 92 56 walk, bag 62 92 24',
      'Rosa had walked all day.',
      'She was tired, and she was very, very hungry.',
    ],
    [
      'hamlet',
      'rosa:shy 24 94 54, <farmer:hips 58 93 58, <granny:hips 82 94 54',
      'rosa: Please, do you have a little food for me?',
      'farmer: No. We have nothing.',
      'granny: Nothing at all!',
    ],
    [
      'hamlet',
      'rosa:hold 26 94 54 bob, potwater 64 96 56',
      'So Rosa took out her big pot.',
      'She filled it with water, and she made a fire.',
      'rosa: Then I will cook for you!',
    ],
    [
      'hamlet',
      'rosa:give 22 94 54, rock 45 42 10 fall, potwater 54 96 56, <ben:gasp 84 94 46',
      'She put a stone in the water. Plop!',
      'ben: What are you making?',
      'rosa: Stone soup!',
    ],
    [
      'hamlet',
      'rosa:hold 22 94 54 bob, potstone 54 96 56, <ben:stand 84 94 46',
      'rosa: Mmm! This is good.',
      'rosa: But with a carrot, it would be even better.',
      'ben: I have a carrot!',
    ],
    [
      'hamlet',
      'rosa:cheer 20 94 52, potcarrot 50 96 56, <ben:give 84 94 46 run, carrot 69 69 11, carrot 73 75 11, carrot 66 76 11',
      'Ben ran home, and he came back with three.',
      'rosa: Mmm! Even better! But with some potatoes...',
    ],
    [
      'hamlet',
      'ben:raise 16 94 44, potcarrot 42 96 56, <farmer:give 76 93 58, potato 60 66 11, potato 64 60 11',
      'The farmer came closer, and he sniffed.',
      'farmer: Well... I may have some potatoes.',
    ],
    [
      'hamlet',
      'granny:give 18 94 54, onion 33 69 12, potveg 52 96 58, <ivy:give 84 94 42, corn 73 76 13',
      'granny: And I have an onion!',
      'ivy: And I have some corn!',
      'Plop, plop, plop!',
    ],
    [
      'hamlet',
      'potfull 50 96 62 bob, rosa:raise 16 94 50, <farmer:gasp 82 93 54',
      'Now the soup began to smell wonderful.',
      'One after the other, all the doors opened.',
    ],
    [
      'hamletnight',
      'granny:hold 36 88 58, farmer:hold 57 88 62, longtable 50 97 32, ben:cheer 9 95 44 hop, <ivy:hold 91 95 40, drum 79 97 15',
      'Somebody brought bread, and somebody brought a table.',
      'Somebody even brought a drum!',
    ],
    [
      'hamletnight',
      'moon 50 28 16, farmer:cheer 21 88 60 bob, rosa:stand 41 88 58, granny:cheer 61 88 56, ben:cheer 80 88 50 bob, longtable 50 97 32',
      'They ate and they sang until the moon came up.',
      'farmer: The best soup in the world! And all from a stone!',
    ],
    [
      'hamlet',
      'rosa:give 30 94 56, rock 45 66 12 bob, <ben:hold 68 94 46',
      'In the morning, Rosa gave the stone to Ben.',
      'rosa: Now you can make it too.',
    ],
    [
      'hamlet',
      'ben:raise 60 95 52, rock 71 46 12, rosa:wave 22 82 34 walk',
      'ben: But, Rosa... it was not the stone, was it?',
      'Rosa only smiled, and waved.',
      'rosa: What do you think?',
    ],
  ],
}
