import type { RawBook } from '../book'

/** After Andersen, but short and warm. What the others say about him is never true, not even before he is a swan. */
export const DUCKLING: RawBook = {
  id: 'duckling',
  title: 'The Ugly Duckling',
  colour: '#5b7fb8',
  cast: {
    ugly: { called: 'The grey duckling', art: 'cygnet', voice: 'girl' },
    mother: { called: 'Mother Duck', art: 'motherduck', voice: 'kind' },
    little: { called: 'The little duckling', art: 'duckling', voice: 'small' },
    hen: { called: 'Hen', art: 'hen', voice: 'cheeky' },
    cat: { called: 'Cat', art: 'cat', voice: 'gruff' },
    swan: { called: 'Swan', art: 'swan', voice: 'deep' },
  },
  cover: ['lakespring', 'mother 24 92 40, little 46 94 20, little 60 95 20, ugly 80 94 38'],
  pages: [
    [
      'lakespring',
      '<mother 76 93 48 bob, ducknest 32 95 38',
      'Mother Duck sat by her eggs, and waited.',
      'Crack! Crack! Crack! Out came three fluffy yellow ducklings.',
      'mother: Hello, my little ones!',
    ],
    [
      'lakespring',
      '<mother 76 93 48, ugly:hatch 40 94 46 hop, little 18 96 20 bob',
      'But the biggest egg was still shut.',
      'Crack! Out came a big grey duckling.',
      'mother: Oh! You are very big. And very grey!',
    ],
    [
      'lakespring',
      'little:swim 11 76 15 bob, little:swim 20 84 15 bob, little:swim 31 77 15 bob, mother:swim 52 80 32 bob, ugly:swim 83 82 32 bob',
      'In the water, he swam better than all the others.',
      'mother: How well you swim! You are my little one, too.',
    ],
    [
      'farmyard',
      'hen 84 90 44 shake, cat:cheer 18 92 52 shake, ugly:sad 51 95 38',
      'But on the farm, everybody laughed at him.',
      'hen: What an ugly duckling!',
      'cat: He is too big! He is too grey!',
    ],
    [
      'sunset',
      'ugly:sad 62 94 46 walk',
      'The grey duckling was very sad.',
      'ugly: Nobody wants to play with me.',
      'So he went away, all by himself.',
    ],
    [
      'lakeautumn',
      'swan:fly 24 32 20 float, swan:fly 55 24 20 float, swan:fly 82 34 20 float, ugly 36 95 42',
      'One day, he saw great white birds, high in the sky.',
      'ugly: How beautiful they are! I wish I could fly with them.',
    ],
    [
      'lakewinter',
      '<girl:give/overalls-red 72 94 58, bowl 53 95 11, ugly 30 95 42 shake',
      'Then the winter came. It was so cold!',
      'But a kind girl brought him something to eat, every single day.',
    ],
    [
      'lakespring',
      'ugly:fly 52 62 48 float',
      'At last, the sun came back, and so did the flowers.',
      'He opened his wings. How big they were! How strong!',
      'And up he flew!',
    ],
    [
      'lakespring',
      '<swan 88 62 24 bob, ugly:bow 42 86 60',
      'He came down on the lake, beside the white birds.',
      'ugly: Will they laugh at me, too?',
      'Then he looked down. Who was that in the water?',
    ],
    [
      'lakespring',
      'ugly:swan 28 86 48 bob, <swan 74 86 48 bob',
      'swan: That is you! You are a swan, just like us.',
      'ugly: Then I was never ugly. I was a swan all the time!',
    ],
    [
      'lakespring',
      'little:swim 9 74 14 bob, little:swim 18 84 14 bob, little:swim 27 75 14 bob, mother:swim 44 84 28 bob, <ugly:swan 78 86 46 bob',
      'little: Look at that beautiful swan!',
      'mother: I know those curls! That is my big grey baby!',
    ],
    [
      'lakespring',
      'ducklingspotted 23 85 26 bob, <ugly:swan 65 86 52 bob',
      'And when somebody little was all alone, he always swam up and said:',
      'ugly: Come and play with me! I like you just as you are.',
    ],
  ],
}
