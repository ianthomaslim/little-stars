/** What is said in the games where she builds and tries things: also what comes of trying the wrong one. */
import { bridgeSay, makeBridgeRound, solve, total, tryPlank, wrongPlankSay, type Bridge } from '../games/bridge'
import { makeBagRound, notThatSay, packedSay } from '../games/bag'
import {
  COUNT_ALONG,
  FINDS,
  HELLO,
  ORDER,
  PARTY,
  STILL_WAITING,
  TAP_GREEN,
  TIDIED,
  TWINKLE_LOOKS,
  countSay,
  findSay,
  listFor,
  makeHideRound,
  putSay,
  thisIs,
  wrongPut,
  wrongSeek,
  wrongTell,
  type HideTask,
} from '../games/hide'
import { SAID } from '../data/hideThings'
import { everythingSaid } from '../games/detective'
import { makeFogRound } from '../games/fog'
import { cardSay, makePizzaRound } from '../games/pizza'
import { bedtimeSay, makeSleepyRound, wrongSay } from '../games/sleepy'
import { answersOf, makeSaysRound } from '../games/says'
import { makeTopsyRound, saidOf as topsySaid } from '../games/topsy'
import { everythingSaid as everyDifference, makeTwinsRound, saidOf as twinsSaid } from '../games/twins'
import { everythingSaid as everyPost, makePostRound, saidOf as postSaid, TELLS as POST } from '../games/post'
import { makeWarungRound, saidOf as warungSaid } from '../games/warung'
import { makeVanRound, rowSay } from '../games/van'
import { WEEK } from '../data/calendar'
import { AT_NIGHT, FUNNY, WORLDS } from '../data/mazePlaces'
import {
  comeSay,
  FIREFLY_SAY,
  FRIEND_SAY,
  HAND_SAY,
  makeMazeRound,
  MISSING_SAY,
  needSay,
  PARTY_SAY,
} from '../games/maze'
import { ALL_UP, BOOP_IT, makeMolesRound, meetSay, mineSay, whySay } from '../games/moles'
import { saidOn } from '../games/friends'
import { WAYS, follow, lostSay, makeGardenRound } from '../games/ladybird'
import { DONE, makeLabRound, NEWS, saidOf, SEE_NOW } from '../games/lab'
import { makePuppetRound, wrongCardSay } from '../games/puppets'
import { ALBUM_SAY, makeSafari, ONE_MORE } from '../games/safari'
import { GENERAL as CAMP_WORDS, makeCampRound, wordsOf as campWordsOf } from '../games/camp'
import { GENERAL as PARADE_WORDS, makeParadeRound, wordsOf as paradeWordsOf } from '../games/parade'
import { GENERAL as SNACK_WORDS, makeSnackRound, wordsOf as snackWordsOf } from '../games/snacks'
import { GENERAL as FILM_WORDS, makeFilmRound, wordsOf as filmWordsOf } from '../games/film'
import { makeSheetRound, THANKS as SHEET_THANKS, wordsOf as sheetWordsOf } from '../games/sheet'
import { makeRoadRound, ROAD_THANKS, roadWordsOf } from '../games/road'
import { BINS_THANKS, binsWordsOf, makeBinsRound } from '../games/bins'
import { makePhotoRound, PHOTO_THANKS, photoWordsOf } from '../games/photos'
import { EGGS_HATCHED, EGGS_THANKS, eggsWordsOf, makeEggsRound } from '../games/eggs'
import { LUNCH_THANKS, lunchWordsOf, makeLunchRound } from '../games/lunch'
import { FIREFLY_HOME, fireflyWordsOf, makeFireflyRound } from '../games/fireflies'
import { makeWheelRound, WHEEL_THANKS, wheelWordsOf } from '../games/wheel'
import { makeTourRound, TOUR_THANKS, tourWordsOf } from '../games/tour'
import { makeCastleRound, THANKS as CASTLE_THANKS, wordsOf as castleWordsOf } from '../games/castle'
import { GENERAL as HELPER_WORDS, makeHelpersRound, wordsOf as helperWordsOf } from '../games/helpers'
import { GENERAL as MIXER_WORDS, makeMixerRound, wordsOf as mixerWordsOf } from '../games/mixer'
import { GENERAL as JUICE_WORDS, makeJuiceRound, wordsOf as juiceWordsOf } from '../games/juice'
import { GENERAL as RACE_WORDS, makeRaceRound, wordsOf as raceWordsOf } from '../games/race'
import { GENERAL as SEESAW_WORDS, makeSeesawRound, wordsOf } from '../games/seesaw'
import {
  ASLEEP,
  GOOD_NIGHT,
  MY_WINDOW,
  castOf,
  guessSay,
  helloSay,
  homeSay,
  lookSay,
  makeSquaresRound,
  missingSay,
  mustSay,
  nameSay,
  twinSay,
  whereSay,
  wholeSay,
  windowSay,
  type Shared,
} from '../games/squares'
import { lookAgainSay, makeStoryRound, NOT_YET, orderSay, titleSaid, WIND } from '../games/story'
import {
  TOWN_DONE,
  madeSay,
  makeTownRound,
  nameOf,
  showSay as townShowSay,
  turnSay,
  wrongSay as wrongShapeSay,
} from '../games/town'
import { evenly } from '../lib/adapt'
import { pick, seededRng, type Rng } from '../lib/random'

