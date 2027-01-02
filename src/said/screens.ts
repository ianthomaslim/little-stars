/** What is said outside the rounds of the games: greetings, results, counting along, the sticker book and its stories. */
import { NAME } from '../books/book'
import { BOOKS } from '../books/shelf'
import { COLOR_IDS } from '../data/shapes'
import { CVC_WORDS, MONSTER_NAMES } from '../data/cvc'
import { EMOJI_IDS, emojiName, emojiPlural, oneOf, type EmojiId } from '../data/emoji'
import { FESTIVE } from '../data/festive'
import { GAMES, GAME_IDS } from '../data/games'
import { NUMBER_WORDS, ORDINAL_WORDS } from '../data/letters'
import { PLACES, PLACE_IDS, prizeSaid } from '../data/places'
import { PHRASES, RHYMES, SOUND_COUNTS, SPY_PICTURES, TWO_STARTS, rhymeOf } from '../data/sounds'
import { STICKERS, STILL_TO_WIN } from '../data/stickers'
import { RIDE_SAYS } from '../data/rides'
import { TIPS } from '../data/tips'
import { DRAWERS, TOY_IDS, TOYS } from '../data/toys'
import { makeDotRound } from '../games/dots'
import { crossedSay, makeHopRound, nextAsk, nextTold, splashHint, togetherSay } from '../games/hop'
import { ownSound, type SpyPlace, type SpyTask } from '../games/ispy'
import { buildDeck, MEMORY_SAY } from '../games/memory'
import { namesOf } from '../games/names'
import { DRUM_SAYS } from '../games/drums'
import { FOG_SAYS } from '../games/fog'
import { MARKET_TELLS } from '../games/market'
import { TONE_AGAIN, TONE_BACK, TONE_HATCHED, TONE_MEETS, TONE_TELLS, TONE_WHO } from '../games/tones'
import { TV_ALOUD, TV_TELLS } from '../games/tv'
import { PIZZA_SAYS } from '../games/pizza'
import { SLEEPY_SAYS } from '../games/sleepy'
import { saysEnglish } from '../games/says'
import { TOPSY_SAYS } from '../games/topsy'
import { WARUNG_SAYS } from '../games/warung'
import { VAN_SAYS } from '../games/van'
import { FOODS, foodName, WISHES } from '../games/party'
import { cheer, tryAgain, yes } from '../games/phrases'
import { faceName, makePopRound, makeSumRound, nextFace, wrongSay } from '../games/pop'
import { makeTale, NOW_YOU, PICK_ONE, THE_END } from '../games/tale'
import { askSay, madeSay } from '../games/wizard'
import { makeWordRound, spelledSay } from '../games/words'
import { isSentence, type Line } from '../lib/clips'
import { pick, seededRng, shuffle, type Rng } from '../lib/random'
import { PLAYER_NAME } from '../lib/store'
import { DRAW_SAY, LESSONS } from '../paint/lessons'
import { PAGES } from '../paint/pages'
import { AUTHOR_ENGLISH } from '../toys/author'
import { COPYCAT_ENGLISH } from '../toys/copycatwords'
import { DANCE_ENGLISH } from '../toys/dancewords'
import { DOCTOR_ENGLISH } from '../toys/doctorwords'
import { DRESSUP_ENGLISH } from '../toys/dresswords'
import { TRAIN_ENGLISH } from '../toys/trainwords'
import {
  makeTask,
  PAINT_LEVELS,
  pagesFor,
  stepSay,
  togetherSay as together,
  wrongSay as wrongPart,
} from '../paint/task'
import { WALL_SAY } from '../paint/wall'
import { SONGS } from '../toys/band'
import { MOST_FISH, NAMES } from '../toys/fish'
import { FRIENDS, PIECE_IDS, PIECES } from '../toys/house'
import { DISHES, DRAWN, FLAVOURS, isDrawn, SAUCES, toppingsFor } from '../toys/kitchen'
import { FOLDS } from '../toys/mirror'
import { POT_LINES } from '../toys/potwords'
import { BATIK_LINES } from '../toys/batikwords'
import { PAPER_LINES } from '../toys/paperwords'
import { CARD_ENGLISH } from '../toys/cardwords'
import { FLIP_LINES } from '../toys/flipwords'
import { globeLines } from '../toys/globewords'
import { WEATHER_ENGLISH } from '../toys/weatherwords'
import { PET_ENGLISH } from '../toys/petwords'
import { HUNT_LINES } from '../toys/huntwords'
import { MIX_LINES } from '../toys/mixwords'
import { SNOW_LINES } from '../toys/snowwords'
import { SKY_COLOURS } from '../toys/sky'
import {
  ANIMAL_NAMES,
  BAND_SAYS,
  BODY_NAMES,
  BODY_TELLS,
  BOOK_SAYS,
  BRUSH_NAMES,
  DISH_NAMES,
  EXTRA_NAMES,
  EYE_NAMES,
  FIREWORK_SAYS,
  friendName,
  GARDEN_SAYS,
  GIFT_SAYS,
  HOUSE_SAYS,
  INSTRUMENT_NAMES,
  inTheTank,
  isThere,
  KITCHEN_SAYS,
  MARBLE_SAYS,
  MIRROR_SAYS,
  movesIn,
  PAINT_NAMES,
  PART_NAMES,
  SAND_SAYS,
  SAND_TOOLS,
  SCENE_NAMES,
  BLOCK_PLACES,
  BLOCK_SAYS,
  BLOCK_TOOLS,
  blocksNeeded,
  DINO_ENGLISH,
  SPACE_ENGLISH,
  TOGETHER_ENGLISH,
  SING_SAYS,
  THEATRE_SAYS,
  PATTERN_NAMES,
  PICK_NAMES,
  PIECE_NAMES,
  READY_SAYS,
  SEED_NAMES,
  BOARD_NAMES,
  SHAPE_NAMES,
  TAIL_NAMES,
  TANK_SAYS,
  THING_NAMES,
  TOYS_ASK,
  TRAIN_SAYS,
  WISH_SAYS,
} from '../toys/words'
import { blocksIn, IDEAS, planOf } from '../toys/blocks'
import { SONG_WORDS } from '../toys/songs'
import { STARTERS } from '../toys/theatre'
import { GLYPHS } from '../tracing/glyphs'
import { LITTLE_WORDS, PICTURE_WORDS } from '../tracing/words'
import { ANSWERS } from './answers'

