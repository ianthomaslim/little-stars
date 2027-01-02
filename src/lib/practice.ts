import { KATA_BY_ID, SUKU, wordWith, written } from '../data/bahasa'
import { BY_HANZI, COMPOUNDS, PAIRS, SIBLINGS, WORDS, gloss } from '../data/chinese'
import { CATEGORY_BY_ID, emojiName, withArticle, type CategoryId } from '../data/emoji'
import { topicLabel } from '../data/lab'
import { numberWord } from '../data/letters'
import { clueLabel } from '../data/nature'
import { RHYMES, TWO_WAYS } from '../data/sounds'
import { PLACES, type Place } from '../games/says'
import { PAIRS as OPPOSITES, type Pair } from '../games/topsy'
import { postLabel } from '../games/post'
import { juiceLabel } from '../games/juice'
import { filmLabel } from '../games/film'
import { cubeLabel } from '../games/castle'
import { roadLabel } from '../games/road'
import { tourLabel } from '../games/tour'
import { wheelLabel } from '../games/wheel'
import { eggsLabel } from '../games/eggs'
import { firefliesLabel } from '../games/fireflies'
import { lunchLabel } from '../games/lunch'
import { binsLabel } from '../games/bins'
import { photosLabel } from '../games/photos'
import { sheetLabel } from '../games/sheet'
import { helpLabel } from '../games/helpers'
import { mixLabel } from '../games/mixer'
import { snackLabel } from '../games/snacks'
import { campLabel } from '../games/camp'
import { paradeLabel } from '../games/parade'
import { raceLabel } from '../games/race'
import { toneLabel } from '../games/tones'
import { tvLabel } from '../games/tv'
import { twinsLabel } from '../games/twins'
import {
  ARAH,
  HARTA_PULAU,
  PULAU,
  pulauOf,
  WARGA,
  type Arah,
  type HartaId,
  type Muatan,
  type PulauId,
  type WargaId,
} from '../data/nusantara'
import { aboutGood, written as rupiah, type GoodId } from '../data/warung'
import { SHAKY, shakiness } from './adapt'
import type { ItemStat } from './store'

const SORTING: Record<string, string> = {
  picture: 'Spotting the different picture',
  alike: 'Telling look-alike pictures apart',
  colour: 'Odd one out by colour',
  shape: 'Odd one out by shape',
  number: 'Odd one out by number',
}

const CHINESE: Record<string, string> = {
  count: 'Chinese: how many (三只猫, three cats)',
  colour: 'Chinese: colours of things (红色的花, a red flower)',
  place: 'Chinese: where it is (猫在里面, the cat is inside)',
  doing: 'Chinese: who does what (猫吃鱼, the cat eats fish)',
}

const SHOPPING: Record<string, string> = {
  two: 'Chinese: asking for two things, 我要苹果和香蕉 (apples and bananas)',
  size: 'Chinese: big and small things, 大西瓜 and 小西瓜',
  not: 'Chinese: not this, but that, 我不要鱼，我要鸡蛋',
}

const POSITIONS: Record<string, string> = {
  in: 'Where it is: in',
  on: 'Where it is: on',
  under: 'Where it is: under',
  behind: 'Where it is: behind',
  front: 'Where it is: in front of',
  next: 'Where it is: next to',
  between: 'Where it is: between',
  above: 'Where it is: above',
  below: 'Where it is: below',
  size: 'Where it is: in the big one or the small one',
  colour: 'Where it is: under the red one or the blue one',
  left: 'Where it is: on the left',
  right: 'Where it is: on the right',
  top: 'Where it is: on the top shelf',
  middle: 'Where it is: on the middle shelf',
  bottom: 'Where it is: on the bottom shelf',
  first: 'In a row: the first one from the left',
  second: 'In a row: the second one from the left',
  third: 'In a row: the third one from the left',
  last: 'In a row: the last one from the left',
  three: 'Three things to put away, heard once',
  read: 'Reading where somebody is (The dog is in the box)',
  'tell-in': 'Saying where it is: in',
  'tell-on': 'Saying where it is: on',
  'tell-under': 'Saying where it is: under',
  'tell-behind': 'Saying where it is: behind',
  'tell-front': 'Saying where it is: in front of',
  'tell-next': 'Saying where it is: next to',
}

