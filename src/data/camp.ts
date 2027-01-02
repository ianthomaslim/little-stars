/**
 * What there is to find out at Nature Camp: the senses, the body, what is alive, how things grow up, what they are
 * made of, what the weather asks for, and where food comes from. All of it is what a first year of science asks.
 */
import { isOrAre, oneOf, type EmojiId } from './emoji'

const A = (id: EmojiId): string => {
  const words = oneOf(id)
  return words[0].toUpperCase() + words.slice(1)
}

/* ---------------------------------------------- pointing at a part of something */

/** Where a part is, in the units of the picture; what comes in two has two places. */
export type Spot = { name: string; at: readonly (readonly [x: number, y: number])[] }
export type FigureId = 'face' | 'child' | 'plant' | 'bird' | 'fish'
export const FIGURES: Record<FigureId, { box: readonly [width: number, height: number]; spots: Record<string, Spot> }> =
  {
    face: {
      box: [320, 320],
      spots: {
        eyes: {
          name: 'eyes',
          at: [
            [112, 138],
            [200, 138],
          ],
        },
        ears: {
          name: 'ears',
          at: [
            [44, 158],
            [268, 158],
          ],
        },
        nose: { name: 'nose', at: [[156, 176]] },
        tongue: { name: 'tongue', at: [[156, 234]] },
        hand: { name: 'hand', at: [[278, 268]] },
      },
    },
    child: {
      box: [320, 350],
      spots: {
        forehead: { name: 'forehead', at: [[160, 42]] },
        cheek: {
          name: 'cheek',
          at: [
            [122, 96],
            [198, 96],
          ],
        },
        chin: { name: 'chin', at: [[160, 122]] },
        shoulder: {
          name: 'shoulder',
          at: [
            [118, 158],
            [202, 158],
          ],
        },
        elbow: {
          name: 'elbow',
          at: [
            [62, 184],
            [258, 196],
          ],
        },
        wrist: { name: 'wrist', at: [[44, 132]] },
        hand: { name: 'hand', at: [[290, 254]] },
        tummy: { name: 'tummy', at: [[160, 208]] },
        knee: {
          name: 'knee',
          at: [
            [128, 276],
            [192, 276],
          ],
        },
        ankle: {
          name: 'ankle',
          at: [
            [126, 320],
            [194, 320],
          ],
        },
      },
    },
    plant: {
      box: [320, 340],
      spots: {
        flower: { name: 'flower', at: [[160, 62]] },
        leaf: {
          name: 'leaf',
          at: [
            [222, 152],
            [98, 182],
          ],
        },
        stem: { name: 'stem', at: [[160, 210]] },
        roots: { name: 'roots', at: [[160, 302]] },
      },
    },
    bird: {
      box: [340, 320],
      spots: {
        beak: { name: 'beak', at: [[40, 116]] },
        wing: { name: 'wing', at: [[186, 164]] },
        tail: { name: 'tail', at: [[304, 168]] },
        claws: { name: 'claws', at: [[142, 262]] },
      },
    },
    fish: {
      box: [360, 280],
      spots: {
        gills: { name: 'gills', at: [[128, 148]] },
        fin: { name: 'fin', at: [[196, 64]] },
        tail: { name: 'tail', at: [[318, 142]] },
        scales: { name: 'scales', at: [[204, 160]] },
      },
    },
  }

export type Sense = 'eyes' | 'ears' | 'nose' | 'tongue' | 'hand'
export const SENSES: Record<Sense, { verb: string; does: string; done: string }> = {
  eyes: { verb: 'see', does: 'Our eyes are for seeing.', done: 'We see with our eyes.' },
  ears: { verb: 'hear', does: 'Our ears are for hearing.', done: 'We hear with our ears.' },
  nose: { verb: 'smell', does: 'Our nose is for smelling.', done: 'We smell with our nose.' },
  tongue: { verb: 'taste', does: 'Our tongue is for tasting.', done: 'We taste with our tongue.' },
  hand: {
    verb: 'feel',
    does: 'Our hands are for touching.',
    done: 'We feel with our skin, and most of all with our hands.',
  },
}

