/**
 * More books that she can read by herself, for the other sounds that are written with two or three letters: igh, ow and
 * ou, or, ir, oi and oy.
 */
import type { RawBook } from '../book'

const LIGHT: RawBook = {
  id: 'light',
  row: 'first',
  title: 'A Light at Night',
  colour: '#3b3f9e',
  cast: {
    pip: { called: 'Pip', art: 'mouse', voice: 'twinkle', wears: 'scarf-red' },
    bug: { called: 'bug', art: 'ladybug', voice: 'twinkle' },
  },
  cover: ['night', 'pip:point 30 94 60, glowstar 70 46 30'],
  pages: [
    ['night', 'pip:stand 50 93 60 bob, star 18 24 8 twinkle, star 82 18 7 twinkle', 'It is night.'],
    ['night', 'pip:point 28 93 56 bob, glowstar 74 36 14 twinkle', 'Pip can see a light.'],
    ['night', 'darktree 68 92 84, glowstar 66 30 13 twinkle, pip:stand 20 94 44', 'It is high up in a tree.'],
    ['night', 'moon 74 34 24, pip:hips 28 93 56 bob', 'Is it the moon? No.'],
    ['night', 'star 74 34 22 twinkle, pip:hips 28 93 56 bob', 'Is it a star? No.'],
    ['night', 'darktree 62 92 88, pip:hang 60 74 34 bob, glowstar 66 30 13 twinkle', 'Up, up, up runs Pip.'],
    [
      'night',
      'branch 50 72 24, glowstar 66 62 42 twinkle, bug 66 60 20 hop, pip:gasp 26 66 48',
      'It is a bug with a light!',
    ],
    ['night', 'glowstar 50 74 74 twinkle, bug 50 68 36 hop', 'The bug is so bright!'],
    [
      'night',
      'branch 50 76 24, pip:sleep 36 66 46 snore, glowstar 78 62 22, bug 78 60 15 snore, zzz 56 30 11 float',
      'Sleep tight, bug! Sleep tight, Pip!',
    ],
  ],
}

const TOWN: RawBook = {
  id: 'town',
  row: 'first',
  title: 'A Cow in Town',
  colour: '#3a9a8c',
  cast: { cow: { called: 'cow', art: 'cow', voice: 'twinkle', wears: 'dress-blue' } },
  cover: ['street', 'cow:wave 50 93 72, crown 50 43 18'],
  pages: [
    ['street', 'cow:walk 50 92 64 walk', 'The cow went to town.'],
    ['street', 'car 18 92 30 shake, bus 82 92 36 shake, cow:gasp 50 92 60', 'The town is so loud! Honk, honk!'],
    ['street', 'bus 50 94 72 bob, cow:head 50 52 26', 'The cow went on a bus.'],
    ['meadow', 'carousel 56 92 76 sway, cow:cheer 16 94 46 hop', 'The cow went round and round.'],
    ['street', 'cow:hold 50 92 64 bob, crown 50 60 20 bob', 'The cow got a crown!'],
    [
      'street',
      'cow:wave 50 90 62 bob, crown 50 48 17 bob, dog:cheer 16 94 44 hop, frog:cheer 82 94 42 hop, pig:cheer 30 97 40 hop, cat:cheer 68 97 40 hop',
      'A crowd ran up to the cow.',
    ],
    ['street', 'cow:cheer 50 92 64 bob, crown 50 49 17 bob, heart 74 36 13 float', 'The cow is so proud!'],
    [
      'field',
      'cow:sit 50 92 62 bob, crown 50 49 17 bob, tulip 16 94 16, tulip 84 94 16',
      'Now the cow is back on the farm.',
    ],
    [
      'bedtime',
      'bed 50 94 62, cow:nap 26 62 62 snore, crown 26 42 17, blanket 50 94 62',
      'But the crown is still on the cow!',
    ],
  ],
}

const STORM: RawBook = {
  id: 'storm',
  row: 'first',
  title: 'A Fort in the Storm',
  colour: '#55709a',
  cast: {
    pig: { called: 'pig', art: 'pig', voice: 'twinkle', wears: 'scarf-blue' },
    frog: { called: 'frog', art: 'frog', voice: 'twinkle' },
    cat: { called: 'cat', art: 'cat', voice: 'twinkle', wears: 'scarf-red' },
    cow: { called: 'cow', art: 'cow', voice: 'twinkle', wears: 'scarf-yellow' },
    fort: { called: 'fort', art: 'tent', voice: 'twinkle' },
  },
  cover: ['meadow', 'raincloud 24 42 32, raincloud 78 36 26, fort 50 93 52'],
  pages: [
    ['field', 'raincloud 20 44 34 shake, raincloud 54 36 30 shake, raincloud 84 46 32 shake', 'It is a big storm!'],
    ['field', 'raincloud 20 34 26 shake, fort 68 92 56, pig:run 24 94 48 run', 'The pig ran to the fort.'],
    [
      'field',
      'raincloud 20 34 26 shake, fort 68 92 56, pig:head 68 88 26, frog:run 26 94 46 run',
      'The frog ran to the fort.',
    ],
    [
      'field',
      'raincloud 20 34 26 shake, fort 68 92 56, pig:head 62 88 22, frog:head 75 88 22, cat:run 26 94 46 run',
      'The cat ran to the fort.',
    ],
    [
      'field',
      'raincloud 20 34 26 shake, fort 68 92 50, cow:droop 28 94 72 bob',
      'The cow can not get in. It is too short!',
    ],
    ['field', 'raincloud 20 34 26 shake, fort 60 94 48 shake, cow:sit 60 64 56 bob', 'So the cow sat on the fort.'],
    [
      'field',
      'raincloud 20 34 26 shake, cow:sit 50 96 54, pig:sit 20 96 38 shake, frog:sit 78 96 36 shake, cat:sit 93 92 36 shake',
      'Crash! No fort!',
    ],
    [
      'meadow',
      'sun 78 32 26, cow:cheer 50 92 58 hop, pig:cheer 22 94 42 hop, frog:cheer 78 94 40 hop',
      'But the storm stops. The sun is up!',
    ],
    [
      'garden',
      'cow:hold 40 92 58 bob, corn 40 66 13 bob, pig:hold 14 94 42 bob, corn 14 76 11 bob, frog:hold 66 94 40 bob, corn 66 77 11 bob, cat:hold 88 94 42 bob, corn 88 76 11 bob',
      'Corn for the pig, frog, cat and cow!',
    ],
  ],
}

