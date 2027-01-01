/** What is remembered of the bookshelf: the page each book was left at, who reads, and which books she was among. */
import type { Row } from '../books/book'
import { BOOKS } from '../books/shelf'

type How = 'listen' | 'self'
export type Shelf = { how: Record<Row, How>; row: Row; marks: Record<string, number> }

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
    row: kept.row === 'first' ? 'first' : 'stories',
    marks: Object.fromEntries(marks),
  }
}
