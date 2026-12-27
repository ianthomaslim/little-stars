/** The list of games, how they look on the home screen, and what each level practises. */

export const GAME_IDS = ['letters', 'numbers', 'shapes', 'patterns', 'compare', 'oddone', 'memory', 'tracing'] as const

export type GameId = (typeof GAME_IDS)[number]

/** The six games that share the question-and-choices engine. */
export const QUIZ_GAME_IDS = ['letters', 'numbers', 'shapes', 'patterns', 'compare', 'oddone'] as const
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
  /** One line per level, easiest first. */
  levels: string[]
}

export const GAMES: Record<GameId, GameInfo> = {
  letters: {
    id: 'letters',
    title: 'Letters',
    say: 'Letters',
    color: '#FF6B6B',
    shade: '#D94848',
    skill: 'Knowing the alphabet: letter names, capital and small letters, and first sounds in words.',
    levels: [
      'Match a capital letter to the same letter',
      'Hear a letter name and find the capital (3 choices)',
      'Hear a letter name and find the capital among look-alikes',
      'Hear a letter name and find the small letter (3 choices)',
      'Hear a letter name and find the small letter among look-alikes (b, d, p, q)',
      'Match a capital letter to its small letter',
      'Find the picture that starts with a letter',
    ],
  },
  numbers: {
    id: 'numbers',
    title: 'Numbers',
    say: 'Numbers',
    color: '#4D96FF',
    shade: '#2F73D6',
    skill: 'Counting carefully, reading numbers to 20, number order and early adding.',
    levels: [
      'Count up to 3 things',
      'Count up to 5 things',
      'Count up to 10 things',
      'Hear a number and find it (1 to 10)',
      'Hear a number and find it (11 to 20)',
      'What number comes next?',
      'Add with pictures, totals up to 5',
      'Add with pictures, totals up to 10',
    ],
  },
  shapes: {
    id: 'shapes',
    title: 'Shapes & Colours',
    say: 'Shapes and colours',
    color: '#34B36B',
    shade: '#23924F',
    skill: 'Naming colours and flat shapes, then holding two ideas at once (a blue triangle).',
    levels: [
      'Find a colour (red, blue, yellow, green)',
      'Find a colour (all nine colours)',
      'Find a shape (circle, square, triangle, star, heart)',
      'Find a shape (all nine shapes)',
      'Find a colour and a shape together',
    ],
  },
  patterns: {
    id: 'patterns',
    title: 'Patterns',
    say: 'Patterns',
    color: '#FFB020',
    shade: '#DB8E00',
    skill: 'Spotting what repeats and predicting what comes next: the start of mathematical thinking.',
    levels: [
      'Two-part patterns (A B A B)',
      'Patterns with a double (A A B, A B B)',
      'Three-part patterns (A B C)',
      'Longer patterns (A A B B, A B A C)',
      'Find the missing piece in the middle',
    ],
  },
  compare: {
    id: 'compare',
    title: 'More or Less',
    say: 'More or less',
    color: '#9B5DE5',
    shade: '#7B3FC4',
    skill: 'Comparing sizes and amounts, and the words bigger, smaller, more, fewer, most and fewest.',
    levels: [
      'Which one is bigger or smaller?',
      'Which group has more? (easy to see)',
      'Which group has more or fewer?',
      'Which of three groups has the most or the fewest?',
      'Which number is bigger or smaller? (1 to 10)',
      'Which number is bigger or smaller? (1 to 20)',
    ],
  },
  oddone: {
    id: 'oddone',
    title: 'Odd One Out',
    say: 'Odd one out',
    color: '#F15BB5',
    shade: '#CC3B95',
    skill: 'Sorting and grouping: noticing what things have in common and what does not belong.',
    levels: [
      'Three the same and one different',
      'Three the same and one that is nearly the same',
      'Sort by kind (animals, food, things that go, clothes)',
      'Sort by closer kinds (fruit and vegetables, land and sea animals)',
      'Sort by colour or shape',
    ],
  },
  memory: {
    id: 'memory',
    title: 'Memory',
    say: 'Memory',
    color: '#14B8A6',
    shade: '#0C9485',
    skill: 'Working memory and concentration: remembering where things are.',
    levels: [
      '2 pairs',
      '3 pairs',
      '4 pairs',
      '6 pairs',
      '8 pairs',
      '6 pairs: match each capital letter to its small letter',
      '6 pairs: match each number to the same amount',
    ],
  },
  tracing: {
    id: 'tracing',
    title: 'Trace & Write',
    say: 'Trace and write',
    color: '#FF8E3C',
    shade: '#DE6C1B',
    skill: 'Pencil control and letter formation: lines and shapes first, then numbers, letters and their own name.',
    levels: ['Choose lines, numbers, capital letters, small letters or their name'],
  },
}

export const MAX_LEVEL: Record<GameId, number> = Object.fromEntries(
  GAME_IDS.map((id) => [id, GAMES[id].levels.length]),
) as Record<GameId, number>

/** Questions in one round of a quiz game. Short enough for a four-year-old's attention. */
export const ROUND_LENGTH = 6
