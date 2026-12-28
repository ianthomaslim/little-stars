/**
 * What the animals of the Animal Safari have, can do, eat, and where they
 * live, as clues. Every clue names the animals it is true for and those it
 * is not, one by one. An animal that a grown-up could argue about is in
 * neither list (does a bear climb trees? can a chicken fly?), so it never
 * turns up with that clue.
 */
import type { EmojiId } from './emoji'

export type ClueKind = 'sound' | 'has' | 'can' | 'home' | 'eats' | 'baby' | 'group' | 'not' | 'both' | 'read'

export type Clue = {
  /** Goes into the practice list, so it must stay as it is. */
  id: string
  /** The question, and the same one for two animals: "Find two that can fly." */
  ask: string
  two?: string
  yes: EmojiId[]
  /** What is said of an animal the clue is true for: "An owl" + "can fly". */
  is: string
  /** The animals it is not true for, and what is said of them: "A cow" + "cannot fly". */
  no: [ids: EmojiId[], isNot: string][]
  /** A picture that goes with the clue: what is eaten. */
  picture?: EmojiId
  /** What a hint adds, such as what makes a bird a bird. */
  rule?: string
  /** For the clues that are turned round: "Who cannot fly?" */
  not?: string
}

/** Animals that live in water: they look out of a pond, unless that would tell too much. */
export const IN_WATER: EmojiId[] = ['fish', 'octopus', 'whale', 'dolphin', 'shark', 'jellyfish', 'crab', 'seal', 'duck']

/** What each animal says. No two of them sound alike. */
const SAYS: [EmojiId, string][] = [
  ['cow', 'moo'],
  ['dog', 'woof'],
  ['cat', 'miaow'],
  ['pig', 'oink'],
  ['sheep', 'baa'],
  ['duck', 'quack'],
  ['frog', 'ribbit'],
  ['chicken', 'cluck'],
  ['bee', 'buzz'],
  ['snake', 'hiss'],
  ['owl', 'hoo'],
  ['horse', 'neigh'],
  ['mouse', 'squeak'],
]

const SOUND_CLUES: Clue[] = SAYS.map(([id, sound]) => ({
  id: `says-${id}`,
  ask: `Who says ${sound}?`,
  yes: [id],
  is: `says ${sound}`,
  no: SAYS.filter(([other]) => other !== id).map(([other, its]) => [[other], `says ${its}`]),
}))

/** Animals that have little that is special, to look out next to the one that has. */
const PLAIN: EmojiId[] = [
  'dog',
  'cat',
  'rabbit',
  'cow',
  'pig',
  'sheep',
  'horse',
  'bear',
  'fox',
  'mouse',
  'monkey',
  'duck',
  'frog',
  'penguin',
  'fish',
  'owl',
]

/** The animals that have something special, so that they turn up next to each other too. */
const SPECIAL: { id: string; what: string; who: EmojiId[]; except?: EmojiId[] }[] = [
  { id: 'trunk', what: 'a long trunk', who: ['elephant'] },
  { id: 'neck', what: 'a very long neck', who: ['giraffe'], except: ['swan', 'flamingo', 'camel', 'turtle', 'snail'] },
  { id: 'stripes', what: 'black and white stripes', who: ['zebra'], except: ['tiger'] },
  { id: 'shell', what: 'a shell on its back', who: ['turtle', 'snail'], except: ['crab'] },
  { id: 'spikes', what: 'spikes on its back', who: ['hedgehog'] },
  { id: 'hump', what: 'a hump on its back', who: ['camel'] },
  { id: 'pocket', what: 'a pocket for its baby', who: ['kangaroo'], except: ['koala'] },
  { id: 'horn', what: 'a big horn on its nose', who: ['rhino'] },
  { id: 'eightlegs', what: 'eight legs', who: ['spider'], except: ['octopus', 'crab'] },
  { id: 'eightarms', what: 'eight long arms', who: ['octopus'], except: ['spider', 'jellyfish'] },
  { id: 'mane', what: 'a big furry mane', who: ['lion'], except: ['horse', 'zebra', 'giraffe'] },
  { id: 'patches', what: 'black patches round its eyes', who: ['panda'], except: ['penguin', 'cow', 'dog', 'cat'] },
  { id: 'claws', what: 'two big claws to pinch with', who: ['crab'] },
]

