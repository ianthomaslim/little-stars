/** The list of games, how they look on the home screen, and what each level practises. */

/**
 * In home-screen order, which is also the order the games open in: winning a
 * round of one opens the next. Play and questions take turns, the easier
 * ideas come first, and the kindergarten games lead on to what she will meet
 * in Primary 1.
 */
export const GAME_IDS = [
  // kindergarten
  'pop',
  'feed',
  'ispy',
  'numbers',
  'bus',
  'dots',
  'shapes',
  'memory',
  'fishing',
  'compare',
  'puzzle',
  'angklung',
  'patterns',
  'lanterns',
  'letters',
  'robot',
  'tracing',
  'satay',
  'oddone',
  'party',
  'dragon',
  'bonds',
  'treasure',
  'sums',
  'peekaboo',
  'paint',
  // the year after
  'hop',
  'sumpop',
  'words',
  'shop',
  'share',
  'clock',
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
  /** Who it is for: 1 for kindergarten, 2 for the year after (Primary 1). */
  stage: 1 | 2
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
  ispy: {
    id: 'ispy',
    title: 'I Spy',
    say: 'I spy',
    stage: 1,
    color: '#E8743B',
    shade: '#BC5420',
    skill:
      'Hearing the sounds inside words: which one a word starts with, then which one it ends with, words that rhyme, and how many sounds a word has. This comes before reading, and needs no letters.',
    start: 1,
    levels: [
      'Three pictures: which starts with the sound?',
      'Four pictures: which starts with the sound?',
      'Six pictures: find two that start with the sound',
      'Five pictures, some with sounds that are nearly the same (p and b, s and sh)',
      'Three pictures: which ends with the sound?',
      'Five pictures: which ends with the sound?',
      'Which rhymes with cat?',
      'Which has the sound in the middle? (cat, pig, sun)',
      'Which starts with these two sounds? (fr, sn, cl)',
      'How many sounds does the word have: 2, 3 or 4?',
    ],
  },
  fishing: {
    id: 'fishing',
    title: 'Sound Fishing',
    say: 'Sound fishing',
    stage: 1,
    color: '#2F6FD0',
    shade: '#1F4F9C',
    skill:
      'Knowing the sound each letter makes ("sss", not "ess"), then the sounds made by two letters together, such as sh and ee. Each new sound is shown with a picture first.',
    start: 1,
    levels: [
      'Six sounds: s, a, t, i, p, n',
      'Seven more: c, k, e, h, r, m, d',
      'Six more: g, o, u, l, f, b',
      'All the single letters, with j, z, w, v, y, x and qu',
      'Letters that look or sound alike (b and d, e and i)',
      'Sounds made by two letters: ai, oa, ie, ee, or, oo, ng',
      'All of those, with ch, sh, th, ou, oi, er and ar',
    ],
  },
  robot: {
    id: 'robot',
    title: 'Robot Talk',
    say: 'Robot talk',
    stage: 1,
    color: '#7A6FF0',
    shade: '#5A4ED0',
    skill:
      'Putting sounds together to make a word: "c, a, t" is cat. First by ear, then with the letters, then reading words without help, and at last two together.',
    start: 1,
    levels: [
      'Hear the sounds, pick the picture (3 very different words)',
      'Hear the sounds, pick the picture (4 words that sound alike)',
      'See the letters light up as they are said (cat, sun, dog)',
      'Read short words: tap a letter to hear it',
      'Read words with two letters for one sound (ship, moon, duck)',
      'Read longer words (frog, tent, train)',
      'Read words of every kind, among words that look alike',
      'Read words with two consonants together at the start, the end or both (hand, flag, shrimp)',
      'Read words with a magic e (cake, kite, nose)',
      'Read two words together (red bus, big dog)',
    ],
  },
  bus: {
    id: 'bus',
    title: 'Panda Bus',
    say: 'Panda bus',
    stage: 1,
    color: '#D23B2E',
    shade: '#A3281D',
    skill:
      'First words of Chinese (Mandarin), learned by ear: the panda who drives the bus says who gets on. A new word is shown with its picture first, a few at a time.',
    start: 1,
    levels: [
      'Animals: cat, dog, fish, bird, rabbit, panda',
      'Food: apple, milk, rice, egg...',
      'Numbers 1 to 10',
      'More animals: horse, duck, tiger...',
      'Colours',
      'Family and things: mum, dad, book, ball...',
      'Any of these, with six to choose from',
      'Two words together: three cats, a red flower',
    ],
  },
  lanterns: {
    id: 'lanterns',
    title: 'Lantern Night',
    say: 'Lantern night',
    stage: 1,
    color: '#3D4AA8',
    shade: '#28327A',
    skill:
      'Her first forty Chinese characters: hear the word, and tap the lantern that carries its character. Each new character is shown with a picture first.',
    start: 1,
    levels: [
      '一 二 三 四 五 (1 to 5)',
      '人 口 手 大 小 (person, mouth, hand, big, small)',
      '六 七 八 九 十 (6 to 10)',
      '日 月 山 水 火 (sun, moon, mountain, water, fire)',
      '上 下 木 云 雨 (up, down, tree, cloud, rain)',
      '牛 羊 马 鱼 鸟 (cow, sheep, horse, fish, bird)',
      '爸 妈 花 车 书 (dad, mum, flower, car, book)',
      '红 黄 蓝 绿 白 (red, yellow, blue, green, white)',
      'All forty, with ones that look alike side by side',
    ],
  },
  dragon: {
    id: 'dragon',
    title: 'Dragon Dance',
    say: 'Dragon dance',
    stage: 1,
    color: '#C07A00',
    shade: '#8F5A00',
    skill:
      'Reading the same forty characters without hearing them: which picture does this one mean? Later two together, such as 大鱼, a big fish.',
    start: 1,
    levels: [
      '一 二 三 四 五 (1 to 5)',
      '人 口 手 大 小 (person, mouth, hand, big, small)',
      '六 七 八 九 十 (6 to 10)',
      '日 月 山 水 火 (sun, moon, mountain, water, fire)',
      '上 下 木 云 雨 (up, down, tree, cloud, rain)',
      '牛 羊 马 鱼 鸟 (cow, sheep, horse, fish, bird)',
      '爸 妈 花 车 书 (dad, mum, flower, car, book)',
      '红 黄 蓝 绿 白 (red, yellow, blue, green, white)',
      'Any of the forty',
      'Two characters together: 大鱼 big fish, 红花 red flower',
    ],
  },
  angklung: {
    id: 'angklung',
    title: 'Angklung',
    say: 'Angklung',
    stage: 1,
    color: '#6A8F1D',
    shade: '#4B6811',
    skill:
      'Reading Bahasa Indonesia starts with syllables: hear "bu", and shake the bamboo that says bu. Each one she gets plays the next line of a song.',
    start: 1,
    levels: [
      'b, m and s with a, i, u: ba, mi, su',
      'k, t and l with a, i, u: ka, ti, lu',
      'The same letters with e and o: be, so',
      'p, d, n and r: pa, di, no, re',
      'g, j, c, h, w and y: gi, ju, ca, ho',
      'ng and ny: nga, nyu',
      'Syllables with an ending: kan, cing, lur',
      'Any of them, with sound-alikes side by side: ba, da, pa',
    ],
  },
  satay: {
    id: 'satay',
    title: 'Fruit Satay',
    say: 'Fruit satay',
    stage: 1,
    color: '#D9480F',
    shade: '#A63508',
    skill:
      'Building Bahasa Indonesia words from their syllables: an animal asks for "bola", and she threads bo and la on the stick. This is how children here learn to read and spell.',
    start: 1,
    levels: [
      'Two syllables, with the word to copy: ba-ju, bo-la',
      'Two syllables by ear',
      'Three and four syllables: se-pe-da, ka-ca-ma-ta',
      'Syllables with an ending: i-kan, ku-cing, pin-tu',
      'Words with ng and ny: bu-nga, mo-nyet',
      'Longer words: be-ru-ang, je-ra-pah',
      'Any word, from its picture alone',
    ],
  },
  treasure: {
    id: 'treasure',
    title: 'Treasure Map',
    say: 'Treasure map',
    stage: 1,
    color: '#0E8A7D',
    shade: '#08655B',
    skill:
      'Reading Bahasa Indonesia without hearing it: the scroll names a thing, and she sails to its island. Later two words, and "di atas" or "di bawah".',
    start: 1,
    levels: [
      'Words of two open syllables: baju, bola, buku',
      'Three and four syllables: sepeda, matahari',
      'Words with endings: ikan, kucing, pintu',
      'ng and ny, and longer words: bunga, beruang',
      'Any word, beside others that look like it',
      'Two words: dua kucing, bunga merah, ikan besar',
      'Where it is: topi di atas buku, bola di bawah kado',
    ],
  },
  party: {
    id: 'party',
    title: 'Party Time',
    say: 'Party time',
    stage: 1,
    color: '#C2417C',
    shade: '#942B5B',
    skill:
      'Picture graphs: friends say what they would like to eat, she puts each vote on the graph, and then reads it to find out what the party gets.',
    primary: 'Making and reading picture graphs: the most, the fewest, how many more and how many fewer.',
    start: 1,
    levels: [
      'Three foods: which has the most or the fewest, and how many like one?',
      'Up to 10 friends: which food do 3 friends like?',
      'Four foods, and the friends do not show what they want: listen, or read the word',
      'How many more friends like apples than pears?',
      'A graph on its side: how many more, how many fewer',
      'A star for each friend, up to 18 friends: two foods together, more and fewer',
    ],
  },
  peekaboo: {
    id: 'peekaboo',
    title: 'Peekaboo',
    say: 'Peekaboo',
    stage: 1,
    color: '#7B52C7',
    shade: '#593795',
    skill:
      'Story sums: animals hop into a hat, some hop out again, and she works out from the story how many are hiding. Then they pop up to be counted.',
    primary: 'Word problems in one step: altogether, how many are left, how many more came, more than and fewer than.',
    start: 1,
    levels: [
      'Some come, up to 5: 3 rabbits, then 2 more',
      'Some go away, up to 5: how many are left?',
      'They come or they go, up to 10',
      'Two kinds together: how many altogether?',
      'Is it add or take away? She chooses + or − first',
      'How many more came? How many went away?',
      'More than and fewer than: the dog has 2 more than the cat',
      'Every kind of story, up to 20',
    ],
  },
  tracing: {
    id: 'tracing',
    title: 'Trace & Write',
    say: 'Trace and write',
    stage: 1,
    color: '#FF8E3C',
    shade: '#DE6C1B',
    skill: 'Pencil control and letter formation: lines and shapes first, then numbers, letters and their own name.',
    start: 1,
    levels: ['Choose lines, numbers, capital letters, small letters, Chinese characters or their name'],
  },
  pop: {
    id: 'pop',
    title: 'Bubble Pop',
    say: 'Bubble pop',
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
  hop: {
    id: 'hop',
    title: 'Frog Hop',
    say: 'Frog hop',
    stage: 2,
    color: '#1F9D63',
    shade: '#147A4A',
    skill: 'Number patterns: counting on and back in ones, twos, fives and tens, by hopping a frog across a pond.',
    primary: 'Number patterns and counting to 100; counting in twos, fives and tens.',
    start: 1,
    levels: [
      'Count on in ones, up to 20',
      'Count back in ones, from 20',
      'Count on in twos',
      'Count on in tens, to 100',
      'Count on in fives',
      'Count on in ones past each ten, to 100',
      'Count back in twos and in tens',
      'Ten more each time, from any number (7, 17, 27...)',
    ],
  },
  sumpop: {
    id: 'sumpop',
    title: 'Sum Pop',
    say: 'Sum pop',
    stage: 2,
    color: '#7C5CFC',
    shade: '#5B3FD6',
    skill: 'Quick adding and taking away in the head: popping every sum that makes the number asked for.',
    primary: 'Addition and subtraction within 20; adding and taking away tens.',
    start: 1,
    levels: [
      'Adding sums that make a number up to 5',
      'Adding sums that make 6 to 10',
      'Taking-away sums, within 10',
      'Adding and taking away, within 10',
      'Adding sums that make 11 to 20',
      'Taking-away sums, within 20',
      'Adding and taking away tens (30 + 20)',
    ],
  },
  words: {
    id: 'words',
    title: 'Word Train',
    say: 'Word train',
    stage: 2,
    color: '#F08A24',
    shade: '#C96A0C',
    skill:
      'Spelling short words by their sounds: each letter goes in its own wagon, in order. Then sounds that take two letters, and the common words that are not written as they sound.',
    start: 1,
    levels: [
      'Three-letter words, with the letters to copy',
      'Three-letter words',
      'Three-letter words, with two letters that do not belong',
      'Four-letter words',
      'Four-letter words, with two letters that do not belong',
      'Five-letter words',
      'Five-letter words, with two letters that do not belong',
      'A wagon for each sound, some with two letters: sh-i-p, m-oo-n',
      'The same in longer words: t-r-ai-n, c-l-ou-d',
      'Words that are not written as they sound, in a sentence: the, was, said. New ones are shown first',
      'More of those, and longer: they, come, some, who',
    ],
  },
  shop: {
    id: 'shop',
    title: 'Star Shop',
    say: 'Star shop',
    stage: 2,
    color: '#E5484D',
    shade: '#BD2F35',
    skill:
      'Paying an exact price with coins worth 1, 5, 10 and more: the same thinking as tens and ones, and as money.',
    primary: 'Tens and ones; counting money; adding by counting on in tens and fives.',
    start: 1,
    levels: [
      'Prices 5 to 9, with a 5 coin and 1 coins',
      'Prices 10 to 19, with a 10 coin and 1 coins',
      'Prices 10 to 20, with 10, 5 and 1 coins',
      'Prices 20 to 50, with 10 and 1 coins',
      'Prices 15 to 60, with 20, 10, 5 and 1 coins',
      'Prices 30 to 100, with 50, 20, 10, 5 and 1 coins',
    ],
  },
  share: {
    id: 'share',
    title: 'Fair Shares',
    say: 'Fair shares',
    stage: 2,
    color: '#E0558F',
    shade: '#B93A70',
    skill: 'Sharing equally and making equal groups: the ideas behind dividing and multiplying.',
    primary: 'Multiplication as equal groups; division as sharing equally.',
    start: 1,
    levels: [
      'Share between 2 friends',
      'Share between 3 friends',
      'Share between 2, 3 or 4 friends, up to 20 things',
      'Equal groups: give each friend the same number',
      'A mix of sharing and equal groups',
    ],
  },
  clock: {
    id: 'clock',
    title: 'Tick Tock',
    say: 'Tick tock',
    stage: 2,
    color: '#2B8FD9',
    shade: '#1B6FB0',
    skill: 'Telling the time: setting the hands of a clock to the time asked for.',
    primary: 'Telling the time to the half hour, then to five minutes; one hour and half an hour later.',
    start: 1,
    levels: [
      "Something o'clock",
      'Half past',
      'Quarter past and quarter to',
      'Any five minutes (twenty past, ten to)',
      'One hour later, or half an hour later',
    ],
  },
}

export const MAX_LEVEL: Record<GameId, number> = Object.fromEntries(
  GAME_IDS.map((id) => [id, GAMES[id].levels.length]),
) as Record<GameId, number>

export const START_LEVEL: Record<GameId, number> = Object.fromEntries(
  GAME_IDS.map((id) => [id, GAMES[id].start]),
) as Record<GameId, number>

/** The games for each stage, in order: how the grown-ups' area lists them. */
export const STAGES: GameId[][] = [1, 2].map((stage) => GAME_IDS.filter((id) => GAMES[id].stage === stage))

/** What a grown-up would call each stage. */
export const STAGE_NAMES = ['Kindergarten', 'The year after (Primary 1)']

/** Never locked: there is nothing to win first before painting. */
export const ALWAYS_OPEN: readonly GameId[] = ['paint']

/** The games that open one after another, in order. */
export const PATH: GameId[] = GAME_IDS.filter((id) => !ALWAYS_OPEN.includes(id))

/**
 * The home screen shows a few games at a time, so there is never much to
 * take in: five from the path on each page, and painting on every page.
 */
export const HOME_PAGE_SIZE = 5
export const HOME_PAGES: GameId[][] = Array.from({ length: Math.ceil(PATH.length / HOME_PAGE_SIZE) }, (_, page) => [
  ...PATH.slice(page * HOME_PAGE_SIZE, (page + 1) * HOME_PAGE_SIZE),
  ...ALWAYS_OPEN,
])

/** Questions in one round of a quiz game. Short enough for a four-year-old's attention. */
export const ROUND_LENGTH = 6
