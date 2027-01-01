import type { RawBook } from '../book'

/** No tale, but what really happens: the way of the water, from the sea to the sky and back. */
export const RAIN: RawBook = {
  id: 'rain',
  title: 'Where Does the Rain Come From?',
  colour: '#3f8fc4',
  cast: {
    nina: { called: 'Nina', art: 'girl', voice: 'girl', wears: 'dress-yellow' },
    grandpa: { called: 'Grandpa', art: 'grandpa', voice: 'old', wears: 'overalls-blue' },
  },
  cover: ['garden', 'downpour 50 97 104, umbrella 62 52 40, nina:raise 50 95 58, puddle 76 97 10'],
  pages: [
    [
      'garden',
      'downpour 50 97 104, umbrella 42 52 36, nina:raise 31 94 52, umbrella 85 47 38, grandpa:raise 72 94 64, puddle 50 98 9',
      'Drip, drop, drip, drop! It is raining.',
      'nina: Grandpa, where does the rain come from?',
      'grandpa: Most of it comes from the sea. Come, I will show you!',
    ],
    [
      'shore',
      'sun 82 30 26 bob, sailboat 30 62 20 bob, shell 70 92 9, crab 34 92 12 walk',
      'This is the sea. It is big, and full of water.',
      'The sun shines on the water, and makes it warm.',
    ],
    [
      'shore',
      'sun 82 30 26, vapour 42 64 42 float',
      'A little of the water turns into vapour, and goes up into the air.',
      'You cannot see it, but it is there.',
    ],
    [
      'highsky',
      'bigcloud 32 74 42 float, tinydrops 76 88 56',
      'High up, the air is cold.',
      'There, the vapour turns back into tiny, tiny drops of water.',
      'Lots and lots of tiny drops make a cloud.',
    ],
    [
      'seaandhills',
      'whoosh 20 52 16 blow, bigcloud 30 34 22 float, greycloud 74 42 34 float',
      'The wind blows the cloud over the land.',
      'More and more drops come together. The cloud grows big and dark.',
    ],
    [
      'seaandhills',
      'raincurtain 76 69 38 bob, darkcloud 74 40 38, bigdrops 25 90 54',
      'In the cloud, the tiny drops bump together and grow.',
      'Soon they are too heavy to stay up there.',
      'Down they fall. It is raining!',
    ],
    [
      'kampung',
      'downpour 50 97 104, buffalo 72 92 30 bob, puddle 40 97 9, frog:cheer 24 94 30 hop',
      'It rains on the hills, and on the rice fields.',
      'The water sinks into the ground, and the plants drink it.',
    ],
    [
      'hillstream',
      'greycloud 24 30 20 float, goat 70 57 17 bob',
      'The rest runs downhill, in little streams.',
      'The streams meet, and make a river.',
    ],
    [
      'river',
      'brickhouse 20 60 20, brickhouse 34 59 15, sailboat 66 72 24 bob, motherduck:swim 28 84 14 bob, duckling:swim 14 83 7 bob',
      'The river flows past the woods, and past the villages.',
      'It grows wider and wider. Where is it going?',
    ],
    [
      'seaandhills',
      'sun 46 26 20 bob, sailboat 13 76 22 bob, fish 17 95 11 hop',
      'To the sea! The water is home again.',
      'And there is the sun, and it shines on the sea...',
    ],
    [
      'seaandhills',
      'roundabout 50 98 100, sun 12 22 20, bigcloud 35 32 18 bob, raincurtain 79 52 24 bob, darkcloud 81 32 23',
      'So up goes the water, and down comes the rain.',
      'Round and round it goes, again and again!',
    ],
    [
      'garden',
      'puddle 40 97 14, splatswater 40 92 24 bob, nina:cheer 40 92 52 hop, grandpa:wave 78 94 62',
      'nina: Was this puddle once in the sea?',
      'grandpa: I think it was! And one day, it will go back.',
      'nina: Goodbye, puddle! Have a good trip!',
    ],
  ],
}