const MAZES: Record<string, string> = {
  path: 'Mazes: following a winding path with one finger',
  forks: 'Mazes: finding the way where there is a choice',
  collect: 'Mazes: picking things up on the way',
  word: 'Mazes: the letters of a word in order',
  count: 'Mazes: numbers in order',
  plan: 'Mazes: planning a longer way',
  night: 'Mazes: finding the way in the dark',
}

const CLUES: Record<string, string> = {
  one: 'Detective: finding the one that a clue fits',
  two: 'Detective: several clues, one after the other',
  not: 'Detective: clues with not (It does not have a hat)',
  place: 'Detective: who sits next to, between, left or right',
  or: 'Detective: clues with or and and (It is green or yellow)',
  number: 'Detective: numbers that are bigger, smaller or just after',
  prints: 'Detective: which foot fits the footprint',
  ask: 'Detective: asking good questions and ruling out',
}

const BELONGING: Record<string, string> = {
  'for:draw': 'things to draw and paint with',
  'for:light': 'things that give light',
  'for:music': 'things to make music with',
  'for:feet': 'things to wear on your feet',
  'for:play': 'things to play with',
  'for:eat': 'things to eat',
  'for:warm': 'things to keep you warm',
  'lives:farm': 'animals that live on a farm',
  'lives:wild': 'animals that live in the wild',
  'lives:sea': 'animals that live in the sea',
  'lives:cold': 'animals that live in ice and snow',
  'lives:air': 'things that fly',
  'lives:water': 'things that go on the water',
  'lives:road': 'things that go on the road',
  'lives:sky': 'things in the sky',
}

const FRIENDSHIP: Record<string, string> = {
  why: 'Why somebody feels like that',
  words: 'What to say: please, thank you, sorry',
  help: 'Helping somebody',
  turns: 'Sharing and taking turns',
  school: 'What we do at school',
  calm: 'Calming down',
  new: 'Making friends with somebody new',
  fair: 'What is fair to both',
}

const TWO_WORDS: Record<string, string> = {
  count: 'Reading how many in Bahasa (dua kucing)',
  colour: 'Reading a colour in Bahasa (bunga merah)',
  size: 'Reading big and small in Bahasa (ikan besar)',
  place: 'Reading di atas and di bawah (topi di atas buku)',
}

const QUESTIONS: Record<string, string> = {
  letak: 'Apakah bola ada di dalam kotak?',
  kalimat: 'Apakah kucing makan ikan?',
  jumlah: 'Apakah ada tiga bebek?',
  warna: 'Apakah mobil ini merah?',
  tahu: 'Apakah sapi bisa terbang?',
}

const KALIMAT: Record<string, string> = {
  makan: 'Kucing makan ikan.',
  naik: 'Ayah naik sepeda.',
  main: 'Adik bermain bola.',
  pakai: 'Kakek membaca buku.',
}

const STORIES: Record<string, string> = {
  more: 'Story sums: some more come',
  less: 'Story sums: some go away, how many are left?',
  both: 'Story sums: two kinds altogether',
  came: 'Story sums: how many more came?',
  went: 'Story sums: how many went away?',
  morethan: 'Story sums: 2 more than someone else',
  fewerthan: 'Story sums: 2 fewer than someone else',
  three: 'Story sums: three kinds altogether',
  inout: 'Story sums: some come, then some go away',
  outin: 'Story sums: some go away, then some come',
  firstin: 'Story sums: how many at first, before more came?',
  firstout: 'Story sums: how many at first, before some went away?',
}