const upTo = (n: number) => Array.from({ length: n + 1 }, (_, i) => i)
const levelsOf = (game: keyof typeof GAMES) => GAMES[game].levels.map((_, i) => i + 1)

/** Said the same way every time. */
const ALWAYS = [
  'Here is a tip!',
  ...RIDE_SAYS,
  ...Object.values(TIPS).flat(),
  `Hello ${PLAYER_NAME}! Can you find the letter B?`,
  `Time for a break, ${PLAYER_NAME}! Twinkle is having a rest. See you soon!`,
  "Let's play again. Look and listen first. Then choose.",
  `We did it together! Well done, ${PLAYER_NAME}!`,
  "Let's play again!",
  'Shall we keep going?',
  'What shall we paint?',
  'What shall we trace?',
  'Lines and shapes',
  'Numbers',
  'Capital letters',
  'Small letters',
  'Chinese',
  'Your name',
  'Words',
  'Put your finger on the green dot. Then follow the line.',
  'Once more.',
  'None',
  'Your sticker book',
  // Paint
  'Pick a colour. Then tap a part of the picture to paint it.',
  'Pick a colour. Then colour the picture with your finger.',
  'Pick a colour. Then paint with your finger.',
  'Paint pot. Tap a part to fill it.',
  'Brush. Colour with your finger.',
  'Eraser',
  'Rainbow',
  'Stickers. Pick one, then tap your picture.',
  'A new page.',
  'Paint a little more first.',
  'What a lovely picture!',
  ...Object.values(WALL_SAY),
  // Stickers
  'Play a game to win your first sticker!',
  STILL_TO_WIN,
  'There is no more room. Put a sticker back first!',
  'Now tap the book. I will tell you a story!',
  'Put all the stickers back? Then tap the broom again.',
  'All tidy!',
  'Here they are again!',
  'Put some stickers in first. Then I will tell you a story!',
  'Tap a sticker, or pull it into the picture.',
  'Tap the book to hear a story.',
  ...PICK_ONE,
  ...THE_END,
  NOW_YOU,
  // The games
  "Let's count together. Tap the food the hand shows.",
  'The plate is full.',
  'The plate is empty.',
  'Now tap the green button to feed Munch.',
  'Now tap the green button to pay.',
  'Now tap the green button.',
  "Let's pay together. Biggest coins first: tap the coin the hand shows.",
  'The tray is empty.',
  'This piece goes here.',
  'Look at its shape. Where does it fit?',
  'Look at the little picture. Where does it go?',
  "Let's do it together. One for each friend in turn: tap the friend the hand shows.",
  'Tap one on a plate to take it back.',
  'That plate is full.',
  'The plates are empty.',
  'Everybody has a place! Now look at the graph.',
  "It's party time! What shall we eat? Put every friend on the graph.",
  'Party time! Here come the friends. What would they like to eat?',
  'So it is for everybody! Enjoy the party!',
  'Peekaboo! Listen to the story.',
  'Now find the card that goes with it.',
  'Find the card that goes with this one.',
  'Not ten.',
  'What letter does it start with? What comes next?',
  // The toy box
  'Toy box',
  TOYS_ASK,
  ...DRAWERS.map(({ say }) => say),
  ...TOY_IDS.map((id) => TOYS[id].say),
  ...Object.values(FIREWORK_SAYS),
  ...Object.values(SHAPE_NAMES),
  ...Object.keys(SKY_COLOURS),
  ...POT_LINES,
  ...BATIK_LINES,
  ...PAPER_LINES,
  ...CARD_ENGLISH,
  ...FLIP_LINES,
  ...SNOW_LINES,
  ...globeLines(),
  ...WEATHER_ENGLISH,
  ...PET_ENGLISH,
  ...HUNT_LINES,
  ...MIX_LINES,
  ...Object.values(MIRROR_SAYS),
  ...Object.values(BRUSH_NAMES),
  ...Object.values(FOLDS).map(({ name }) => name),
  ...Object.values(BAND_SAYS),
  ...Object.values(INSTRUMENT_NAMES),
  ...SONGS.map(({ name }) => `${name}. ${BAND_SAYS.follow}`),
  ...Object.values(KITCHEN_SAYS).flat(),
  ...DISHES.map((dish) => `${DISH_NAMES[dish]}! ${KITCHEN_SAYS.how}`),
  ...DISHES.flatMap(toppingsFor).map((id) => (isDrawn(id) ? DRAWN[id] : emojiName(id))),
  ...Object.values(FLAVOURS).map(({ name }) => name),
  ...Object.values(SAUCES).map(({ name }) => name),
  ...Object.values(BOOK_SAYS),
  ...Object.values(BOARD_NAMES).map(([, said]) => said),
  // In the books of other languages the voice of the book says them.
  ...BOOKS.filter(({ lang }) => lang === 'en')
    .flatMap(({ cover, pages }) => [cover, ...pages].flatMap(({ items }) => items.map(({ called }) => called)))
    .map((called) => called.replaceAll(NAME, PLAYER_NAME)),
  ...DRUM_SAYS,
  ...PIZZA_SAYS,
  ...SLEEPY_SAYS,
  ...VAN_SAYS,
  ...TOPSY_SAYS,
  ...WARUNG_SAYS,
  ...saysEnglish(PLAYER_NAME),
  ...FOG_SAYS,
  ...Object.values(MARKET_TELLS),
  ...Object.values(TONE_TELLS),
  ...Object.values(TONE_MEETS),
  TONE_WHO,
  TONE_BACK,
  TONE_AGAIN,
  TONE_HATCHED,
  ...Object.values(TV_TELLS),
  TV_ALOUD,
  ...Object.values(TANK_SAYS),
  ...Object.entries(BODY_TELLS).map(([body, tells]) => `${BODY_NAMES[body as keyof typeof BODY_NAMES]}! ${tells}`),
  ...NAMES.flatMap((name) => [`${name}!`, `${TANK_SAYS.welcome}, ${name}!`, `${TANK_SAYS.bye}, ${name}!`]),
  ...Array.from({ length: MOST_FISH }, (_, i) => inTheTank(i + 1)),
  ...[BODY_NAMES, TAIL_NAMES, PATTERN_NAMES, EYE_NAMES, EXTRA_NAMES, PAINT_NAMES, THING_NAMES].flatMap((names) =>
    Object.values(names),
  ),
  ...IDEAS.map((idea) => blocksNeeded(blocksIn(planOf(idea)))),
  ...STARTERS.map(({ say }) => say),
  ...SONG_WORDS,
  ...[
    HOUSE_SAYS,
    WISH_SAYS,
    PIECE_NAMES,
    MARBLE_SAYS,
    PART_NAMES,
    SAND_SAYS,
    SAND_TOOLS,
    SCENE_NAMES,
    THEATRE_SAYS,
    SING_SAYS,
    BLOCK_SAYS,
    BLOCK_TOOLS,
    BLOCK_PLACES,
  ].flatMap((words) => Object.values(words)),
  ...[GARDEN_SAYS, SEED_NAMES, READY_SAYS, GIFT_SAYS, ANIMAL_NAMES].flatMap((words) => Object.values(words)),
  ...AUTHOR_ENGLISH.map((text) => text.replaceAll(NAME, PLAYER_NAME)),
  ...COPYCAT_ENGLISH,
  ...DANCE_ENGLISH,
  ...DINO_ENGLISH,
  ...SPACE_ENGLISH,
  ...TOGETHER_ENGLISH,
  ...DOCTOR_ENGLISH,
  ...DRESSUP_ENGLISH,
  ...TRAIN_ENGLISH,
  ...[TRAIN_SAYS, PICK_NAMES].flatMap((words) => Object.values(words)),
  ...FRIENDS.flatMap((who) => [
    friendName(who),
    movesIn(who),
    ...PIECE_IDS.filter((id) => PIECES[id].where).map((id) => isThere(who, id)),
  ]),
  // Special days
  ...FESTIVE.flatMap(({ title, invite }) => [
    invite,
    `${title}, ${PLAYER_NAME}! ${invite}`,
    `${title}, ${PLAYER_NAME}! ${FIREWORK_SAYS.tap}`,
  ]),
]