/** What happens at the camp, and which sense tells us. */
export const EVENTS = {
  bell: { sense: 'ears', says: 'The bell rings!' },
  bird: { sense: 'ears', says: 'A bird sings in the tree.' },
  drum: { sense: 'ears', says: 'Somebody beats a drum.' },
  rainbow: { sense: 'eyes', says: 'Look, a rainbow!' },
  butterfly: { sense: 'eyes', says: 'A butterfly flies by. It makes no sound.' },
  moon: { sense: 'eyes', says: 'The moon is up in the sky.' },
  rose: { sense: 'nose', says: 'Mmm, what a lovely rose!' },
  cookie: { sense: 'nose', says: 'Mmm, somebody is baking cookies!' },
  skunk: { sense: 'nose', says: 'Phew! A skunk!' },
  lemon: { sense: 'tongue', says: 'This lemon is very sour.' },
  icecream: { sense: 'tongue', says: 'This ice cream is sweet.' },
  honey: { sense: 'tongue', says: 'This honey is sweet.' },
  rabbit: { sense: 'hand', says: 'This rabbit is so soft.' },
  cactus: { sense: 'hand', says: 'Ouch! This cactus is prickly.' },
  ice: { sense: 'hand', says: 'Brr! This ice is very cold.' },
} as const satisfies Partial<Record<EmojiId, { sense: Sense; says: string }>>
export type EventId = keyof typeof EVENTS

/** What a part is for: asked, and told. */
export const PURPOSES: Record<'plant' | 'bird' | 'fish', Record<string, { ask: string; done: string }>> = {
  plant: {
    roots: { ask: 'Which part drinks the water in the ground?', done: 'The roots drink the water in the ground.' },
    stem: { ask: 'Which part holds the flower up?', done: 'The stem holds the flower up.' },
    leaf: {
      ask: 'Which part catches the sunshine, and makes food?',
      done: 'The leaf catches the sunshine, and makes food.',
    },
    flower: {
      ask: 'Which part do the bees come to?',
      done: 'The bees come to the flower. Later there are seeds in it.',
    },
  },
  bird: {
    beak: { ask: 'What does a bird pick up its food with?', done: 'A bird picks up its food with its beak.' },
    wing: { ask: 'What does a bird fly with?', done: 'A bird flies with its wings.' },
    claws: {
      ask: 'What does a bird hold on to the branch with?',
      done: 'A bird holds on to the branch with its claws.',
    },
    tail: { ask: 'What does a bird steer with when it flies?', done: 'A bird steers with its tail.' },
  },
  fish: {
    gills: { ask: 'What does a fish breathe with under water?', done: 'A fish breathes under water with its gills.' },
    tail: { ask: 'What does a fish push itself along with?', done: 'A fish pushes itself along with its tail.' },
    fin: { ask: 'What keeps a fish upright in the water?', done: 'The fin keeps a fish upright in the water.' },
    scales: { ask: 'What covers a fish from head to tail?', done: 'A fish is covered with scales.' },
  },
}

/* ---------------------------------------------- photos, and things for the backpack */

export type Topic = {
  /** What a grown-up reads. */
  about: string
  ask: string
  right: readonly EmojiId[]
  wrong: readonly EmojiId[]
  /** Why not this one. */
  no: (id: EmojiId) => string
  done: string
}

const ANIMALS = ['rabbit', 'bird', 'snail', 'frog', 'hedgehog', 'butterfly', 'squirrel', 'fish', 'ant'] as const
const PLANTS = ['tree', 'rose', 'sunflower', 'cactus', 'palm', 'tulip'] as const
const THINGS = ['rock', 'tent', 'bucket', 'lantern', 'boot', 'chair', 'teddy', 'bell', 'robot'] as const
const isPlant = (id: EmojiId) => (PLANTS as readonly EmojiId[]).includes(id)

const LEGS: Partial<Record<EmojiId, string>> = {
  spider: 'A spider has eight legs.',
  snail: 'A snail has no legs at all.',
  worm: 'A worm has no legs at all.',
  bird: 'A bird has two legs.',
  frog: 'A frog has four legs.',
  mouse: 'A mouse has four legs.',
}

