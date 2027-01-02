/**
 * The next books she can read by herself. Two letters now make one sound: ee and ea, oa, ai, ng, oo, ar. Each book has one
 * of them at its heart. The last three are for the magic e: cake, bike, bone.
 */
import type { RawBook } from '../book'

const SHEEP: RawBook = {
  id: 'sheep',
  row: 'first',
  title: 'The Sheep Can Not Sleep',
  colour: '#7a6be0',
  cast: {
    sheep: { called: 'sheep', art: 'sheep', voice: 'twinkle' },
    bee: { called: 'bee', art: 'bee', voice: 'twinkle' },
    jeep: { called: 'jeep', art: 'jeep', voice: 'twinkle' },
  },
  cover: ['bedtime', 'bed 50 94 62, sheep:awake 26 66 46, blanket 50 94 62, bee 74 40 20'],
  pages: [
    ['bedtime', 'bed 50 94 60, sheep:awake 26 66 44, blanket 50 94 60', 'The sheep is in bed.'],
    ['bedtime', 'bed 50 94 60, sheep:awake 26 66 44 shake, blanket 50 94 60', 'It can not sleep.'],
    [
      'bedtime',
      'bed 50 94 60, sheep:awake 26 66 44, blanket 50 94 60, bee 62 42 24 float',
      'Buzz, buzz, buzz! It is a bee.',
    ],
    [
      'bedtime',
      'bed 40 84 50, sheep:awake 20 61 37, blanket 40 84 50, jeep 74 97 34 run',
      'Beep, beep, beep! It is a jeep.',
    ],
    [
      'bedtime',
      'bed 50 90 56, sheep:awake 28 64 42 shake, blanket 50 90 56, chick 52 64 16 hop, chick 64 63 16 hop, chick 76 64 16 hop, chick 50 97 17 hop, chick 66 98 17 hop, chick 82 97 17 hop',
      'Peep, peep, peep! Six chicks!',
    ],
    [
      'bedtime',
      'bed 42 84 50, sheep:awake 22 61 37, blanket 42 84 50, bee 76 40 18, jeep 78 97 30, chick 22 98 15, chick 36 98 15, chick 50 98 15',
      'Hush! Let the sheep sleep!',
    ],
    [
      'bedtime',
      'bed 50 94 64, sheep:asleep 24 64 44 snore, bee 46 58 16, chick 60 62 15, chick 71 62 15, chick 82 63 15, blanket 50 94 64',
      'The bee and the chicks get in the bed.',
    ],
    [
      'bedtime',
      'bed 40 84 52, sheep:asleep 19 60 37 snore, bee 37 54 13 snore, chick 49 58 12 snore, chick 58 58 12 snore, chick 67 59 12 snore, blanket 40 84 52, jeep 78 97 30 snore, zzz 82 56 12 float',
      'The sheep can sleep. The bee can sleep. Beep!',
    ],
  ],
}

