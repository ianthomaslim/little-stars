/**
 * Twinkle's stories about a scene: a few short sentences about the stickers
 * she put in it, told a page at a time while they act them out. Every story
 * stops before the end: she picks who or what comes next, and it goes on with
 * that. Then it is her turn to tell it.
 */
import { SCARY, SOUNDS, roleOf, type Role } from '../data/cast'
import { emojiName, oneOf, type EmojiId } from '../data/emoji'
import { PLACES, type PlaceId } from '../data/places'
import { pick, shuffle, type Rng } from '../lib/random'

/** What a sticker does while a page is told. `beside`, `ride` and `wear` take it to another sticker first. */
export type Act =
  | { do: 'hop' | 'spin' | 'wiggle' | 'grow' | 'eaten'; id: EmojiId }
  | { do: 'beside' | 'ride' | 'wear'; id: EmojiId; other: EmojiId }

export type Page = { text: string; acts: Act[] }

export type Tale = {
  pages: Page[]
  /** How it ends when she has picked this one. */
  after: (id: EmojiId) => Page[]
}

/** Someone in the story: a sticker, or Twinkle when nobody is in the scene yet. */
type Someone = { id: EmojiId | null; a: string; the: string }

const TWINKLE: Someone = { id: null, a: 'Twinkle the star', the: 'Twinkle' }
const someone = (id: EmojiId): Someone => ({ id, a: oneOf(id), the: `the ${emojiName(id)}` })

const capital = (text: string) => text[0].toUpperCase() + text.slice(1)

/** Fills in {who}, {pal} and {x}, with a capital where a sentence begins. */
const fill = (text: string, words: Record<string, string>): string =>
  text.replace(/\{(\w+)\}/g, (_, key: string, at: number) =>
    /(^|[.!?”] |“)$/.test(text.slice(0, at)) ? capital(words[key]) : words[key],
  )