type Material = 'wood' | 'metal' | 'glass' | 'paper' | 'cloth'
const MADE: Record<Material, readonly EmojiId[]> = {
  wood: ['door', 'ladder', 'pencil', 'guitar', 'chair'],
  metal: ['key', 'spoon', 'bell', 'coin', 'trumpet'],
  glass: ['window', 'jar', 'bulb', 'mirror'],
  paper: ['book', 'notebook', 'box'],
  cloth: ['sock', 'scarf', 'shirt', 'dress', 'tent'],
}
const ABOUT: Record<Material, string> = {
  wood: 'Wood comes from trees.',
  metal: 'Metal is hard and strong, and it shines.',
  glass: 'Glass is hard, and you can look through most of it.',
  paper: 'Paper is thin, and you can fold it. Cardboard is thick paper.',
  cloth: 'Cloth is soft. We make our clothes from it.',
}
const materialOf = (id: EmojiId) => (Object.keys(MADE) as Material[]).find((one) => MADE[one].includes(id))!
const made = (material: Material): Topic => ({
  about: `Things made of ${material}`,
  ask: `Take a photo of everything that is made of ${material}.`,
  right: MADE[material],
  wrong: (Object.keys(MADE) as Material[]).filter((one) => one !== material).flatMap((one) => MADE[one].slice(0, 3)),
  no: (id) => `${A(id)} ${isOrAre(id)} made of ${materialOf(id)}.`,
  done: ABOUT[material],
})

/** What each thing for the backpack is good for. */
const PACK: Partial<Record<EmojiId, string>> = {
  umbrella: 'The umbrella is for the rain.',
  boot: 'The boots are for the puddles.',
  raincloud: 'That is the rain itself.',
  sunglasses: 'The sunglasses are for bright sunshine.',
  cap: 'The cap is for bright sunshine.',
  water: 'A drink of water is for a hot day.',
  scarf: 'The scarf is for the cold.',
  glove: 'The gloves are for cold hands.',
  coat: 'The warm coat is for the cold.',
  lantern: 'The lantern is for the dark.',
  bed: 'The bed is for sleeping.',
  teddy: 'The teddy is for falling asleep.',
  swimsuit: 'The swimsuit is for the lake.',
  goggles: 'The goggles are for looking under water.',
  ball: 'The ball is for playing.',
  book: 'The book is for a bedtime story.',
  ice: 'The ice is for a hot day.',
}
const pack = (
  about: string,
  ask: string,
  right: readonly EmojiId[],
  wrong: readonly EmojiId[],
  done: string,
): Topic => ({
  about,
  ask,
  right,
  wrong,
  no: (id) => PACK[id]!,
  done,
})

/** Where food and wool come from. */
const FROM: Partial<Record<EmojiId, string>> = {
  milk: 'Milk comes from a cow.',
  cheese: 'Cheese is made from milk.',
  icecream: 'Ice cream is made from milk.',
  egg: 'An egg comes from a hen.',
  honey: 'Honey is made by bees.',
  yarn: 'Wool comes from a sheep.',
  scarf: 'This scarf is made of wool.',
  glove: 'These gloves are made of wool.',
  bread: 'Bread is made from wheat, and wheat is a plant.',
  rice: 'Rice is the seed of a plant.',
  popcorn: 'Popcorn is made from corn, and corn is a plant.',
  noodles: 'Noodles are made from wheat, and wheat is a plant.',
  apple: 'An apple grows on a tree.',
  orange: 'An orange grows on a tree.',
  cherries: 'Cherries grow on a tree.',
  coconut: 'A coconut grows on a palm tree.',
  mango: 'A mango grows on a tree.',
  carrot: 'A carrot grows under the ground.',
  potato: 'A potato grows under the ground.',
  onion: 'An onion grows in the ground.',
  strawberry: 'A strawberry grows on a small plant, close to the ground.',
  grapes: 'Grapes grow on a vine.',
  tomato: 'A tomato grows on a bush.',
  key: 'A key is made of metal.',
  jar: 'A jar is made of glass.',
  book: 'A book is made of paper.',
}
const from = (
  about: string,
  ask: string,
  right: readonly EmojiId[],
  wrong: readonly EmojiId[],
  done: string,
): Topic => ({
  about,
  ask,
  right,
  wrong,
  no: (id) => FROM[id]!,
  done,
})

