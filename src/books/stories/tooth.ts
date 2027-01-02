import type { RawBook } from '../book'

/**
 * The first wobbly tooth. In Indonesia a bottom tooth is thrown up on the roof, so that the new one grows up straight,
 * and it is a mouse that looks after it there.
 */
export const TOOTH: RawBook = {
  id: 'tooth',
  title: 'The Wobbly Tooth',
  colour: '#3fa7a0',
  cast: {
    lily: { called: 'Lily', art: 'girl', voice: 'girl', wears: 'dress-yellow' },
    grandma: { called: 'Grandma', art: 'grandma', voice: 'old', wears: 'dress-purple' },
    sam: { called: 'Sam', art: 'boy', voice: 'cheeky', wears: 'shirt-green' },
    mouse: { called: 'Mouse', art: 'mouse', voice: 'small' },
  },
  cover: ['bedroom', 'lily:cheer 30 95 60, smile:wobbly 70 74 44'],
  pages: [
    [
      'bedroom',
      'lily:gasp 30 94 58, smile:wobbly 70 66 44 bob',
      'Lily woke up, and something in her mouth was wobbly.',
      'lily: My tooth! It moves!',
    ],
    [
      'kitchen',
      'lily:raise 30 95 48, <grandma:hold 72 93 62 bob',
      'lily: Grandma, is my tooth broken?',
      'grandma: No, no. It is a milk tooth. Milk teeth fall out when you grow.',
    ],
    [
      'schoolyard',
      'lily:hold 28 94 54, <sam:point 72 94 56 bob, smile:twogaps 50 38 30',
      'At school, everybody wanted to see it.',
      'sam: I have lost two already. Look!',
    ],
    [
      'room',
      'lily:sit 32 84 54 bob, apple 62 90 16, smile:wobbly 74 52 38 shake',
      'It was hard to bite an apple now.',
      'But it was easy to wiggle the tooth. Wiggle, wiggle, wiggle!',
    ],
    [
      'room',
      'lily:shy 32 94 50, <grandma:hug 66 93 62',
      'lily: Will it hurt?',
      'grandma: Only a little. Do not pull it. It falls out when it is ready.',
    ],
    [
      'garden',
      'lily:cheer 48 88 52 hop, cat 84 92 24 bob, tooth 68 62 10 fall',
      'Lily ran, and she hopped, and she laughed at the cat.',
      'And then... plop!',
      'lily: My tooth is out!',
    ],
    [
      'garden',
      'smile:gap 64 74 56 bob, lily:cheer 24 95 50',
      'Now there was a gap in her smile.',
      'She could put the tip of her tongue in it.',
      'lily: It did not hurt at all!',
    ],
    [
      'kampung',
      'grandma:raise 28 94 62, <lily:hold 66 95 48 bob, tooth 66 76 8',
      'grandma: It is a bottom tooth. We throw it up on the roof!',
      'lily: Why?',
      'grandma: So that the new one grows up straight and strong.',
    ],
    [
      'rooftop',
      'lily:cheer 22 96 40 hop, tooth 50 38 10 spin, sparkles 62 30 13 twinkle',
      'lily: One, two, three, up it goes!',
      'Tick, tack, tock went the tooth over the tiles.',
    ],
    [
      'rooftopnight',
      'mouse:hold 62 33.5 32, tooth 62 25 8',
      'That night, a mouse came along the roof.',
      'mouse: What a fine tooth! I will look after it for you, Lily.',
    ],
    [
      'bedroom',
      'lily:gasp 28 94 56, smile:new 68 72 50 bob, sparkles 88 30 12 twinkle',
      'A few weeks later, there was something small and white in the gap.',
      'lily: My big tooth is coming!',
    ],
    [
      'bedroom',
      'lily:cheer 30 95 52 hop, <grandma:hold 72 93 62 bob, smile:new 50 32 26',
      'grandma: This one is here to stay. So brush it well, every morning and every night.',
      'lily: Grandma... I think the next one is wobbly!',
    ],
  ],
}
