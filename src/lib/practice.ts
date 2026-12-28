import { KATA_BY_ID, SUKU, wordWith, written } from '../data/bahasa'
import { BY_HANZI, COMPOUNDS, WORDS, gloss } from '../data/chinese'
import { CATEGORY_BY_ID, emojiName, type CategoryId } from '../data/emoji'
import { RHYMES, TWO_WAYS } from '../data/sounds'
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

const TWO_WORDS: Record<string, string> = {
  count: 'Reading how many in Bahasa (dua kucing)',
  colour: 'Reading a colour in Bahasa (bunga merah)',
  size: 'Reading big and small in Bahasa (ikan besar)',
  place: 'Reading di atas and di bawah (topi di atas buku)',
}

const QUESTIONS: Record<string, string> = {
  letak: 'Apakah bola di dalam kotak?',
  kalimat: 'Apakah kucing makan ikan?',
  jumlah: 'Apakah ada tiga bebek?',
  warna: 'Apakah mobil ini merah?',
  tahu: 'Apakah ikan bisa terbang?',
}

const SENTENCES: Record<string, string> = {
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
}

function clockLabel(minutes: number): string {
  if (minutes === 0) return "Clock: o'clock"
  if (minutes === 15) return 'Clock: quarter past'
  if (minutes === 30) return 'Clock: half past'
  if (minutes === 45) return 'Clock: quarter to'
  return minutes < 30 ? `Clock: ${minutes} past` : `Clock: ${60 - minutes} to`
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
    case 'c':
      return `Colour: ${value}`
    case 's':
      return `Shape: ${value}`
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
    case 'first':
      return `Hearing ${value === 'k' ? 'c or k' : value} at the start of a word`
    case 'last':
      return `Hearing ${value === 'k' ? 'c or k' : value} at the end of a word`
    case 'rhyme': {
      const [one, two] = RHYMES[value] ?? []
      return one ? `Rhymes: ${emojiName(one)} and ${emojiName(two)}` : key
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
    case 'zh': {
      const word = WORDS.find((w) => w.hanzi === value)
      return `Chinese word: ${word ? gloss(word) : value}`
    }
    case 'zi':
      if (value in BY_HANZI) return `Chinese character: ${gloss(BY_HANZI[value])}`
      return `Reading in Chinese: ${COMPOUNDS.some((w) => w.hanzi === value) ? gloss(COMPOUNDS.find((w) => w.hanzi === value)!) : value}`
    case 'zhtwo':
      return CHINESE[value] ?? key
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
      return SENTENCES[value] ? `Reading a sentence: ${SENTENCES[value]}` : key
    case 'teka':
      return `Reading a riddle of two sentences: ${value}`
    case 'tanya':
      return QUESTIONS[value] ? `Reading a question: ${QUESTIONS[value]}` : key
    case 'susun':
      return SENTENCES[value] ? `Putting a sentence in order: ${SENTENCES[value]}` : key
    case 'kata2':
      return TWO_WORDS[value] ?? key
    case 'story':
      return STORIES[value] ?? key
    case 'graph':
      return GRAPHS[value] ?? key
    case 'bond':
      return `Number bonds of ${value}`
    case 'add':
      return value.replace('+', ' + ')
    case 'take':
      return value.replace('-', ' − ')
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
    case 'pattern':
      return `Patterns like ${value.split('').join(' ')}`
    case 'sort':
      return SORTING[value] ?? key
    case 'kind':
      return `What belongs together: ${CATEGORY_BY_ID[value as CategoryId]?.noun ?? value}`
    case 'hop':
      return COUNTING[value] ?? key
    case 'pay':
      return `Paying ${value} with coins`
    case 'share':
      return `Sharing ${value.replace('/', ' between ')}`
    case 'groups':
      return `${value.replace('x', ' groups of ')}`
    case 'clock':
      return clockLabel(Number(value))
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