const HAS_CLUES: Clue[] = SPECIAL.map(({ id, what, who, except = [] }) => ({
  id,
  ask: `Who has ${what}?`,
  yes: who,
  is: `has ${what}`,
  no: [
    [
      [...PLAIN, ...SPECIAL.flatMap((other) => other.who)].filter((one) => !who.includes(one) && !except.includes(one)),
      `does not have ${what}`,
    ],
  ],
}))

const CAN_CLUES: Clue[] = [
  {
    id: 'fly',
    ask: 'Who can fly?',
    two: 'Find two animals that can fly.',
    yes: ['owl', 'parrot', 'duck', 'bee', 'butterfly', 'bat', 'ladybug', 'swan'],
    is: 'can fly',
    no: [[['dog', 'cat', 'pig', 'cow', 'elephant', 'fish', 'snake', 'turtle', 'horse', 'penguin'], 'cannot fly']],
    not: 'Who cannot fly?',
  },
  {
    id: 'hop',
    ask: 'Who can hop?',
    two: 'Find two animals that can hop.',
    yes: ['frog', 'rabbit', 'kangaroo'],
    is: 'can hop',
    no: [[['snail', 'turtle', 'elephant', 'snake', 'fish', 'worm', 'cow', 'hippo', 'crocodile'], 'cannot hop']],
  },
  {
    id: 'climb',
    ask: 'Who can climb a tree?',
    two: 'Find two animals that can climb a tree.',
    yes: ['monkey', 'koala', 'squirrel'],
    is: 'can climb a tree',
    no: [
      [
        ['cow', 'horse', 'elephant', 'fish', 'whale', 'sheep', 'hippo', 'penguin', 'giraffe', 'camel'],
        'cannot climb a tree',
      ],
    ],
  },
  {
    id: 'web',
    ask: 'Who can spin a web?',
    yes: ['spider'],
    is: 'can spin a web',
    no: [[['ant', 'bee', 'butterfly', 'snail', 'mouse', 'bird', 'frog', 'ladybug', 'worm'], 'cannot spin a web']],
  },
  {
    id: 'milk',
    ask: 'Who gives us milk?',
    yes: ['cow'],
    is: 'gives us milk',
    no: [[['chicken', 'duck', 'bee', 'frog', 'dog', 'parrot', 'snake', 'fish'], 'does not give us milk']],
  },
  {
    id: 'eggs',
    ask: 'Who gives us eggs?',
    yes: ['chicken'],
    is: 'gives us eggs',
    no: [[['cow', 'sheep', 'bee', 'dog', 'cat', 'pig', 'horse', 'rabbit'], 'does not give us eggs']],
  },
  {
    id: 'wool',
    ask: 'Who gives us wool?',
    yes: ['sheep'],
    is: 'gives us wool',
    no: [[['cow', 'chicken', 'bee', 'pig', 'duck', 'fish', 'horse', 'frog'], 'does not give us wool']],
  },
  {
    id: 'honey',
    ask: 'Who makes honey?',
    yes: ['bee'],
    is: 'makes honey',
    no: [[['cow', 'chicken', 'sheep', 'spider', 'butterfly', 'snail', 'bear', 'ladybug'], 'does not make honey']],
  },
  {
    id: 'talk',
    ask: 'Who can say words after us?',
    yes: ['parrot'],
    is: 'can say words after us',
    no: [[['cow', 'fish', 'rabbit', 'snail', 'frog', 'sheep', 'turtle', 'horse'], 'cannot say words after us']],
  },
]

