/** What is said in the toy box and by its toys, in one place: the recordings are made from it. */
import type { Board } from './bookmarks'
import type { Who } from '../books/people'
import { emojiName } from '../data/emoji'
import { numberWord } from '../data/letters'
import type { Instrument } from './band'
import type { PlaceId as BlockPlace, Tool as BlockTool } from './blocks'
import { DINOS, type Food } from './dinos'
import type { PieceId as Bone } from './dinoshape'
import type { Body, Extra, Eyes, Paint, Pattern, Tail } from './fish'
import type { Gift, Seed } from './garden'
import type { Animal } from './gardenguests'
import { PIECES, type PieceId, type Wish } from './house'
import type { Dish } from './kitchen'
import type { Kind } from './marbles'
import type { WallId } from './marblewall'
import type { Brush } from './mirror'
import { WORLDS } from './space'
import { PIECES as MATES, type Seat } from './together'
import type { Tool as SandTool } from './sand'
import type { SceneId } from './sandscenes'
import type { SkyShape } from './sky'
import type { Thing } from './tank'
import type { Decor } from './train'
import type { Wagon } from './trainlands'

export const TOYS_ASK = 'What shall we play with?'

export const FIREWORK_SAYS = {
  tap: 'Tap the sky, and a rocket goes up!',
  show: 'Here comes the big show!',
  end: 'What a beautiful show!',
}

/** What the fireworks are called. */
export const SHAPE_NAMES: Record<SkyShape | 'surprise', string> = {
  surprise: 'Surprise!',
  ball: 'A ball',
  heart: 'A heart',
  star: 'A star',
  flower: 'A flower',
  smile: 'A smile',
  ring: 'A ring',
  willow: 'Golden rain',
  spiral: 'A swirl',
}

export const MIRROR_SAYS = {
  how: 'Draw with your finger. The mirror draws along!',
  hung: 'Your picture hangs on your wall now!',
  empty: 'Draw something first.',
  fresh: 'A new page.',
  turn: 'Round and round it goes!',
}

export const BRUSH_NAMES: Record<Brush, string> = { line: 'A line', beads: 'Beads', stars: 'Stars' }

export const BAND_SAYS = {
  how: 'Tap an animal, and it starts to play. Tap the bars to play along!',
  which: 'Which song shall we play?',
  follow: 'Follow the star!',
  done: 'You played the whole song! Listen!',
  parrot: 'Play something first. Then the parrot plays it too!',
}

export const INSTRUMENT_NAMES: Record<Instrument, string> = {
  xylophone: 'Xylophone',
  gamelan: 'Gamelan',
  angklung: 'Angklung',
  piano: 'Piano',
}

export const DISH_NAMES: Record<Dish, string> = { cake: 'A cake', pizza: 'A pizza', icecream: 'An ice cream' }

export const KITCHEN_SAYS = {
  what: 'What shall we make?',
  how: 'Put on whatever you like!',
  full: 'There is no more room on it!',
  oven: 'Into the oven it goes!',
  wish: 'Make a wish!',
  eat: 'Here come your friends. Enjoy your meal!',
  thanks: ['Yum, yum! Thank you!', 'That was delicious! Thank you!', 'Mmm, so tasty! Thank you!'],
  next: 'All gone! What shall we make next?',
}

export const TANK_SAYS = {
  make: 'Make your own fish!',
  paint: 'Paint your fish with your finger!',
  painted: 'There is no more room for paint on this fish.',
  change: 'What shall we change?',
  how: 'Tap the water to feed your fish!',
  welcome: 'Welcome',
  bye: 'Goodbye',
  sea: 'Shall it swim out to the big sea? Then tap again!',
  lake: 'Shall it swim home to its lake? Then tap again!',
  full: 'The tank is full. Tap a fish, and let it swim out to the big sea.',
  things: 'What shall we put in the tank?',
  night: 'Good night, little fish!',
  day: 'Good morning, little fish!',
}
export const inTheTank = (many: number): string =>
  many === 1 ? 'Now 1 fish lives in your tank.' : `Now ${many} fish live in your tank.`