const GRAPHS: Record<string, string> = {
  most: 'Picture graphs: which has the most?',
  fewest: 'Picture graphs: which has the fewest?',
  count: 'Picture graphs: how many like one thing?',
  which: 'Picture graphs: which one has 4?',
  total: 'Picture graphs: how many altogether?',
  more: 'Picture graphs: how many more?',
  fewer: 'Picture graphs: how many fewer?',
  both: 'Picture graphs: two things together',
  said: 'Picture graphs: making one from what is said',
  table: 'Picture graphs: making one from a table',
}

const COUNTING: Record<string, string> = {
  '1': 'Counting on in ones',
  '-1': 'Counting back in ones',
  '2': 'Counting on in twos',
  '-2': 'Counting back in twos',
  '5': 'Counting on in fives',
  '10': 'Counting on in tens',
  '-10': 'Counting back in tens',
  'past-ten': 'Counting on past a ten (39, 40, 41)',
  'tens-from-any': 'Counting in tens from any number (13, 23, 33)',
  'odd-twos': 'Counting on in twos from an odd number (7, 9, 11)',
  'back-past-ten': 'Counting back past a ten (31, 30, 29)',
  '-5': 'Counting back in fives',
  'tens-back-from-any': 'Counting back in tens from any number (97, 87, 77)',
  hundred: 'Counting on past a hundred (99, 100, 101)',
  'hundred-ten': 'Counting on past a hundred and ten (109, 110, 111)',
  'hundred-fives': 'Counting in fives past a hundred',
  'hundred-tens': 'Counting in tens past a hundred',
}

const STEPS: Record<string, string> = {
  '10': '10 more than a number (34, 44)',
  '-10': '10 less than a number (34, 24)',
  '1': '1 more than a number, to 100 (39, 40)',
  '-1': '1 less than a number, to 100 (40, 39)',
}

const MISSING: Record<string, string> = {
  second: 'The missing number in 4 + ? = 9',
  first: 'The missing number in ? + 5 = 9',
  taken: 'The missing number in 9 − ? = 5',
  start: 'The missing number in ? − 4 = 5',
}

const BIG_SUMS: Record<string, string> = {
  '+ones': 'Adding ones to a two-digit number (23 + 4)',
  '-ones': 'Taking ones away from a two-digit number (37 − 5)',
  '+tens': 'Adding tens to a two-digit number (34 + 20)',
  '-tens': 'Taking tens away from a two-digit number (56 − 30)',
}

function clockLabel(minutes: number): string {
  if (minutes === 0) return "Clock: o'clock"
  if (minutes === 15) return 'Clock: quarter past'
  if (minutes === 30) return 'Clock: half past'
  if (minutes === 45) return 'Clock: quarter to'
  return minutes < 30 ? `Clock: ${minutes} past` : `Clock: ${60 - minutes} to`
}

const LENGTHS: Record<string, string> = {
  fit: 'Length: finding what fits, by eye',
  longest: 'Length: the longest',
  shortest: 'Length: the shortest',
  blocks: 'Length: counting blocks',
  count: 'Length: how many blocks long',
  ruler: 'Reading a ruler to 10 cm',
  ruler20: 'Reading a ruler to 20 cm',
  from: 'Measuring from another number than 0',
  three: 'Three lengths together, to 20 cm',
}

const BOOKS: Record<string, string> = {
  who: 'A story: who did it',
  what: 'A story: what it was',
  where: 'A story: where it happened',
  feel: 'A story: how somebody felt',
  why: 'A story: why it happened',
  next: 'A story: guessing what comes next',
  order: 'A story: what came first, and what came next',
}

const PLANNING: Record<string, string> = {
  plan: 'Planning a few steps ahead',
  stones: 'Planning a way around something',
  leaf: 'Planning: first this, then that',
  words: 'Reading left, right, up and down',
  fix: 'Finding the mistake in a plan',
  times: 'Planning with numbers of steps',
  long: 'Planning a long way',
  leaves: 'Planning a way past two things',
}