const HOME_CLUES: Clue[] = [
  {
    id: 'farm',
    ask: 'Who lives on a farm?',
    two: 'Find two animals that live on a farm.',
    yes: ['cow', 'pig', 'sheep', 'chicken', 'goat', 'horse'],
    is: 'lives on a farm',
    no: [
      [
        [
          'lion',
          'whale',
          'penguin',
          'tiger',
          'polarbear',
          'monkey',
          'giraffe',
          'zebra',
          'elephant',
          'shark',
          'octopus',
        ],
        'does not live on a farm',
      ],
    ],
    not: 'Who does not live on a farm?',
  },
  {
    id: 'sea',
    ask: 'Who lives in the sea?',
    two: 'Find two animals that live in the sea.',
    yes: ['whale', 'dolphin', 'shark', 'octopus', 'crab', 'jellyfish'],
    is: 'lives in the sea',
    no: [
      [
        ['cow', 'lion', 'monkey', 'camel', 'rabbit', 'giraffe', 'elephant', 'koala', 'horse', 'owl', 'squirrel', 'pig'],
        'does not live in the sea',
      ],
    ],
    not: 'Who does not live in the sea?',
  },
  {
    id: 'ice',
    ask: 'Who lives on the ice and snow?',
    two: 'Find two animals that live on the ice and snow.',
    yes: ['penguin', 'polarbear', 'seal'],
    is: 'lives on the ice and snow',
    no: [
      [
        ['camel', 'lion', 'giraffe', 'zebra', 'monkey', 'crocodile', 'elephant', 'parrot', 'hippo', 'koala', 'frog'],
        'does not live on the ice and snow',
      ],
    ],
  },
  {
    id: 'trees',
    ask: 'Who lives up in the trees?',
    two: 'Find two animals that live up in the trees.',
    yes: ['monkey', 'koala', 'squirrel', 'owl'],
    is: 'lives up in the trees',
    no: [
      [
        ['cow', 'whale', 'penguin', 'horse', 'elephant', 'pig', 'camel', 'fish', 'crab', 'hippo', 'zebra'],
        'does not live up in the trees',
      ],
    ],
    not: 'Who does not live up in the trees?',
  },
  {
    id: 'pond',
    ask: 'Who lives in a pond?',
    two: 'Find two animals that live in a pond.',
    yes: ['frog', 'duck', 'fish'],
    is: 'lives in a pond',
    no: [
      [
        ['lion', 'camel', 'monkey', 'giraffe', 'cow', 'sheep', 'cat', 'zebra', 'koala', 'panda'],
        'does not live in a pond',
      ],
    ],
  },
  {
    id: 'desert',
    ask: 'Who lives in the hot, dry desert?',
    yes: ['camel'],
    is: 'lives in the hot, dry desert',
    no: [
      [
        ['penguin', 'polarbear', 'whale', 'duck', 'shark', 'seal', 'octopus', 'panda', 'cow', 'monkey'],
        'does not live in the hot, dry desert',
      ],
    ],
  },
  {
    id: 'house',
    ask: 'Who lives in a house with people?',
    two: 'Find two animals that live in a house with people.',
    yes: ['dog', 'cat', 'hamster'],
    is: 'lives in a house with people',
    no: [
      [
        ['lion', 'shark', 'elephant', 'giraffe', 'crocodile', 'polarbear', 'hippo', 'cow', 'whale', 'tiger', 'zebra'],
        'does not live in a house with people',
      ],
    ],
  },
]