export const BODY_NAMES: Record<Body, string> = {
  round: 'A round fish',
  slim: 'A slim fish',
  tall: 'A tall fish',
  puffer: 'A puffer fish',
  heart: 'A heart fish',
  shark: 'A little shark',
  whale: 'A little whale',
  box: 'A box fish',
  turtle: 'A turtle',
  jelly: 'A jellyfish',
  seahorse: 'A seahorse',
  axolotl: 'An axolotl',
}
/** Something to wonder at, for those that there really are in the sea. */
export const BODY_TELLS: Partial<Record<Body, string>> = {
  puffer: 'When it is scared, it blows itself up like a balloon.',
  shark: 'A shark gets new teeth all its life.',
  whale: 'A whale is not a fish. It comes up to breathe.',
  turtle: 'It can never climb out of its shell. The shell grows with it.',
  jelly: 'It has no bones, and no brain.',
  seahorse: 'The father carries the babies in a pocket on his tummy.',
  axolotl: 'If it loses a leg, a new one grows.',
}
export const TAIL_NAMES: Record<Tail, string> = {
  fan: 'A tail like a fan',
  fork: 'A pointed tail',
  veil: 'A long, wavy tail',
  paddle: 'A round tail',
  heart: 'A heart tail',
}
export const PATTERN_NAMES: Record<Pattern, string> = {
  plain: 'One colour',
  stripes: 'Stripes',
  spots: 'Spots',
  zigzag: 'Zigzags',
  scales: 'Scales',
  hearts: 'Hearts',
  stars: 'Stars',
  half: 'Half and half',
}
export const EYE_NAMES: Record<Eyes, string> = {
  round: 'Round eyes',
  lashes: 'Long eyelashes',
  sleepy: 'Sleepy eyes',
  big: 'Big eyes',
}
export const EXTRA_NAMES: Record<Extra, string> = {
  none: 'Nothing on',
  crown: 'A crown',
  bow: 'A bow',
  partyhat: 'A party hat',
  glasses: 'Glasses',
  moustache: 'A moustache',
  lamp: 'A little lamp',
  flower: 'A flower',
}
export const PAINT_NAMES: Record<Paint, string> = {
  red: 'Red',
  orange: 'Orange',
  yellow: 'Yellow',
  green: 'Green',
  blue: 'Blue',
  purple: 'Purple',
  pink: 'Pink',
  white: 'White',
  black: 'Black',
  rainbow: 'All the colours of the rainbow',
}
export const THING_NAMES: Record<Thing, string> = {
  weed: 'Seaweed',
  castle: 'A castle',
  chest: 'A treasure chest',
  coral: 'Coral',
  clam: 'A shell with a pearl',
  starfish: 'A starfish',
  crab: 'A crab',
  octopus: 'An octopus',
  mermaid: 'A mermaid',
  volcano: 'A volcano',
  wreck: 'A sunken ship',
  snail: 'A snail',
}

export const MARBLE_SAYS = {
  how: 'Build a marble run!',
  drop: 'Tap the cloud, and a marble falls down!',
  turn: 'Tap it, and it turns the other way.',
  full: 'The wall is full!',
  walls: 'Which wall shall we play with?',
  empty: 'An empty wall. What will you build?',
  clear: 'All gone!',
  back: 'Here it is again!',
  many: 'So many marbles!',
  cat: 'The cat is awake!',
  basket: 'In the basket!',
  out: 'In here, and out over there!',
}

export const TRAIN_SAYS = {
  how: 'Draw the rails with your finger!',
  arrow: 'Tap the arrow, and the train goes the other way!',
  stop: 'Tap the train, and it stops.',
  waiting: 'Somebody is waiting for the train!',
  beside: 'Put it next to the rails.',
  end: 'The end of the line. Back we go!',
  bridge: 'Over the bridge!',
  tunnel: 'Into the tunnel!',
  lands: 'Which railway shall we play with?',
  empty: 'An empty meadow. Draw some rails!',
  clear: MARBLE_SAYS.clear,
  long: 'What a long train!',
  night: 'Good night!',
  morning: 'Good morning!',
}

