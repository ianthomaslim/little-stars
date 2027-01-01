/**
 * The first books she can read by herself. Every word in them is written just as it sounds, or is one of the few small
 * words that are learned by heart (see soundout.ts); each book has one vowel at its heart, and the last two have sounds
 * that are written with two letters.
 */
import type { RawBook } from '../book'

const SAM: RawBook = {
  id: 'sam',
  row: 'first',
  title: 'Sam the Cat',
  colour: '#f08a3c',
  cast: {
    sam: { called: 'Sam', art: 'cat', voice: 'twinkle', wears: 'scarf-blue' },
    rat: { called: 'rat', art: 'mouse', voice: 'twinkle', wears: 'shirt-green' },
  },
  cover: ['room', 'sam:sit 46 92 66, hat 46 46 26, rat:wave 80 92 34'],
  pages: [
    ['meadow', 'sam:wave 50 92 66 bob', 'Sam is a cat.'],
    ['room', 'sam:sit 50 91 62 bob', 'Sam sat on the mat.'],
    ['room', 'sam:sit 50 91 62 bob, hat 50 47 24 bob', 'Sam has a hat.'],
    ['room', 'hat 70 92 34, rat:run 26 92 34 run', 'A rat ran to the hat.'],
    ['room', 'rat:head 58 60 58 bob, hatcup 58 94 46', 'The rat sat in the hat!'],
    ['room', 'rat:run 76 92 34 run, sam:run 34 92 60 run', 'Sam ran at the rat.'],
    ['kitchen', 'sam:hold 32 92 62 bob, jam 54 94 24, rat:hold 74 92 38 bob', 'The rat had jam. Sam had jam.'],
    ['room', 'sam:sleep 36 92 62 snore, rat:sleep 74 92 36 snore, zzz 56 50 13 float', 'Sam and the rat had a nap.'],
  ],
}

const BEN: RawBook = {
  id: 'ben',
  row: 'first',
  title: 'Ten Hens in a Bed',
  colour: '#4b8dff',
  cast: {
    ben: { called: 'Ben', art: 'boy', voice: 'twinkle' },
    hen: { called: 'hen', art: 'hen', voice: 'twinkle' },
  },
  cover: ['bedroom', 'bed 50 94 58, ben:nap 25 62 60, blanket 50 94 58, hen 60 62 24, hen 78 64 20'],
  pages: [
    ['bedroom', 'bed 50 94 58, ben:nap 25 64 60 snore, blanket 50 94 58', 'Ben is in bed.'],
    ['bedroom', 'bed 50 94 58, ben:head 25 64 60 shake, blanket 50 94 58, hen 68 62 30 bob', 'A hen gets in the bed.'],
    [
      'bedroom',
      'bed 50 94 58, hen 44 62 18 bob, hen 57 60 18 bob, hen 70 62 18 bob, ben:head 25 64 60 shake, blanket 50 94 58, hen 40 78 18 bob, hen 53 80 18 bob, hen 66 79 18 bob, hen 79 78 18 bob, hen 10 96 18 bob, hen 90 97 18 bob, hen 30 98 16 bob',
      'Ten hens get in the bed!',
    ],
    ['bedroom', 'ben:cheer 50 94 60 shake, hen 24 94 26 bob, hen 76 94 26 bob', 'Peck, peck, peck!'],
    ['bedroom', 'bed 68 92 50, hen 60 68 24 bob, hen 77 68 24 bob, ben:sit 24 96 58 shake', 'Ben fell off the bed.'],
    ['garden', 'ben:doze 46 92 58 snore, fence 50 97 26', 'Ben is in the hen pen.'],
    ['garden', 'ben:cheer 34 92 58 hop, nest 72 94 36 bob', 'Is Ben sad? No!'],
    ['kitchen', 'ben:hold 42 86 56 bob, table 50 98 28, eggdish 48 79 14', 'Ben has eggs. Yum, yum, yum!'],
  ],
}

