/** In what order the pages of a little book lie on the sheets of paper. */
import type { Book, Page } from '../books/book'
import { BOOKS } from '../books/shelf'

/** So many small pages are on one sheet. */
export const LEAVES = 4
/** What she adds to a book herself, where a sheet has room left. */
const BY_HER = ['next', 'best', 'words'] as const
export type Leaf = Page | 'cover' | 'end' | (typeof BY_HER)[number]

/** The cover, the story and the end. When there is room left she draws how it goes on, and what she likes best. */
export function bookLeaves(book: Book): Leaf[] {
  const leaves: Leaf[] = ['cover', ...book.pages, 'end']
  const empty = (LEAVES - (leaves.length % LEAVES)) % LEAVES
  leaves.splice(-1, 0, ...BY_HER.slice(0, empty))
  return leaves
}
export const sheetsOf = (id: string): number => bookLeaves(BOOKS.find((book) => book.id === id)!).length / LEAVES

/** The books that she reads herself, in the order they stand on the shelf. */
export const LITTLE_BOOKS: readonly Book[] = BOOKS.filter(({ row }) => row === 'first')