/** What can be put on the meadow, apart from the stations, and hung on the train. */
export const PICK_NAMES: Record<Decor | 'water' | 'hill' | Wagon, string> = {
  tree: 'A tree',
  flowers: 'Flowers',
  house: 'A house',
  cow: 'A cow',
  sheep: 'A sheep',
  gate: 'A road',
  water: 'A river',
  hill: 'A hill',
  coach: 'A wagon for the animals',
  apples: 'Apples',
  logs: 'Logs',
  balloon: 'A balloon',
  piano: 'A piano',
}

export const GARDEN_SAYS = {
  how: 'Plant a seed, and help it grow!',
  soil: 'Now tap the soil!',
  thirsty: 'It is thirsty. Give it some water!',
  sun: 'Tap the sun!',
  ripe: 'It is ready. You can pick it!',
  sprout: 'A little sprout!',
  leaves: 'Now it has leaves!',
  bud: 'A bud! Now it needs the sun.',
  blossom: 'A blossom! Now it needs the sun.',
  nearly: 'Nearly ready! Now it needs the sun.',
  full: 'The garden is full!',
  vase: 'The vase is full. Tap it to give the flowers away!',
  basket: 'The basket is full. Tap it to share what is in it!',
  empty: 'There is nothing in it yet.',
  ask: 'Is that for me?',
  night: 'Good night, garden!',
  day: 'Good morning, garden!',
  asleep: 'The flowers are asleep.',
  waits: 'It waits for the morning sun.',
  spade: 'Tap a plant, and the spade digs it out.',
  clear: 'Empty the whole garden? Then tap again.',
  fresh: 'A fresh garden!',
  rabbit: 'The rabbit says thank you!',
  rainbow: 'A rainbow!',
  flies: 'Fireflies!',
  worm: 'A worm!',
}

/** Said when a seed is taken, and when something is picked. */
export const SEED_NAMES: Record<Seed, string> = {
  sunflower: 'A sunflower!',
  tulip: 'A tulip!',
  rose: 'A rose!',
  strawberry: 'A strawberry!',
  carrot: 'A carrot!',
  tomato: 'A tomato!',
  corn: 'Corn!',
  pumpkin: 'A pumpkin!',
  apple: 'An apple!',
  magic: 'A magic seed!',
}

/** The sun has opened it. */
export const READY_SAYS: Record<Exclude<Seed, 'magic'>, string> = {
  sunflower: 'The sunflower is open!',
  tulip: 'The tulip is open!',
  rose: 'The roses are open!',
  strawberry: 'The strawberries are ready!',
  carrot: 'The carrot is ready!',
  tomato: 'The tomatoes are ready!',
  corn: 'The corn is ready!',
  pumpkin: 'The pumpkin is ready!',
  apple: 'The apples are ready!',
}

/** What the magic seed has become. */
export const GIFT_SAYS: Record<Gift, string> = {
  rainbow: 'Surprise! Rainbow flowers!',
  lollipop: 'Surprise! Lollipops!',
  star: 'Surprise! Little stars!',
  heart: 'Surprise! Hearts!',
  balloon: 'Surprise! Balloons!',
}

export const ANIMAL_NAMES: Record<Animal, string> = {
  butterfly: 'A butterfly!',
  bee: 'A bee!',
  ladybird: 'A ladybird!',
  snail: 'A snail!',
  rabbit: 'A rabbit!',
  bird: 'A bird!',
  hedgehog: 'A hedgehog!',
}

/** For whoever cannot see how far a plant is. Not said aloud. */
export const STAGE_NAMES = ['a seed', 'a sprout', 'leaves', 'a bud', 'ripe'] as const

/** For whoever cannot see the small pictures: what is ready, and what is hers. Not said aloud. */
export const WALL_NAMES: Record<WallId, string> = {
  zigzag: 'Ramps',
  bells: 'Bells',
  tunnels: 'Tunnels',
  fair: 'Windmill and seesaw',
  mine: 'My wall',
  more: 'My second wall',
}