/** What happens with a thing. {who} is the one the story is about; after the bar, how it goes when there is a friend. */
const HAPPENS: Partial<Record<EmojiId, string>> = {
  // things that go
  rocket: '{who} zoomed up in the rocket. Three, two, one, whoosh!',
  airplane: '{who} flew up high in the aeroplane.',
  helicopter: '{who} flew round and round in the helicopter.',
  train: '{who} went for a ride on the train. Choo, choo!',
  fireengine: '{who} drove the fire engine. Nee-naw, nee-naw!',
  sailboat: '{who} went sailing in the boat.',
  tractor: '{who} drove the big tractor. Brum, brum!',
  car: '{who} went for a drive in the car. Beep, beep!',
  bus: '{who} went for a ride on the bus. Beep, beep!',
  taxi: '{who} went for a ride in the taxi. Beep, beep!',
  policecar: '{who} drove the police car. Nee-naw, nee-naw!',
  ambulance: '{who} drove the ambulance to help a friend.',
  bicycle: '{who} rode the bicycle. Ring, ring!',
  ship: '{who} went on a long trip on the ship.',
  truck: '{who} drove the big truck. Brum, brum!',
  van: '{who} went for a drive in the van.',
  scooter: '{who} went very fast on the scooter.',
  motorbike: '{who} went very fast on the motorbike. Vroom!',
  canoe: '{who} went for a ride in the canoe. Splash, splash!',
  sled: '{who} went very fast on the sledge. Whee!',
  skateboard: '{who} rolled along on the skateboard. Whee!',
  // toys and music
  balloon: '{who} held on to the balloon, and went up, up, up!',
  kite: '{who} made the kite fly high in the sky.',
  guitar: '{who} played the guitar.|{who} played the guitar, and {pal} danced.',
  wand: '{who} waved the magic wand. Whoosh! {who} was very big!|{who} waved the magic wand. Whoosh! {pal} was very big!',
  piano: '{who} played the piano. Plink, plonk, plink!',
  ball: '{who} kicked the ball. It went very far!|{who} kicked the ball to {pal}.',
  basketball: '{who} bounced the basketball. Boing, boing, boing!',
  yoyo: '{who} played with the yo-yo. Up and down, up and down!',
  drum: '{who} played the drum. Boom, boom, boom!',
  violin: '{who} played a lovely song on the violin.',
  trumpet: '{who} played the trumpet. Toot, toot!|{who} played the trumpet, and {pal} danced.',
  saxophone: '{who} played the saxophone.|{who} played the saxophone, and {pal} danced.',
  puzzle: '{who} finished the puzzle. Clever!',
  dice: '{who} rolled the dice.|{who} and {pal} rolled the dice.',
  bubbles: '{who} blew some bubbles. Pop, pop, pop!',
  iceskate: '{who} tried on the ice skate. Slip, slide, whoops!',
  party: '{who} pulled the party popper. Bang! Hooray!',
  // dressing up
  crown: '{who} put on the crown. “Now I am in charge!” said {who}.',
  dress: '{who} put on the dress, and danced round and round.',
  boot: '{who} put on the boot. But where was the other one?',
  shoe: '{who} put on the shoe. But where was the other one?',
  sunglasses: '{who} put on the sunglasses. Very cool!',
  scarf: '{who} put on the scarf. It was nice and warm.',
  glove: '{who} put on the gloves. They were nice and warm.',
  // treasures
  gem: '{who} found a gem. It was so shiny!',
  shell: '{who} found a shell, and listened to it.',
  trophy: '{who} won the race, and got a trophy!',
  medal: '{who} ran very fast, and got a medal!',
  shield: '{who} found a shield, and felt very brave.',
  crystalball: '{who} looked into the crystal ball. What was in there?',
  mirror: '{who} looked in the mirror. “Hello, me!”',
  gift: '{who} opened the present. What was inside?|{who} gave {pal} the present. “Thank you!” said {pal}.',
  heart: '{who} found a heart, and felt happy.|{who} gave {pal} the heart. “I like you!” said {who}.',
  umbrella: '{who} opened the umbrella, and danced under it.',
  // plants
  sunflower: '{who} smelled the flower. It was lovely!',
  tulip: '{who} smelled the tulip. So nice!',
  rose: '{who} smelled the rose. What a lovely smell!',
  blossom: '{who} smelled the blossom. Atishoo!',
  tree: '{who} had a little sleep under the tree. Goodnight!',
  palm: '{who} had a little sleep under the palm tree. Goodnight!',
  pinetree: '{who} hid behind the pine tree. “Where am I?” said {who}.',
  pumpkin: '{who} hid behind the pumpkin. “Boo!” said {who}.',
  cactus: '{who} touched the cactus. Ouch!',
  leaf: 'A leaf came down, and landed on {who}.',
  // big things
  castle: '{who} looked inside the castle. It was very, very big.',
  tent: '{who} made a cosy bed in the tent.',
  ferriswheel: '{who} went round and round on the big wheel.',
  carousel: '{who} went round and round on the carousel.',
  mountain: '{who} climbed to the top of the mountain.',
  volcano: 'The volcano went rumble, rumble! {who} ran away, very fast.',
  slide: '{who} went down the slide. Whee!',
  web: '{who} got stuck in the spider web. Oh no!|{who} got stuck in the spider web. But {pal} helped. Phew!',
  // some things to eat are not just eaten
  milk: '{who} drank the milk. Slurp!',
  juice: '{who} drank the juice. Slurp!',
  lemon: '{who} tasted the lemon. Oh, it was sour!',
  egg: '{who} found the egg, and kept it warm.',
}

const EATEN = [
  '{who} was hungry, and ate the {x}. Yum, yum!|{who} and {pal} shared the {x}. Yum, yum!',
  '{who} ate the {x}. Munch, munch, munch!|{who} gave the {x} to {pal}. “Yum, yum!” said {pal}.',
]
const PUT_ON = '{who} put on the {x}. “Do I look nice?” said {who}.'

const IN_THE_SKY: Partial<Record<EmojiId, string>> = {
  sun: 'The sun was shining.',
  moon: 'The moon was shining.',
  star: 'A star was twinkling.',
  glowstar: 'There was a shining star. Twinkle, twinkle!',
  cloud: 'A cloud floated by.',
  rainbow: 'There was a rainbow. How pretty!',
  snowflake: 'A snowflake came down. Brr!',
  lightning: 'There was lightning. Flash! Boom!',
  shootingstar: 'A shooting star flew by. Make a wish!',
  planet: 'A planet floated by, round and round.',
  sparkles: 'There were sparkles everywhere!',
}

