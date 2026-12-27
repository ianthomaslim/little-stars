import type { ItemStat } from './store'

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
    case 'sound':
      return `Words starting with ${value}`
    case 'bond':
      return `Number bonds of ${value}`
    default:
      return key
  }
}

export type PracticeItem = { key: string; label: string; missed: number; seen: number }

/** Items seen at least twice and missed on the first try 40% of the time or more, worst first. */
export function needsPractice(items: Record<string, ItemStat>): PracticeItem[] {
  return Object.entries(items)
    .filter(([, s]) => s.seen >= 2 && s.missed / s.seen >= 0.4)
    .sort(([, a], [, b]) => b.missed / b.seen - a.missed / a.seen || b.seen - a.seen)
    .slice(0, 12)
    .map(([key, s]) => ({ key, label: itemLabel(key), ...s }))
}
