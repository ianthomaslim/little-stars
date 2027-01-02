/** The books on the shelf, in the order they stand there. */
import { bookOf, type Book } from './book'
import { BAHASA_READERS } from './first/bahasa'
import { LONGER_READERS, MAGIC_READERS } from './first/longer'
import { MANDARIN_READERS } from './first/mandarin'
import { PAIR_READERS } from './first/pairs'
import { FIRST_READERS } from './first/readers'
import { BEARS } from './stories/bears'
import { BUTTERFLY } from './stories/butterfly'
import { CROW } from './stories/crow'
import { DUCKLING } from './stories/duckling'
import { FRIEND } from './stories/friend'
import { GINGER } from './stories/ginger'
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
import { PEARS } from './stories/pears'
import { PIGS } from './stories/pigs'
import { SCHOOL } from './stories/school'
import { TIMUN } from './stories/timunmas'
import { TOWN } from './stories/townmouse'
import { TURNIP } from './stories/turnip'
import { WOLF } from './stories/wolfboy'
import { RAIN } from './stories/rain'
import { SEMUT } from './stories/semut'
import { KEDOU } from './stories/kedou'
import { PASAR } from './stories/pasar'
import { DIAOYU } from './stories/diaoyu'
import { LIGHTS } from './stories/lights'
import { LOMBA } from './stories/lomba'
import { TOOTH } from './stories/tooth'
import { STONESOUP } from './stories/stonesoup'
import { JACK } from './stories/jack'
import { DAXIANG } from './stories/daxiang'
import { BAWANG } from './stories/bawang'

export const BOOKS: readonly Book[] = [
  FRIEND,
  SCHOOL,
  TOOTH,
  HARE,
  TURNIP,
  LION,
  HEN,
  BEARS,
  PIGS,
  GOATS,
  GINGER,
  STONESOUP,
  JACK,
  DUCKLING,
  CROW,
  BUTTERFLY,
  RAIN,
  TOWN,
  LIGHTS,
  WOLF,
  NIAN,
  MOON,
  NIGHT,
  KANCIL,
  SEMUT,
  TIMUN,
  BAWANG,
  PASAR,
  LOMBA,
  LEBARAN,
  LUOBO,
  PEARS,
  DAXIANG,
  KEDOU,
  DIAOYU,
  ...FIRST_READERS,
  ...LONGER_READERS,
  ...PAIR_READERS,
  ...MAGIC_READERS,
  ...BAHASA_READERS,
  ...MANDARIN_READERS,
].map(bookOf)
export const BOOK_IDS = BOOKS.map(({ id }) => id)
