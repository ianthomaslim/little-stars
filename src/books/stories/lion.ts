import type { RawBook } from '../book'

/** After Aesop. */
export const LION: RawBook = {
  id: 'lion',
  title: 'The Lion and the Mouse',
  colour: '#f0a43c',
  cast: {
    lion: { called: 'Lion', art: 'lion', voice: 'deep' },
    mouse: { called: 'Mouse', art: 'mouse', voice: 'small', wears: 'dress-yellow' },
  },
  cover: ['savanna', 'lion:sit 40 92 78, mouse:wave 78 92 30'],
  pages: [
    ['savanna', 'lion:sleep 46 88 76 snore, zzz 22 44 15 float', 'One hot day, a big lion was fast asleep.'],
    [
      'savanna',
      'lion:sleep 52 92 76 snore, mouse:run 14 62 22 run',
      'A little mouse came running by.',
      'She ran right over his nose!',
    ],
    [
      'savanna',
      'lion:cheer 38 92 78 shake, mouse:stand 78 92 24 shake',
      'Up jumped the lion.',
      'lion: Who is running on my nose?',
    ],
    [
      'savanna',
      'lion:hold 34 92 78, mouse:cheer 72 92 26 bob',
      'mouse: Please let me go, Lion!',
      'mouse: One day, I will help you.',
    ],
    [
      'savanna',
      'lion:sit 36 92 74 bob, mouse:run 82 92 26 run',
      'lion: You? Help me? But you are so small!',
      'The lion laughed. And he let her go.',
    ],
    [
      'wood',
      'lion:cheer 50 92 66 shake, net 50 94 74 fall',
      'The next day, the lion was in the wood.',
      'Down came a big net!',
    ],
    [
      'wood',
      'lion:sit 50 94 66 shake, net 50 94 68',
      'He pulled and he pushed. But he could not get out.',
      'lion: Help! Help!',
    ],
    [
      'savanna',
      'mouse:run 46 90 44 run, whoosh 18 80 18 blow',
      'Far away, the little mouse heard him.',
      'mouse: That is Lion! I am coming!',
    ],
    [
      'wood',
      'lion:sit 42 94 66, net 42 94 68, mouse:hold 74 94 28 bob',
      'Nibble, nibble, nibble. Snap!',
      'The little mouse bit the net with her little teeth.',
    ],
    [
      'wood',
      'netdown 50 96 16, lion:cheer 38 92 72 hop, mouse:cheer 76 92 28 hop, sparkles 60 34 14 twinkle',
      'One rope. Two ropes. Three ropes.',
      'And the lion was free!',
    ],
    [
      'wood',
      'lion:sit 40 92 74, mouse:wave 76 92 30 bob, heart 62 40 12 float',
      'lion: Thank you, little mouse. You saved me!',
      'mouse: Even a small friend can be a big help.',
    ],
    [
      'savanna',
      'lion:sleep 46 88 74 snore, mouse:sleep 78 66 22 snore, zzz 24 46 14 float',
      'And from that day on, they had their naps together.',
    ],
  ],
}
