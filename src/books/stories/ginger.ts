import type { RawBook } from '../book'

const RUN = 'ginger: Run, run, as fast as you can! You cannot catch me! I am the Gingerbread Man!'

/** After an old American tale. Here the fox only gets a crumb, and she soon says the rhyme herself. */
export const GINGER: RawBook = {
  id: 'ginger',
  title: 'The Gingerbread Man',
  colour: '#b0622b',
  cast: {
    ginger: { called: 'The Gingerbread Man', art: 'ginger', voice: 'cheeky' },
    granny: { called: 'The old woman', art: 'grandma', voice: 'old', wears: 'dress-blue' },
    dog: { called: 'Dog', art: 'dog', voice: 'gruff', wears: 'scarf-red' },
    cow: { called: 'Cow', art: 'cow', voice: 'kind', wears: 'scarf-yellow' },
    fox: { called: 'Fox', art: 'fox', voice: 'deep' },
    biscuit: { called: 'The Gingerbread Girl', art: 'gingergirl', voice: 'small' },
  },
  cover: ['meadow', 'granny:run 14 86 42, cow:run 33 88 46, dog:run 51 90 40, ginger:run 76 94 52'],
  pages: [
    [
      'kitchen',
      'granny:hold 50 84 66 bob, table 50 98 34, gingertray 50 77 23',
      'An old woman made a gingerbread man.',
      'She gave him two eyes, three buttons, and a big smile.',
    ],
    [
      'kitchen',
      'ovenopen 20 92 56, ginger:leap 54 74 42 hop, granny:gasp 84 93 62',
      'She put him in the oven, and he began to smell very good.',
      'But when she opened the door, out he jumped!',
      'ginger: Hello! And goodbye!',
    ],
    [
      'meadow',
      'brickhouse 14 76 46, granny:run 34 92 52 run, ginger:run 76 94 46 run',
      'Away he ran, out of the house.',
      'granny: Stop! Come back!',
      RUN,
    ],
    [
      'garden',
      'dog:run 24 92 50 run, ginger:run 72 94 46 run',
      'He ran past a dog.',
      'dog: Stop! You smell so good!',
      RUN,
    ],
    [
      'field',
      'cow:run 24 92 56 run, ginger:run 72 94 46 run',
      'He ran past a cow.',
      'cow: Moo! Stop! I want to eat you!',
      RUN,
    ],
    [
      'meadow',
      'granny:run 13 78 34 run, cow:run 33 84 42 run, dog:run 53 88 38 run, ginger:run 80 94 42 run',
      'The old woman ran. The dog ran. The cow ran.',
      'They ran and they puffed, but nobody could catch him.',
    ],
    [
      'river',
      'ginger:oh 34 95 50 shake',
      'Then he came to a river, and he had to stop.',
      'ginger: Oh no! If I get wet, I will go soft!',
    ],
    [
      'river',
      'fox:give 30 96 62, ginger 70 96 44',
      'fox: Hello, little man! Jump on my back. I will take you across.',
      'ginger: You do not want to eat me?',
      'fox: Me? Oh no, no, no.',
    ],
    [
      'river',
      'ginger:oh 45 69 36, fox:swim 50 86 40',
      'In the middle, the water was deep.',
      'fox: You will get wet! Quick, jump on my nose!',
    ],
    [
      'river',
      'fox:snap 64 86 40, ginger:leap 24 52 38 float, crumb 76 34 7 fall',
      'So up on his nose he jumped. And snap! went the fox.',
      'But the Gingerbread Man jumped again, right back to the grass!',
    ],
    [
      'river',
      'fox:crumb 64 86 42 bob, <ginger:run 15 97 34 run',
      'All the fox got was one little crumb.',
      'fox: Mmm! That was good. Is there any more?',
      'ginger: No!',
    ],
    [
      'kitchen',
      'table 66 97 32, ginger:jar 66 70 52, granny:cheer 20 92 62 hop',
      'He ran all the way home, and jumped into the biscuit jar.',
      'ginger: That is enough running for me!',
    ],
    [
      'kitchen',
      'ovenopen 83 92 54, <biscuit 52 94 44 run, ginger:oh 18 94 44 hop',
      'The next day, the oven door opened again.',
      'biscuit: Run, run, as fast as you can!',
      'ginger: Hey! That is what I say!',
      'And away they ran, the two of them.',
    ],
  ],
}