const EATS_CLUES: Clue[] = [
  {
    id: 'bamboo',
    ask: 'Who eats bamboo all day?',
    yes: ['panda'],
    is: 'eats bamboo all day',
    no: [[['lion', 'penguin', 'cat', 'shark', 'owl', 'frog', 'dog', 'polarbear', 'duck'], 'does not eat bamboo']],
  },
  {
    id: 'nuts',
    ask: 'Who hides nuts for the winter?',
    yes: ['squirrel'],
    is: 'hides nuts for the winter',
    no: [[['lion', 'cow', 'fish', 'frog', 'sheep', 'penguin', 'cat', 'snake', 'whale'], 'does not hide nuts']],
    picture: 'nut',
  },
  {
    id: 'bananas',
    ask: 'Who likes bananas best?',
    yes: ['monkey'],
    is: 'likes bananas best',
    no: [[['lion', 'cat', 'shark', 'penguin', 'owl', 'snake', 'spider', 'dog', 'seal'], 'does not eat bananas']],
    picture: 'banana',
  },
  {
    id: 'bone',
    ask: 'Who likes to chew a bone?',
    yes: ['dog'],
    is: 'likes to chew a bone',
    no: [[['cow', 'rabbit', 'parrot', 'bee', 'duck', 'sheep', 'horse', 'snail', 'koala'], 'does not chew bones']],
    picture: 'bone',
  },
  {
    id: 'grass',
    ask: 'Who eats grass?',
    two: 'Find two animals that eat grass.',
    yes: ['cow', 'sheep', 'horse', 'zebra', 'rabbit'],
    is: 'eats grass',
    no: [
      [
        ['lion', 'tiger', 'shark', 'crocodile', 'spider', 'frog', 'penguin', 'owl', 'seal', 'dolphin'],
        'does not eat grass',
      ],
    ],
    not: 'Who does not eat grass?',
  },
  {
    id: 'fish',
    ask: 'Who catches fish to eat?',
    two: 'Find two animals that catch fish to eat.',
    yes: ['penguin', 'seal', 'dolphin', 'shark', 'otter'],
    is: 'catches fish to eat',
    no: [
      [
        [
          'cow',
          'sheep',
          'rabbit',
          'giraffe',
          'zebra',
          'koala',
          'camel',
          'horse',
          'kangaroo',
          'elephant',
          'caterpillar',
        ],
        'does not eat fish',
      ],
    ],
    not: 'Who does not eat fish?',
    picture: 'fish',
  },
  {
    id: 'carrots',
    ask: 'Who likes to nibble carrots?',
    yes: ['rabbit'],
    is: 'likes to nibble carrots',
    no: [[['lion', 'shark', 'cat', 'owl', 'snake', 'penguin', 'spider', 'frog', 'crocodile'], 'does not eat carrots']],
    picture: 'carrot',
  },
  {
    id: 'flies',
    ask: 'Who eats flies?',
    two: 'Find two animals that eat flies.',
    yes: ['frog', 'spider'],
    is: 'eats flies',
    no: [[['cow', 'sheep', 'rabbit', 'panda', 'koala', 'horse', 'elephant', 'giraffe', 'zebra'], 'does not eat flies']],
    picture: 'fly',
  },
  {
    id: 'treetops',
    ask: 'Who eats leaves from the top of a tree?',
    yes: ['giraffe'],
    is: 'eats leaves from the top of a tree',
    no: [
      [
        ['lion', 'penguin', 'shark', 'frog', 'snake', 'crocodile', 'dog', 'owl', 'pig'],
        'does not eat leaves from the top of a tree',
      ],
    ],
    picture: 'leaf',
  },
  {
    id: 'flowers',
    ask: 'Who drinks from flowers?',
    two: 'Find two animals that drink from flowers.',
    yes: ['bee', 'butterfly'],
    is: 'drinks from flowers',
    no: [[['cow', 'dog', 'cat', 'spider', 'frog', 'fish', 'owl', 'mouse', 'penguin'], 'does not drink from flowers']],
  },
]

