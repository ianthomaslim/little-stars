import { SUKU, wordWith, written } from '../data/bahasa'
import { BY_HANZI, WORDS, gloss } from '../data/chinese'
import { CATEGORY_BY_ID, withArticle, type CategoryId } from '../data/emoji'
import { numberWord } from '../data/letters'
import { SHAKY, shakiness } from './adapt'
import type { ItemStat } from './store'

const SORTING: Record<string, string> = {
  picture: 'Spotting the different picture',
  alike: 'Telling look-alike pictures apart',
  colour: 'Odd one out by colour',
  shape: 'Odd one out by shape',
  number: 'Odd one out by number',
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

const TWO_WORDS: Record<string, string> = {
  count: 'Reading how many in Bahasa (dua kucing)',
  colour: 'Reading a colour in Bahasa (bunga merah)',
  size: 'Reading big and small in Bahasa (ikan besar)',
  place: 'Reading di atas and di bawah (topi di atas buku)',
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
  'back-past-ten': 'Counting back past a ten (41, 40, 39)',
  'tens-from-any': 'Counting in tens from any number (13, 23, 33)',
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
    case 'nword':
      return `Reading the word "${numberWord(Number(value))}"`
    case 'tens':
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
    case 'inpic':
      return `Counting the ${value}s in a picture`
    case 'join':
      return `Two shapes that make ${withArticle(value)}`
    case 'sides':
      return value === '0' ? 'Shapes with no corners' : `Shapes with ${value} sides`
    case 'sound':
      return `Words starting with ${value}`
    case 'says':
      return `The sound of ${value}`
    case 'after':
      return `The alphabet: what comes after ${value}`
    case 'vowel':
      return `The letter in the middle of a word: ${value}`
    case 'rhyme':
      return `Rhymes: words that end with -${value}`
    case 'first':
      return `Hearing ${value === 'k' ? 'c or k' : value} at the start of a word`
    case 'last':
      return `Hearing ${value === 'k' ? 'c or k' : value} at the end of a word`
    case 'blend':
      return `Putting sounds together: ${value}`
    case 'read':
      return `Reading: ${value}`
    case 'word':
      return `Spelling: ${value}`
    case 'zh': {
      const word = WORDS.find((w) => w.hanzi === value)
      return `Chinese word: ${word ? gloss(word) : value}`
    }
    case 'zi':
      return `Chinese character: ${value in BY_HANZI ? gloss(BY_HANZI[value]) : value}`
    case 'zhtwo':
      return value === 'count' ? 'Chinese: how many (三只猫, three cats)' : 'Chinese: colours of things (红色的花)'
    case 'zitwo':
      return value === 'size' ? 'Reading 大 and 小 with a second character' : 'Reading a colour with a second character'
    case 'suku': {
      // Two syllables can look the same: se as in sepeda, and se as in sendok.
      const example = SUKU.includes(value) ? wordWith(value) : undefined
      return `Bahasa syllable: ${written(value)}${example ? ` (as in ${example.written})` : ''}`
    }
    case 'kata':
      return `Bahasa word: ${value}`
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
    case 'blank':
      return MISSING[value] ?? key
    case 'three':
      return value === 'ten'
        ? 'Adding three numbers by making 10 (6 + 4 + 3)'
        : 'Adding three small numbers (2 + 3 + 4)'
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
    case 'blocks':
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