export function puppetsSay(level: number, rng: Rng): string[] {
  return makePuppetRound(level, rng, true, evenly).flatMap((show) => {
    if (show.kind === 'own') {
      const [who, act, where] = show.cards.map((cards) => pick(rng, cards).text)
      const words = [...show.words]
      for (const [i, word] of [who, act, where].entries()) words[show.gaps[i]] = word
      return [show.say, `${who}! What is it doing?`, `${act}! And where?`, `${words.join(' ')} What a show!`]
    }
    return [
      show.say,
      show.full,
      `${show.hint} ${show.full}`,
      ...show.gaps.flatMap((gap, i) =>
        show.cards[i].flatMap((card, at) =>
          at === show.right[i]
            ? [card.text.replace(/\.$/, '')]
            : [wrongCardSay(show, gap, card, false), wrongCardSay(show, gap, card, true)],
        ),
      ),
    ]
  })
}

/** The planks of one way to fill the gap, as places in the list. */
function fill(bridge: Bridge): number[] {
  const planks = solve(bridge.gap - total(bridge.laid), bridge.planks, bridge.need) ?? []
  return planks.map((plank) => bridge.planks.indexOf(plank))
}

export function bridgeSays(level: number, rng: Rng): string[] {
  return makeBridgeRound(level, rng, evenly).flatMap((bridge) => {
    const way = fill(bridge)
    const steps = way.slice(0, -1).map((at, i) => {
      const left = bridge.gap - total(bridge.laid) - total(way.slice(0, i + 1).map((one) => bridge.planks[one]))
      return `${bridge.planks[at]}. ${left} more to go.`
    })
    const wrong = bridge.planks.flatMap((_, at) =>
      /^(fits|goes)$/.test(tryPlank(bridge, [], at)) ? [] : [wrongPlankSay(bridge, [], at)],
    )
    return [bridge.say, `${bridge.say} ${bridge.hint}`, bridgeSay(bridge, way), ...steps, ...wrong]
  })
}

/** The words that are always the same, and then every sentence of a round. */
export const postSays = (level: number, rng: Rng): string[] => [
  ...Object.values(POST).flatMap((one) => (typeof one === 'string' ? [one] : Object.values(one))),
  'Which word needs a capital letter?',
  ...everyPost(),
  ...makePostRound(level, rng, evenly).flatMap(postSaid),
]

export const warungSays = (level: number, rng: Rng): string[] => makeWarungRound(level, rng, evenly).flatMap(warungSaid)

export const topsySays = (level: number, rng: Rng): string[] => makeTopsyRound(level, rng, evenly).flatMap(topsySaid)

export const saysSays = (level: number, rng: Rng): string[] =>
  makeSaysRound(level, rng, evenly).flatMap((task) => [...task.calls.map(({ say }) => say), ...answersOf(task)])

export const vanSays = (level: number, rng: Rng): string[] =>
  makeVanRound(level, rng, evenly).flatMap((task) => [
    task.say,
    task.right,
    ...(task.wrong ? [task.wrong] : []),
    ...(task.cards.length > 0 || task.kind === 'mark'
      ? []
      : task.rows.flatMap((_, i) => (i === task.answer && task.kind !== 'build' ? [] : [rowSay(task, i)]))),
  ])

export const sleepySays = (level: number, rng: Rng): string[] =>
  makeSleepyRound(level, rng, evenly).flatMap((task) => {
    const { kind, today, goal, cards, answer, page } = task
    const wrong =
      cards.length > 0
        ? cards.map((_, i) => i).filter((i) => i !== answer)
        : page && kind !== 'column'
          ? Array.from({ length: page.days }, (_, i) => i + 1).filter((i) => i !== goal)
          : WEEK.map((_, i) => i).filter((i) => i !== goal)
    return [
      ...(kind === 'wake' ? [bedtimeSay(today)] : []),
      task.say,
      task.right,
      ...cards.flatMap((card) => ('day' in card ? [`${card.day}?`] : 'month' in card ? [`${card.month}?`] : [])),
      ...wrong.map((i) => wrongSay(task, i)),
    ]
  })