/** What a baby of each animal is called. No two have the same word. */
const BABIES: [EmojiId, string][] = [
  ['cow', 'a calf'],
  ['dog', 'a puppy'],
  ['cat', 'a kitten'],
  ['pig', 'a piglet'],
  ['sheep', 'a lamb'],
  ['duck', 'a duckling'],
  ['horse', 'a foal'],
  ['kangaroo', 'a joey'],
  ['frog', 'a tadpole'],
  ['goat', 'a kid'],
  ['bear', 'a cub'],
  ['chicken', 'a chick'],
  ['butterfly', 'a caterpillar'],
]

const BABY_CLUES: Clue[] = BABIES.map(([id, baby]) => ({
  id: `baby-${id}`,
  ask: `Whose baby is called ${baby}?`,
  yes: [id],
  is: `has a baby called ${baby}`,
  no: BABIES.filter(([other]) => other !== id).map(([other, its]) => [[other], `has a baby called ${its}`]),
}))

const GROUP_CLUES: Clue[] = [
  {
    id: 'birds',
    ask: 'Who is a bird?',
    two: 'Find two birds.',
    yes: ['duck', 'owl', 'parrot', 'penguin', 'flamingo', 'swan', 'chicken'],
    is: 'is a bird',
    no: [
      [['bat'], 'has fur and no feathers, so it is not a bird'],
      [['butterfly', 'bee'], 'is an insect, not a bird'],
      [['dog', 'fish', 'frog', 'mouse', 'cat'], 'is not a bird'],
    ],
    rule: 'A bird has feathers and a beak.',
    not: 'Who is not a bird?',
  },
  {
    id: 'insects',
    ask: 'Who is an insect?',
    two: 'Find two insects.',
    yes: ['bee', 'butterfly', 'ladybug', 'ant'],
    is: 'is an insect',
    no: [
      [['spider'], 'has eight legs, so it is not an insect'],
      [['snail', 'worm'], 'has no legs, so it is not an insect'],
      [['bird', 'frog', 'mouse', 'crab'], 'is not an insect'],
    ],
    rule: 'An insect has six legs.',
    not: 'Who is not an insect?',
  },
  {
    id: 'fishes',
    ask: 'Who is a fish?',
    two: 'Find two fish.',
    yes: ['fish', 'shark'],
    is: 'is a fish',
    no: [
      [['whale', 'dolphin'], 'comes up to breathe air, so it is not a fish'],
      [['octopus', 'crab', 'jellyfish'], 'lives in the sea, but it is not a fish'],
      [['duck', 'frog', 'penguin', 'seal'], 'can swim, but it is not a fish'],
    ],
    rule: 'A fish has fins, and it breathes under the water.',
  },
]