const inLine = (line: Line): string[] => line.filter(isSentence)

/** The whole sentences in the lines of I Spy and Word Wizard, for every word there is. */
export function soundGameSays(): string[] {
  const own = (place: SpyPlace, id: EmojiId, asked: EmojiId | null = null) =>
    inLine(ownSound({ place, asked, sound: place === 'rhyme' ? rhymeOf(asked!) : '' } as SpyTask, id).line)
  return [
    ...SPY_PICTURES.flatMap((id) => [...own('first', id), ...own('last', id)]),
    ...Object.values(TWO_STARTS)
      .flat()
      .flatMap((id) => own('two', id)),
    ...Object.values(RHYMES).flatMap((group) =>
      group.flatMap((asked) => [
        `${PHRASES.rhyme} ${emojiName(asked)}.`,
        ...group.filter((id) => id !== asked).flatMap((id) => own('rhyme', id, asked)),
      ]),
    ),
    ...Object.values(SOUND_COUNTS)
      .flat()
      .map((id) => `${PHRASES.count} ${emojiName(id)}?`),
    ...CVC_WORDS.flatMap((word) => [
      askSay('change', word),
      askSay('which', word),
      askSay('build', word),
      madeSay(word),
    ]),
    ...MONSTER_NAMES.flatMap((name) => [askSay('monster', name), askSay('called', name)]),
  ]
}