export const TOPICS = {
  alive: {
    about: 'Alive or not',
    ask: 'Take a photo of everything that is alive.',
    right: [...ANIMALS.slice(0, 7), ...PLANTS.slice(0, 4)],
    wrong: THINGS,
    no: (id) => `${A(id)} does not eat, and it does not grow.`,
    done: 'All of them eat or drink, and they grow. They are alive.',
  },
  things: {
    about: 'What is not alive',
    ask: 'Take a photo of everything that is not alive.',
    right: THINGS,
    wrong: [...ANIMALS.slice(0, 5), ...PLANTS.slice(0, 3)],
    no: (id) => `${A(id)} is alive. It ${isPlant(id) ? 'drinks' : 'eats'}, and it grows.`,
    done: 'They do not eat, and they do not grow. They are not alive.',
  },
  plants: {
    about: 'Plants',
    ask: 'Take a photo of every plant.',
    right: PLANTS,
    wrong: ANIMALS,
    no: (id) => `${A(id)} is an animal, not a plant.`,
    done: 'Plants stay where they are. They need water and light.',
  },
  animals: {
    about: 'Animals, also small ones',
    ask: 'Take a photo of every animal. Some of them are very small!',
    right: ['ant', 'snail', 'worm', 'butterfly', 'bird', 'spider', 'fish'],
    wrong: [...PLANTS, 'rock', 'teddy'],
    no: (id) =>
      isPlant(id)
        ? `${A(id)} is a plant, not an animal.`
        : id === 'teddy'
          ? 'A teddy only looks like an animal. It is a toy.'
          : `${A(id)} is not alive.`,
    done: 'Ants and snails are animals, too. Animals move, and they eat.',
  },
  insects: {
    about: 'Insects have six legs',
    ask: 'An insect has six legs. Take a photo of every insect.',
    right: ['butterfly', 'bee', 'ant', 'ladybug'],
    wrong: ['spider', 'snail', 'worm', 'bird', 'frog', 'mouse'],
    no: (id) => LEGS[id]!,
    done: 'All of them have six legs. They are insects.',
  },
  made: {
    about: 'From nature, or made by people',
    ask: 'Take a photo of everything that people have made.',
    right: ['tent', 'bucket', 'lantern', 'boot', 'chair', 'book', 'bicycle'],
    wrong: ['tree', 'rock', 'cloud', 'shell', 'leaf', 'mountain', 'feather'],
    no: (id) => `Nobody has made ${oneOf(id)}. It comes from nature.`,
    done: 'People have made all of them.',
  },
  wood: made('wood'),
  metal: made('metal'),
  glass: made('glass'),
  paper: made('paper'),
  cloth: made('cloth'),
  rain: pack(
    'What to take when it rains',
    'It is raining. What do we put into the backpack?',
    ['umbrella', 'boot', 'coat'],
    ['sunglasses', 'swimsuit', 'goggles', 'ball', 'book'],
    'Now we stay dry in the rain.',
  ),
  sun: pack(
    'What to take on a hot day',
    'It is a hot and sunny day. What do we pack?',
    ['sunglasses', 'cap', 'water'],
    ['scarf', 'glove', 'coat', 'boot', 'lantern'],
    'Now the sun cannot hurt us. And we drink a lot.',
  ),
  cold: pack(
    'What to take when it is cold',
    'It is snowing, and very cold. What do we pack?',
    ['scarf', 'glove', 'coat'],
    ['sunglasses', 'swimsuit', 'goggles', 'ice', 'ball'],
    'Now we are nice and warm.',
  ),
  night: pack(
    'What to take for a night outside',
    'It is getting dark. What do we need for the night?',
    ['lantern', 'book', 'teddy'],
    ['sunglasses', 'cap', 'goggles', 'swimsuit', 'umbrella'],
    'Good night, everybody!',
  ),
  lake: pack(
    'What to take to the lake',
    'We are going to swim in the lake. What do we pack?',
    ['swimsuit', 'goggles', 'ball'],
    ['scarf', 'glove', 'coat', 'lantern', 'book'],
    'Now we can jump into the water!',
  ),
  milk: from(
    'What is made from milk',
    'Take a photo of milk, and of everything that is made from it.',
    ['milk', 'cheese', 'icecream'],
    ['apple', 'carrot', 'egg', 'honey', 'rice', 'potato'],
    'A cow eats grass, and gives us milk. Cheese and ice cream are made from it.',
  ),
  trees: from(
    'What grows on trees',
    'Take a photo of everything that grows on a tree.',
    ['apple', 'orange', 'cherries', 'coconut', 'mango'],
    ['carrot', 'potato', 'onion', 'milk', 'egg', 'strawberry'],
    'All of them grow on trees.',
  ),
  ground: from(
    'What grows under the ground',
    'Take a photo of everything that grows under the ground.',
    ['carrot', 'potato', 'onion'],
    ['apple', 'cherries', 'grapes', 'tomato', 'orange', 'egg'],
    'We have to dig them up before we can eat them.',
  ),
  wool: from(
    'What is made of wool',
    'Take a photo of wool, and of everything that is made of it.',
    ['yarn', 'scarf', 'glove'],
    ['key', 'jar', 'book', 'honey', 'bread', 'cheese'],
    'Wool comes from a sheep. It grows again after it is cut.',
  ),
  seeds: from(
    'What is made from seeds',
    'Rice and wheat are seeds of plants. Take a photo of everything made from seeds like these.',
    ['bread', 'rice', 'popcorn', 'noodles'],
    ['milk', 'egg', 'cheese', 'honey', 'carrot'],
    'All of them are made from the seeds of plants.',
  ),
  beasts: from(
    'What animals give us',
    'Take a photo of everything that we get from an animal.',
    ['egg', 'honey', 'milk', 'yarn'],
    ['bread', 'apple', 'rice', 'carrot', 'popcorn', 'tomato'],
    'A hen, a bee, a cow and a sheep have given us that. Thank you!',
  ),
} satisfies Record<string, Topic>
export type TopicId = keyof typeof TOPICS
export const PACKED: readonly TopicId[] = ['rain', 'sun', 'cold', 'night', 'lake']