/** Both halves have to be true. Next to it are some that fit only one half. */
const BOTH_CLUES: Clue[] = [
  {
    id: 'both-flynobird',
    ask: 'It can fly, but it is not a bird.',
    yes: ['bee', 'butterfly', 'bat', 'ladybug'],
    is: 'can fly, but it is not a bird',
    no: [
      [['owl', 'parrot', 'swan'], 'can fly, but it is a bird'],
      [['frog', 'cow', 'dog'], 'cannot fly'],
    ],
  },
  {
    id: 'both-birdnofly',
    ask: 'It is a bird, but it cannot fly.',
    yes: ['penguin'],
    is: 'is a bird, but it cannot fly',
    no: [
      [['owl', 'parrot', 'swan', 'duck'], 'is a bird, but it can fly'],
      [['cow', 'frog', 'fish', 'dog'], 'is not a bird'],
    ],
  },
  {
    id: 'both-farmwings',
    ask: 'It lives on a farm, and it has wings.',
    yes: ['chicken'],
    is: 'lives on a farm, and it has wings',
    no: [
      [['cow', 'pig', 'sheep', 'horse'], 'lives on a farm, but it has no wings'],
      [['parrot', 'flamingo', 'butterfly'], 'has wings, but it does not live on a farm'],
    ],
  },
  {
    id: 'both-hopgreen',
    ask: 'It can hop, and it is green.',
    yes: ['frog'],
    is: 'can hop, and it is green',
    no: [
      [['rabbit', 'kangaroo'], 'can hop, but it is not green'],
      [['turtle', 'crocodile', 'snake'], 'is green, but it cannot hop'],
    ],
  },
  {
    id: 'both-blackwhitebird',
    ask: 'It is black and white, and it is a bird.',
    yes: ['penguin'],
    is: 'is black and white, and it is a bird',
    no: [
      [['zebra', 'panda'], 'is black and white, but it is not a bird'],
      [['parrot', 'flamingo', 'owl'], 'is a bird, but it is not black and white'],
    ],
  },
  {
    id: 'both-greynotrunk',
    ask: 'It is big and grey, but it has no trunk.',
    yes: ['rhino', 'hippo'],
    is: 'is big and grey, but it has no trunk',
    no: [
      [['elephant'], 'is big and grey, but it has a trunk'],
      [['mouse'], 'is grey, but it is not big'],
      [['lion', 'giraffe', 'camel'], 'is big, but it is not grey'],
    ],
  },
  {
    id: 'both-stripes',
    ask: 'It has stripes, but it is not black and white.',
    yes: ['tiger'],
    is: 'has stripes, but it is not black and white',
    no: [
      [['zebra'], 'has stripes, but it is black and white'],
      [['lion', 'elephant', 'camel', 'fox'], 'has no stripes'],
    ],
  },
  {
    id: 'both-shellnolegs',
    ask: 'It has a shell, but it has no legs.',
    yes: ['snail'],
    is: 'has a shell, but it has no legs',
    no: [
      [['turtle', 'crab'], 'has a shell, but it has legs'],
      [['snake', 'worm'], 'has no legs, but it has no shell'],
    ],
  },
  {
    id: 'both-pinkwings',
    ask: 'It is pink, and it has wings.',
    yes: ['flamingo'],
    is: 'is pink, and it has wings',
    no: [
      [['pig', 'worm'], 'is pink, but it has no wings'],
      [['owl', 'swan', 'bat', 'duck'], 'has wings, but it is not pink'],
    ],
  },
  {
    id: 'both-seanofish',
    ask: 'It lives in the sea, but it is not a fish.',
    yes: ['whale', 'dolphin', 'octopus', 'crab'],
    is: 'lives in the sea, but it is not a fish',
    no: [
      [['shark'], 'lives in the sea, but it is a fish'],
      [['cow', 'lion', 'monkey', 'owl'], 'does not live in the sea'],
    ],
  },
  {
    id: 'both-icenobird',
    ask: 'It lives on the ice, but it is not a bird.',
    yes: ['polarbear', 'seal'],
    is: 'lives on the ice, but it is not a bird',
    no: [
      [['penguin'], 'lives on the ice, but it is a bird'],
      [['camel', 'lion', 'parrot', 'monkey'], 'does not live on the ice'],
    ],
  },
]

