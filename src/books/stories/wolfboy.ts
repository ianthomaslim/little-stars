import type { RawBook } from '../book'

/** After Aesop. Nobody is eaten: he brings the sheep home, and has learnt something. */
export const WOLF: RawBook = {
  id: 'wolfboy',
  title: 'The Boy and the Wolf',
  colour: '#5a8f5c',
  cast: {
    ben: { called: 'Ben', art: 'boy', voice: 'girl', wears: 'overalls-blue' },
    wolf: { called: 'Wolf', art: 'wolf', voice: 'gruff' },
    man: { called: 'Grandpa', art: 'grandpa', voice: 'old', wears: 'shirt-brown' },
    woman: { called: 'Mother', art: 'woman', voice: 'kind', wears: 'dress-purple' },
  },
  cover: ['field', 'ben:wave 28 92 50, sheep 52 95 24, wolf:stand 82 92 52'],
  pages: [
    [
      'field',
      'sheep 20 92 26 bob, sheep 78 90 22, sheep 90 97 26 bob, ben:stand 48 92 46',
      'Ben looked after the sheep, high up on the hill.',
    ],
    [
      'field',
      'sheep 20 94 24, sheep 82 94 26, ben:sit 50 92 42',
      'It was very quiet there.',
      'ben: I am bored! Nothing ever happens here.',
    ],
    ['field', 'sheep 84 94 26, ben:raise 44 92 50 hop', 'Then he had a bad idea.', 'ben: Wolf! Wolf! Help!'],
    [
      'field',
      'ben:stand 88 92 42, man:run 24 92 48 run, woman:run 54 92 46 run',
      'Everybody ran up the hill.',
      'woman: Where is the wolf?',
    ],
    [
      'field',
      'ben:cheer 26 92 44 hop, woman:hips 60 92 48, man:hips 84 92 50',
      'But there was no wolf.',
      'ben: Ha ha! It was only a joke!',
      'man: That is not funny, Ben.',
    ],
    [
      'field',
      'ben:raise 20 92 44 hop, man:run 54 92 48 run, woman:run 84 92 46 run',
      'The next day, he did it again.',
      'ben: Wolf! Wolf!',
      'And everybody ran up the hill again.',
    ],
    [
      'field',
      'ben:shy 26 92 44, woman:droop 60 92 48, man:hips 84 92 50',
      'woman: No wolf? Ben, we were afraid for you!',
      'They went home. They were sad, and a little cross.',
    ],
    [
      'sunset',
      'sheep 18 94 26 shake, sheep 36 96 24 shake, <wolf:walk 80 92 54 walk',
      'Then, one evening, a real wolf came.',
      'wolf: Hello, little sheep!',
    ],
    [
      'sunset',
      '<ben:raise 30 92 46 shake, sheep 12 95 22 shake, wolf:stand 82 92 54',
      'ben: Wolf! Wolf! Please help! This time it is true!',
      'But nobody came.',
    ],
    [
      'sunset',
      '<sheep 14 94 24 run, <sheep 36 96 24 run, <ben:run 62 92 46 run',
      'Ben was afraid. But he was brave too.',
      'ben: Come on, sheep! Run home!',
      'And they got home just in time.',
    ],
    [
      'garden',
      'ben:cry 26 92 44, woman:hug 54 92 50, man:stand 82 92 50',
      'ben: I am sorry. I will always tell the truth.',
      'man: Good boy. Then we will always come.',
    ],
    [
      'field',
      'ben:cheer 18 92 42 hop, woman:wave 42 92 46, man:raise 62 92 48, wolf:run 88 92 46 run',
      'The next time Ben called, everybody came.',
      'The wolf ran away, and he never came back.',
    ],
  ],
}