const BOAT: RawBook = {
  id: 'boat',
  row: 'first',
  title: 'Goat in a Boat',
  colour: '#e8474c',
  cast: {
    goat: { called: 'goat', art: 'goat', voice: 'twinkle' },
    frog: { called: 'frog', art: 'frog', voice: 'twinkle' },
    snail: { called: 'snail', art: 'snail', voice: 'twinkle' },
    boat: { called: 'boat', art: 'redboat', voice: 'twinkle' },
    pail: { called: 'pail', art: 'bucket', voice: 'twinkle' },
  },
  cover: ['river', '<goat 36 74 42, frog:cheer 60 76 42, snail 80 67 20, boat 54 92 34'],
  pages: [
    ['river', '<goat 50 76 44 bob, boat 50 92 34 bob', 'Goat has a red boat.'],
    ['river', '<goat 34 76 42 bob, frog:wave 64 78 40 bob, boat 50 92 34 bob', 'Frog gets in the boat.'],
    [
      'river',
      '<goat 32 76 40 bob, frog:hold 56 78 38 bob, snail 78 67 20 hop, boat 54 92 34 bob',
      'Snail gets in the boat.',
    ],
    [
      'river',
      'raincloud 24 34 28 float, raincloud 54 28 28 float, raincloud 82 36 28 float, <goat 32 76 38 shake, frog:hold 56 78 36 shake, snail 78 67 20 shake, boat 54 92 34 bob',
      'Rain, rain, rain!',
    ],
    [
      'river',
      'raincloud 40 30 28 float, raincloud 76 34 28 float, <goat 32 82 38 shake, frog:cheer 56 84 36 shake, snail 78 72 20 shake, water 26 64 8 fall, water 46 50 8 fall, water 68 58 8 fall, boat 54 97 34 bob',
      'The rain gets in the boat!',
    ],
    [
      'river',
      'raincloud 50 30 26 float, <goat 28 78 38 bob, pail 13 62 14 swing, frog:hold 58 80 38 bob, pail 58 70 14 swing, boat 48 95 34 bob',
      'Goat has a pail. Frog has a pail.',
    ],
    ['river', 'snail 42 68 30 bob, cup 70 65 24 swing, boat 54 94 38 bob', 'Snail has a cup.'],
    [
      'river',
      'rainbow 84 58 56, <goat 32 76 40 bob, frog:cheer 56 78 38 hop, snail 78 67 20 bob, boat 54 92 34 walk',
      'No rain! Sail, boat, sail!',
    ],
  ],
}

const KING: RawBook = {
  id: 'king',
  row: 'first',
  title: 'The King Can Sing',
  colour: '#f0a11f',
  cast: {
    king: { called: 'king', art: 'lion', voice: 'twinkle', wears: 'shirt-purple' },
    ring: { called: 'ring', art: 'ring', voice: 'twinkle' },
  },
  cover: ['meadow', 'king:cheer 50 92 66, crown 50 32 18, bird 20 52 16, <bird 82 48 16'],
  pages: [
    ['meadow', 'king:wave 50 92 64 bob, crown 50 34 17 bob', 'This is the king.'],
    [
      'meadow',
      'king:cheer 50 92 62 sway, crown 50 36 16 sway, bird 18 54 15 hop, <bird 82 50 15 hop',
      'The king can sing. Sing, king, sing!',
    ],
    ['meadow', 'king:hold 42 92 62 bob, crown 42 36 16 bob, ring 74 66 26 twinkle', 'The king has a ring. Bling!'],
    ['wood', 'branch 50 28 14, king:hang 50 84 60 swing, crown 78 96 14', 'The king can swing.'],
    ['wood', 'bang 50 90 50, king:sit 50 92 52 shake, crown 20 94 14, ring 84 76 14 fall', 'Bang! The king fell!'],
    ['wood', '<king:stand 40 92 60 shake, crown 40 37 16 shake, question 74 52 26 bob', 'The ring is not on the king!'],
    ['wood', 'king:pull 28 92 56, bell 68 78 44 swing, ring 68 94 14 hop', 'Ding, dong! It is in the bell!'],
    [
      'meadow',
      'king:cheer 50 92 62 hop, crown 50 36 16 hop, ring 78 60 16 twinkle, bird 20 56 15 hop, <bird 84 90 15 hop',
      'Sing, king, sing! Ring, bell, ring!',
    ],
  ],
}