/** Said when a part is taken for the first time. */
export const PART_NAMES: Record<Kind, string> = {
  long: 'A long ramp',
  short: 'A short ramp',
  curve: 'A curve',
  bell: 'A bell',
  drum: 'A drum',
  trampoline: 'A trampoline',
  windmill: 'A windmill',
  funnel: 'A funnel',
  tunnel: 'A tunnel',
  seesaw: 'A seesaw',
  basket: 'A basket',
  cat: 'A sleepy cat',
}

export const BOOK_SAYS = {
  which: 'Which book shall we read?',
  listen: 'I will read to you.',
  self: 'You read! Tap a word if you need help.',
  tell: 'Now you tell the story! Look at the pictures.',
  end: 'The end.',
}

/** What stands on each board of the bookshelf, and how it is said. */
export const BOARD_NAMES: Record<Board, [written: string, said: string]> = {
  stories: ['Stories', 'Stories'],
  first: ['I can read', 'I can read'],
  id: ['Bahasa', 'Books in Bahasa'],
  zh: ['中文', 'Books in Chinese'],
}

export const HOUSE_SAYS = {
  how: 'Put your friends wherever you like!',
  who: 'Who shall live here?',
  full: 'The house is full!',
  table: 'There is no more room on the table!',
  night: 'It is night. Who is sleepy?',
  day: 'Good morning, everybody!',
  asleep: 'Everybody is asleep. Good night, little house!',
  dance: 'Music! Everybody dance!',
  clothes: 'New clothes!',
  clean: 'All clean!',
  yum: 'Yum, yum! Thank you!',
  thanks: 'Thank you!',
  bye: 'Goodbye!',
}

export const WISH_SAYS: Record<Wish, string> = {
  bunk: 'I am sleepy!',
  tub: 'I want a bath!',
  swing: 'I want to swing!',
  slide: 'I want to go down the slide!',
  pool: 'I want to splash in the pool!',
  table: 'I am hungry!',
  wardrobe: 'I want new clothes!',
  radio: 'I want to dance!',
}

/** What is in the house, said when it is tapped for the first time. */
export const PIECE_NAMES: Record<PieceId | 'lamp' | 'clock' | 'painting' | 'sun' | 'moon', string> = {
  bunk: 'The beds',
  wardrobe: 'The wardrobe',
  tub: 'The bathtub',
  sink: 'The sink',
  fridge: 'The fridge',
  stove: 'The cooker',
  table: 'The table',
  sofa: 'The sofa',
  radio: 'The radio',
  swing: 'The swing',
  slide: 'The slide',
  pool: 'The paddling pool',
  lamp: 'The lamp',
  clock: 'The clock',
  painting: 'A picture',
  sun: 'The sun',
  moon: 'The moon',
}

export const friendName = (who: Who): string =>
  who === 'grandpa' || who === 'grandma' ? emojiName(who).replace('g', 'G') : `The ${emojiName(who)}`
export const movesIn = (who: Who): string => `${friendName(who)} moves in!`
/** "The rabbit is in bed." */
export const isThere = (who: Who, at: PieceId): string => `${friendName(who)} is ${PIECES[at].where}.`

// ---------------------------------------------------------------- Magic Sand

export const SAND_SAYS = {
  how: 'Magic sand! Pour it with your finger.',
  boxes: 'Which box would you like?',
  over: 'Upside down!',
  hung: 'Your picture hangs on your wall now!',
  back: 'Here it is again.',
  melts: 'The snow melts in the sun. Now it is water!',
  rises: 'The sun warms the water. It goes up, and makes a cloud.',
  rains: 'It rains! The cloud lets the water go.',
  sinks: 'The sand sinks down to the bottom.',
  sprouts: 'A little sprout! It is thirsty.',
  blooms: 'It had a drink. Look how it has grown!',
  swims: 'Splash! Now it swims.',
  visit: 'A butterfly comes to see the flower.',
}

/** What each of the tools is called, as she takes it. */
export const SAND_TOOLS: Record<SandTool, string> = {
  sand: 'Sand',
  water: 'Water',
  seeds: 'Seeds. What will grow?',
  snow: 'Snow',
  sun: 'Sunshine',
  stone: 'Stones, to build with',
  broom: 'The broom sweeps it away.',
  friend: 'A friend! Where shall it go?',
}

