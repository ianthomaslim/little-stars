/** The books on the shelf, in the order they stand there. */
import { bookOf, type Book } from './book'
import { LONGER_READERS } from './first/longer'
import { FIRST_READERS } from './first/readers'
import { BEARS } from './stories/bears'
import { FRIEND } from './stories/friend'
import { HARE } from './stories/hare'
import { HEN } from './stories/hen'
import { KANCIL } from './stories/kancil'
import { LION } from './stories/lion'
import { LUOBO } from './stories/luobo'
import { MOON } from './stories/moon'
import { NIAN } from './stories/nian'
import { NIGHT } from './stories/night'
import { PIGS } from './stories/pigs'
import { TURNIP } from './stories/turnip'

export const BOOKS: readonly Book[] = [
  FRIEND,
  HARE,
  TURNIP,
  LION,
  HEN,
  BEARS,
  PIGS,
  NIAN,
  MOON,
  NIGHT,
  KANCIL,
  LUOBO,
  ...FIRST_READERS,
  ...LONGER_READERS,
].map(bookOf)
export const BOOK_IDS = BOOKS.map(({ id }) => id)