export const pizzaSays = (level: number, rng: Rng): string[] =>
  makePizzaRound(level, rng, evenly).flatMap((task) => [
    task.say,
    task.right,
    ...task.cards.flatMap((_, i) => (i === task.answer ? [] : [cardSay(task, i)])),
  ])

export const fogSays = (level: number, rng: Rng): string[] =>
  makeFogRound(level, rng, rng() < 0.9, evenly).flatMap(({ say, right }) => [say, right])
export function mazeSays(level: number, rng: Rng): string[] {
  return [
    HAND_SAY,
    FIREFLY_SAY,
    PARTY_SAY,
    ...makeMazeRound(level, rng, evenly).flatMap((task) => {
      const world = WORLDS[task.world]
      return [
        task.say,
        task.done,
        ...(task.kind === 'night' ? AT_NIGHT : world.funny).map((id) => FUNNY[id].say),
        ...(task.kind === 'collect' ? ['1', '2', '3', MISSING_SAY] : []),
        ...(task.kind === 'word' ? [MISSING_SAY] : []),
        ...(task.kind === 'count' ? [...task.items.flatMap((item) => [item, needSay(item)]), MISSING_SAY] : []),
        ...(task.kind === 'friend' ? [comeSay(world), FRIEND_SAY] : []),
      ]
    }),
  ]
}

export function molesSays(level: number, rng: Rng): string[] {
  const jobs = makeMolesRound(level, rng, true, evenly).flatMap((job) => [
    job.say,
    job.right,
    job.show,
    ...job.signs.filter((_, i) => i !== job.answer).map((sign) => whySay(job, sign)),
    // Nothing is new to this child: a word she has not met yet is shown to her first.
    ...(job.kind === 'find' ? [meetSay(job.word), mineSay(job.word)] : []),
  ])
  return [...jobs, BOOP_IT, ALL_UP]
}

export function bagSays(level: number, rng: Rng): string[] {
  return [
    'The bag is ready.',
    'Off to school!',
    ...makeBagRound(level, rng, evenly).flatMap((bag) => [
      bag.say,
      bag.hint,
      ...bag.table.map((id, at) => (bag.list.includes(id) ? packedSay(id) : notThatSay(bag, [], at))),
      ...(bag.ordered ? [notThatSay(bag, [], bag.table.indexOf(bag.list[1]))] : []),
      ...(bag.kind === 'count' ? bag.table.map((_, at) => notThatSay(bag, [at], at)) : []),
    ]),
  ]
}

export function safariSays(level: number, rng: Rng): string[] {
  return [
    ONE_MORE,
    ALBUM_SAY,
    ...makeSafari(level, rng, evenly).flatMap((sight) => [sight.say, sight.hint, ...sight.facts]),
  ]
}

export function raceSays(level: number, rng: Rng): string[] {
  return [...RACE_WORDS, ...makeRaceRound(level, rng, evenly).flatMap(raceWordsOf)]
}

export function campSays(level: number, rng: Rng): string[] {
  return [...CAMP_WORDS, ...makeCampRound(level, rng, evenly).flatMap(campWordsOf)]
}

export function paradeSays(level: number, rng: Rng): string[] {
  return [...PARADE_WORDS, ...makeParadeRound(level, rng, evenly).flatMap(paradeWordsOf)]
}

export function snackSays(level: number, rng: Rng): string[] {
  return [...SNACK_WORDS, ...makeSnackRound(level, rng, evenly).flatMap(snackWordsOf)]
}

export function filmSays(level: number, rng: Rng): string[] {
  return [...FILM_WORDS, ...makeFilmRound(level, rng, evenly).flatMap(filmWordsOf)]
}

export function castleSays(level: number, rng: Rng): string[] {
  return [CASTLE_THANKS, ...makeCastleRound(level, rng, evenly).flatMap(castleWordsOf)]
}

export function helpersSay(level: number, rng: Rng): string[] {
  return [...HELPER_WORDS, ...makeHelpersRound(level, rng, evenly).flatMap(helperWordsOf)]
}

export function mixerSays(level: number, rng: Rng): string[] {
  return [...MIXER_WORDS, ...makeMixerRound(level, rng, evenly).flatMap(mixerWordsOf)]
}

