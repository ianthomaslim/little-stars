/** The list of games, how they look on the home screen, and what each level practises. */

/**
 * In home-screen order. The top row is play that counts and reads numbers,
 * so the first thing she sees is a game; the question games follow, maths first.
 */
export const GAME_IDS = [
  'pop',
  'feed',
  'dots',
  'numbers',
  'bonds',
  'sums',
  'compare',
  'shapes',
  'patterns',
  'oddone',
  'letters',
  'tracing',
  'puzzle',
  'memory',
  'paint',
] as const

export type GameId = (typeof GAME_IDS)[number]

/** The games that share the question-and-choices engine. */
export const QUIZ_GAME_IDS = ['numbers', 'bonds', 'sums', 'compare', 'shapes', 'patterns', 'oddone', 'letters'] as const
export type QuizGameId = (typeof QUIZ_GAME_IDS)[number]

export type GameInfo = {
  id: GameId
  title: string
  /** Said aloud when the tile is tapped. */
  say: string
  /** Tile colour and its darker edge. */
  color: string
  shade: string
  /** What the game builds, in a parent's words. */
  skill: string
  /** Where it leads in Primary 1 maths, for the maths games. */
  primary?: string
  /** The level a new player starts on: past the very easiest, which stay as a safety net. */
  start: number
  /** One line per level, easiest first. */
  levels: string[]
}