const PIG: RawBook = {
  id: 'pig',
  row: 'first',
  title: 'The Pig and the Wig',
  colour: '#ff86c0',
  cast: { pig: { called: 'pig', art: 'pig', voice: 'twinkle', wears: 'dress-purple' } },
  cover: ['meadow', 'pig:wave 50 92 68, wig 50 48 26'],
  pages: [
    ['meadow', 'pig:wave 50 92 62 bob', 'This is a big pig.'],
    ['meadow', 'pig:hold 50 92 62 bob, wig 50 52 24 bob', 'The big pig has a wig.'],
    [
      'garden',
      'pit 72 95 16, spade 52 92 34 shake, pig:pull 34 92 58 pull, wig 24 57 22 pull',
      'The pig can dig. Dig, dig, dig!',
    ],
    ['garden', 'pig:cheer 30 92 58 shake, pit 70 95 24, wig 70 90 16 fall', 'The wig fell in the pit!'],
    ['garden', 'pig:hold 28 92 58, tin 48 93 18, pit 74 95 22', 'Is it a wig? No, it is a tin.'],
    ['garden', 'pig:hold 28 92 58, fish 50 90 16 hop, pit 74 95 22', 'Is it a wig? No, it is a fish!'],
    ['garden', 'pig:cheer 34 92 58 hop, wigmud 62 76 24 hop, pit 76 96 20', 'Is it a wig? It is! It is!'],
    ['meadow', 'pig:cheer 50 92 64 hop, wigmud 50 50 25 hop', 'The wig has mud in it. The pig is glad.'],
  ],
}

const FROG: RawBook = {
  id: 'frog',
  row: 'first',
  title: 'Hop on the Log',
  colour: '#3fae6b',
  cast: {
    frog: { called: 'frog', art: 'frog', voice: 'twinkle' },
    dog: { called: 'dog', art: 'dog', voice: 'twinkle', wears: 'scarf-red' },
    fox: { called: 'fox', art: 'fox', voice: 'twinkle', wears: 'shirt-blue' },
    croc: { called: 'croc', art: 'croc', voice: 'twinkle' },
  },
  cover: ['river', 'frog:sit 38 77 42, dog:sit 58 77 46, croc:asleep 50 92 30'],
  pages: [
    ['river', 'croc:asleep 50 92 30 bob, frog:sit 50 78 44 bob', 'A frog sat on a log.'],
    ['river', 'croc:asleep 50 92 30 bob, frog:sit 40 78 44 bob, dog:sit 60 78 48 bob', 'A dog got on the log.'],
    [
      'river',
      'croc:asleep 50 92 30 bob, frog:sit 31 78 44 bob, dog:sit 49 78 48 bob, fox:sit 67 78 50 bob',
      'A fox got on the log.',
    ],
    [
      'river',
      'croc 50 92 32 shake, frog:sit 28 78 42 shake, dog:sit 45 78 46 shake, fox:sit 61 78 48 shake',
      'But the log is not a log!',
    ],
    [
      'river',
      'frog:cheer 24 46 30 hop, dog:cheer 50 42 34 hop, fox:cheer 76 46 34 hop, croc 50 90 38 bob',
      'It is a croc!',
    ],
    [
      'river',
      'croc 27 84 24 bob, frog:run 58 97 32 run, dog:run 74 97 36 run, fox:run 90 97 38 run',
      'Hop off, hop off, hop off!',
    ],
    ['river', 'croc:sad 50 88 36 bob', 'The croc is sad. The croc is not bad.'],
    [
      'river',
      'croc 50 92 32 bob, frog:cheer 28 78 42 hop, dog:cheer 45 78 46 hop, fox:cheer 61 78 48 hop',
      'Hop on, frog! Hop on, dog! Hop on, fox!',
    ],
  ],
}

const PUP: RawBook = {
  id: 'pup',
  row: 'first',
  title: 'Pup in the Mud',
  colour: '#a9714b',
  cast: {
    pup: { called: 'Pup', art: 'dog', voice: 'twinkle', wears: 'scarf-red' },
    mum: { called: 'Mum', art: 'woman', voice: 'twinkle' },
  },
  cover: ['meadow', 'mud 50 96 18, pup:cheer 50 92 62, splats 50 74 40'],
  pages: [
    ['meadow', 'pup:sit 50 92 58 bob', 'Pup is in the sun.'],
    ['meadow', 'pup:run 50 90 56 run, butterfly 76 46 11 float', 'Run, Pup, run!'],
    ['meadow', 'mud 54 97 22, pup:cheer 54 92 54 hop, splats 54 76 36', 'Pup dug in the mud.'],
    [
      'garden',
      'mum:cheer 72 92 62 shake, splats 72 80 30, pup:run 34 92 50 run, splats 34 78 34',
      'Mud on Pup! Mud on Mum!',
    ],
    [
      'kitchen',
      'mum:hold 28 90 64, tub 66 95 40, pup:cheer 66 80 44 shake, tubfront 66 95 40, splats 66 60 24',
      'Get in the tub, Pup!',
    ],
    [
      'kitchen',
      'mum:cheer 28 90 64 bob, tub 66 95 40, pup:sit 66 90 46 sway, tubfront 66 95 40, bubbles 50 52 20 float, bubbles 84 46 16 float',
      'Rub, rub, rub! Pup has a scrub.',
    ],
    ['room', 'mum:hold 42 92 66, pup:hold 58 92 48 bob, heart 50 32 14 float', 'Pup gets a big hug.'],
    ['meadow', 'pup:run 32 90 52 run, mud 74 96 20', 'Pup is in the sun. Not the mud, Pup!'],
  ],
}