export function juiceSays(level: number, rng: Rng): string[] {
  return [...JUICE_WORDS, ...makeJuiceRound(level, rng, evenly).flatMap(juiceWordsOf)]
}

export function seesawSays(level: number, rng: Rng): string[] {
  return [...SEESAW_WORDS, ...makeSeesawRound(level, rng, evenly).flatMap(wordsOf)]
}

/** All that can be said in one game of hide and seek, also what comes of looking in the wrong place. */
export function hideTaskSays(task: HideTask): string[] {
  const { stands, spots } = task
  const always = [task.say, ...stands.flatMap((stand) => (stand ? [thisIs(stand)] : []))]
  const others = (right: number) => spots.map((_, i) => i).filter((i) => i !== right)
  if (task.kind === 'put')
    return [
      ...always,
      ...task.toys.flatMap((toy, i) => [
        toy.name,
        putSay(task, i),
        ...others(toy.to).map((spot) => wrongPut(task, i, spot)),
      ]),
      ...(task.toys.length > 1 ? [TIDIED, STILL_WAITING, TAP_GREEN] : [TWINKLE_LOOKS]),
    ]
  if (task.kind === 'tell')
    return [
      ...always,
      task.done,
      ...spots.map((spot) => SAID[spot.word]),
      ...others(task.right).map((spot) => wrongTell(task, spot)),
      TAP_GREEN,
    ]
  return [
    ...always,
    ...task.help,
    task.done,
    ...(task.sign ? [task.sign] : []),
    ...others(task.right).map((spot) => wrongSeek(task, spot)),
    ...(task.help[0] === COUNT_ALONG ? ORDER.map((_, i) => countSay(i)) : []),
    ...(task.layout === 'sides' ? ['Left.', 'Right.'] : task.layout === 'shelves' ? ['Left.'] : []),
  ]
}

/** There are only so many places to hide: this many rounds, and none is missing. */
const PLENTY = 700
const hidden = new Map<number, string[]>()

/** Everything of a level at once, whatever the round. */
export function hideSays(level: number): string[] {
  let all = hidden.get(level)
  if (!all) {
    const texts = new Set(FINDS.map(findSay))
    for (let seed = 1; seed <= PLENTY; seed++) {
      const round = makeHideRound(level, seededRng(seed * 104729 + level))
      texts.add(HELLO[listFor(round[0])]).add(PARTY[listFor(round[0])]).add('1.').add('2.').add('3.')
      for (const task of round) for (const text of hideTaskSays(task)) texts.add(text)
    }
    all = [...texts]
    hidden.set(level, all)
  }
  return all
}

/** What can be said at a level whatever the round, from this many rounds of it. Found out once, and then kept. */
function fromRounds(rounds: number, make: (level: number, rng: Rng) => string[]): (level: number) => string[] {
  const kept = new Map<number, string[]>()
  return (level) => {
    let all = kept.get(level)
    if (!all) {
      const texts = Array.from({ length: rounds }, (_, i) => make(level, seededRng((i + 1) * 104729 + level)))
      all = [...new Set(texts.flat())]
      kept.set(level, all)
    }
    return all
  }
}

export const labSays = fromRounds(PLENTY, (level, rng) => [
  NEWS,
  SEE_NOW,
  DONE,
  ...makeLabRound(level, rng, evenly).flatMap(saidOf),
])

export const binsSays = fromRounds(900, (level, rng) => [
  BINS_THANKS,
  ...makeBinsRound(level, rng, evenly).flatMap(binsWordsOf),
])

export const photosSays = fromRounds(900, (level, rng) => [
  PHOTO_THANKS,
  ...makePhotoRound(level, rng, evenly).flatMap(photoWordsOf),
])

export const eggsSays = fromRounds(900, (level, rng) => [
  EGGS_THANKS,
  EGGS_HATCHED,
  ...makeEggsRound(level, rng, evenly).flatMap(eggsWordsOf),
])

export const lunchSays = fromRounds(1500, (level, rng) => [
  LUNCH_THANKS,
  ...makeLunchRound(level, rng, evenly).flatMap(lunchWordsOf),
])

export const firefliesSay = fromRounds(900, (level, rng) => [
  FIREFLY_HOME,
  ...makeFireflyRound(level, rng, evenly).flatMap(fireflyWordsOf),
])

export const wheelSays = fromRounds(900, (level, rng) => [
  WHEEL_THANKS,
  ...makeWheelRound(level, rng, evenly).flatMap(wheelWordsOf),
])