const ZOOM: RawBook = {
  id: 'zoom',
  row: 'first',
  title: 'Zoom to the Moon',
  colour: '#3d3aa8',
  cast: {
    cat: { called: 'cat', art: 'cat', voice: 'twinkle', wears: 'overalls-white' },
    rat: { called: 'rat', art: 'mouse', voice: 'twinkle', wears: 'overalls-green' },
    rocket: { called: 'rocket', art: 'rocket', voice: 'twinkle' },
  },
  cover: ['space', 'moon 78 46 34, rocket 42 80 56'],
  pages: [
    ['garden', 'cat:wave 30 92 56 bob, rocket 70 92 62 bob', 'The cat has a rocket.'],
    ['space', 'moon 84 38 26, rocket 44 82 50 run', 'Zoom, zoom, zoom!'],
    ['moonland', 'rocket 78 74 34, cat:cheer 42 90 54 hop, helmet 42 57 31 hop', 'The cat is on the moon.'],
    ['moonland', 'cat:hold 44 90 56 shake, helmet 44 56 32 shake, snowflake 74 50 14 float', 'It is cool on the moon.'],
    [
      'moonland',
      'cat:cheer 26 90 52 shake, helmet 26 58 30 shake, rat:cheer 70 90 46 hop, helmet 70 62 27 hop',
      'Boo! Boo! It is a moon rat!',
    ],
    [
      'moonland',
      'rat:hold 64 90 46 bob, helmet 64 62 27 bob, cat:hold 28 90 52 bob, helmet 28 58 30 bob, bowl 46 90 15, sandwich 84 92 14',
      'The rat has moon food.',
    ],
    [
      'moonland',
      'cat:hold 30 90 52 bob, helmet 30 58 30 bob, spoon 47 74 18 bob, rat:hold 70 90 46 bob, helmet 70 62 27 bob, spoon 85 78 16 bob',
      'Cat has a spoon. Rat has a spoon.',
    ],
    [
      'space',
      'moon 16 40 26, rocket 50 82 56, helmet 56 54 20 bob, cat:head 56 52 15 bob, helmet 46 70 17 bob, rat:head 46 68 12 bob',
      'Zoom, cat! Zoom, rat! Zoom, zoom!',
    ],
  ],
}

const SHARK: RawBook = {
  id: 'shark',
  row: 'first',
  title: 'Shark in the Dark',
  colour: '#1f5f9f',
  cast: {
    shark: { called: 'shark', art: 'shark', voice: 'twinkle' },
    fish: { called: 'fish', art: 'fish', voice: 'twinkle' },
    crab: { called: 'crab', art: 'crab', voice: 'twinkle' },
    jar: { called: 'jar', art: 'starjar', voice: 'twinkle' },
  },
  cover: ['darksea', 'shark 42 70 52, jar 82 92 40'],
  pages: [
    ['darksea', 'crab 74 94 14', 'It is dark in the sea.'],
    ['darksea', 'shark 50 74 52 float', 'Shark is in the dark.'],
    ['darksea', '<shark 50 78 52 shake, water 30 82 9 fall', 'Shark is sad. It is too dark!'],
    ['darksea', 'shark 26 74 40 float, <fish 74 60 24 float, jar 74 88 26', 'Fish has a jar.'],
    ['darksea', 'jar 50 90 66 twinkle', 'A star is in the jar!'],
    ['sea', 'shark 40 72 52 hop, jar 82 92 34 twinkle', 'It is not dark! Shark can see!'],
    [
      'sea',
      'shark 30 66 42 float, <fish 74 48 22 float, crab 62 94 22 walk, jar 88 93 26',
      'Shark can see the fish. Shark can see the crab.',
    ],
    [
      'darksea',
      'shark 40 80 50 snore, jar 82 92 36 twinkle, fish 72 40 14 snore',
      'The star is on. Sleep well, Shark!',
    ],
  ],
}

const CAKE: RawBook = {
  id: 'cake',
  row: 'first',
  title: 'The Cake at the Gate',
  colour: '#e86a9a',
  cast: {
    jake: { called: 'Jake', art: 'snake', voice: 'twinkle' },
    kate: { called: 'Kate', art: 'mouse', voice: 'twinkle', wears: 'apron-red' },
  },
  cover: ['garden', 'fence 74 82 20, cake 34 92 42, <jake 74 94 40'],
  pages: [
    ['lake', 'jake 50 94 52 bob', 'Jake is a snake.'],
    ['kitchen', 'stove 76 92 46, kate:wave 34 92 58 bob', 'Kate can bake.'],
    ['kitchen', 'kate:cheer 24 92 54 hop, cake 64 93 52', 'Kate made a big cake.'],
    [
      'garden',
      'fence 72 80 22, dish 50 95 12, cake 50 90 38, kate:walk 12 94 40 walk',
      'It is on a plate at the gate.',
    ],
    ['garden', 'fence 22 80 22, cake 38 92 34, <jake 78 94 38 run', 'Jake came to the gate.'],
    [
      'garden',
      'fence 22 80 22, <jake 50 94 50 shake, sparkles 24 90 14 twinkle',
      'Jake ate the cake. Jake ate the plate!',
    ],
    ['garden', 'kate:hips 24 93 54 shake, <jake 70 94 42', 'Is Kate cross? No, no, no!'],
    ['garden', 'kate:cheer 26 93 54 hop, <jake 70 94 42 hop, heart 48 40 18 float', 'Kate made the cake for Jake!'],
    ['garden', 'kate:give 26 93 54 bob, dish 48 76 9 bob, <jake 74 94 42', 'But not the plate, Jake.'],
  ],
}

