/** What each sticker is in a scene and in a story: who it is about, what they eat, ride, play with and so on. */
import type { EmojiId } from './emoji'

export type Role = 'who' | 'food' | 'ride' | 'play' | 'wear' | 'find' | 'sky' | 'plant' | 'big'

const list = (words: string) => words.trim().split(/\s+/) as EmojiId[]

const CAST: Record<Role, EmojiId[]> = {
  who: list(`
    dog cat rabbit bear panda koala tiger lion monkey fox elephant giraffe zebra hedgehog penguin owl parrot flamingo
    chick frog turtle butterfly ladybug bee octopus whale dolphin crab dinosaur unicorn teddy robot snowman superhero
    ninja dragon spider bat princess fairy mermaid polarbear deer swan hippo crocodile camel peacock squirrel cow pig
    horse sheep goat wolf mouse hamster kangaroo otter snake snail rhino chicken bird duck ant worm caterpillar fish
    shark jellyfish seal`),
  food: list(`
    strawberry watermelon pineapple cherries cupcake doughnut icecream cake lollipop pizza popcorn pancakes chocolate
    coconut apple banana grapes orange lemon pear peach mango kiwi blueberries melon carrot corn broccoli tomato
    mushroom egg bread cheese cookie candy honey milk juice burger sandwich`),
  ride: list(`
    rocket airplane helicopter train fireengine sailboat tractor car bus taxi policecar ambulance bicycle ship truck
    van scooter motorbike canoe sled skateboard`),
  play: list(`
    balloon kite guitar wand piano ball basketball yoyo drum violin trumpet saxophone puzzle dice bubbles iceskate
    party`),
  wear: list('crown ribbon hat cap sock boot dress scarf sunglasses glove shoe'),
  find: list('gem shell trophy medal shield crystalball mirror gift heart umbrella'),
  sky: list('rainbow planet shootingstar snowflake lightning sun moon star cloud sparkles glowstar'),
  plant: list('sunflower pinetree tree tulip rose blossom cactus leaf palm pumpkin'),
  big: list('castle tent ferriswheel mountain volcano carousel slide web'),
}

const ROLES = new Map<EmojiId, Role>(
  (Object.keys(CAST) as Role[]).flatMap((role) => CAST[role].map((id) => [id, role] as const)),
)

export const roleOf = (id: EmojiId): Role => ROLES.get(id) ?? 'find'
export const cast = (role: Role): readonly EmojiId[] => CAST[role]

/** The stickers sorted for the tray, so that with many of them the one she is thinking of is quick to find. */
export const GROUPS: { id: string; name: string; icon: EmojiId; roles: Role[] }[] = [
  { id: 'friends', name: 'Friends', icon: 'dog', roles: ['who'] },
  { id: 'food', name: 'Things to eat', icon: 'apple', roles: ['food'] },
  { id: 'go', name: 'Things that go', icon: 'car', roles: ['ride'] },
  { id: 'things', name: 'Toys and treasures', icon: 'gift', roles: ['play', 'wear', 'find'] },
  { id: 'outside', name: 'Outside', icon: 'tree', roles: ['sky', 'plant', 'big'] },
]

const FLIERS = new Set(
  list('bird parrot owl butterfly bee ladybug bat fairy superhero airplane helicopter rocket balloon kite'),
)
const SWIMMERS = new Set(
  list('fish shark whale dolphin octopus jellyfish seal mermaid turtle otter swan duck sailboat ship canoe'),
)

/** Where a sticker belongs when she lets the app choose: in the air, in the water or on the ground. */
export function homeOf(id: EmojiId): 'air' | 'water' | 'ground' {
  if (FLIERS.has(id) || roleOf(id) === 'sky') return 'air'
  return SWIMMERS.has(id) ? 'water' : 'ground'
}

const LARGE = new Set(
  list(`
    elephant giraffe hippo rhino whale dinosaur dragon polarbear castle tent ferriswheel mountain volcano carousel slide
    tree palm pinetree rocket airplane ship train bus fireengine truck rainbow planet`),
)
const SMALL = new Set(list('ant ladybug bee worm caterpillar snail butterfly spider mouse chick hamster leaf'))

/** An elephant starts out bigger than an apple. */
export function sizeClass(id: EmojiId): 'small' | 'usual' | 'large' {
  if (LARGE.has(id)) return 'large'
  if (SMALL.has(id) || ['food', 'wear', 'find', 'play'].includes(roleOf(id))) return 'small'
  return 'usual'
}

/** What they say. In a story anyone else says hello. */
export const SOUNDS: Partial<Record<EmojiId, string>> = {
  dog: 'Woof, woof!',
  cat: 'Miaow!',
  cow: 'Moo!',
  pig: 'Oink, oink!',
  sheep: 'Baa!',
  goat: 'Maa!',
  horse: 'Neigh!',
  duck: 'Quack, quack!',
  chicken: 'Cluck, cluck!',
  chick: 'Cheep, cheep!',
  bird: 'Tweet, tweet!',
  owl: 'Hoo, hoo!',
  frog: 'Ribbit, ribbit!',
  lion: 'Roar!',
  tiger: 'Roar!',
  dinosaur: 'Roar!',
  dragon: 'Roar!',
  wolf: 'Awooo!',
  bear: 'Grr!',
  polarbear: 'Grr!',
  mouse: 'Squeak, squeak!',
  hamster: 'Squeak, squeak!',
  bat: 'Squeak, squeak!',
  bee: 'Buzz, buzz!',
  snake: 'Hiss!',
  monkey: 'Ooh, ooh, ooh!',
  crocodile: 'Snap, snap!',
  shark: 'Chomp, chomp!',
  robot: 'Beep, boop!',
  snowman: 'Brr!',
  ninja: 'Hi-ya!',
}

/** Scary at first sight, so a story says at once that they only came to play. */
export const SCARY = new Set(list('lion tiger bear wolf crocodile shark dinosaur dragon snake spider bat'))