export const tourSays = fromRounds(1600, (level, rng) => [
  TOUR_THANKS,
  ...makeTourRound(level, rng, evenly).flatMap(tourWordsOf),
])

export const roadSays = fromRounds(900, (level, rng) => [
  ROAD_THANKS,
  ...makeRoadRound(level, rng, evenly).flatMap(roadWordsOf),
])

export const sheetSays = fromRounds(1200, (level, rng) => [
  SHEET_THANKS,
  ...makeSheetRound(level, rng, evenly).flatMap(sheetWordsOf),
])

/** Clues and answers are made of a few words each, so that all of them can be listed. */
export const detectiveSays = (level: number): string[] => everythingSaid(level)

/** Every difference of every place is on the list, and the twins, letters and words come with the rounds. */
export const twinsSays = (level: number, rng: Rng): string[] => [
  ...everyDifference(level),
  ...makeTwinsRound(level, rng, evenly).flatMap(twinsSaid),
]

/** Every scene of a level is on the list, and so is whatever can follow in it. */
export const friendsSays = (level: number): string[] => saidOn(level)

export function gardenSays(level: number, rng: Rng): string[] {
  return makeGardenRound(level, rng, evenly).flatMap((garden) => [
    garden.say,
    garden.hint,
    'That is the way to the flower.',
    ...garden.cards.map(({ way, steps }) => (steps > 1 ? `${way}, ${steps}.` : `${way}.`)),
    ...WAYS.map((way) => `That is ${way}.`),
    ...WAYS.map((way) =>
      lostSay(
        garden,
        follow(
          garden,
          Array.from({ length: 5 }, () => ({ way, steps: 1 })),
        ),
      ),
    ),
    ...(garden.leaves.length > 0 ? [lostSay(garden, { cells: [], by: [], end: 'leaf' })] : []),
  ])
}

export function storySays(level: number, rng: Rng): string[] {
  return [
    'You read it to me!',
    'Turn the page.',
    'Now the story is whole again.',
    `${WIND} ${orderSay(0)}`,
    `${NOT_YET} ${orderSay(0)}`,
    `${NOT_YET} ${orderSay(1)}`,
    orderSay(1),
    ...makeStoryRound(level, rng, evenly).flatMap(({ book, guess, jobs }) => [
      titleSaid(book.title),
      ...book.pages.map((page) => page.text),
      ...[...(guess ? [guess] : []), ...jobs].flatMap((job) =>
        job.kind === 'order'
          ? []
          : [
              job.say,
              job.tell,
              ...job.choices.map((choice) => choice.label),
              ...job.choices.map((_, at) => lookAgainSay(job, at)),
            ],
      ),
    ]),
  ]
}

export function townSays(level: number, rng: Rng): string[] {
  return [
    TOWN_DONE,
    ...makeTownRound(level, rng).flatMap((task) => [
      task.say,
      madeSay(task),
      ...task.pieces.flatMap((piece, i) => [
        nameOf(piece),
        townShowSay(task, i),
        ...(task.turning ? [turnSay(task, i)] : []),
        wrongShapeSay(task, i, 'no'),
        wrongShapeSay(task, i, 'turn'),
        ...(task.kind === 'shadow' || task.kind === 'big' ? [wrongShapeSay(task, i, 'hole')] : []),
      ]),
    ]),
  ]
}

/** Everything of a level at once: whoever it is can be missing at any kind of window. */
export function squaresSays(level: number): string[] {
  const { guests, looks } = castOf(level)
  const houses = makeSquaresRound(level, seededRng(level))
  const likeness: Shared[] = guests[0].number ? ['number'] : guests[0].hat ? ['friend', 'hat'] : ['friend']
  return [
    ASLEEP,
    GOOD_NIGHT,
    MY_WINDOW,
    guessSay(guests.slice(0, 3)),
    ...houses.flatMap((house) => [
      ...house.rules.map((rule) => rule.say),
      house.say,
      wholeSay(house),
      windowSay(house),
      ...guests.map((guest) => homeSay(house, guest)),
    ]),
    ...guests.flatMap((guest, i) => [
      mustSay(guest),
      helloSay(guest),
      whereSay(guest),
      nameSay(guest),
      ...looks.flatMap((look) => [lookSay(guest, look), missingSay(guest, look)]),
      ...looks
        .filter((look) => look.length === 1)
        .flatMap(([line]) => likeness.map((shared) => twinSay(guest, { shared, line }))),
      ...(level > 1 ? guests.slice(i + 1).map((other) => guessSay([guest, other])) : []),
    ]),
  ]
}
