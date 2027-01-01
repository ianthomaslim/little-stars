import type { RawBook } from '../book'

/** After the Chinese tale of why the new year is red and loud. */
export const NIAN: RawBook = {
  id: 'nian',
  title: 'The Monster Nian',
  colour: '#e0344e',
  cast: {
    nian: { called: 'Nian', art: 'nian', voice: 'deep' },
    man: { called: 'Grandpa', art: 'grandpa', voice: 'old', wears: 'shirt-red' },
    girl: { called: 'Girl', art: 'girl', voice: 'girl', wears: 'dress-pink' },
    woman: { called: 'Woman', art: 'woman', voice: 'kind', wears: 'dress-green' },
  },
  cover: ['villagenight', 'nian 44 94 66, lantern 88 40 26, firecrackers 88 94 50'],
  pages: [
    ['villagenight', 'cave 26 84 62, nian 62 94 54 bob', 'Long, long ago, there was a monster. His name was Nian.'],
    [
      'night',
      'cave 50 92 84, nian:asleep 51 92 46 snore, zzz 30 40 14 float, moon 86 26 12',
      'All year long, Nian slept.',
      'But on the last night of the year, he woke up. And he was hungry!',
    ],
    [
      'village',
      'girl:run 30 92 40 run, woman:run 54 92 46 run, man:walk 82 90 42',
      'Everybody was afraid of Nian.',
      'woman: Quick! Close the doors! Nian is coming!',
    ],
    [
      'village',
      'man:wave 36 92 50, girl:stand 68 92 38',
      'girl: Are you not afraid, Grandpa?',
      'man: No. I know a secret. Will you help me?',
    ],
    [
      'village',
      'newyearhouse 34 88 64, girl:cheer 68 93 42 bob, man:hold 87 92 50',
      'They put red paper on all the doors.',
      'They put a bright lamp in every window.',
    ],
    [
      'villagenight',
      'lantern 14 60 18 swing, lantern 86 60 18 swing, nian 50 94 60 shake',
      'That night, Nian came.',
      'nian: Roar! I am hungry!',
    ],
    [
      'villagenight',
      'newyearhouse 26 88 58, redpaper 36 95 30, nian:scared 74 94 56 shake',
      'Then he saw the red paper.',
      'nian: Red! Oh no! I do not like red!',
    ],
    [
      'villagenight',
      'newyearhouse 26 88 58, sparkles 9 62 13 twinkle, sparkles 44 62 13 twinkle, nian:scared 74 94 56 shake',
      'Then he saw the bright lamps.',
      'nian: Too bright! Too bright!',
    ],
    [
      'villagenight',
      'firecrackers 16 82 50 shake, bang 30 70 26 twinkle, bang 10 94 18 twinkle, <nian:scared 72 94 50 run',
      'Then they lit the firecrackers. Bang! Bang! Bang!',
      'nian: Too loud! I am going home!',
    ],
    [
      'villagenight',
      '<nian:scared 82 74 24 run, girl:cheer 26 92 42 hop, man:cheer 48 92 50 hop',
      'Nian ran away, over the hills.',
      'girl: We did it! We did it!',
    ],
    [
      'village',
      'lantern 12 44 20 swing, lantern 88 44 20 swing, girl:cheer 14 92 42 hop, dragon 42 90 44 hop, woman:cheer 67 92 48 hop, man:wave 88 92 50, orange 55 97 9, orange 60 98 9',
      'In the morning, everybody came out to dance.',
      'They gave each other oranges, and they laughed.',
    ],
    [
      'village',
      'newyearhouse 50 84 66, <girl:wave 14 93 44 bob, man:wave 86 92 52 bob, sparkles 30 24 14 twinkle, sparkles 72 20 16 twinkle',
      'And ever since, we welcome the new year with red paper, bright lamps, and a lot of noise.',
      'girl: Happy New Year!',
    ],
  ],
}