export const SCENE_NAMES: Record<SceneId, string> = {
  beach: 'The beach',
  bottle: 'A bottle to fill',
  heart: 'A heart to fill',
  glass: 'An hourglass',
  falls: 'A waterfall',
  pots: 'The sky garden. The little plants are thirsty.',
}

// ---------------------------------------------------------------- My Theatre

export const THEATRE_SAYS = {
  how: 'Your own theatre! Put puppets on the stage, and move them with your finger. Tap one, and see what it does!',
  record: 'Press the red button, and tell your story!',
  ready: 'Ready? Three, two, one!',
  watch: 'And now, your film!',
  again: 'What a show! Bravo!',
  films: 'These are your films. Tap one to watch it.',
  none: 'There is no film yet. Press the red button to make one.',
  full: 'The stage is full.',
  places: 'Where does your story happen?',
  own: 'You painted this! Now it is the place of your story.',
  short: 'That was very short. Move the puppets, and tell what happens!',
  deaf: 'I cannot hear you, but I can see the puppets. Here we go!',
  hint: 'What happens next?',
}

// ---------------------------------------------------------------- Sing Along

export const SING_SAYS = {
  how: 'Choose a song, and sing along!',
  ready: 'Sing with me!',
  bravo: 'What a lovely song! Bravo!',
  record: 'Record yourself, and listen!',
  listen: 'And now, listen to yourself!',
  deaf: 'I cannot hear you. But you can sing along!',
}

// ---------------------------------------------------------------- Little Builder

export const BLOCK_SAYS = {
  how: 'Tap, and a block comes down. What will you build?',
  worlds: 'Where would you like to build?',
  idea: 'Can you build this one too?',
  built: 'You built it! Just like in the picture!',
  home: 'Somebody moves into your house!',
  duck: 'A duck comes to your pond!',
  grown: 'Your house has one more floor now!',
  full: 'That is as high as it goes!',
  turn: "Let's look from the other side.",
  night: 'Good night, little town!',
  day: 'Good morning, little town!',
}

export const BLOCK_TOOLS: Record<BlockTool, string> = {
  block: 'A block',
  window: 'A window',
  door: 'A door',
  roof: 'A roof',
  tower: 'The top of a tower',
  flag: 'A flag',
  tree: 'A tree',
  flowers: 'Flowers',
  lamp: 'A lamp',
  path: 'A path',
  water: 'Water',
  hammer: 'The hammer takes it away.',
}

export const BLOCK_PLACES: Record<BlockPlace, string> = {
  meadow: 'A green meadow',
  island: 'An island',
  village: 'A little village',
  castle: 'A castle',
  desert: 'The desert',
  snow: 'In the snow',
}

/** For an idea: how many blocks it takes. Roofs and trees are not counted. */
export const blocksNeeded = (n: number): string =>
  n === 0 ? 'It takes no blocks at all.' : n === 1 ? 'It takes one block.' : `It takes ${numberWord(n)} blocks.`

// ---------------------------------------------------------------- Dino Dig

export const DINO_SAYS = {
  dig: 'Something is hidden in the sand! Brush it away with your finger.',
  all: 'You found all the bones!',
  build: 'Now put the bones where they belong.',
  there: 'Look, it goes here!',
  park: 'This is your dinosaur park!',
  first: 'Dinosaurs lived a long, long time ago.',
  full: 'You have found them all!',
  feed: 'What does it like to eat?',
}

/** Said when a part of the skeleton comes out of the sand, and when she takes it. */
export const BONE_NAMES: Record<Bone, string> = {
  skull: 'The head!',
  ribs: 'The ribs!',
  tail: 'The tail!',
  back: 'The back legs!',
  front: 'The front legs!',
  plates: 'The plates from its back!',
  wings: 'The wings!',
}

export const FOOD_YES: Record<Food, string> = {
  leaves: 'Yum! It eats leaves.',
  meat: 'Yum! It eats meat.',
  fish: 'Yum! It eats fish.',
}
export const FOOD_NO: Record<Food, string> = {
  leaves: 'No, thank you! It does not eat leaves.',
  meat: 'No, thank you! It does not eat meat.',
  fish: 'No, thank you! It does not eat fish.',
}

