/** Greeting Cards: how the words are broken into rows and how large they can be, and the measures of the open card. */
import { createContext } from 'react'
import { emojiUrl } from '../data/emoji'
import { FACES, PAPERS, type PaperId, type Person } from './cards'
import { COLOURS } from './dressup'
import type { Tongue } from './tongues'

/** On paper the patterns have other names than on the screen, which is hidden while it is printed. */
export const PaperNames = createContext('greet')

/** Writing in the colour of the paper: on white paper in pink. */
export const inkOf = (paper: PaperId): string =>
  ({ white: '#d6477f', yellow: '#c9761a', brown: '#875634' })[PAPERS[paper].colour as string] ??
  COLOURS[PAPERS[paper].colour][1]

export const faceUrl = (who: Person): string => emojiUrl(FACES[who])

/** How high each layer is, and how far in front of the fold it stands. */
export const LAYERS = [
  { high: 68, out: 15 },
  { high: 50, out: 48 },
  { high: 26, out: 82 },
] as const

/** About how wide a text is, where a row is as high as 1. */
export const wideOf = (text: string, tongue: Tongue): number =>
  tongue === 'zh'
    ? [...text].length * 1.02
    : [...text].reduce((sum, l) => sum + (/[A-ZmwMW]/.test(l) ? 0.74 : /[ilj.,!']/.test(l) ? 0.3 : 0.53), 0)

/** In as few rows as will do, all of them about as long. In Mandarin a row may end after every character but a mark. */
export function rowsOf(text: string, tongue: Tongue, wide: number): string[] {
  const parts = tongue === 'zh' ? (text.match(/.[，。！？：]?/gu) ?? [text]) : text.split(' ')
  const glue = tongue === 'zh' ? '' : ' '
  for (let many = 1; many < parts.length; many++) {
    // The narrowest that this number of rows can be.
    let best: string[] | null = null
    const tryOut = (from: number, rows: string[]) => {
      if (rows.length === many - 1) {
        const all = [...rows, parts.slice(from).join(glue)]
        const widest = Math.max(...all.map((row) => wideOf(row, tongue)))
        if (!best || widest < Math.max(...best.map((row) => wideOf(row, tongue)))) best = all
        return
      }
      for (let to = from + 1; to < parts.length; to++) tryOut(to, [...rows, parts.slice(from, to).join(glue)])
    }
    tryOut(0, [])
    if (best && Math.max(...(best as string[]).map((row) => wideOf(row, tongue))) <= wide) return best
  }
  return parts
}

/** A line of the letter with its rows, and where they stand. */
export type Row = { text: string; line: number; x: number; y: number; size: number; end: 'start' | 'middle' | 'end' }
type Want = { text: string; size: number; end: Row['end']; air: number }

/** The letter in a space that is `high`: everything smaller by the same measure until it fits. The last number is where it ends. */
export function layLetter(
  lines: readonly { text: string; title?: boolean; last?: boolean }[],
  tongue: Tongue,
  { wide, left, top, high }: { wide: number; left: number; top: number; high: number },
): { rows: Row[]; low: number } {
  for (let scale = 1.5; ; scale -= 0.05) {
    const wants: Want[] = lines.map(({ text, title, last }) => ({
      text,
      size: (title ? 11 : 7.6) * scale,
      end: title ? 'middle' : last ? 'end' : 'start',
      air: title || last ? 2.4 * scale : 2 * scale,
    }))
    const rows: Row[] = []
    let y = top
    let fits = true
    wants.forEach(({ text, size, end, air }, line) => {
      y += line ? air : 0
      for (const row of rowsOf(text, tongue, wide / size)) {
        if (wideOf(row, tongue) * size > wide * 1.001) fits = false
        y += size * 1.16
        rows.push({
          text: row,
          line,
          x: left + { start: 0, middle: wide / 2, end: wide }[end],
          y: y - size * 0.24,
          size,
          end,
        })
      }
    })
    if ((fits && y - top <= high) || scale <= 0.5) return { rows, low: y }
  }
}
