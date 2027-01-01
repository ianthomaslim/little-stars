import { emojiName } from '../data/emoji'
import { timeWords } from './clock'
import type { Visual } from './types'

/** What a screen reader says for a visual. */
export function describe(visual: Visual): string {
  switch (visual.kind) {
    case 'glyph':
      return visual.text
    case 'emoji':
      return emojiName(visual.id)
    case 'shape':
      return `${visual.color} ${visual.shape}`
    case 'solid':
      return `${visual.color} ${visual.solid}`
    case 'clock':
      return `a clock: ${timeWords(visual.minutes)}`
    case 'sized':
      return `${visual.scale >= 1 ? 'big' : visual.scale > 0.6 ? 'medium' : 'small'} ${describe(visual.item)}`
    case 'group':
      return `${visual.count} × ${describe(visual.item)}`
    case 'drawing':
      return visual.name
  }
}
