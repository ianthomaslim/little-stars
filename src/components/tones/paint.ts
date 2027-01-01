/** What the birds are painted with, and their marks. */
import type { Tone } from '../../data/tones'

type Paint = { body: string; dark: string; belly: string }
export const PAINT: Record<Tone | 0, Paint> = {
  0: { body: '#FFFFFF', dark: '#B9C4DA', belly: '#F3F6FC' },
  1: { body: '#FFC83A', dark: '#DB9308', belly: '#FFF0C2' },
  2: { body: '#5CC56C', dark: '#2F9144', belly: '#DDF6DC' },
  3: { body: '#4E9DF2', dark: '#2569BE', belly: '#D9ECFF' },
  4: { body: '#F46A63', dark: '#C23A36', belly: '#FFE0DC' },
}
export const colourOf = (tone: Tone | 0): string => PAINT[tone].dark
export const brightOf = (tone: Tone | 0): string => PAINT[tone].body

/** The mark over a letter, 30 wide and around 0. */
export const MARK: Record<Tone, string> = {
  1: 'M-15 0H15',
  2: 'M-12 8L12 -8',
  3: 'M-14 -7L0 8L14 -7',
  4: 'M-12 -8L12 8',
}
