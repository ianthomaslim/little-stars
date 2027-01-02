import type { RawBook } from '../book'

/** After the old tale from Norway. Here the troll is only hungry, and alone. */
export const GOATS: RawBook = {
  id: 'goats',
  title: 'The Three Billy Goats',
  colour: '#5d9c4a',
  cast: {
    little: { called: 'Little Goat', art: 'goat', voice: 'small' },
    middle: { called: 'Middle Goat', art: 'goat', voice: 'cheeky' },
    big: { called: 'Big Goat', art: 'goat', voice: 'deep' },
    troll: { called: 'Troll', art: 'troll', voice: 'gruff' },
  },
  cover: ['river', 'troll 50 98 36, bridge 50 78 34, little 22 52 14, middle 44 48 20, big 72 49 30'],
  pages: [
    [
      'meadow',
      'little 18 93 20 hop, middle 42 93 32 bob, big 76 93 50 bob',
      'There were once three billy goats.',
      'A little one, a middle one, and a big one.',
    ],
    [
      'field',
      'bighill 74 84 40, little 14 94 16, middle 32 94 24 bob, big 58 95 36',
      'They had eaten all the grass.',
      'big: Look at that green hill, over the bridge!',
    ],
    [
      'river',
      'troll 52 97 40 bob, bridge 52 72 32',
      'But under the bridge lived a grumpy troll.',
      'troll: This is my bridge!',
    ],
    [
      'river',
      'troll 62 98 38 shake, bridge 52 72 32, little 34 47 15 hop',
      'Trip, trap, trip, trap! Little Goat went over the bridge.',
      'troll: Who is that? I will eat you up!',
    ],
    [
      'river',
      'troll 62 98 38 bob, bridge 52 72 32, little 44 45 15 shake',
      'little: Oh, not me! I am so little. Wait for my brother.',
      'troll: Very well. Off you go.',
    ],
    [
      'river',
      'troll 62 98 38 shake, bridge 52 72 32, middle 36 46 22 hop, little 92 64 10',
      'Trip, trap, trip, trap! Middle Goat went over the bridge.',
      'troll: I will eat you up!',
    ],
    [
      'river',
      'troll 62 98 38 bob, bridge 52 72 32, middle 44 45 22 shake, little 92 64 10',
      'middle: Oh, not me! Wait for my brother. He is much bigger.',
      'troll: Very well. Off you go.',
    ],
    [
      'river',
      'troll 62 98 38 shake, bridge 52 72 32 shake, big 36 47 34 hop, little 94 64 9, middle 86 62 14',
      'Trip, trap! Trip, trap! How the bridge shook!',
      'troll: Now I will eat you up!',
    ],
    [
      'river',
      'troll 76 98 38, bridge 46 72 32, big 46 46 40 bob',
      'big: Will you? Look how big I am!',
      'The troll looked up, and up, and up.',
    ],
    [
      'river',
      'troll:sad 66 97 44 shake, bridge 46 72 32, big 34 46 34 bob',
      'troll: I am just so hungry. And nobody ever comes to play.',
    ],
    [
      'river',
      'bridge 50 78 34, big 32 52 34 pull, troll 64 52 30 pull',
      'big: Why did you not say so? Come up here!',
      'And Big Goat pulled him up.',
    ],
    [
      'meadow',
      'tree 84 88 64, troll:glad 60 92 42 bob, apple 60 58 11, apple 44 94 10, little 14 94 16 hop, middle 30 92 22 bob, <big 92 96 30',
      'On the green hill there was grass for the goats.',
      'And there were apples for the troll!',
    ],
    [
      'river',
      'bridge 52 72 32, troll:glad 52 46 32 hop, apple 76 52 9, little 24 50 13 hop, rabbit:walk 10 94 34 walk',
      'And now, when somebody goes trip, trap, the troll calls:',
      'troll: Come in! Would you like an apple?',
    ],
  ],
}
