/** What is remembered of the bookshelf: the page each book was left at, who reads, and which books she was among. */
import type { Book, Row } from '../books/book'
import { BOOKS } from '../books/shelf'

type How = 'listen' | 'self'
/** The boards of the shelf: stories to be read to her, books she reads herself, and those in her other languages. */
export const BOARDS = ['stories', 'first', 'id', 'zh'] as const
export type Board = (typeof BOARDS)[number]
export const boardOf = ({ row, lang }: Book): Board => (lang === 'en' ? row : lang)
export type Shelf = { how: Record<Row, How>; row: Board; marks: Record<string, number> }

export function cleanShelf(raw: unknown): Shelf {
  const kept = (raw ?? {}) as Partial<Shelf>
  const marks = BOOKS.flatMap(({ id, pages }): [string, number][] => {
    const page = Object(kept.marks)[id]
    return Number.isInteger(page) && page > 0 && page <= pages.length ? [[id, page]] : []
  })
  const how = Object(kept.how)
  return {
    // Stories are read to her, and the first readers are for reading by herself, until she says otherwise.
    how: { stories: how.stories === 'self' ? 'self' : 'listen', first: how.first === 'listen' ? 'listen' : 'self' },
    row: BOARDS.find((board) => board === kept.row) ?? 'stories',
    marks: Object.fromEntries(marks),
  }
}
