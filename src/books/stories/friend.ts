import type { RawBook } from '../book'

/** How Twinkle and the child met, as Twinkle tells it. */
export const FRIEND: RawBook = {
  id: 'friend',
  title: '{name} and the Little Star',
  colour: '#3d4bb5',
  cast: {
    girl: { called: '{name}', art: 'girl', voice: 'girl', wears: 'dress-purple' },
    me: { called: 'Twinkle', art: 'twinkle', voice: 'twinkle' },
    owl: { called: 'Owl', art: 'owl', voice: 'old' },
    moon: { called: 'Moon', art: 'moonface', voice: 'kind' },
  },
  cover: ['night', 'girl:wave 36 94 66, me 70 80 40, star 16 26 9, star 88 22 8, star 52 16 6'],
  pages: [
    [
      'bedtime',
      'girl:wave 34 93 60 bob, teddy 78 92 24',
      'Every night, {name} looked out of the window.',
      'girl: Good night, moon! Good night, stars!',
    ],
    [
      'nightsky',
      'moon 82 44 34, me 44 72 34 bob, star 14 34 11 twinkle, star 28 66 9 twinkle, star 62 26 10 twinkle, star 66 74 8 twinkle',
      'One of those stars was me.',
      'me: Good night, {name}!',
    ],
    [
      'nightsky',
      'moon 84 36 24, me:cheer 46 74 40 spin, star 16 30 9 twinkle, star 22 72 8 twinkle',
      'One night, I danced and danced, and I slipped.',
      'Down, down, down I fell!',
    ],
    [
      'night',
      'fence 78 84 14, tulip 92 92 15, tulip 84 95 15, me:sad 44 92 40 shake, star 20 22 8 twinkle, star 74 18 7 twinkle',
      'Plop! I landed in a garden.',
      'me: I want to go home!',
    ],
    [
      'night',
      'fence 78 84 14, tulip 92 92 15, girl:hold 34 94 60 bob, me:sad 62 92 32',
      'Out ran {name}.',
      'girl: Do not cry, little star. I will take you home.',
    ],
    [
      'night',
      'darktree 70 92 84, owl 69 52.5 22 bob, girl:wave 22 94 48, me 42 95 24 bob',
      'First, we asked the owl.',
      'owl: I can fly to the top of the tree. But the sky is higher.',
    ],
    [
      'night',
      'bighill 50 98 62, girl:walk 40 66 40 walk, me 54 52 20 bob, star 84 20 8 twinkle',
      'Then we walked up a very big hill.',
      'me: Puff, puff! But the sky is higher.',
    ],
    [
      'night',
      'bighill 50 98 50, girl:sit 42 62 44 bob, me 62 64 24 bob, star 84 20 8 twinkle, star 14 30 8 twinkle',
      'We sat down, and we thought and thought.',
      'girl: I know! We need balloons!',
    ],
    [
      'night',
      'girl:cheer 30 94 56 hop, bunch 68 84 74 sway, me:cheer 68 96 26 hop',
      'Red ones, blue ones, yellow ones!',
      'girl: One more! Now hold on tight!',
    ],
    [
      'nightsky',
      'me:balloons 50 92 84 float, star 16 30 9 twinkle, star 84 26 9 twinkle, star 78 72 8 twinkle',
      'Up I went, over the tree and over the hill.',
      'Up, up, up, all the way to the sky!',
    ],
    [
      'nightsky',
      'moon 72 64 56 bob, me:cheer 26 74 36 hop, star 16 22 8 twinkle',
      'moon: There you are, little star!',
      'me: Look, moon! Down there is my friend.',
    ],
    [
      'bedtime',
      'girl:wave 34 93 60 bob, me:wink 50.5 35 17 bob, teddy 78 92 24',
      'Now I come to play with {name} every day.',
      'And every night, I wink at her.',
    ],
  ],
}
