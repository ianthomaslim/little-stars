/** What she can colour in: one closed line each, in a field of 100 by 100, and the lines that are drawn on top. */
import type { Outline } from '../../games/sheet'

export const SHAPES: Record<Outline, { fill: string; lines?: string }> = {
  star: { fill: 'M50 6L63 36L95 39L71 61L78 93L50 76L22 93L29 61L5 39L37 36Z' },
  heart: {
    fill: 'M50 90C18 66 6 50 6 32C6 16 18 8 29 8C39 8 46 14 50 22C54 14 61 8 71 8C82 8 94 16 94 32C94 50 82 66 50 90Z',
  },
  balloon: {
    fill: 'M50 4C72 4 84 20 84 39C84 58 68 74 54 79L59 86H41L46 79C32 74 16 58 16 39C16 20 28 4 50 4Z',
    lines: 'M50 86Q44 92 50 98M30 30Q33 20 42 16',
  },
  fish: {
    fill: 'M6 50C18 24 46 18 68 40L94 22Q86 50 94 78L68 60C46 82 18 76 6 50Z',
    lines: 'M34 32Q42 50 34 68M52 42q6 8 0 16',
  },
  house: { fill: 'M50 8L94 46H84V92H16V46H6Z', lines: 'M16 46H84M41 92V64H59V92M26 54h12v12H26ZM62 54h12v12H62Z' },
  hat: {
    fill: 'M28 66L32 22Q50 10 68 22L72 66Q94 68 96 78Q72 92 50 92T4 78Q6 68 28 66Z',
    lines: 'M28 66Q50 76 72 66M29.5 52Q50 62 70.5 52',
  },
  cup: {
    fill: 'M12 18H72V34H80Q94 34 94 50T78 68H71Q68 88 56 90H28Q12 86 12 60Z',
    lines: 'M72 34V44M72 44H78Q84 44 84 50T76 58H72M12 30H72',
  },
  boat: {
    fill: 'M46 6L84 62H94Q88 88 72 92H28Q12 88 6 62H46Z',
    lines: 'M46 6V62M6 62H94M18 76H82',
  },
}