export const GAMES: Record<GameId, GameInfo> = {
  numbers: {
    id: 'numbers',
    title: 'Numbers',
    say: 'Numbers',
    color: '#4D96FF',
    shade: '#2F73D6',
    skill: 'Counting carefully, reading numbers, number order, one more and one less, and places in a line.',
    primary: 'Numbers to 10, 20 and 100; ordinal numbers; number patterns.',
    start: 2,
    levels: [
      'Count up to 5 things',
      'Count up to 10 things',
      'Hear a number and find it (1 to 10)',
      'What number comes next? (to 10)',
      'One more and one less, with pictures',
      'First, second, third... and last in a line',
      'Count 11 to 20 things: a ten and some more',
      'Hear a number and find it (11 to 20)',
      'Find the missing number, counting on and counting back (to 20)',
      'Ten and some more: 10 and 4 make 14',
      'Counting in tens to 100',
    ],
  },
  bonds: {
    id: 'bonds',
    title: 'Number Bonds',
    say: 'Number bonds',
    color: '#00A6C0',
    shade: '#00859B',
    skill: 'Seeing a number as two parts: 5 is 2 and 3. This is the idea adding and taking away are built on.',
    primary: 'Number bonds within 10, the heart of mental sums in Primary 1.',
    start: 1,
    levels: [
      'Two parts make a whole, up to 5, with counters',
      'Find the missing part, up to 5, with counters',
      'Two parts make a whole, 6 to 10, with counters',
      'Find the missing part, 6 to 10, with counters',
      'Make 10: how many more to fill the ten frame?',
      'Number bonds to 10 with numbers only',
    ],
  },
  sums: {
    id: 'sums',
    title: 'Add & Take Away',
    say: 'Add and take away',
    color: '#EF5350',
    shade: '#C93A38',
    skill: 'Adding and taking away: with pictures first, then as written number sentences with +, − and =.',
    primary: 'Addition and subtraction within 10, then within 20 by making ten.',
    start: 1,
    levels: [
      'Add with pictures, totals up to 5',
      'Add with pictures, totals up to 10',
      'Take away with pictures, up to 5',
      'Take away with pictures, up to 10',
      'Adding number sentences (4 + 3 = ?) with counters',
      'Taking-away number sentences (7 − 3 = ?) with counters',
      'Number sentences within 10, no counters',
      'Adding past 10 with two ten frames',
    ],
  },
  compare: {
    id: 'compare',
    title: 'More or Less',
    say: 'More or less',
    color: '#9B5DE5',
    shade: '#7B3FC4',
    skill: 'Comparing sizes, amounts and numbers, and the words biggest, smallest, more, fewer and the same.',
    primary: 'Comparing and ordering numbers; more than, fewer than, the same as.',
    start: 2,
    levels: [
      'Which one is the biggest or the smallest?',
      'Which group has more or fewer? (count to check)',
      'Which of three groups has the most or the fewest?',
      'Find the group with the same number',
      'Which number is bigger or smaller? (1 to 10)',
      'Which of three numbers is the biggest or smallest? (1 to 20)',
      'Which two-digit number is bigger or smaller?',
    ],
  },
  shapes: {
    id: 'shapes',
    title: 'Shapes & Colours',
    say: 'Shapes and colours',
    color: '#34B36B',
    shade: '#23924F',
    skill: 'Naming colours and flat shapes, holding two ideas at once (a blue triangle), and counting sides.',
    primary: 'Naming and describing 2D shapes.',
    start: 3,
    levels: [
      'Find a colour (red, blue, yellow, green)',
      'Find a colour (all nine colours)',
      'Find a shape (circle, square, triangle, star, heart)',
      'Find a shape (all nine shapes)',
      'Find a colour and a shape together',
      'Find the shape with three, four or six sides, or no corners',
    ],
  },
  patterns: {
    id: 'patterns',
    title: 'Patterns',
    say: 'Patterns',
    color: '#FFB020',
    shade: '#DB8E00',
    skill: 'Spotting what repeats and predicting what comes next: the start of mathematical thinking.',
    primary: 'Making and completing patterns by colour, shape and size.',
    start: 2,
    levels: [
      'Two-part patterns (A B A B)',
      'Patterns with a double (A A B, A B B)',
      'Three-part patterns (A B C)',
      'Longer patterns (A A B B, A B A C)',
      'Find the missing piece in the middle',
      'Patterns where colour and shape both change',
    ],
  },
  oddone: {
    id: 'oddone',
    title: 'Odd One Out',
    say: 'Odd one out',
    color: '#F15BB5',
    shade: '#CC3B95',
    skill: 'Sorting and grouping: noticing what things have in common and what does not belong.',
    primary: 'Sorting and classifying, the groundwork for data and picture graphs.',
    start: 2,
    levels: [
      'Three the same and one different',
      'Three the same and one that is nearly the same',
      'Sort by kind (animals, food, things that go, clothes)',
      'Sort by closer kinds (fruit and vegetables, land and sea animals)',
      'Sort by colour or shape',
      'Sort by number: which group has a different amount?',
    ],
  },
  letters: {
    id: 'letters',
    title: 'Letters',
    say: 'Letters',
    color: '#FF6B6B',
    shade: '#D94848',
    skill: 'Knowing the alphabet: letter names, capital and small letters, and first sounds in words.',
    start: 2,
    levels: [
      'Match a capital letter to the same letter',
      'Hear a letter name and find the capital (3 choices)',
      'Hear a letter name and find the capital among look-alikes',
      'Hear a letter name and find the small letter (3 choices)',
      'Hear a letter name and find the small letter among look-alikes (b, d, p, q)',
      'Match a capital letter to its small letter',
      'Find the picture that starts with a letter',
      'See a picture and find the letter it starts with',
    ],
  },
  tracing: {
    id: 'tracing',
    title: 'Trace & Write',
    say: 'Trace and write',
    color: '#FF8E3C',
    shade: '#DE6C1B',
    skill: 'Pencil control and letter formation: lines and shapes first, then numbers, letters and their own name.',
    start: 1,
    levels: ['Choose lines, numbers, capital letters, small letters or their name'],
  },
  pop: {
    id: 'pop',
    title: 'Bubble Pop',
    say: 'Bubble pop',
    color: '#38BDF8',
    shade: '#0E93CF',
    skill: 'Knowing colours, numbers and letters at a glance, and listening for which one to look for.',
    start: 1,
    levels: [
      'Pop the colour you hear',
      'Pop the number you hear (1 to 5)',
      'Pop the number you hear (1 to 10)',
      'Pop the bubbles with the right number of dots (1 to 6)',
      'Pop the capital letter you hear',
      'Pop the small letter you hear',
      'Pop the number that comes next (to 20)',
    ],
  },
  feed: {
    id: 'feed',
    title: 'Feed Munch',
    say: 'Feed Munch',
    color: '#7CB518',
    shade: '#5C8A0C',
    skill:
      'Counting out an exact number of things and knowing when to stop, which is harder than counting what is there.',
    primary: 'Counting out to 10; one more and one less; how many more make a number.',
    start: 1,
    levels: [
      'Give Munch 1 to 3 things',
      'Give Munch up to 5 things',
      'Give Munch up to 10 things',
      'Two kinds of food at once',
      'One more or one less than a number',
      'Some are on the plate already: how many more?',
    ],
  },
  dots: {
    id: 'dots',
    title: 'Dot to Dot',
    say: 'Dot to dot',
    color: '#D6457F',
    shade: '#AE2D63',
    skill: 'Number order and the alphabet, by joining dots to find a hidden picture.',
    primary: 'Number order to 20; counting in twos and tens.',
    start: 1,
    levels: [
      'Join 1 to 5',
      'Join 1 to 10',
      'Join 1 to 15',
      'Join 1 to 20',
      'Join the letters in order: A, B, C...',
      'Count in twos: 2, 4, 6...',
      'Count in tens: 10, 20, 30...',
    ],
  },
  puzzle: {
    id: 'puzzle',
    title: 'Puzzles',
    say: 'Puzzles',
    color: '#B7791F',
    shade: '#8C590F',
    skill: 'Matching shapes and sizes, and seeing how parts make a whole picture.',
    start: 1,
    levels: [
      'Up to 6 pieces, with each place tinted in its colour',
      '7 or 8 pieces',
      '8 pieces or more',
      'Any picture, with only its shadow to go by',
    ],
  },
  memory: {
    id: 'memory',
    title: 'Memory',
    say: 'Memory',
    color: '#14B8A6',
    shade: '#0C9485',
    skill: 'Working memory and concentration: remembering where things are.',
    start: 2,
    levels: [
      '3 pairs',
      '4 pairs',
      '6 pairs',
      '8 pairs',
      '6 pairs: match each capital letter to its small letter',
      '6 pairs: match each number to the same amount',
      '6 pairs: match two numbers that make 10',
    ],
  },
  paint: {
    id: 'paint',
    title: 'Paint & Draw',
    say: 'Paint and draw',
    color: '#5C6BC0',
    shade: '#3F4FA3',
    skill:
      'Drawing freely builds hand control and imagination. Painting by numbers practises reading numbers, colour names and little sums.',
    start: 1,
    levels: [
      'Paint by numbers with three colours (1 to 3)',
      'Paint by numbers with four or five colours (1 to 5)',
      'Paint by sums: 2 + 1 is painted as 3',
    ],
  },
}

export const MAX_LEVEL: Record<GameId, number> = Object.fromEntries(
  GAME_IDS.map((id) => [id, GAMES[id].levels.length]),
) as Record<GameId, number>

export const START_LEVEL: Record<GameId, number> = Object.fromEntries(
  GAME_IDS.map((id) => [id, GAMES[id].start]),
) as Record<GameId, number>

/** Questions in one round of a quiz game. Short enough for a four-year-old's attention. */
export const ROUND_LENGTH = 6