const PACKING: Record<string, string> = {
  '2': 'Listening: two things to remember',
  '3': 'Listening: three things to remember',
  '4': 'Listening: four things to remember',
  count: 'Listening: how many of each',
  not: 'Listening: everything but one',
  order: 'Listening: first, then, last',
  before: 'Listening: before',
  after: 'Listening: after',
}

const MASS: Record<string, string> = {
  heavier: 'Weight: which is heavier',
  lighter: 'Weight: which is lighter',
  size: 'Weight: big is not always heavy',
  guess: 'Weight: guessing which is heavier',
  guesslight: 'Weight: guessing which is lighter',
  blocks: 'Weight: weighing with blocks',
  heaviest: 'Weight: the heaviest of three',
  lightest: 'Weight: the lightest of three',
  middle: 'Weight: the one in the middle',
  more: 'Weight: how many blocks heavier',
}

const SQUARES: Record<string, string> = {
  row: 'Picture squares: who is missing in a row',
  three: 'Picture squares: three by three',
  four: 'Picture squares: four by four',
  column: 'Picture squares: looking up and down a column',
  blocks: 'Picture squares: rows, columns and blocks',
  numbers: 'Picture squares: with the numbers 1 to 4',
  both: 'Picture squares: two things at once, who and which hat',
  cross: 'Picture squares: row and column together',
  six: 'Picture squares: six by six',
}

const SENTENCES: Record<string, string> = {
  who: 'Sentences: who it is about',
  one: 'Sentences: one frog',
  more: 'Sentences: two frogs, with an s',
  order4: 'Putting four words in order',
  order6: 'Putting six words in order',
}