export const DINO_ENGLISH: string[] = [
  ...[DINO_SAYS, BONE_NAMES, FOOD_YES, FOOD_NO].flatMap((words) => Object.values(words)),
  ...Object.values(DINOS).flatMap(({ name, facts, size }) => [`${name}!`, ...facts, size]),
]

export const SPACE_SAYS = {
  pad: 'Tap the rocket to change it. Then press the button!',
  up: 'Lift off!',
  map: 'Where shall we fly?',
  way: 'Steer the rocket and catch the stars!',
  full: 'You have been everywhere!',
}

/** How many she has caught on the way, from one to ten. */
export const SPACE_CAUGHT: string[] = Array.from({ length: 10 }, (_, n) =>
  n === 0 ? 'You caught 1 star!' : `You caught ${n + 1} stars!`,
)

export const SPACE_ENGLISH: string[] = [
  ...Object.values(SPACE_SAYS),
  ...SPACE_CAUGHT,
  ...['5', '4', '3', '2', '1'],
  ...Object.values(WORLDS).flatMap(({ name, facts, jump, thing, size }) => [`${name}!`, ...facts, jump, thing, size]),
]

/** At a board. Twinkle tells the story, and sometimes plays itself: then it says "I" and "you". */
export const seatName = (seat: Seat): string => (seat === 'twinkle' ? 'Twinkle' : `The ${emojiName(seat)}`)
export const TOGETHER_SAYS = {
  who: 'Who is playing?',
  yours: 'Your turn!',
  mine: 'My turn!',
  played: 'Well played, everybody!',
}
/** Whose turn it is. When she plays with Twinkle there is only "you" and "I". */
export const turnSays = (seat: Seat, seats: readonly Seat[]): string =>
  seat === 'twinkle'
    ? TOGETHER_SAYS.mine
    : seats.includes('twinkle')
      ? TOGETHER_SAYS.yours
      : `${seatName(seat)} is next.`

export const SNAKES_SAYS = {
  how: 'Tap the dice, and hop along. Who is home first?',
  up: 'Up the ladder!',
  down: 'Oh! Down the snake!',
}
export const homeSays = (seat: Seat): string =>
  `${seat === 'twinkle' ? 'I am home!' : `${seatName(seat)} is home!`} ${TOGETHER_SAYS.played}`

export const ROWS_SAYS = {
  three: 'Three in a row, and you have won. Where shall it go?',
  four: 'Four in a row, and you have won. Where shall it fall?',
  full: 'The board is full, and nobody has a row.',
}
export const rowSays = (seat: Seat, need: number): string =>
  `${need === 3 ? 'Three' : 'Four'} in a row! ${seat === 'twinkle' ? 'I have won.' : `${seatName(seat)} has won.`} ${TOGETHER_SAYS.played}`

export const CONGKLAK_SAYS = {
  how: 'Take the shells out of one of your holes.',
  round: 'One for every hole, all the way round.',
  on: 'There were shells in it, so it goes on!',
  again: 'The last one is in the big hole. Go again!',
  mine: 'The last one is in my big hole. I go again!',
  caught: 'An empty hole! The shells across from it are caught.',
  end: 'One side is empty, so it is over. Who has more?',
  same: 'You both have the same. Well played, everybody!',
}
export const moreSays = (seat: Seat): string =>
  `${seat === 'twinkle' ? 'I have more.' : `${seatName(seat)} has more.`} ${TOGETHER_SAYS.played}`

export const TOGETHER_ENGLISH: readonly string[] = [
  ...[TOGETHER_SAYS, SNAKES_SAYS, ROWS_SAYS, CONGKLAK_SAYS].flatMap((words) => Object.values(words)),
  ...[...MATES, 'twinkle' as const].flatMap((seat) => [
    turnSays(seat, MATES),
    homeSays(seat),
    rowSays(seat, 3),
    rowSays(seat, 4),
    moreSays(seat),
  ]),
  TOGETHER_SAYS.yours,
  ...Array.from({ length: 100 }, (_, n) => String(n + 1)),
]