const OPENINGS = [
  'One day {where}, there was {a}.',
  'Once upon a time, there was {a} {where}.',
  'It was a lovely day {where}. {a} came out to play.',
]
const TWINKLE_COMES = ['One day {where}, {a} came out to play.', 'It was a lovely day {where}. {a} came out to play.']
const HELLOS = ['Hello!', 'Hi there!', 'Good morning!', 'Do you want to play?']
const TOGETHER = ['They all danced together.', 'They were very good friends.', 'And they laughed and laughed.']
const ALONE = ['What a busy day for {who}!', '{who} was very happy.', '{who} danced and danced.']
export const YOUR_TURN = [
  'And then what happened? You tell me!',
  'What happened next? You tell me!',
  'How does the story end? You tell me!',
]

/** The same, with stickers to pick from. */
export const PICK_ONE = [
  'What happened next? Pick a sticker!',
  'And then what happened? Pick a sticker!',
  'How does the story end? Pick a sticker!',
]
export const NOW_YOU = 'Now you tell me the story!'
export const THE_END = ['What a good story!', 'That was fun!', 'I like your story!'].map(
  (well) => `The end! ${well} ${NOW_YOU}`,
)
/** This many to pick from. */
const TO_PICK = 3

/** These act on their own instead of being visited. */
const COMES_TO_THEM: readonly EmojiId[] = ['leaf', 'volcano']
const MUSIC: readonly EmojiId[] = ['guitar', 'trumpet', 'saxophone', 'drum', 'piano', 'violin']
const ROUND_AND_ROUND: readonly EmojiId[] = ['ferriswheel', 'carousel', 'umbrella']

function pageAbout(x: EmojiId, hero: Someone, pal: Someone | null, rng: Rng): Page {
  const role = roleOf(x)
  const text = HAPPENS[x] ?? (role === 'food' ? pick(rng, EATEN) : PUT_ON)
  const [alone, together] = text.split('|')
  const chosen = pal && together ? together : alone
  const withPal = pal !== null && chosen.includes('{pal}')
  const words = { who: hero.the, pal: pal?.the ?? '', x: emojiName(x) }

  const acts: Act[] = []
  const go = (who: Someone, to: EmojiId, how: 'beside' | 'ride' | 'wear' = 'beside') => {
    if (who.id) acts.push({ do: how, id: who.id, other: to })
  }
  const act = (id: EmojiId | null, how: 'hop' | 'spin' | 'wiggle' | 'grow' | 'eaten') => {
    if (id) acts.push({ do: how, id })
  }
  if (COMES_TO_THEM.includes(x)) {
    act(x, 'wiggle')
    act(hero.id, 'hop')
  } else if (role === 'ride' || x === 'balloon') {
    go(hero, x, 'ride')
    if (!hero.id) act(x, 'hop')
  } else if (role === 'wear') {
    go(hero, x, 'wear')
    act(hero.id ?? x, 'spin')
  } else {
    go(hero, x)
    if (withPal && pal) go(pal, x)
    if (role === 'food' && x !== 'egg') act(x, 'eaten')
    else act(x, x === 'yoyo' ? 'hop' : ROUND_AND_ROUND.includes(x) ? 'spin' : 'wiggle')
    if (x === 'wand') act(withPal ? pal!.id : hero.id, 'grow')
    if (MUSIC.includes(x)) act(withPal ? pal!.id : hero.id, 'spin')
  }
  return { text: fill(chosen, words), acts }
}

/** Someone new walks in. */
function pageOfArrival(id: EmojiId, hero: Someone, rng: Rng): Page {
  const who = someone(id)
  const scary = SCARY.has(id)
  const hello = SOUNDS[id] ?? (scary ? 'Boo!' : pick(rng, HELLOS))
  return {
    text: scary
      ? fill('Oh no! Here came {a}. “{hello}” But {who} only wanted to play.', { a: who.a, who: who.the, hello })
      : fill('Then {a} came along. “{hello}” said {who}.', { a: who.a, who: who.the, hello }),
    acts: hero.id
      ? [
          { do: 'beside', id, other: hero.id },
          { do: scary ? 'wiggle' : 'hop', id: hero.id },
        ]
      : [{ do: 'hop', id }],
  }
}

const pageOfSky = (id: EmojiId): Page => ({ text: IN_THE_SKY[id]!, acts: [{ do: 'wiggle', id }] })