/** Turns a tracking key such as "l:b" into words a parent can read. */
export function itemLabel(key: string): string {
  const [kind, value] = key.split(':')
  switch (kind) {
    case 'L':
      return `Capital ${value}`
    case 'l':
      return `Small ${value}`
    case 'n':
      return `Number ${value}`
    case 'sticks':
      return `Tens and ones: numbers from ${value} to ${Number(value) + 9}`
    case 'step':
      return STEPS[value] ?? key
    case 'c':
      return `Colour: ${value}`
    case 's':
      return `Shape: ${value}`
    case 'turned':
      return `The same shape turned round: ${value}`
    case 'thing':
      return `Things that are ${withArticle(value)}`
    case 'solid':
      return `Solid shapes: ${value}`
    case 'like':
      return `Things shaped like ${withArticle(value)}`
    case 'inpic':
      return `Counting the ${value}s in a picture`
    case 'join':
      return `Two shapes that make ${withArticle(value)}`
    case 'sides':
      return value === '0' ? 'Shapes with no corners' : `Shapes with ${value} sides`
    case 'sound':
      return `Words starting with ${value}`
    case 'says':
      return /^[A-Z]$/.test(value)
        ? `The capital letter ${value}, by its sound`
        : `The sound of ${value.replace('_', '-')}`
    case 'ways':
      return `Ways to write one sound: ${(TWO_WAYS.find(([first]) => first === value) ?? [value]).join(', ').replace('_', '-')}`
    case 'after':
      return `The alphabet: what comes after ${value}`
    case 'vowel':
      return `The letter in the middle of a word: ${value}`
    case 'first':
      return `Hearing ${value === 'k' ? 'c or k' : value} at the start of a word`
    case 'last':
      return `Hearing ${value === 'k' ? 'c or k' : value} at the end of a word`
    case 'rhyme': {
      const [one, two] = RHYMES[value] ?? []
      return one ? `Rhymes: ${emojiName(one)} and ${emojiName(two)}` : `Rhymes: words that end with -${value}`
    }
    case 'middle':
      return `Hearing ${value} in the middle of a word`
    case 'two':
      return `Hearing ${value} at the start of a word`
    case 'parts':
      return `Counting the ${value} sounds of a word`
    case 'blend':
      return `Putting sounds together: ${value}`
    case 'read':
      return `Reading: ${value}`
    case 'read2':
      return value === 'size' ? 'Reading two words: big dog' : 'Reading two words: red bus'
    case 'word':
      return `Spelling: ${value}`
    case 'sleepy': {
      const [kind, what] = value.split('-')
      return kind === 'sleeps' || kind === 'after'
        ? `Counting ${what} days on`
        : kind === 'year' || kind === 'month'
          ? `Months: ${what}`
          : kind === 'date'
            ? `Finding a date (${{ small: '1 to 12', teen: '13 to 19', big: '20 to 28' }[what] ?? what})`
            : kind === 'later'
              ? 'One week later on a calendar'
              : kind === 'column'
                ? 'Which day of the week a date is'
                : `Days: ${what}`
    }
    case 'twins':
      return twinsLabel(value)
    case 'post':
      return postLabel(value)
    case 'pulau': {
      const [kind, what] = value.split('-')
      const about = (one: string) =>
        one in WARGA ? WARGA[one as WargaId].means : (HARTA_PULAU[one as HartaId]?.means ?? one)
      const island = (id: string) => PULAU[id as PulauId]?.name ?? id
      switch (kind) {
        case 'rumah':
          return `Islands: where ${about(what)} lives`
        case 'bentuk':
          return `Islands: the shape of ${island(what)}`
        case 'harta':
        case 'asal':
          return `Islands: where ${about(what)} ${kind === 'harta' ? 'is from, by ear' : 'is from, remembered'}`
        case 'dua':
          return `Islands: two stops, and the second one is ${island(what)}`
        case 'arah':
          return `Compass: ${what} (${ARAH[what as Arah]?.means ?? what})`
        case 'baca':
          return `Islands, read: ${island(pulauOf(what as Muatan))}`
        default:
          return `Islands: ${island(value)}`
      }
    }
    case 'warung': {
      const [kind, what, price] = value.split('-')
      switch (kind) {
        case 'find':
          return `Rupiah: the note of ${rupiah(Number(what))}`
        case 'one':
          return `Rupiah: paying ${rupiah(Number(what))} with one note`
        case 'compare':
          return `Rupiah: which is ${{ cheaper: 'cheaper', dearer: 'dearer', cheapest: 'the cheapest', dearest: 'the dearest' }[what]}`
        case 'two':
          return `Rupiah: ${rupiah(Number(what))} with two notes`
        case 'purse':
          return `Rupiah: paying ${rupiah(Number(what))} out of a full purse`
        case 'coins':
          return `Rupiah: paying ${rupiah(Number(what))} with coins`
        case 'both':
          return `Rupiah: ${what
            .split('+')
            .map((n) => rupiah(Number(n) * 1000))
            .join(' and ')} together`
        case 'enough':
          return `Rupiah: is the money enough, when it is ${{ over: 'more', same: 'just right', short: 'a little less', far: 'much less' }[what]}`
        case 'change':
          return `Rupiah: change from ${rupiah(Number(what) * 1000)} for ${rupiah(Number(price) * 1000)}`
        default:
          return `Shopping list, read: ${aboutGood(what as GoodId).kata}`
      }
    }
    case 'topsy': {
      const [kind, what] = value.split('-')
      if (kind === 'day') return 'Opposites: the other one than was said'
      const pair = OPPOSITES[what as Pair]?.words.join(' and ')
      return { word: `Opposites, written: ${pair}`, read: `Opposites, read: ${pair}` }[kind] ?? `Opposites: ${pair}`
    }
    case 'listen': {
      const [kind, what] = value.split('-')
      const listening: Record<string, string> = {
        one: `Listening for a colour and a thing: ${what}`,
        size: `Listening for big and small: ${what}`,
        two: 'Listening: two things in the right order',
        where: `Listening for where it is: ${PLACES[what as Place]}`,
        says: 'Waiting for the words "Twinkle says"',
        not: 'Listening for the word not',
        put: `Putting something ${PLACES[what as Place]}`,
        three: 'Listening: three things in the right order',
        before: `Listening for what comes first: ${what === 'after' ? 'after' : 'before'}`,
        if: 'Listening to a sentence with if',
      }
      return listening[kind]
    }
    case 'van': {
      const [kind, what] = value.split('-')
      const graph: Record<string, string> = {
        build: 'Putting things into a picture graph',
        most: `Picture graph: the ${what}`,
        count: `Picture graph: how many (${what})`,
        find: `Picture graph: which one has ${what}`,
        more: `Picture graph: ${what} more`,
        total: 'Picture graph: how many altogether',
        tally: `Reading tally marks: ${what}`,
        mark: `Drawing tally marks: ${what}`,
        pairs: `One picture means two: ${what}`,
        bars: `Bar graph: ${{ count: 'how many', more: 'how many more', most: 'the most' }[what] ?? 'the fewest'}`,
      }
      return graph[kind]
    }
    case 'pizza': {
      const [kind, what] = value.split('-')
      const amount = { 1: 'one quarter', 2: 'one half', 3: 'three quarters', 4: 'the whole' }[what] ?? what
      return kind === 'fair'
        ? `Cutting into ${what} equal pieces`
        : kind === 'share'
          ? `${what === '2' ? 'Half' : 'A quarter'} of a number`
          : kind === 'left'
            ? `Reading how much is left: ${amount}`
            : `Pizza: ${amount} of it`
    }
    case 'beat':
      return (
        {
          copy: 'Drumming back what she hears',
          'copy-hush': 'Drumming back a rhythm with a quiet beat',
          hear: 'Hearing which footprints belong to a rhythm',
          'hear-hush': 'Hearing where the quiet beat is',
          read: 'Drumming from the footprints',
          'read-hush': 'Drumming from the footprints, with quiet beats',
        }[value] ?? key
      )
    case 'write':
      return /\d/.test(value)
        ? `Writing the number ${value} by herself`
        : value.length > 1
          ? `Writing the word ${value}`
          : `Writing the ${/[A-Z]/.test(value) ? 'capital' : 'letter'} ${value} by herself`
    case 'tricky':
      return `The word "${value}"`
    case 'len':
      return LENGTHS[value] ?? key
    case 'book':
      return BOOKS[value] ?? key
    case 'way':
      return PLANNING[value] ?? `Which way: ${value}`
    case 'nature':
      return clueLabel(value) ?? key
    case 'feel':
      return `How somebody feels: ${value}`
    case 'friend':
      return FRIENDSHIP[value] ?? key
    case 'maze':
      return MAZES[value] ?? key
    case 'lab':
      return topicLabel(value) ?? key
    case 'bag':
      return PACKING[value] ?? key
    case 'mass':
      return MASS[value] ?? key
    case 'squares':
      return SQUARES[value] ?? key
    case 'level':
      return value === 'both' ? 'A balance: 5 + 3 = 6 + ?' : `A balance: the same as ${value} on the other side`
    case 'week':
      return `Days of the week: ${value}`
    case 'sen':
      return SENTENCES[value] ?? `Sentences: the word "${value}"`
    case 'zh': {
      const word = [...WORDS, ...SIBLINGS].find((w) => w.hanzi === value)
      return `Chinese word: ${word ? gloss(word) : value}`
    }
    case 'zhtone':
      return toneLabel(value) ?? key
    case 'race':
      return raceLabel(value) ?? key
    case 'juice':
      return juiceLabel(value) ?? key
    case 'film':
      return filmLabel(value) ?? key
    case 'help':
      return helpLabel(value) ?? key
    case 'mark':
      return sheetLabel(value) ?? key
    case 'bins':
      return binsLabel(value) ?? key
    case 'photos':
      return photosLabel(value) ?? key
    case 'eggs':
      return eggsLabel(value) ?? key
    case 'lunch':
      return lunchLabel(value) ?? key
    case 'fireflies':
      return firefliesLabel(value) ?? key
    case 'wheel':
      return wheelLabel(value) ?? key
    case 'tour':
      return tourLabel(value) ?? key
    case 'road':
      return roadLabel(value) ?? key
    case 'cube':
      return cubeLabel(value) ?? key
    case 'mix':
      return mixLabel(value) ?? key
    case 'snacks':
      return snackLabel(value) ?? key
    case 'camp':
      return campLabel(value) ?? key
    case 'parade':
      return paradeLabel(value) ?? key
    case 'zhtv':
      return tvLabel(value) ?? key
    case 'zi':
      if (value in BY_HANZI) return `Chinese character: ${gloss(BY_HANZI[value])}`
      return `Reading in Chinese: ${COMPOUNDS.some((w) => w.hanzi === value) ? gloss(COMPOUNDS.find((w) => w.hanzi === value)!) : value}`
    case 'brush': {
      const word = BY_HANZI[value] ?? [...PAIRS, ...COMPOUNDS].find((w) => w.hanzi === value)
      return `Writing in Chinese: ${word ? gloss(word) : value}`
    }
    case 'zhtwo':
      return CHINESE[value] ?? key
    case 'zhbuy':
      return SHOPPING[value] ?? key
    case 'zitwo':
      return value === 'size' ? 'Reading 大 and 小 with a second character' : 'Reading a colour with a second character'
    case 'suku': {
      // Two syllables can look the same: se as in sepeda, and se as in sendok.
      const example = SUKU.includes(value) ? wordWith(value) : undefined
      return `Bahasa syllable: ${written(value)}${example ? ` (as in ${example.written})` : ''}`
    }
    case 'kata':
      return `Bahasa word: ${KATA_BY_ID[value]?.written ?? value}`
    case 'kalimat':
      return KALIMAT[value] ? `Reading a sentence: ${KALIMAT[value]}` : key
    case 'teka':
      return `Reading a riddle of two sentences: ${value}`
    case 'tanya':
      return QUESTIONS[value] ? `Reading a question: ${QUESTIONS[value]}` : key
    case 'susun':
      return KALIMAT[value] ? `Putting a sentence in order: ${KALIMAT[value]}` : key
    case 'kata2':
      return TWO_WORDS[value] ?? key
    case 'story':
      return STORIES[value] ?? key
    case 'graph':
      return GRAPHS[value] ?? key
    case 'family':
      return value === 'add' ? 'Fact families: 3 + 4 = 7, so 4 + 3 = 7' : 'Fact families: 3 + 4 = 7, so 7 − 4 = 3'
    case 'bond':
      return `Number bonds of ${value}`
    case 'add':
      return value.replace('+', ' + ')
    case 'take':
      return value.replace('-', ' − ')
    case 'double':
      return `Doubles and nearly doubles that make ${value}`
    case 'three':
      if (value === 'ten') return 'Adding three numbers by making 10 (6 + 4 + 3)'
      if (value === 'small') return 'Adding three small numbers (2 + 3 + 4)'
      return `Three numbers that make ${value}`
    case 'missing':
      return `The missing number ${value} (? + 2 = ${Number(value) + 2})`
    case 'num':
      return `Hearing and reading ${value}`
    case 'blocks':
      return `Tens and ones: ${value}`
    case 'numword':
      return `Reading the word ${numberWord(Number(value))}`
    case 'between':
      return value === '20'
        ? 'The number between, to 20'
        : value === 'ten'
          ? 'The number between, past a ten (39, 40, 41)'
          : 'The number between, to 100'
    case 'kinds':
      return 'Counting out three kinds of food at once'
    case 'twice':
      return `Double ${value}`
    case 'rest':
      return `Two kinds that make ${value}: 3 of one, and the rest?`
    case 'tens':
      return `Counting out ${value} in tens and ones`
    case 'tenmore':
      return value === 'more' ? '10 more than a number' : '10 less than a number'
    case 'blank':
      return MISSING[value] ?? key
    case 'big':
      return BIG_SUMS[value] ?? key
    case 'make':
      return `Sums that make ${value}`
    case 'place':
      return `Places in a line: ${value}`
    case 'size':
      return `Sizes: ${value}`
    case 'amount':
      return `Amounts: ${value}`
    case 'number':
      return `Numbers: ${value}`
    case 'number100':
      return `Numbers to 100: ${value}`
    case 'length':
      return `Lengths: ${value} of three`
    case 'height':
      return `Heights: ${value} of three`
    case 'than':
      return value === 'between' ? 'Numbers to 100: between two numbers' : `Numbers to 100: ${value} than a number`
    case 'sign':
      return value === 'same' ? 'The sign =' : `The sign ${value === 'more' ? '>' : '<'}`
    case 'fits':
      return `Finding a number for the sign ${value === 'more' ? '>' : '<'}`
    case 'measure':
      return `Measuring in blocks: ${value}`
    case 'pattern':
      return `Patterns like ${value.split('').join(' ')}`
    case 'grow':
      return value === '2'
        ? 'Groups that grow by two'
        : value === '1'
          ? 'Groups that grow by one'
          : 'Groups that shrink by one'
    case 'turns':
      return `Arrows that turn to the ${value}`
    case 'grid2':
      return `Boxes in two rows: shape and ${value}`
    case 'grid3':
      return `Boxes in three rows: shape and ${value === 'count' ? 'how many' : value}`
    case 'sort':
      return SORTING[value] ?? key
    case 'kind':
      return `What belongs together: ${CATEGORY_BY_ID[value as CategoryId]?.noun ?? value}`
    case 'for':
    case 'lives':
      return BELONGING[key] ? `Odd one out: ${BELONGING[key]}` : key
    case 'shows':
      return `Different ways to show ${value}`
    case 'pos':
      return POSITIONS[value] ?? key
    case 'hop':
      return COUNTING[value] ?? key
    case 'clue':
      return CLUES[value] ?? key
    case 'pay':
      return `Paying ${value} with coins`
    case 'both':
      return `Paying for two things: ${value.replace('+', ' + ')}`
    case 'coins':
      return `Counting coins: ${value}`
    case 'enough':
      return `What ${value} is enough to buy`
    case 'change':
      return `Change from 10 when it costs ${value}`
    case 'share':
      return `Sharing ${value.replace('/', ' between ')}`
    case 'friends':
      return `How many friends can have ${value.split('/')[1]} each, out of ${value.split('/')[0]}`
    case 'times':
      return value.replace('x', ' × ')
    case 'groups':
      return `${value.replace('x', ' groups of ')}`
    case 'clock':
      return clockLabel(Number(value))
    case 'before':
      return value === '60' ? 'Clock: one hour before' : 'Clock: half an hour before'
    case 'digital':
      return `Clock in numbers: 7:${value.padStart(2, '0')}`
    case 'day':
      return value === 'am' ? 'Clock: in the morning (a.m.)' : 'Clock: afternoon and evening (p.m.)'
    case 'long':
      return value === '30' ? 'How long: half an hour' : value === '60' ? 'How long: one hour' : 'How long: two hours'
    case 'later':
      return value === '60' ? 'Clock: one hour later' : 'Clock: half an hour later'
    default:
      return key
  }
}

export type PracticeItem = { key: string; label: string; missed: number; seen: number }

/** What is shaky at the moment and was met more than once, shakiest first. One slip alone is not worth a grown-up's time. */
export function needsPractice(items: Record<string, ItemStat>): PracticeItem[] {
  return Object.entries(items)
    .filter(([, s]) => s.seen >= 2 && shakiness(s) >= SHAKY)
    .sort(([, a], [, b]) => shakiness(b) - shakiness(a) || b.missed - a.missed)
    .slice(0, 12)
    .map(([key, s]) => ({ key, label: itemLabel(key), missed: s.missed, seen: s.seen }))
}
