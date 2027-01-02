/** What the sea leaves on the beach, what it is made of, and who eats it: the things in Hungry Bins. */

export const BIN_IDS = ['paper', 'plastic', 'glass', 'metal', 'food'] as const
export type BinId = (typeof BIN_IDS)[number]

/** Their colours, as on the bins of Indonesia where there is a rule: food and leaves are green. And what is painted on each. */
export const BINS = {
  paper: { color: '#3f86d8', shade: '#2b65ab', lid: '#2f72c0', badge: 'newspaper' },
  plastic: { color: '#f4b62f', shade: '#c98d12', lid: '#e0a01c', badge: 'bottle' },
  glass: { color: '#2fb5bd', shade: '#1c868d', lid: '#259aa1', badge: 'jar' },
  metal: { color: '#8a92ac', shade: '#666e8a', lid: '#757d99', badge: 'tin' },
  food: { color: '#3aa76d', shade: '#25804f', lid: '#2d945e', badge: 'core' },
} as const satisfies Record<BinId, { color: string; shade: string; lid: string; badge: string }>

type Rubbish = {
  bin: BinId
  /** As it is named when it lies there. */
  name: string
  /** With "the", in the middle of a sentence. */
  the: string
  /** What a riddle says about it, after what it is made of. */
  clue?: string
}

export const RUBBISH = {
  newspaper: { bin: 'paper', name: 'An old newspaper', the: 'the newspaper', clue: 'the news was in it' },
  carton: { bin: 'paper', name: 'A cardboard box', the: 'the cardboard box' },
  letter: { bin: 'paper', name: 'An old letter', the: 'the letter', clue: 'it came in the post' },
  tube: { bin: 'paper', name: 'A cardboard tube', the: 'the cardboard tube' },
  bottle: { bin: 'plastic', name: 'A plastic bottle', the: 'the plastic bottle', clue: 'it has a blue lid' },
  bag: { bin: 'plastic', name: 'A plastic bag', the: 'the plastic bag', clue: 'shopping was in it' },
  brush: { bin: 'plastic', name: 'An old toothbrush', the: 'the toothbrush', clue: 'it cleans teeth' },
  straw: { bin: 'plastic', name: 'A cup with a straw', the: 'the cup with the straw' },
  jar: { bin: 'glass', name: 'A jam jar', the: 'the jam jar', clue: 'jam was in it' },
  flask: { bin: 'glass', name: 'A green bottle', the: 'the green bottle' },
  tumbler: { bin: 'glass', name: 'A drinking glass', the: 'the drinking glass' },
  marble: { bin: 'glass', name: 'A marble', the: 'the marble', clue: 'it is round like a ball' },
  tin: { bin: 'metal', name: 'An empty tin', the: 'the tin' },
  can: { bin: 'metal', name: 'An empty can', the: 'the can' },
  key: { bin: 'metal', name: 'An old key', the: 'the key', clue: 'it opens a door' },
  spoon: { bin: 'metal', name: 'An old spoon', the: 'the spoon', clue: 'you eat soup with it' },
  banana: { bin: 'food', name: 'A banana skin', the: 'the banana skin' },
  core: { bin: 'food', name: 'An apple core', the: 'the apple core' },
  bones: { bin: 'food', name: 'A fish bone', the: 'the fish bone' },
  rind: { bin: 'food', name: 'A piece of melon', the: 'the piece of melon' },
} as const satisfies Record<string, Rubbish>
export type RubbishId = keyof typeof RUBBISH
export const RUBBISH_IDS = Object.keys(RUBBISH) as RubbishId[]
export const inBin = (bin: BinId): RubbishId[] => RUBBISH_IDS.filter((id) => RUBBISH[id].bin === bin)

/** What belongs on the beach and stays there. */
export const NATURE = {
  shell: 'The shell belongs on the beach.',
  crab: 'The crab lives here.',
  starfish: 'The starfish lives here.',
  seaweed: 'Seaweed grows in the sea.',
  coconut: 'The coconut fell from a palm tree.',
  feather: 'A bird has lost the feather.',
  stick: 'The stick is from a tree.',
  stone: 'The stone belongs on the beach.',
} as const
export type NatureId = keyof typeof NATURE
export const NATURE_IDS = Object.keys(NATURE) as NatureId[]
export type ThingId = RubbishId | NatureId
export const isRubbish = (id: ThingId): id is RubbishId => id in RUBBISH

/** What somebody has made out of things that were thrown away. */
export const MADE = {
  lantern: { from: 'jar', say: 'Look, a lantern!', done: 'A jam jar can be a lantern.' },
  car: { from: 'carton', say: 'Look, a racing car!', done: 'A cardboard box can be a car.' },
  planter: { from: 'bottle', say: 'Look, a flower pot!', done: 'A plastic bottle can be a flower pot.' },
  drum: { from: 'tin', say: 'Look, a drum!', done: 'An empty tin can be a drum.' },
  boat: { from: 'newspaper', say: 'Look, a paper boat!', done: 'An old newspaper can be a boat.' },
  binoculars: { from: 'tube', say: 'Look, now I can see far away!', done: 'Cardboard tubes can be toys.' },
} as const satisfies Record<string, { from: RubbishId; say: string; done: string }>
export type MadeId = keyof typeof MADE
export const MADE_IDS = Object.keys(MADE) as MadeId[]
