/**
 * How a sentence is found among the recordings. Most of what the games say
 * is recorded whole. The rest is put together from recorded pieces, cut from
 * whole sentences: "The cookie costs" + "8." A piece is known by its words
 * and by how it ends, because a word sounds different in the middle of a
 * sentence and at the end of one.
 */
import { NUMBER_WORDS } from '../data/letters'

/** What follows a piece: more words ('o', open), a comma, the end of a sentence, or a question mark. */
export type End = 'o' | 'c' | 'f' | 'q'
export type Clause = { words: string[]; end: End; /** Quiet after it, in milliseconds. */ rest: number }

const REST = { ',': 130, ';': 200, ':': 230, '.': 330, '!': 330, '?': 380 } as const
const DIGITS = new Map(NUMBER_WORDS.map((word, n) => [word, String(n)]))

/** Times are written in numbers and said in words: "8:25" is "8 25", "8:05" is "8 oh 5" and "8:00" is "8 o'clock". */
export const aloud = (text: string): string =>
  text.replace(/\b(\d{1,2}):(\d)(\d)\b/g, (_, hour: string, ten: string, one: string) =>
    ten + one === '00' ? `${hour} o'clock` : `${hour} ${ten === '0' ? 'oh ' : ten}${one}`,
  )

/** "Yes! Three red apples, please." → [Yes!] [3 red apples,] [please.] */
export function clausesOf(text: string): Clause[] {
  const out: Clause[] = []
  for (const [, words, marks] of aloud(text)
    .replace(/[“”"]/g, '')
    .matchAll(/([^,;:.!?]+)([,;:.!?]*)/g)) {
    const list = words.split(/\s+/).filter((word) => /[\p{L}\d]/u.test(word))
    if (list.length === 0) continue
    const mark = (marks.match(/[!?.]/)?.[0] ?? marks[0] ?? '.') as keyof typeof REST
    const end = mark === '?' ? 'q' : mark === '.' || mark === '!' ? 'f' : 'c'
    out.push({ words: list, end, rest: REST[mark] })
  }
  return out
}

/** Numbers are the same whether written "three" or "3". */
export const pieceName = (words: readonly string[]): string =>
  words.map((word) => DIGITS.get(word) ?? DIGITS.get(word.toLowerCase()) ?? word).join(' ')

/** How far a piece that ends differently is from the one wanted. */
const INSTEAD: Record<End, [End, number][]> = {
  f: [
    ['f', 0],
    ['c', 0.4],
    ['q', 0.6],
  ],
  q: [
    ['q', 0],
    ['f', 0.4],
    ['c', 0.6],
  ],
  c: [
    ['c', 0],
    ['f', 0.3],
    ['q', 0.8],
  ],
  o: [
    ['o', 0],
    ['c', 0.7],
    ['f', 0.9],
  ],
}
const LONGEST = 16

/** The other way to write the first word: "The lion" for "the lion". Not for a single letter, which is a letter's name. */
function turned(name: string): string | null {
  const first = name[0]
  if (!/[a-z]/i.test(first) || !/^[a-z']/i.test(name[1] ?? '')) return null
  return (first === first.toLowerCase() ? first.toUpperCase() : first.toLowerCase()) + name.slice(1)
}

/** The recording for these words with this ending, or the nearest to it, and how good a match it is (0 is best). */
function nearest(words: readonly string[], end: End, has: (id: string) => boolean): [string, number] | null {
  const name = pieceName(words)
  const other = turned(name)
  for (const [form, cost] of INSTEAD[end]) {
    if (has(`${name}|${form}`)) return [`${name}|${form}`, cost]
    if (other && has(`${other}|${form}`)) return [`${other}|${form}`, cost + 0.2]
  }
  return null
}

export type Step = { id: string; /** Quiet after it; 0 runs on into the next. */ rest: number }

/** The fewest pieces that say the text, or null when some of it was never recorded. */
export function piecesFor(text: string, has: (id: string) => boolean): Step[] | null {
  const steps: Step[] = []
  const clauses = clausesOf(text)
  if (clauses.length === 0) return null
  for (const { words, end, rest } of clauses) {
    const n = words.length
    const best: ({ cost: number; from: number; id: string } | null)[] = Array.from({ length: n + 1 }, () => null)
    best[0] = { cost: 0, from: 0, id: '' }
    for (let to = 1; to <= n; to++) {
      for (let from = Math.max(0, to - LONGEST); from < to; from++) {
        const before = best[from]
        if (!before) continue
        const found = nearest(words.slice(from, to), to === n ? end : 'o', has)
        if (!found) continue
        const cost = before.cost + 1 + found[1]
        const known = best[to]
        if (!known || cost < known.cost) best[to] = { cost, from, id: found[0] }
      }
    }
    if (!best[n]) return null
    const mine: Step[] = []
    for (let at = n; at > 0; at = best[at]!.from) mine.unshift({ id: best[at]!.id, rest: at === n ? rest : 0 })
    steps.push(...mine)
  }
  steps[steps.length - 1].rest = 0
  return steps
}