/** `seeds` rounds of what changes from one time to the next. */
export function screens(seeds: number, from = 1): string[] {
  const out: string[] = [...ALWAYS, ...Object.values(MEMORY_SAY), ...COLOR_IDS]
  const add = (...texts: string[]) => out.push(...texts)
  // Every way to say yes, and to cheer.
  for (let i = 0; i < 40; i++) {
    const even: Rng = () => (i % 20) / 20
    add(yes(even), tryAgain(even), `${cheer(even)} Well done, ${PLAYER_NAME}!`)
  }
  // The sentences of the sound games. Each is said again and again, so all of them are to be recorded whole.
  for (let n = 0; n < 12; n++) add(...soundGameSays())
  for (const n of upTo(120)) add(String(n))
  add(...NUMBER_WORDS, ...ORDINAL_WORDS)
  for (const game of GAME_IDS) {
    const { say } = GAMES[game]
    add(`${say}!`, `A new game: ${say}!`, `Next: ${say}!`, `Hello ${PLAYER_NAME}! Let's play ${say}!`)
  }
  for (const id of STICKERS)
    add(
      `You won a sticker: ${oneOf(id)}!`,
      `You won a golden sticker: ${oneOf(id)}!`,
      oneOf(id),
      ...namesOf(id).flatMap((n) => n.say ?? []),
    )
  for (const n of upTo(STICKERS.length)) {
    add(
      `You have ${n === 1 ? 'one sticker' : `${n} stickers`}! Tap a picture to play with them.`,
      `You have ${n} stickers!`,
    )
    add(prizeSaid('book', n), prizeSaid('gold', n))
    for (const place of PLACE_IDS) add(prizeSaid(place, n))
  }
  for (const place of PLACE_IDS) {
    const { name, where } = PLACES[place]
    add(`You can play with your stickers ${where} now!`, `Put your stickers ${where}!`, `What is happening ${where}?`)
    add(`This is the ${name}! Put your stickers in!`, `Welcome back to the ${name}!`)
  }
  add(DRAW_SAY.pick, DRAW_SAY.free, DRAW_SAY.colour, DRAW_SAY.arrow)
  for (const lesson of LESSONS) add(DRAW_SAY.go(lesson), DRAW_SAY.done(lesson), ...lesson.steps.map(({ say }) => say))
  for (const page of PAGES)
    add(
      `Let's colour the ${page.name}.`,
      `Let's paint the ${page.name}.`,
      `You painted the ${page.name}!`,
      `Let's make the ${page.name}. Look at the little picture.`,
      `Let's make the ${page.name}. Put each piece in its place.`,
      `You made the ${page.name}!`,
    )
  for (const { word } of [...PICTURE_WORDS, ...LITTLE_WORDS])
    add(`Let's write this word: ${word}.`, `You wrote the word ${word}!`)
  for (const glyph of Object.values(GLYPHS)) if (glyph.set !== 'hanzi') add(`Trace ${glyph.name}.`)
  for (const food of Object.keys(FOODS) as (keyof typeof FOODS)[]) {
    const name = foodName(food)
    add(
      `Not ${name}.`,
      `Tap the ${name}.`,
      `The most friends like ${name}. So it is ${name} for everybody! Enjoy the party!`,
    )
    add(...WISHES.map((wish) => wish(name)))
  }
  for (const n of upTo(20)) {
    add(
      `Tap the number ${n}.`,
      `${NUMBER_WORDS[n] ?? n}! Tap the number ${n}.`,
      `Find ${n}.`,
      `That is ${n}. Find ${n}.`,
    )
    add(
      `Everyone has ${n}.`,
      `Party time! ${n} friends are on the graph already. Here come ${n} more.`,
      `${n}? Let's peek!`,
    )
  }
  // Word Train names the letters.
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') add(`${letter}.`, `That is ${letter}.`)
  for (const id of EMOJI_IDS)
    add(`There are no more ${emojiPlural(id)}.`, `One for the ${oneOf(id).replace(/^an? /, '')}.`)
  for (let seed = from; seed < from + seeds; seed++) {
    const rng = seededRng(seed * 104729)
    for (let i = 0; i < 4; i++) {
      const tale = makeTale(pick(rng, PLACE_IDS), shuffle(rng, STICKERS).slice(0, 1 + (i % 4) * 2), rng)
      add(...tale.pages.map((page) => page.text))
      for (let n = 0; n < 4; n++) add(...tale.after(pick(rng, STICKERS)).map((page) => page.text))
    }
    for (const level of levelsOf('dots'))
      for (const puzzle of makeDotRound(level, rng)) {
        add(puzzle.say, `It is ${puzzle.picture.name}!`)
        for (const says of puzzle.says) add(`Find ${says}.`, `That is ${says}.`)
      }
    for (const level of levelsOf('hop'))
      for (const crossing of makeHopRound(level, rng)) {
        add(crossedSay(crossing, rng), togetherSay(crossing))
        crossing.path.forEach((n, i) => {
          add(nextAsk(crossing, n))
          if (i === 0) return
          const from = crossing.path[i - 1]
          add(nextTold(crossing, from, n), splashHint(crossing, from, pick(rng, crossing.rows[i - 1] ?? [n])))
        })
      }
    for (const [game, answers] of Object.entries(ANSWERS))
      for (const level of levelsOf(game as keyof typeof ANSWERS)) add(...answers(level, rng))
    for (const level of levelsOf('memory'))
      for (const card of buildDeck(level, rng)) add(`${card.say}. Now find the card that goes with it.`)
    for (const a of upTo(10)) add(`${a} and ${Math.floor(rng() * 11)} make ${a + Math.floor(rng() * 11)}. Not ten.`)
    for (const level of levelsOf('words'))
      for (const { word } of makeWordRound(level, rng)) {
        add(spelledSay(word), `Listen: ${word}. What comes next?`)
        for (const letter of word.toUpperCase()) add(`That is ${letter}.`, `${word}. Next comes ${letter}.`)
      }
    for (const round of [
      makePopRound(pick(rng, levelsOf('pop')), rng, true),
      makeSumRound(pick(rng, levelsOf('sumpop')), rng),
    ])
      for (const target of round)
        for (let i = 0; i < 6; i++) {
          const face = nextFace(target, 0, rng)
          add(wrongSay(face), `${faceName(face)}.`)
        }
    for (let level = 1; level <= PAINT_LEVELS; level++) {
      const task = makeTask(pick(rng, pagesFor(level)), level, rng)
      task.steps.forEach((_, i) => {
        add(stepSay(task, i))
        task.page.regions.forEach((__, region) => {
          if (rng() < 0.3) add(wrongPart(task, region, i), together(task, region))
        })
      })
    }
  }
  return out
}
