import type { RawBook } from '../book'

/** After Aesop. */
export const HARE: RawBook = {
  id: 'hare',
  title: 'The Hare and the Tortoise',
  colour: '#5cc15e',
  cast: {
    hare: { called: 'Hare', art: 'rabbit', voice: 'cheeky', wears: 'scarf-red' },
    tortoise: { called: 'Tortoise', art: 'turtle', voice: 'old' },
    owl: { called: 'Owl', art: 'owl', voice: 'kind' },
  },
  cover: ['meadow', 'hare:run 32 90 64, <tortoise 76 92 31'],
  pages: [
    [
      'meadow',
      'butterfly 70 40 10 float, hare:run 36 88 62 run',
      'Hare could run very, very fast. He told everybody, every day.',
      'hare: Nobody is as fast as me!',
    ],
    [
      'meadow',
      '<tortoise 62 92 29 walk, hare:wave 28 88 62, snail 88 94 9 sway',
      'Tortoise was slow. Step, step, step.',
      'hare: Look at you! A snail is faster than that!',
    ],
    [
      'meadow',
      'hare:cheer 28 88 62 hop, tortoise 70 92 31',
      'tortoise: Let us have a race, Hare.',
      'hare: A race? With you? Ha, ha, ha!',
    ],
    [
      'wood',
      'squirrel 12 72 16 bob, deer 88 74 26, hedgehog 86 94 13 sway, owl 50 62 17, flag 60 62 14 sway, hare:walk 32 92 54, <tortoise 62 94 25',
      'All the animals came to watch.',
      'owl: Ready? One, two, three, go!',
    ],
    [
      'wood',
      'whoosh 34 78 22 blow, hare:run 68 88 56 run, <tortoise 12 94 18 walk',
      'Whoosh! Hare was gone.',
      'Soon he could not see Tortoise at all.',
    ],
    [
      'meadow',
      'tree 72 86 62, hare:sit 38 92 54',
      'hare: I have lots of time. I will have a little nap.',
      'So Hare lay down under a tree.',
    ],
    [
      'wood',
      'bird 82 50 9 bob, <tortoise 48 90 31 walk, ladybug 80 94 7 sway',
      'Step, step, step. Tortoise did not stop.',
      'tortoise: I am slow. But I keep going.',
    ],
    [
      'meadow',
      'tree 76 84 62, hare:sleep 70 84 52 snore, zzz 52 62 13 float, <tortoise 28 94 29 walk',
      'Tortoise walked past Hare. Step, step, step.',
      'tortoise: Sleep well, Hare.',
    ],
    [
      'sunset',
      'tree 78 84 58, hare:cheer 42 90 58 shake',
      'Hare woke up. The sun was going down!',
      'hare: Oh no! The race!',
    ],
    [
      'wood',
      'whoosh 14 84 20 blow, hare:run 38 90 56 run, flag 80 72 18 sway, <tortoise 66 80 16',
      'Hare ran and ran and ran.',
      'But somebody was already there.',
    ],
    [
      'wood',
      'squirrel 14 74 16 hop, deer 88 74 26 bob, flag 66 74 20 sway, owl 28 64 17 hop, <tortoise 50 88 33 bob, medal 53 90 9, sparkles 50 60 13 twinkle',
      'owl: Tortoise is the winner!',
      'tortoise: Slow and steady wins the race.',
    ],
    [
      'meadow',
      'hare:walk 34 88 60 walk, <tortoise 64 92 30 walk',
      'hare: Well done, Tortoise! Shall we walk home together?',
      'tortoise: Yes, please. But slowly!',
    ],
  ],
}