const SHIRT: RawBook = {
  id: 'shirt',
  row: 'first',
  title: 'The Bird in the Shirt',
  colour: '#d9534f',
  cast: {
    girl: { called: 'girl', art: 'girl', voice: 'twinkle', wears: 'dress-yellow' },
    bird: { called: 'bird', art: 'bird', voice: 'twinkle' },
  },
  cover: ['garden', 'shirt 58 88 50, bird 58 40 22, girl:gasp 20 95 52'],
  pages: [
    ['garden', 'girl:hold 46 92 62 bob, shirt 46 74 26 bob', 'The girl has a shirt.'],
    ['garden', 'shirt 62 92 36, sun 80 30 20, girl:stand 22 94 50', 'It is wet. It has to be in the sun.'],
    ['garden', 'shirt 66 92 36, bird 26 48 22 hop', 'A bird can see the shirt.'],
    ['garden', 'bird 56 66 18 hop, shirt 56 92 40 shake', 'The bird gets in!'],
    ['garden', 'shirt 68 86 38 run, girl:gasp 24 94 56 shake', 'The shirt ran off!'],
    ['garden', 'shirt 78 86 34 run, girl:run 34 94 54 run', 'Stop, shirt! Stop, stop, stop!'],
    ['garden', 'shirt 62 92 42, bird 62 52 22 hop, girl:gasp 24 94 54', 'Chirp, chirp! It is the bird!'],
    [
      'wood',
      'branch 56 62 26, shirt 62 58 24, bird 62 38 17 bob, girl:point 20 94 48',
      'Now the shirt is a nest in a tree.',
    ],
    [
      'wood',
      'branch 56 62 26, shirt 62 58 24, bird 50 38 15 hop, chick 62 42 10 hop, chick 72 42 10 hop, girl:cheer 20 94 50 hop',
      'First it was for a girl. Now it is for birds!',
    ],
  ],
}

const COIN: RawBook = {
  id: 'coin',
  row: 'first',
  title: 'The Boy and the Toy',
  colour: '#c98a1e',
  cast: {
    roy: { called: 'Roy', art: 'boy', voice: 'twinkle', wears: 'shirt-green' },
    toy: { called: 'toy', art: 'robot', voice: 'twinkle' },
    bank: { called: 'pig', art: 'bank', voice: 'twinkle' },
  },
  cover: ['room', 'roy:cheer 32 93 62, toy 72 92 42'],
  pages: [
    ['room', 'roy:wave 50 92 64 bob', 'Roy is a boy.'],
    ['room', 'roy:give 30 92 60 bob, coin 54 52 12 fall, bank 66 92 34', 'Roy has a pig for his coins. Clink!'],
    ['street', 'roy:point 24 94 54 bob, toy 70 92 48 bob', 'Roy can see a big toy.'],
    [
      'room',
      'roy:cheer 20 92 56, bank 52 60 30 shake, coin 40 92 12 fall, coin 54 95 12 fall, coin 68 91 12 fall, coin 82 95 12 fall, coin 92 90 12 fall',
      'Roy tips the pig. Coins, coins, coins!',
    ],
    ['street', 'roy:hug 40 93 58 bob, toy 62 92 40 hop', 'Now Roy has the toy.'],
    ['room', 'toy 50 92 60 shake, roy:cheer 16 94 46 hop', 'The toy is loud! Beep, beep, beep!'],
    [
      'room',
      'cat:gasp 24 94 48 shake, toy 56 92 44 shake, dog:gasp 86 94 48 shake',
      'It is too loud for the cat and the dog.',
    ],
    [
      'bedtime',
      'bed 46 92 56, roy:nap 24 63 56 snore, blanket 46 92 56, toy 86 94 30',
      'Roy is in bed. The toy is off.',
    ],
    [
      'bedtime',
      'bed 46 92 56, roy:head 24 63 56 shake, blanket 46 92 56, toy 84 94 38 shake',
      'Oh no! It is on! Beep, beep!',
    ],
  ],
}

export const PAIR_READERS = [LIGHT, TOWN, STORM, SHIRT, COIN]