const FISH: RawBook = {
  id: 'fish',
  row: 'first',
  title: 'The Fish Shop',
  colour: '#2f9fc4',
  cast: {
    cat: { called: 'cat', art: 'cat', voice: 'twinkle', wears: 'dress-pink' },
    man: { called: 'man', art: 'man', voice: 'twinkle', wears: 'apron-white' },
    fish: { called: 'fish', art: 'fish', voice: 'twinkle' },
  },
  cover: ['street', 'man:wave 50 87 46, fishshop 50 92 72, cat:wave 84 95 44'],
  pages: [
    ['street', 'man:wave 50 87 46 bob, fishshop 50 92 72', 'This is the fish shop.'],
    [
      'street',
      'man:stand 34 87 46, fishshop 34 92 72, cat:cheer 82 94 48 hop',
      'The cat has a wish. Fish, fish, fish!',
    ],
    ['kitchen', 'man:hold 44 86 58 bob, table 50 98 30, fish 58 76 22 shake', 'Chop, chop, chop!'],
    [
      'kitchen',
      'cat:cheer 24 92 50 bob, man:hold 64 92 64, dish 64 72 8, fish 64 70 24 bob',
      'The man has a big fish on a dish.',
    ],
    [
      'kitchen',
      'cat:cheer 22 92 50 shake, man:cheer 78 92 60 shake, dish 50 92 8, <fish 50 48 24 hop, splats:water 50 62 26',
      'Splash! The fish hops off the dish!',
    ],
    ['river', '<fish 40 72 20 hop, splats:water 40 84 26, man:cheer 84 96 48 shake', 'The fish is in the pond.'],
    ['river', 'cat:hold 24 96 48, fish 60 80 16 bob, fish 76 74 10 bob', 'The cat has no fish. Is she sad?'],
    ['street', 'cat:hold 40 94 58 bob, chips 40 80 20 bob, man:wave 72 94 56 bob', 'No! She has a dish of chips.'],
  ],
}

const DUCK: RawBook = {
  id: 'duck',
  row: 'first',
  title: 'Duck and the Red Sock',
  colour: '#e2574c',
  cast: {
    duck: { called: 'Duck', art: 'duck', voice: 'twinkle' },
    chick: { called: 'Chick', art: 'chick', voice: 'twinkle' },
    hen: { called: 'Hen', art: 'hen', voice: 'twinkle' },
  },
  cover: ['meadow', 'duck 42 92 48, redsock 74 92 40'],
  pages: [
    ['meadow', 'duck 38 92 46 bob, redsock 72 92 36', 'Duck has a red sock.'],
    ['meadow', 'duck 48 92 50 bob, sockhat 38 48 22 bob, chick 84 94 22', 'Is it a hat? No, no, no!'],
    [
      'meadow',
      'duck 28 92 46, redsock 62 92 40 sway, rock 54 60 13, rock 66 58 12, chick 86 94 22 bob',
      'Is it a bag? No, no, no!',
    ],
    ['meadow', 'ducksock 48 92 56 snore, zzz 70 40 14 float', 'Is it a bed? Duck is in the sock.'],
    ['meadow', 'ducksock:stuck 48 92 56 shake', 'Quack! Duck is stuck!'],
    [
      'meadow',
      'ducksock:stuck 36 92 48 shake, hen 68 93 40 pull, chick 88 94 24 pull',
      'Hen and Chick tug and tug and tug.',
    ],
    ['meadow', 'duck 30 60 40 hop, redsock 56 78 30 hop, hen 78 96 34, chick 92 96 20', 'Pop! Duck is not stuck.'],
    [
      'meadow',
      'duckinsock 40 92 52 bob, hen 70 94 38 bob, chick 88 95 22 hop',
      'The red sock is on his leg. Quack, quack!',
    ],
  ],
}

export const FIRST_READERS = [SAM, BEN, PIG, FROG, PUP, FISH, DUCK]