/* ---------------------------------------------- how they grow up */

/** Drawn for this game, because there is no such picture. */
export const DRAWN = ['leafegg', 'chrysalis', 'spawn', 'tadpole', 'froglet', 'crack', 'seed', 'sprout', 'bud', 'pip', 'sapling', 'blossomtree', 'appletree'] as const // prettier-ignore
export type DrawnId = (typeof DRAWN)[number]
export type Stage = { pic: EmojiId | DrawnId; name: string }
type Cycle = { about: string; stages: readonly [Stage, Stage, Stage, Stage]; done: string }
export const CYCLES = {
  butterfly: {
    about: 'How a caterpillar turns into a butterfly',
    stages: [
      { pic: 'leafegg', name: 'an egg' },
      { pic: 'caterpillar', name: 'a caterpillar' },
      { pic: 'chrysalis', name: 'a chrysalis' },
      { pic: 'butterfly', name: 'a butterfly' },
    ],
    done: 'Then the butterfly lays an egg, and it all starts again.',
  },
  frog: {
    about: 'How a tadpole turns into a frog',
    stages: [
      { pic: 'spawn', name: 'an egg' },
      { pic: 'tadpole', name: 'a tadpole' },
      { pic: 'froglet', name: 'a tadpole with legs' },
      { pic: 'frog', name: 'a frog' },
    ],
    done: 'Then the frog lays eggs, and it all starts again.',
  },
  hen: {
    about: 'How an egg turns into a hen',
    stages: [
      { pic: 'egg', name: 'an egg' },
      { pic: 'crack', name: 'an egg with a crack' },
      { pic: 'chick', name: 'a chick' },
      { pic: 'chicken', name: 'a hen' },
    ],
    done: 'Then the hen lays an egg, and it all starts again.',
  },
  sunflower: {
    about: 'How a seed turns into a sunflower',
    stages: [
      { pic: 'seed', name: 'a seed' },
      { pic: 'sprout', name: 'a little shoot' },
      { pic: 'bud', name: 'a plant with a bud' },
      { pic: 'sunflower', name: 'a sunflower' },
    ],
    done: 'There are new seeds in the sunflower, and it all starts again.',
  },
  apple: {
    about: 'How a pip turns into an apple tree',
    stages: [
      { pic: 'pip', name: 'a pip' },
      { pic: 'sapling', name: 'a little tree' },
      { pic: 'blossomtree', name: 'a tree with blossom' },
      { pic: 'appletree', name: 'a tree with apples' },
    ],
    done: 'There are new pips in every apple, and it all starts again.',
  },
  person: {
    about: 'How a baby grows up',
    stages: [
      { pic: 'baby', name: 'a baby' },
      { pic: 'girl', name: 'a girl' },
      { pic: 'woman', name: 'a woman' },
      { pic: 'grandma', name: 'a grandma' },
    ],
    done: 'Grandma was a baby once, too!',
  },
} satisfies Record<string, Cycle>
export type CycleId = keyof typeof CYCLES