const BIKE: RawBook = {
  id: 'bike',
  row: 'first',
  title: 'Mike Can Ride',
  colour: '#3f8fd0',
  cast: {
    mike: { called: 'Mike', art: 'monkey', voice: 'twinkle', wears: 'shirt-red' },
  },
  cover: ['meadow', 'bicycle 60 93 46, mike:cheer 26 93 62'],
  pages: [
    ['meadow', 'mike:wave 26 92 60 bob, bicycle 66 93 44', 'Mike has a bike.'],
    ['meadow', 'bicycle 66 93 44, mike:hug 34 93 60 bob', 'Mike likes his bike.'],
    ['street', 'mike:hips 26 93 56, bicycle 66 93 42, question 50 38 16 float', 'But can Mike ride it?'],
    ['lake', 'bicycle 78 82 30, mike:sit 42 95 54 shake, splatswater 42 96 30', 'Splash! Mike fell in the lake.'],
    ['garden', 'bicycle 20 92 34, mud 58 97 20, mike:doze 58 95 54 shake', 'Splat! Mike fell in the mud.'],
    ['field', 'bicycle 74 93 40, mike:droop 32 93 58 bob', 'Five times he fell.'],
    ['field', 'bicycle 74 93 40, mike:raise 36 93 58 hop', 'Five times he got up.'],
    ['meadow', 'bicycle 50 93 46 run, mike:sit 50 77 46 run, whoosh 14 80 18', 'And now? Mike can ride!'],
    ['sunset', 'bighill 50 98 30, bicycle 62 80 34 run, mike:sit 62 68 34 run', 'He rides and rides, for five miles!'],
    ['meadow', 'bicycle 72 93 42, mike:cheer 34 92 64 hop', 'Mike has a big, big smile.'],
  ],
}

const MOLE: RawBook = {
  id: 'mole',
  row: 'first',
  title: 'A Rose for Mole',
  colour: '#9a6a4a',
  cast: {
    mole: { called: 'Mole', art: 'mole', voice: 'twinkle' },
    dog: { called: 'dog', art: 'dog', voice: 'twinkle', wears: 'scarf-blue' },
  },
  cover: ['garden', 'mole 42 94 56, rose 76 92 34'],
  pages: [
    ['garden', 'mole 50 94 58 bob', 'This is Mole.'],
    ['garden', 'mole 50 94 58 bob', 'The hole is his home.'],
    ['garden', 'mole 50 96 50 shake, bone 50 46 20 fall', 'Bonk! A bone fell on his nose.'],
    ['garden', 'mole 50 96 50 shake, rock 50 44 16 fall', 'Bonk! A stone fell on his nose.'],
    ['garden', 'mole 38 95 48 shake, dog:pull 78 92 52 pull', 'It is the dog! He dug at the hole.'],
    ['garden', 'mole 34 95 48 bob, dog:sit 76 93 50 bob', 'No, no, dog! This is my home.'],
    ['garden', 'dog:gasp 50 93 60 shake', 'The dog is sad.'],
    ['garden', 'mole 32 95 48 bob, dog:give 78 93 52 bob, rose 56 74 20 bob', 'He gave Mole a big, red rose.'],
    ['garden', 'mole 40 95 54 hop, rose 40 42 20 hop, dog:cheer 80 93 50 hop', 'Mole has a rose on his nose!'],
  ],
}

export const LONGER_READERS = [SHEEP, BOAT, KING, ZOOM, SHARK]
export const MAGIC_READERS = [CAKE, BIKE, MOLE]
