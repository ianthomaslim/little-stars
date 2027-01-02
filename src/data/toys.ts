/**
 * The toy box: things to play with just for fun, like painting. There is
 * nothing to win and nothing to lose in it, no stars, no levels and nothing
 * that calls her back. What she makes is kept. (At a board somebody wins, as
 * at any table, and it is forgotten with the next game.)
 */

/** The drawers of the box, few enough toys in each that every one has a big picture. */
export const DRAWERS = [
  {
    id: 'stories',
    say: 'Stories',
    picture: 'books',
    color: '#7a5bc7',
    toys: ['books', 'author', 'mixups', 'theatre', 'copycat'],
  },
  {
    id: 'friends',
    say: 'Friends',
    picture: 'teddy',
    color: '#2f9e8a',
    toys: ['pet', 'house', 'doctor', 'dressup', 'kitchen'],
  },
  { id: 'music', say: 'Music', picture: 'drum', color: '#d9622b', toys: ['sing', 'band', 'dance'] },
  {
    id: 'making',
    say: 'Making things',
    picture: 'hammer',
    color: '#158f76',
    toys: ['paper', 'pots', 'batik', 'flip', 'blocks', 'marbles', 'train', 'mirror', 'fireworks'],
  },
  {
    id: 'outside',
    say: 'Exploring',
    picture: 'dinosaur',
    color: '#467f27',
    toys: ['dinos', 'space', 'globe', 'weather', 'garden', 'sand', 'tank', 'snow'],
  },
  {
    id: 'together',
    say: 'Together',
    picture: 'dice',
    color: '#c23f6b',
    toys: ['cards', 'hunt', 'snakes', 'rows', 'congklak'],
  },
] as const

export type DrawerId = (typeof DRAWERS)[number]['id']
export type ToyId = (typeof DRAWERS)[number]['toys'][number]
export const TOY_IDS: readonly ToyId[] = DRAWERS.flatMap(({ toys }) => [...toys])
/** Nothing to play with while the sounds are off. */
export const NEEDS_SOUND: readonly ToyId[] = ['band', 'sing']

export type ToyInfo = {
  id: ToyId
  title: string
  /** Said when it is taken out of the box. */
  say: string
  color: string
  shade: string
  /** What it is good for, in a parent's words. */
  about: string
}

