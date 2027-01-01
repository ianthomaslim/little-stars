/** The makers of the games whose English is spoken aloud. The ones in Bahasa and Chinese have recordings of their own. */
import { GAMES, QUIZ_GAME_IDS, type GameId } from '../data/games'
import { everythingSaid as brushSays } from '../games/brush'
import { makeClockRound } from '../games/clock'
import { makeDrumRound } from '../games/drums'
import { makeOrders } from '../games/feed'
import { makeHopRound } from '../games/hop'
import { makeRound } from '../games/index'
import { buildDeck } from '../games/memory'
import { makeParty } from '../games/party'
import { makeStories } from '../games/peekaboo'
import { makePopRound, makeSumRound } from '../games/pop'
import { makePicnics } from '../games/share'
import { makeSales } from '../games/shop'
import { makeWordRound } from '../games/words'
import {
  bagSays,
  bridgeSays,
  detectiveSays,
  fogSays,
  friendsSays,
  gardenSays,
  hideSays,
  labSays,
  mazeSays,
  molesSays,
  pizzaSays,
  puppetsSay,
  safariSays,
  raceSays,
  juiceSays,
  snackSays,
  paradeSays,
  seesawSays,
  sleepySays,
  saysSays,
  topsySays,
  twinsSays,
  postSays,
  warungSays,
  vanSays,
  squaresSays,
  storySays,
  townSays,
} from './play'
import { evenly } from '../lib/adapt'
import type { Rng } from '../lib/random'

/** Parts of a round that are shown, or used to tell things apart, and never said. */
export const NOT_SPOKEN = new Set([
  'text',
  'key',
  'itemKey',
  'topic',
  'kind',
  'id',
  'into',
  'more',
  'away',
  'at',
  'all',
  'verb',
  'digital',
  'shape',
  'color',
  'colour',
  'item',
  'food',
  'foods',
  'friends',
  'who',
  'picture',
  'prize',
  'guests',
  'by',
  'scene',
  'pile',
  'face',
  'way',
  'tiles',
  'sign',
  'label',
  'word',
  'counters',
  'missing',
  'op',
  'items',
  'mood',
  'game',
  'pinyin',
  'means',
  'guide',
  'make',
  'as',
  'customer',
  'pair',
  'with',
  'sentence',
  'pieces',
  'sounds',
  // What the question games draw.
  'name',
  'fill',
  'side',
  'lay',
  'texts',
  'letters',
])

type Maker = { game: GameId; levels: number; make: (level: number, rng: Rng) => unknown }
const maker = (game: GameId, make: Maker['make']): Maker => ({ game, levels: GAMES[game].levels.length, make })

export const ALL_GAMES_SPOKEN: Maker[] = [
  ...QUIZ_GAME_IDS.map((game) =>
    maker(game, (level, rng) => makeRound(game, level, { rng, voice: true, weight: evenly })),
  ),
  maker('pop', (level, rng) => makePopRound(level, rng, true, evenly)),
  maker('sumpop', (level, rng) => makeSumRound(level, rng, evenly)),
  maker('feed', (level, rng) => makeOrders(level, rng, evenly)),
  maker('party', (level, rng) => makeParty(level, rng, evenly)),
  maker('peekaboo', (level, rng) => makeStories(level, rng, evenly)),
  maker('hop', (level, rng) => makeHopRound(level, rng, evenly)),
  maker('words', (level, rng) => makeWordRound(level, rng, true, evenly)),
  maker('shop', (level, rng) => makeSales(level, rng, evenly)),
  maker('share', (level, rng) => makePicnics(level, rng, evenly)),
  maker('clock', (level, rng) => makeClockRound(level, rng, evenly)),
  maker('pizza', pizzaSays),
  maker('sleepy', sleepySays),
  maker('van', vanSays),
  maker('says', saysSays),
  maker('topsy', topsySays),
  maker('post', postSays),
  maker('warung', warungSays),
  maker('drums', (level, rng) => makeDrumRound(level, rng, evenly)),
  maker('fog', fogSays),
  maker('maze', mazeSays),
  maker('moles', molesSays),
  maker('puppets', puppetsSay),
  maker('bridge', bridgeSays),
  maker('brush', brushSays),
  maker('town', townSays),
  maker('squares', squaresSays),
  maker('bag', bagSays),
  maker('safari', safariSays),
  maker('seesaw', seesawSays),
  maker('race', raceSays),
  maker('juice', juiceSays),
  maker('snacks', snackSays),
  maker('parade', paradeSays),
  maker('hide', hideSays),
  maker('lab', labSays),
  maker('detective', detectiveSays),
  maker('twins', twinsSays),
  maker('friends', friendsSays),
  maker('ladybird', gardenSays),
  maker('story', storySays),
  maker('memory', (level, rng) => buildDeck(level, rng, evenly)),
]