/** Riddles she reads herself, in short words. The second sentence matters too. */
const READ_CLUES: Clue[] = [
  {
    id: 'read-frog',
    ask: 'I can hop. I am green.',
    yes: ['frog'],
    is: 'can hop, and it is green',
    no: [
      [['rabbit', 'kangaroo'], 'can hop, but it is not green'],
      [['snake', 'crocodile', 'turtle'], 'is green, but it cannot hop'],
    ],
  },
  {
    id: 'read-pig',
    ask: 'I am pink. I dig in the mud.',
    yes: ['pig'],
    is: 'is pink, and it digs in the mud',
    no: [
      [['flamingo'], 'is pink, but it does not dig in the mud'],
      [['cat', 'cow', 'lion', 'owl'], 'is not pink'],
    ],
  },
  {
    id: 'read-dog',
    ask: 'I am a pet. I can wag my tail.',
    yes: ['dog'],
    is: 'is a pet, and it can wag its tail',
    no: [
      [['fish', 'hamster'], 'is a pet, but it does not wag its tail'],
      [['lion', 'bear', 'owl', 'crab'], 'is not a pet'],
    ],
  },
  {
    id: 'read-penguin',
    ask: 'I am black and white. I eat fish.',
    yes: ['penguin'],
    is: 'is black and white, and it eats fish',
    no: [
      [['panda', 'zebra'], 'is black and white, but it does not eat fish'],
      [['dolphin', 'otter', 'shark'], 'eats fish, but it is not black and white'],
    ],
  },
  {
    id: 'read-spider',
    ask: 'I sit in a web. I have 8 legs.',
    yes: ['spider'],
    is: 'sits in a web, and it has 8 legs',
    no: [[['ant', 'bee', 'bat', 'snail', 'ladybug'], 'does not sit in a web']],
  },
  {
    id: 'read-elephant',
    ask: 'I am big and grey. I have a trunk.',
    yes: ['elephant'],
    is: 'is big and grey, and it has a trunk',
    no: [
      [['hippo', 'rhino'], 'is big and grey, but it has no trunk'],
      [['camel', 'lion', 'frog'], 'has no trunk'],
    ],
  },
  {
    id: 'read-camel',
    ask: 'I have a hump. I live in the hot sand.',
    yes: ['camel'],
    is: 'has a hump, and it lives in the hot sand',
    no: [[['penguin', 'horse', 'cow', 'pig', 'fox'], 'has no hump']],
  },
  {
    id: 'read-duck',
    ask: 'I can swim. I say quack.',
    yes: ['duck'],
    is: 'can swim, and it says quack',
    no: [
      [['fish', 'frog', 'crab'], 'can swim, but it does not say quack'],
      [['chicken', 'cat', 'pig'], 'does not say quack'],
    ],
  },
  {
    id: 'read-cow',
    ask: 'I am on the farm. I say moo.',
    yes: ['cow'],
    is: 'is on the farm, and it says moo',
    no: [
      [['pig', 'sheep', 'chicken', 'horse'], 'is on the farm, but it does not say moo'],
      [['lion', 'crab'], 'is not on the farm'],
    ],
  },
  {
    id: 'read-bat',
    ask: 'I am not a bird. I fly at night.',
    yes: ['bat'],
    is: 'is not a bird, and it flies at night',
    no: [
      [['owl'], 'flies at night, but it is a bird'],
      [['parrot', 'swan'], 'is a bird'],
      [['dog', 'cat', 'pig'], 'cannot fly'],
    ],
  },
  {
    id: 'read-snake',
    ask: 'I have no legs. I am long.',
    yes: ['snake'],
    is: 'has no legs, and it is long',
    no: [
      [['snail'], 'has no legs, but it is not long'],
      [['cat', 'dog', 'crab', 'frog', 'crocodile'], 'has legs'],
    ],
  },
]

export const CLUES: Record<Exclude<ClueKind, 'not'>, Clue[]> = {
  sound: SOUND_CLUES,
  has: HAS_CLUES,
  can: CAN_CLUES,
  home: HOME_CLUES,
  eats: EATS_CLUES,
  baby: BABY_CLUES,
  group: GROUP_CLUES,
  both: BOTH_CLUES,
  read: READ_CLUES,
}

const EVERY = Object.values(CLUES).flat()

/** The clues that are turned round: now the right one is the one it is not true for. */
export const TURNED: Clue[] = EVERY.filter((clue) => clue.not !== undefined)

/** What a clue is called in the practice list of the parents' page. */
export function clueLabel(id: string): string | undefined {
  const turned = id.startsWith('not-')
  const clue = EVERY.find((one) => one.id === (turned ? id.slice(4) : id))
  if (!clue) return undefined
  if (id.startsWith('read-')) return `Reading a riddle: ${clue.ask}`
  const words = turned ? clue.not! : clue.ask
  return `Animals: ${words.charAt(0).toLowerCase()}${words.slice(1).replace(/[?.]$/, '')}`
}
