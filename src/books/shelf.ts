/** The books on the shelf, in the order they stand there. */
import { bookOf, type Book } from './book'
import { BAHASA_READERS } from './first/bahasa'
import { LONGER_READERS, MAGIC_READERS } from './first/longer'
import { MANDARIN_READERS } from './first/mandarin'
import { PAIR_READERS } from './first/pairs'
import { FIRST_READERS } from './first/readers'
import { BEARS } from './stories/bears'
import { FRIEND } from './stories/friend'
import { GOATS } from './stories/goats'
import { HARE } from './stories/hare'
import { HEN } from './stories/hen'
import { KANCIL } from './stories/kancil'
import { LEBARAN } from './stories/lebaran'
import { LION } from './stories/lion'
import { LUOBO } from './stories/luobo'
import { MOON } from './stories/moon'
import { NIAN } from './stories/nian'
import { NIGHT } from './stories/night'
import { PIGS } from './stories/pigs'
import { SCHOOL } from './stories/school'
import { TURNIP } from './stories/turnip'

export const BOOKS: readonly Book[] = [
  FRIEND,
  SCHOOL,
  HARE,
  TURNIP,
  LION,
  HEN,
  BEARS,
  PIGS,
  GOATS,
  NIAN,
  MOON,
  NIGHT,
  KANCIL,
  LEBARAN,
  LUOBO,
  ...FIRST_READERS,
  ...LONGER_READERS,
  ...PAIR_READERS,
  ...MAGIC_READERS,
  ...BAHASA_READERS,
  ...MANDARIN_READERS,
].map(bookOf)
export const BOOK_IDS = BOOKS.map(({ id }) => id)