/* ---------------------------------------------- which material is right */

export type Stuff = 'plastic' | 'paper' | 'wool' | 'glass' | 'wood' | 'metal'
type Trial = {
  about: string
  ask: string
  right: Stuff
  done: string
  wrong: Partial<Record<Stuff, string>>
  hint: string
}
export const TRIALS = {
  roof: {
    about: 'What keeps the rain out',
    ask: 'It rains into the tent! What shall we put over the hole?',
    right: 'plastic',
    done: 'Water runs off plastic. The bear is dry!',
    wrong: { paper: 'Paper gets wet, and then it tears.', wool: 'Wool soaks up the water, and then it drips.' },
    hint: 'A raincoat is made of it.',
  },
  window: {
    about: 'What we can look through',
    ask: 'The hut needs a window. What can we look through?',
    right: 'glass',
    done: 'Glass keeps the wind out, and we can look through it.',
    wrong: { wood: 'You cannot see through wood.', metal: 'You cannot see through metal.' },
    hint: 'The windows at home are made of it.',
  },
  bridge: {
    about: 'What is strong enough for a bridge',
    ask: 'We need a bridge over the stream. What is strong enough?',
    right: 'wood',
    done: 'Wood is strong. Everybody can walk over it!',
    wrong: { paper: 'Paper bends, and it gets wet.', wool: 'Wool is soft. It hangs down into the water.' },
    hint: 'It comes from trees.',
  },
  pot: {
    about: 'What a pot is made of',
    ask: 'We want to cook soup over the fire. What shall the pot be made of?',
    right: 'metal',
    done: 'Metal does not burn. The soup is getting hot!',
    wrong: { paper: 'Paper burns in the fire.', plastic: 'Plastic melts when it gets hot.' },
    hint: 'A spoon and a key are made of it, too.',
  },
  blanket: {
    about: 'What keeps us warm',
    ask: 'It is a cold night. What shall we cover the bear with?',
    right: 'wool',
    done: 'Wool is soft and warm. Sleep well, little bear!',
    wrong: { paper: 'Paper is thin, and it is not warm.', metal: 'Metal is hard, and it is cold.' },
    hint: 'It comes from a sheep.',
  },
} satisfies Record<string, Trial>
export type TrialId = keyof typeof TRIALS
export const STUFF_NAMES: Record<Stuff, string> = {
  plastic: 'plastic',
  paper: 'paper',
  wool: 'wool',
  glass: 'glass',
  wood: 'wood',
  metal: 'metal',
}

/* ---------------------------------------------- riddles to be read */

/** Written with short words: she reads them herself. Those of one family are never offered together. */
export const RIDDLES = {
  bee: { text: 'I have six legs. I make honey.', family: 'fly' },
  spider: { text: 'I have eight legs. I make a web.', family: 'web' },
  frog: { text: 'I am green and wet. I can hop.', family: 'hop' },
  butterfly: { text: 'I have big wings. I sit on a flower.', family: 'fly' },
  snail: { text: 'My house is on my back. I am slow.', family: 'slow' },
  tree: { text: 'I have roots and a trunk. Birds sit in me.', family: 'plant' },
  sunflower: { text: 'I am tall and yellow. My seeds are good to eat.', family: 'plant' },
  fish: { text: 'I have fins. I live in the water.', family: 'wet' },
  owl: { text: 'I sleep all day. I fly at night.', family: 'night' },
  sun: { text: 'I am hot. I give you light in the day.', family: 'sky' },
  raincloud: { text: 'I am up in the sky. Rain falls from me.', family: 'sky' },
  umbrella: { text: 'You open me when it rains. I keep you dry.', family: 'dry' },
  sheep: { text: 'I eat grass. You get wool from me.', family: 'farm' },
  cow: { text: 'I eat grass. You get milk from me.', family: 'farm' },
} as const satisfies Partial<Record<EmojiId, { text: string; family: string }>>
export type RiddleId = keyof typeof RIDDLES
