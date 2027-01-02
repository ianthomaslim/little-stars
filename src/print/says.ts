/** What is written at the top of a page to print, and what the pages are called where they are chosen. */
import { WORLDS } from '../data/mazePlaces'
import { DOLLS, type Sheet, type SheetKind } from './sheets'

export const SHEET_NAMES: Record<SheetKind, { name: string; about: string }> = {
  lines: { name: 'First lines', about: 'Waves, zigzags and loops, before the letters' },
  name: { name: 'My name', about: 'The name written large, and a frame to draw in' },
  letters: { name: 'Letters', about: 'Capital and small, four at a time' },
  numbers: { name: 'Numbers', about: 'Count, colour and write' },
  words: { name: 'English words', about: 'Six words with their pictures' },
  kata: { name: 'Kata', about: 'Words in Bahasa Indonesia' },
  hanzi: { name: 'Chinese', about: 'Characters, stroke by stroke, in squares' },
  sums: { name: 'Maths', about: 'Ten frames, number bonds and sums' },
  dots: { name: 'Dot to dot', about: 'Join them up and see what it is' },
  maze: { name: 'Maze', about: 'Find the way with a pencil' },
  colour: { name: 'Colouring', about: 'The pictures of Paint & Draw' },
  doll: { name: 'Paper doll', about: 'Cut out somebody, and clothes for them' },
  book: {
    name: 'Little book',
    about: 'A first book to read: cut along the lines, lay the pages in order, staple the left side',
  },
  greeting: { name: 'Her greeting cards', about: 'Fold it lengthways with the picture outside, and then across' },
  cards: { name: 'Picture cards', about: 'Six pairs to cut out and play with' },
}

type Says = { title: string; text: string; /** With a row of stars to colour at the end. */ stars: boolean }

/** A little book and a greeting card have no line of text on them: how to fold them stands beside their picture. */
export function saysOf(sheet: Exclude<Sheet, { kind: 'book' | 'greeting' }>): Says {
  const say = (title: string, text: string, stars = true): Says => ({ title, text, stars })
  switch (sheet.kind) {
    case 'lines':
      return say('Follow the road', 'Start at the green dot. Stay on the road.')
    case 'name':
      return say('My name', 'Go over the dots, then write it alone.')
    case 'letters':
      return say('Letters', 'Start at the green dot. Then write some alone.')
    case 'numbers':
      return say('Numbers', 'Count and colour. Then write the number.')
    case 'words':
      return say('Words', 'Read the word. Go over it, then write it alone.')
    case 'kata':
      return say('Menulis kata', 'Baca, tebalkan, lalu tulis sendiri.')
    case 'hanzi':
      return say('Chinese characters', 'One stroke after the other, as in the small row.')
    case 'sums':
      return say('Numbers at work', 'Write each answer in the yellow box.')
    case 'dots':
      return say(
        'Dot to dot',
        sheet.puzzle.text.replace(/\.*$/, sheet.puzzle.text.endsWith('...') ? ' and so on.' : '.'),
      )
    case 'maze':
      return say('Find the way', `${WORLDS[sheet.task.world].want}`)
    case 'colour':
      return say(
        'Colour me',
        sheet.labels === null
          ? 'In any colours you like.'
          : /[+−]/.test(sheet.labels.join(''))
            ? 'Work out the sum, and find its pencil.'
            : 'Each number has its own pencil.',
      )
    case 'doll':
      return say(
        `Dress the ${DOLLS[sheet.who].label.toLowerCase()}`,
        'Cut them out. Fold back the tabs. Use tape where there is no tab.',
        false,
      )
    case 'cards':
      return say('Find the pairs', 'Cut them out. Mix them up. Turn over two at a time.', false)
  }
}