export const TOYS: Record<ToyId, ToyInfo> = {
  books: {
    id: 'books',
    title: 'Bookshelf',
    say: 'Bookshelf',
    color: '#7a5bc7',
    shade: '#573d99',
    about:
      'Picture books read aloud, with every word lighting up as it is said. She can also read by herself, and tap a word she does not know, or tell the story to the pictures.',
  },
  author: {
    id: 'author',
    title: 'My Own Books',
    say: 'My own books',
    color: '#b8456b',
    shade: '#8a2e4c',
    about:
      'She makes picture books of her own: who it is about, where they are, what happens, and what they say. Every choice changes the sentence and the picture together, and then the book is read aloud to her. First steps in writing a story: who, where, what, and then?',
  },
  mixups: {
    id: 'mixups',
    title: 'Mix-Up Book',
    say: 'Mix-up book',
    color: '#8a55cc',
    shade: '#62369c',
    about:
      'A book whose pages are cut in three: the head of a crocodile, the middle of a butterfly and the legs of a kangaroo make a croterroo. Every page brings one beat of the name, so she hears how a word is made of parts and reads names nobody has read before. Twinkle can wish for one. Eight of them can live in her zoo.',
  },
  house: {
    id: 'house',
    title: 'Little House',
    say: 'Little house',
    color: '#d96a4e',
    shade: '#a84a33',
    about:
      'A doll’s house with a garden. She decides who lives there and what they do all day: a bath, a meal, a turn on the swing, and off to bed when the lamps go out.',
  },
  garden: {
    id: 'garden',
    title: 'My Garden',
    say: 'My garden',
    color: '#467f27',
    shade: '#315c1a',
    about:
      'A garden bed to plant as she likes. Seeds become sprouts, leaves, buds, and then flowers, fruit or vegetables to pick: what a plant needs, and what comes after what. Nothing ever wilts while she is away.',
  },
  marbles: {
    id: 'marbles',
    title: 'Marble Run',
    say: 'Marble run',
    color: '#168a78',
    shade: '#0e6456',
    about:
      'A wall to build on: ramps, bells, a windmill, a seesaw and tunnels. She lets marbles fall from the cloud and sees what happens: cause and effect, slopes and turns to play with.',
  },
  sand: {
    id: 'sand',
    title: 'Magic Sand',
    say: 'Magic sand',
    color: '#9a6a1c',
    shade: '#714c10',
    about:
      'A box of coloured sand to pour with a finger, with water, snow, seeds and sunshine. Sand sinks, water finds its level, snow melts, clouds rain, and a seed that gets a drink becomes a flower. Nothing to get right: she tries things out and sees what happens.',
  },
  paper: {
    id: 'paper',
    title: 'Snip and Stick',
    say: 'Snip and stick',
    color: '#4a63c9',
    shade: '#33469a',
    about:
      'Coloured paper, scissors and glue, without the mess. She cuts along with her finger, and what she is all the way around falls out: when it is a circle, a triangle or a rectangle, she hears so. Out of folded paper comes a shape with two sides that are the same, which is symmetry, a part of the mathematics of Grade 1. Then she sticks a picture together, with eyes that look at her finger, and for a moment all of it dances. Eight pictures have a place on her wall, and none is a wrong one.',
  },
  pots: {
    id: 'pots',
    title: 'Clay Pots',
    say: 'Clay pots',
    color: '#b5653f',
    shade: '#87472a',
    about:
      'Clay on a turning wheel, which gives way to her finger. She paints the pot, bakes it in the kiln, and finds flowers, fruit or hot chocolate in it. Twelve have a place on her shelf, and she can give them away to friends. It is for calm hands, like painting, and no pot is a wrong one.',
  },
  batik: {
    id: 'batik',
    title: 'Batik',
    say: 'Batik',
    color: '#3a5fa8',
    shade: '#27437b',
    about:
      'A white cloth, warm wax and dye, as it is done in Java. Where she draws with wax no colour gets in, two dyes on top of each other mix, and in the hot water all of the wax melts away. What she draws comes again and again all over the cloth, as in a mirror, side by side or in steps. Then it becomes a dress, a kite or a sail. It is for calm hands, like painting, and no cloth is a wrong one.',
  },
  flip: {
    id: 'flip',
    title: 'Flip Book',
    say: 'Flip book',
    color: '#c24d86',
    shade: '#8d315f',
    about:
      'A book of eight pages that becomes a film. She draws something, takes a new page with the same on it and changes a little bit: turned fast, it moves. Or she lets what she drew hop, fly, grow, turn or dance, and goes on drawing on the pages. Telling something step by step, in the right order, is what she does here. A film ends by itself, and six books have a place on her shelf.',
  },
  blocks: {
    id: 'blocks',
    title: 'Little Builder',
    say: 'Little builder',
    color: '#c2571f',
    shade: '#8f3c11',
    about:
      'A board to build on with wooden blocks: houses with windows and roofs, towers, paths, ponds and trees. Turn the board and see the town from all sides, and somebody moves into every house. A small picture shows an idea to build too, if she likes: seeing in a flat picture how a solid thing is put together, and how many blocks are hidden in it, is part of the mathematics of Grade 1.',
  },
  train: {
    id: 'train',
    title: 'Little Railway',
    say: 'Little railway',
    color: '#b5720f',
    shade: '#85520a',
    about:
      'She draws rails with her finger, and a train drives on them, over bridges and through tunnels. Animals ride from station to station and name the places in English, Bahasa Indonesia or Mandarin. Planning a way, loops and points to play with.',
  },
  dinos: {
    id: 'dinos',
    title: 'Dino Dig',
    say: 'Dino dig',
    color: '#a8571f',
    shade: '#7b3d12',
    about:
      'She brushes the sand away with a finger, finds bone after bone, and puts the skeleton together. Then the animal comes alive, calls, shows what it likes to eat and how big it was beside a girl, a car or a bus, and moves into her park. Eight animals from the time of the dinosaurs, each with a few true things about it.',
  },
  cards: {
    id: 'cards',
    title: 'Greeting Cards',
    say: 'Greeting cards',
    color: '#cf4a80',
    shade: '#9c2f5c',
    about:
      'A card for somebody she likes: for a birthday, to say thank you, sorry or get well soon, for Chinese New Year, Lebaran or Christmas. She makes the front with paper, pictures and crayons, chooses what is written inside, in English, Bahasa Indonesia or Mandarin, and signs it with her own name. When it opens, a picture stands up in it and the card is read aloud, line by line. Under "Pages to print" you can print her cards on paper, to fold and to give away.',
  },
  hunt: {
    id: 'hunt',
    title: 'Go and Find',
    say: 'Go and find',
    color: '#d9622b',
    shade: '#a04317',
    about:
      'A toy that is played away from the screen. Twinkle sends her off to find something red, something soft or something that starts with B, and tells her how to go there: hop like a frog. She brings it, shows it and talks about it, which is the best practice for speaking there is. After five treasures everything goes back to its place. It uses no camera and no microphone.',
  },
  snakes: {
    id: 'snakes',
    title: 'Snakes & Ladders',
    say: 'Snakes and ladders',
    color: '#3f9a4c',
    shade: '#2b7336',
    about:
      'The old board game for two or three at one tablet, or for her and Twinkle. A small board to 30, and the large one to 100. She counts the hops of her piece and hears the number of every square she comes to: counting on, without noticing it. There is only luck in it, so a child of five wins as often as her grandfather.',
  },
  rows: {
    id: 'rows',
    title: 'Row by Row',
    say: 'Row by row',
    color: '#3b6fd4',
    shade: '#284f9f',
    about:
      'Three in a Row on nine squares, and Four in a Row, where the pieces fall. For two at one tablet, or for her and Twinkle, who does not always notice what she is up to. Looking ahead, and seeing what the other one is about to do.',
  },
  congklak: {
    id: 'congklak',
    title: 'Congklak',
    say: 'Congklak',
    color: '#a3632f',
    shade: '#7a4519',
    about:
      'The game with shells and two rows of holes that is played all over Indonesia, with the rules as they are on Java. A small board to learn it, and the whole one with seven holes. For two at one tablet, or for her and Twinkle. Counting, and working out where the last shell will fall.',
  },
  globe: {
    id: 'globe',
    title: 'Round the World',
    say: 'Round the world',
    color: '#2f7fc9',
    shade: '#1f5c98',
    about:
      'A globe that she turns with her finger, and a small plane that takes her to fourteen places, from Borobudur to the penguins. Everywhere somebody says hello in their own language, and there is a famous sight, an animal and something to eat, with a true sentence or two about each. A photo of it goes into her album.',
  },
  space: {
    id: 'space',
    title: 'Space Trip',
    say: 'Space trip',
    color: '#4a47a8',
    shade: '#33317c',
    about:
      'She makes a rocket her own, counts down from five, steers it between the stars and lands on the Moon or on one of the eight planets. Each has something to discover and a few true things to hear, shows how big it is beside Earth, and lets her jump exactly as high as she could there.',
  },
  doctor: {
    id: 'doctor',
    title: 'Teddy Doctor',
    say: 'Teddy doctor',
    color: '#2f9e8f',
    shade: '#1f7468',
    about:
      'Bears and rabbits with a sore knee, a splinter or a tummy full of cookies, and a bag of things to help with. They say what hurts in English, Bahasa Indonesia or Mandarin: parts of the body, and looking after somebody.',
  },
  dance: {
    id: 'dance',
    title: 'Dance Party',
    say: 'Dance party',
    color: '#8a4fd3',
    shade: '#6232a3',
    about:
      'She makes a dance out of four moves, three animals dance it, and she dances along. Every move is called in English, Bahasa Indonesia or Mandarin: jump, turn around, to the left. A minute of moving about, and then they bow.',
  },
  dressup: {
    id: 'dressup',
    title: 'Dressing Up',
    say: 'Dressing up',
    color: '#ad7110',
    shade: '#80520a',
    about:
      'A girl, a boy and eight animals with a wardrobe of 47 things: hats, clothes, shoes and more, to pull over or tap, and to paint in any colour and pattern. They say the names of clothes, colours and the weather in English, Bahasa Indonesia or Mandarin. A photo hangs on her wall with the paintings.',
  },
  copycat: {
    id: 'copycat',
    title: 'Copycats',
    say: 'Copycats',
    color: '#c9562f',
    shade: '#983c1c',
    about:
      'Six animals who say back whatever she says: high, low, with an echo, or backwards. With things that are fun to say in English, Bahasa Indonesia and Mandarin, it gets her to speak up. It needs the microphone; what she says stays on the device, and is never stored or sent.',
  },
  theatre: {
    id: 'theatre',
    title: 'My Theatre',
    say: 'My theatre',
    color: '#a83246',
    shade: '#7c2031',
    about:
      'A stage with twenty puppets, twenty things and twelve places. She moves them with her fingers and tells the story herself, and then watches it as a film. Telling a story from beginning to end is what writing one grows out of. Her voice is recorded with the microphone and kept on this device only: the last six films, and nothing is ever sent.',
  },
  fireworks: {
    id: 'fireworks',
    title: 'Fireworks',
    say: 'Fireworks',
    color: '#3b3f9e',
    shade: '#272a72',
    about: 'Shapes and colours in the night sky, wherever she taps.',
  },
  mirror: {
    id: 'mirror',
    title: 'Magic Mirror',
    say: 'Magic mirror',
    color: '#b0418f',
    shade: '#86306c',
    about: 'Drawing that is mirrored all round, into butterflies, flowers and snowflakes: symmetry to play with.',
  },
  band: {
    id: 'band',
    title: 'Animal Band',
    say: 'Animal band',
    color: '#d9622b',
    shade: '#a94517',
    about: 'Animals who play together in time, eight bars to play along on, and eleven songs to follow note by note.',
  },
  sing: {
    id: 'sing',
    title: 'Sing Along',
    say: 'Sing along',
    color: '#7d4fc4',
    shade: '#5b3699',
    about:
      'Seventeen songs in English, Bahasa Indonesia and Mandarin. The words light up one syllable after the other, in time with the tune, and that is how many children come to recognise their first words. She counts ducklings, spells Bingo, says the alphabet, and can hear herself afterwards: what she sings is forgotten when she leaves, and never stored or sent.',
  },
  kitchen: {
    id: 'kitchen',
    title: 'Little Kitchen',
    say: 'Little kitchen',
    color: '#c23f55',
    shade: '#932a3d',
    about: 'Cakes, pizzas and ice creams made just as she likes them, for her animal friends to eat up.',
  },
  snow: {
    id: 'snow',
    title: 'Snow Day',
    say: 'Snow day',
    color: '#4f7fc9',
    shade: '#345a96',
    about:
      'A white garden in front of a castle of ice. She rolls a big, a middle and a small ball of snow for a snowman and gives him a hat, a nose and a scarf. She cuts snowflakes out of folded paper, too: every cut comes again all round, and the six arms are all the same, which is what symmetry is. When the sun comes out the snow melts and becomes water. Four snowmen and eight snowflakes have room in her garden.',
  },
  pet: {
    id: 'pet',
    title: 'My Pet',
    say: 'My pet',
    color: '#f08a3c',
    shade: '#b8601c',
    about:
      'A puppy, a kitten or a bunny of her own, with a name, a colour and something to wear. It runs after the ball and brings it back, and every catch is counted. It sits, rolls over or shakes hands when she says so in English, Bahasa or Mandarin, eats what is good for it, and after the muddy puddle there is a bath: soap, water, towel. Nothing happens to it while she is away: it is never hungry or sad because nobody came.',
  },
  weather: {
    id: 'weather',
    title: 'Weather Maker',
    say: 'Weather maker',
    color: '#3f8fe0',
    shade: '#2b6cb0',
    about:
      'She makes the weather: taps clouds until it rains, pulls the sun down, turns it cold until it snows, and finds out what a rainbow needs. Her friend puts on the right clothes, and says what it is like in English, Bahasa or Mandarin.',
  },
  tank: {
    id: 'tank',
    title: 'Fish Tank',
    say: 'Fish tank',
    color: '#1f82cd',
    shade: '#155f99',
    about:
      'Fish of her own making, each with a name, and painted with her finger if she likes. They swim, eat, and come to her finger. There are a turtle, a jellyfish, a seahorse and an axolotl too, each with something to wonder at.',
  },
}

export const isToy = (id: unknown): id is ToyId => (TOY_IDS as readonly unknown[]).includes(id)