/**
 * Stickers to pick from when the story stops: hers, not in the scene yet, and of different kinds, so that each
 * makes another story. None when there are too few for a choice.
 */
export function whatNext(won: readonly EmojiId[], there: readonly EmojiId[], rng: Rng): EmojiId[] {
  const others = shuffle(
    rng,
    won.filter((id) => !there.includes(id)),
    // "The sun was shining" is a beginning more than an end.
  ).sort((a, b) => Number(roleOf(a) === 'sky') - Number(roleOf(b) === 'sky'))
  const kinds = new Set<Role>()
  const [different, alike] = [[] as EmojiId[], [] as EmojiId[]]
  for (const id of others) {
    const kind = roleOf(id)
    ;(kinds.has(kind) ? alike : different).push(id)
    kinds.add(kind)
  }
  const some = [...different, ...alike].slice(0, TO_PICK)
  return some.length > 1 ? some : []
}

/** How many things happen between the beginning and the end. */
const MIDDLE = 3

/**
 * `there`: the stickers in the scene, the newest last. What she added last is always part of the story.
 * `ask`: whether there are stickers to pick from when it stops.
 */
export function makeTale(place: PlaceId, there: readonly EmojiId[], rng: Rng, ask = false): Tale {
  const newest = there.at(-1)
  /** The stickers of these roles in a mixed order, the newest first. */
  const some = (...roles: Role[]) =>
    shuffle(
      rng,
      there.filter((id) => roles.includes(roleOf(id))),
    ).sort((a, b) => Number(b === newest) - Number(a === newest))

  const people = some('who')
  // The one she added last arrives in the middle of the story when there are enough others to begin with.
  if (people.length > 2 && people[0] === newest) people.push(people.shift()!)
  const [first, second, ...others] = people
  const hero = first ? someone(first) : TWINKLE
  const pal = second ? someone(second) : null
  const late = others.at(-1)
  const { where } = PLACES[place]

  const pages: Page[] = [
    {
      text: fill(pick(rng, hero.id ? OPENINGS : TWINKLE_COMES), { where, a: hero.a }),
      acts: hero.id ? [{ do: 'hop', id: hero.id }] : [],
    },
  ]
  const above = some('sky')[0]
  if (above) pages.push(pageOfSky(above))
  if (hero.id && pal?.id) {
    const hello = SOUNDS[pal.id] ?? pick(rng, HELLOS)
    pages.push({
      text: fill('{who} met {pal}. “{hello}” said {them}.', { who: hero.the, pal: pal.a, them: pal.the, hello }),
      acts: [
        { do: 'beside', id: hero.id, other: pal.id },
        { do: 'hop', id: pal.id },
      ],
    })
  }

  // One thing of each kind before a second of any, so that no story is only about cake.
  const kinds = shuffle(rng, [
    some('food'),
    some('ride'),
    some('play'),
    some('wear', 'find'),
    some('plant', 'big'),
  ]).sort((a, b) => Number(b[0] === newest) - Number(a[0] === newest))
  const things = [0, 1, 2].flatMap((n) => kinds.flatMap((kind) => kind.slice(n, n + 1))).slice(0, MIDDLE)
  const middle = things.map((x) => pageAbout(x, hero, pal, rng))
  if (late) middle.splice(Math.ceil(middle.length / 2), 0, pageOfArrival(late, hero, rng))
  pages.push(...middle)

  const everyone = [first, second, late].filter((id): id is EmojiId => !!id)
  pages.push({
    text: everyone.length > 1 ? pick(rng, TOGETHER) : fill(pick(rng, ALONE), { who: hero.the }),
    acts: everyone.map((id) => ({ do: 'spin', id })),
  })
  pages.push({ text: pick(rng, ask ? PICK_ONE : YOUR_TURN), acts: [] })

  const after = (id: EmojiId): Page[] => {
    const role = roleOf(id)
    return [
      role === 'who' ? pageOfArrival(id, hero, rng) : role === 'sky' ? pageOfSky(id) : pageAbout(id, hero, pal, rng),
      {
        text: pick(rng, THE_END),
        // What was eaten is gone.
        acts: [...everyone, ...(role === 'food' && id !== 'egg' ? [] : [id])].map((who) => ({ do: 'hop', id: who })),
      },
    ]
  }
  return { pages, after }
}
