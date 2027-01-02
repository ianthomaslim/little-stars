/**
 * The little books of Story Time. Each page is a sentence or two and a
 * picture made of the pictures the app already has, standing in one of the
 * places of the sticker book. After it come the things to ask about it, the
 * right answer always first.
 *
 * Someone on a page is written "frog 40 74 3 hop": who, how far across and
 * down (in percent), how big (0 to 5), and what they do; "<" turns them round.
 */
import { emojiName, type EmojiId } from './emoji'
import { PLACES, type PlaceId } from './places'

export const FEELINGS = ['happy', 'sad', 'angry', 'scared', 'surprised', 'sleepy'] as const
export type Feeling = (typeof FEELINGS)[number]

export const ACTS = ['hop', 'wiggle', 'spin', 'walk', 'float'] as const
export type StoryAct = (typeof ACTS)[number]

export type Someone = { id: EmojiId; x: number; y: number; size: number; flip: boolean; act?: StoryAct }
export type BookPage = { place: PlaceId; text: string; cast: Someone[] }

export type AskKind = 'who' | 'what' | 'where' | 'feel' | 'why' | 'next'
export type Choice = { label: string; pic?: EmojiId; place?: PlaceId; feeling?: Feeling }
export type Ask = {
  kind: AskKind
  say: string
  right: Choice
  wrong: [Choice, Choice]
  /** The page that has the answer in it. */
  page: number
  /** Said when it is right. */
  tell: string
}

export type Book = {
  id: string
  title: string
  /** Who or what is on the cover. */
  hero: EmojiId
  pages: BookPage[]
  asks: Ask[]
}

const pictured = (kind: AskKind, id: string): Choice => {
  if (kind === 'where') return { label: PLACES[id as PlaceId].where, place: id as PlaceId }
  if (kind === 'feel') return { label: id, feeling: id as Feeling }
  return { label: emojiName(id as EmojiId), pic: id as EmojiId }
}

const page = (place: PlaceId, text: string, ...cast: string[]): BookPage => ({
  place,
  text,
  cast: cast.map((line) => {
    const [id, x, y, size, ...more] = line.split(' ')
    const act = more.find((word) => word !== '<') as StoryAct | undefined
    return { id: id as EmojiId, x: +x / 100, y: +y / 100, size: +size, flip: more.includes('<'), ...(act && { act }) }
  }),
})

/** Answers that are pictures: "frog elephant pig". */
const asking =
  (kind: AskKind) =>
  (say: string, options: string, at: number, tell: string): Ask => {
    const [right, ...wrong] = options.split(' ').map((id) => pictured(kind, id))
    return { kind, say, right, wrong: wrong as Ask['wrong'], page: at - 1, tell }
  }
const who = asking('who')
const what = asking('what')
const where = asking('where')
const feel = asking('feel')

/** Answers in words, with a picture beside each. */
type Words = [label: string, pic: EmojiId]
const inWords =
  (kind: AskKind) =>
  (say: string, at: number, tell: string, ...options: [Words, Words, Words]): Ask => {
    const [right, ...wrong] = options.map(([label, pic]) => ({ label, pic }))
    return { kind, say, right, wrong: wrong as Ask['wrong'], page: at - 1, tell }
  }
const why = inWords('why')
const next = inWords('next')

type Written = Omit<Book, 'id'>
const book = (title: string, hero: EmojiId, pages: BookPage[], ...asks: Ask[]): Written => ({
  title,
  hero,
  pages,
  asks,
})
const shelf = (books: Record<string, Written>): Book[] => Object.entries(books).map(([id, one]) => ({ id, ...one }))

/** Three pages each, a line or two on a page: also the first ones that she reads herself. */
export const SHORT = shelf({
  hat: book(
    'The Big Hat',
    'hat',
    [
      page('farm', 'A frog found a hat on the farm.', 'frog 34 76 3 hop', 'hat 62 80 2'),
      page('farm', 'He put it on. It was much too big!', 'frog 50 80 3 wiggle', 'hat 50 66 4 wiggle'),
      page(
        'farm',
        'So he gave it to the elephant. “Thank you!” said the elephant.',
        'frog 24 82 2 hop',
        'elephant 60 72 5 <',
        'hat 60 46 2',
      ),
    ],
    who('Who found the hat?', 'frog elephant pig', 1, 'The frog found the hat.'),
    what('What did the frog find?', 'hat boot crown', 1, 'The frog found a hat.'),
    where('Where did the frog find the hat?', 'farm sea city', 1, 'He found it on the farm.'),
    feel('How did the elephant feel?', 'happy sad angry', 3, 'The elephant was happy with the hat.'),
  ),
  ball: book(
    'Splash!',
    'ball',
    [
      page('beach', 'A dog played with a ball at the beach.', 'dog 36 80 3 hop', 'ball 62 82 1 hop'),
      page('beach', 'Splash! The ball fell into the sea.', 'dog 30 82 3 wiggle', 'ball 66 50 1 float'),
      page(
        'beach',
        'A dolphin threw the ball back. The dog was so happy!',
        'dolphin 68 50 3 hop',
        'ball 46 34 1 spin',
        'dog 30 82 3 hop',
      ),
    ],
    who('Who threw the ball back?', 'dolphin crab whale', 3, 'The dolphin threw the ball back.'),
    what('What fell into the sea?', 'ball hat cake', 2, 'The ball fell into the sea.'),
    where('Where did the dog play?', 'beach farm space', 1, 'The dog played at the beach.'),
    feel('How did the dog feel when the ball came back?', 'happy angry scared', 3, 'The dog was so happy!'),
  ),
  cake: book(
    'Oh No, the Cake!',
    'cake',
    [
      page('castle', 'A bear took a cake to the castle.', 'bear 40 80 3 walk', 'cake 58 82 2'),
      page('castle', 'The cake fell down. Oh no! The bear was sad.', 'bear 34 78 3 wiggle', 'cake 62 88 2 <'),
      page('castle', 'But the mouse liked it. “Yum, yum!” said the mouse.', 'mouse 42 84 2 hop', 'cake 62 86 2'),
    ],
    who('Who liked the cake on the floor?', 'mouse cat bear', 3, 'The mouse liked it. Yum, yum!'),
    what('What fell down?', 'cake pizza egg', 2, 'The cake fell down.'),
    where('Where did the bear take the cake?', 'castle beach snow', 1, 'He took it to the castle.'),
    feel('How did the bear feel when the cake fell down?', 'sad happy sleepy', 2, 'The bear was sad.'),
  ),
  moon: book(
    'The Cat on the Moon',
    'rocket',
    [
      page('space', 'A cat went to the moon in a rocket.', 'rocket 42 50 5 float', 'cat 68 80 2'),
      page('space', 'It was dark, and the cat was scared.', 'cat 50 80 3 wiggle'),
      page('space', 'Then a robot came to play. Now the cat was happy.', 'cat 36 80 3 hop', 'robot 64 78 3 hop'),
    ],
    who('Who came to play with the cat?', 'robot dog fairy', 3, 'The robot came to play.'),
    what('What did the cat go in?', 'rocket car sailboat', 1, 'The cat went in a rocket.'),
    where('Where did the cat go?', 'space city jungle', 1, 'The cat went up into space, to the moon.'),
    feel('How did the cat feel in the dark?', 'scared happy angry', 2, 'The cat was scared in the dark.'),
  ),
  snowman: book(
    'A Nose for the Snowman',
    'snowman',
    [
      page('snow', 'A penguin made a snowman.', 'penguin 32 80 3 hop', 'snowman 62 72 4'),
      page('snow', 'But it had no nose! The penguin was sad.', 'snowman 62 72 4', 'penguin 32 80 3 wiggle'),
      page(
        'snow',
        'A rabbit came with a carrot. “Here is a nose!” said the rabbit.',
        'penguin 24 80 3 hop',
        'snowman 56 72 4',
        'rabbit 86 80 3 <',
        'carrot 74 74 1',
      ),
    ],
    who('Who came with a nose?', 'rabbit penguin bear', 3, 'The rabbit came with a nose.'),
    what('What is the nose?', 'carrot banana icecream', 3, 'The nose is a carrot.'),
    where('Where was the penguin?', 'snow jungle beach', 1, 'The penguin was in the snow.'),
    feel('How did the penguin feel when there was no nose?', 'sad happy sleepy', 2, 'The penguin was sad.'),
  ),
  rain: book(
    'The Wet Chick',
    'umbrella',
    [
      page(
        'city',
        'It rained in the city. The chick was wet and sad.',
        'raincloud 50 24 4 float',
        'chick 50 82 2 wiggle',
      ),
      page(
        'city',
        'A duck came with a big umbrella.',
        'raincloud 30 22 3 float',
        'chick 30 84 2',
        'duck 66 80 3 walk <',
        'umbrella 66 58 4',
      ),
      page(
        'city',
        'They walked home, and they were not wet at all.',
        'umbrella 50 56 5',
        'chick 42 84 2 walk',
        'duck 60 80 3 walk',
      ),
    ],
    who('Who had the umbrella?', 'duck pig cat', 2, 'The duck had the umbrella.'),
    what('What did the duck have?', 'umbrella kite balloon', 2, 'The duck had an umbrella.'),
    where('Where did it rain?', 'city space castle', 1, 'It rained in the city.'),
    feel('How did the chick feel in the rain?', 'sad happy angry', 1, 'The chick was wet and sad.'),
  ),
  drum: book(
    'Boom, Boom, Boom!',
    'drum',
    [
      page(
        'jungle',
        'A monkey played the drum in the jungle. Boom, boom, boom!',
        'monkey 40 76 3 hop',
        'drum 60 82 2 wiggle',
      ),
      page('jungle', 'The lion could not sleep. The lion was angry!', 'lion 50 74 4 wiggle'),
      page(
        'jungle',
        'So the monkey played the violin. Now the lion could sleep.',
        'monkey 28 78 3',
        'violin 44 80 2 wiggle',
        'lion 70 78 4',
        'zzz 84 54 2 float',
      ),
    ],
    who('Who could not sleep?', 'lion monkey parrot', 2, 'The lion could not sleep.'),
    what('What did the monkey play first?', 'drum piano trumpet', 1, 'First the monkey played the drum.'),
    where('Where did the monkey play the drum?', 'jungle farm sea', 1, 'He played it in the jungle.'),
    feel('How did the lion feel when he could not sleep?', 'angry happy scared', 2, 'The lion was angry.'),
  ),
  hugs: book(
    'Eight Hugs',
    'octopus',
    [
      page('sea', 'A crab found a gem under the sea.', 'crab 38 80 3 hop', 'gem 62 82 2 wiggle'),
      page(
        'sea',
        '“This is for you,” said the crab to the octopus.',
        'crab 30 80 3',
        'gem 48 74 2',
        'octopus 70 62 4 float',
      ),
      page(
        'sea',
        'The octopus was so happy. She gave the crab eight hugs!',
        'octopus 52 58 5 hop',
        'crab 48 80 2 hop',
        'heart 78 30 2 float',
      ),
    ],
    who('Who found the gem?', 'crab fish whale', 1, 'The crab found the gem.'),
    what('What did the crab find?', 'gem shell key', 1, 'The crab found a gem.'),
    where('Where was the gem?', 'sea city snow', 1, 'It was under the sea.'),
    feel('How did the octopus feel?', 'happy sad angry', 3, 'The octopus was so happy.'),
  ),
  balloon: book(
    'Up, Up, Up!',
    'balloon',
    [
      page('fair', 'A pig got a balloon at the fair.', 'pig 40 80 3 hop', 'balloon 58 56 3 float'),
      page('fair', 'It went up, up, up! The pig was sad.', 'pig 40 82 3 wiggle', 'balloon 62 20 2 float'),
      page(
        'fair',
        'But the giraffe is very tall. She got it back!',
        'pig 26 82 3 hop',
        'giraffe 64 64 5',
        'balloon 44 32 2 wiggle',
      ),
    ],
    who('Who got the balloon back?', 'giraffe mouse cow', 3, 'The giraffe got it back.'),
    what('What went up, up, up?', 'balloon kite bird', 2, 'The balloon went up, up, up!'),
    where('Where did the pig get a balloon?', 'fair farm sea', 1, 'The pig got it at the fair.'),
    feel('How did the pig feel when the balloon went up?', 'sad happy sleepy', 2, 'The pig was sad.'),
  ),
  boo: book(
    'Boo!',
    'dragon',
    [
      page('castle', 'A dragon lived in the castle. “Boo!” said the dragon.', 'dragon 50 72 5 wiggle'),
      page(
        'castle',
        'The princess was not scared. “Boo!” said the princess.',
        'princess 38 80 3 hop',
        'dragon 70 72 4 <',
      ),
      page(
        'castle',
        'The dragon was so surprised! Then they had some popcorn.',
        'princess 32 80 3 hop',
        'dragon 64 74 4 hop <',
        'popcorn 48 84 2',
      ),
    ],
    who('Who was not scared of the dragon?', 'princess mouse sheep', 2, 'The princess was not scared.'),
    what('What did they eat?', 'popcorn cake pizza', 3, 'They had some popcorn.'),
    where('Where did the dragon live?', 'castle beach space', 1, 'The dragon lived in the castle.'),
    feel(
      'How did the dragon feel when the princess said boo?',
      'surprised sleepy angry',
      3,
      'The dragon was so surprised!',
    ),
  ),
  egg: book(
    'What Is in the Egg?',
    'egg',
    [
      page('farm', 'A chicken sat on an egg on the farm.', 'egg 50 86 2', 'chicken 50 70 3 wiggle'),
      page('farm', 'Crack, crack! What was in the egg?', 'chicken 32 80 3 hop', 'egg 62 80 3 wiggle'),
      page(
        'farm',
        'It was a little dinosaur! The chicken was so surprised.',
        'chicken 28 82 3 hop',
        'dinosaur 64 74 4 hop',
      ),
    ],
    who('Who sat on the egg?', 'chicken cow duck', 1, 'The chicken sat on the egg.'),
    what('What was in the egg?', 'dinosaur chick snake', 3, 'It was a little dinosaur!'),
    where('Where was the egg?', 'farm city space', 1, 'The egg was on the farm.'),
    feel('How did the chicken feel?', 'surprised sleepy angry', 3, 'The chicken was so surprised.'),
  ),
  race: book(
    'The Race',
    'trophy',
    [
      page('snow', 'A bear and a rabbit ran a race in the snow.', 'rabbit 64 80 3 walk', 'bear 32 78 3 walk'),
      page(
        'snow',
        'The rabbit was very fast. But then she fell asleep!',
        'rabbit 60 80 3',
        'zzz 74 60 2 float',
        'bear 22 78 3 walk',
      ),
      page('snow', 'So the bear won! He got a trophy.', 'bear 44 76 4 hop', 'trophy 70 76 2 wiggle'),
    ],
    who('Who won the race?', 'bear rabbit fox', 3, 'The bear won the race.'),
    who('Who fell asleep?', 'rabbit bear owl', 2, 'The rabbit fell asleep.'),
    what('What did the bear get?', 'trophy cake crown', 3, 'The bear got a trophy.'),
    where('Where did they run?', 'snow beach jungle', 1, 'They ran in the snow.'),
    feel('How did the bear feel when he won?', 'happy sad scared', 3, 'The bear was happy.'),
  ),
  drip: book(
    'Drip, Drip, Drip',
    'icecream',
    [
      page('beach', 'A fox had an ice cream at the beach.', 'fox 40 80 3 hop', 'icecream 58 78 2'),
      page(
        'beach',
        'The sun was very hot. Drip, drip, drip!',
        'sun 72 18 3 wiggle',
        'fox 40 80 3',
        'icecream 58 80 1 wiggle',
      ),
      page(
        'beach',
        'No more ice cream! But a cow gave him a new one.',
        'fox 30 80 3 hop',
        'icecream 50 78 2',
        'cow 70 78 3 <',
      ),
    ],
    who('Who gave the fox a new ice cream?', 'cow crab dog', 3, 'The cow gave him a new one.'),
    what('What was very hot?', 'sun moon snowflake', 2, 'The sun was very hot.'),
    where('Where was the fox?', 'beach city castle', 1, 'The fox was at the beach.'),
    feel('How did the fox feel with a new ice cream?', 'happy angry scared', 3, 'The fox was happy again.'),
  ),
  star: book(
    'The Little Star',
    'star',
    [
      page('jungle', 'A little star fell down into the jungle.', 'star 50 74 3 spin'),
      page('jungle', '“I am so sleepy,” said the star. “I cannot fly.”', 'star 40 80 3 wiggle', 'owl 68 74 3'),
      page(
        'jungle',
        'So the owl took her home, up to the sky. Goodnight, star!',
        'owl 42 34 3 float',
        'star 62 26 2 float',
      ),
    ],
    who('Who took the star home?', 'owl monkey snake', 3, 'The owl took her home.'),
    what('What fell into the jungle?', 'star ball leaf', 1, 'A little star fell down.'),
    where('Where did the star fall?', 'jungle sea fair', 1, 'She fell into the jungle.'),
    feel('How did the star feel?', 'sleepy angry scared', 2, 'The star was so sleepy.'),
  ),
})

/** Four pages, with a reason for what happens and something to guess before the last page. */
export const LONG = shelf({
  sneeze: book(
    'The Big Sneeze',
    'elephant',
    [
      page('farm', 'An elephant had a tickle in his nose.', 'elephant 50 72 5 wiggle', 'sunflower 78 80 3'),
      page(
        'farm',
        '“Ah, ah, ah!” said the elephant. All the animals hid.',
        'elephant 66 72 5 wiggle <',
        'pig 14 84 2',
        'cow 30 82 2',
      ),
      page(
        'farm',
        'The cow held on to a tree. The pig held on to the cow.',
        'tree 74 64 5',
        'cow 52 80 3 wiggle',
        'pig 28 82 3 wiggle',
      ),
      page(
        'farm',
        '“Atishoo!” Off flew the cow and the pig. “Sorry!” said the elephant.',
        'elephant 28 72 5 hop',
        'cow 66 30 3 spin',
        'pig 86 46 2 spin',
      ),
    ],
    who('Who had a tickle in his nose?', 'elephant pig cow', 1, 'The elephant had a tickle in his nose.'),
    what('What did the cow hold on to?', 'tree balloon castle', 3, 'The cow held on to a tree.'),
    where('Where was the elephant?', 'farm space sea', 1, 'The elephant was on the farm.'),
    feel('How did the animals feel when they hid?', 'scared happy sleepy', 2, 'They were scared of the big sneeze.'),
    why(
      'Why did the animals hide?',
      2,
      'They hid because a big sneeze was coming.',
      ['A big sneeze was coming.', 'elephant'],
      ['It was time for bed.', 'bed'],
      ['They were very hungry.', 'spoon'],
    ),
    next(
      'What will happen next?',
      3,
      'Hold on tight!',
      ['The elephant will sneeze.', 'elephant'],
      ['The elephant will bake a cake.', 'cake'],
      ['The tree will sing a song.', 'tree'],
    ),
  ),
  seed: book(
    'The Tall Flower',
    'sunflower',
    [
      page(
        'farm',
        'A rabbit put a seed in the ground. She gave it water every day.',
        'rabbit 36 78 3 hop',
        'water 60 78 2 wiggle',
      ),
      page('farm', 'Up came a leaf. Up came a flower!', 'rabbit 28 80 3 hop', 'leaf 54 86 1', 'sunflower 70 78 3 hop'),
      page(
        'farm',
        'It grew and grew. It was taller than the giraffe!',
        'sunflower 66 50 5 wiggle',
        'giraffe 32 68 4',
        'rabbit 82 86 1',
      ),
      page(
        'farm',
        '“I can see the whole farm!” said the rabbit, up on the flower.',
        'sunflower 56 56 5',
        'rabbit 56 20 2 hop',
        'giraffe 24 72 4',
      ),
    ],
    who('Who put the seed in the ground?', 'rabbit giraffe duck', 1, 'The rabbit put the seed in the ground.'),
    what('What did she give it every day?', 'water milk honey', 1, 'She gave it water every day.'),
    where('Where did the flower grow?', 'farm city space', 1, 'It grew on the farm.'),
    feel('How did the rabbit feel up on the flower?', 'happy sad angry', 4, 'The rabbit was happy up there.'),
    why(
      'Why did the flower grow so tall?',
      1,
      'It grew because the rabbit gave it water.',
      ['The rabbit gave it water.', 'water'],
      ['The giraffe gave it a hat.', 'hat'],
      ['It ate a pizza.', 'pizza'],
    ),
    next(
      'The flower is so tall. What will the rabbit do?',
      3,
      "Let's see!",
      ['She will climb up.', 'ladder'],
      ['She will go to sleep.', 'bed'],
      ['She will drive a bus.', 'bus'],
    ),
  ),
  cheese: book(
    'The Cheese Moon',
    'cheese',
    [
      page(
        'city',
        'A mouse looked at the moon. “It is made of cheese!” she said.',
        'moon 74 18 3 wiggle',
        'mouse 38 82 3 hop',
      ),
      page('space', 'So she got into a rocket, and up she went.', 'rocket 44 44 5 float', 'mouse 76 82 2 hop'),
      page('space', 'She took a big bite. Crunch! It was not cheese. It was rock!', 'mouse 48 78 4 wiggle'),
      page('city', 'So she went home, and had some real cheese.', 'mouse 38 80 3 hop', 'cheese 60 82 3'),
    ],
    who('Who went up to the moon?', 'mouse cat robot', 2, 'The mouse went up to the moon.'),
    what('What did she think the moon was made of?', 'cheese chocolate ice', 1, 'She thought it was made of cheese.'),
    where('Where did the rocket go?', 'space sea farm', 2, 'It went up into space.'),
    feel(
      'How did the mouse feel when she took a bite?',
      'surprised sleepy happy',
      3,
      'She was surprised. It was rock!',
    ),
    why(
      'Why did the mouse go to the moon?',
      1,
      'She went because she wanted cheese.',
      ['She wanted cheese.', 'cheese'],
      ['She wanted a new hat.', 'hat'],
      ['She was late for school.', 'clock'],
    ),
    next(
      'There is no cheese on the moon. What will the mouse do?',
      3,
      "Let's see!",
      ['She will go home.', 'house'],
      ['She will eat the rocket.', 'rocket'],
      ['She will turn into a fish.', 'fish'],
    ),
  ),
  six: book(
    'The Bear Is Six',
    'balloon',
    [
      page(
        'city',
        'Today the bear was six! He had a cake and a balloon.',
        'bear 42 78 4 hop',
        'cake 66 82 2',
        'balloon 24 56 3 float',
      ),
      page('city', 'The hedgehog stayed outside. “I pop balloons,” he said.', 'hedgehog 50 82 3 wiggle'),
      page('city', 'So the bear took the balloon away, and got a ball.', 'bear 40 78 4 hop', 'ball 64 84 2 hop'),
      page(
        'city',
        '“Come in!” said the bear. They played and played.',
        'bear 32 78 4 hop',
        'ball 54 70 2 hop',
        'hedgehog 74 82 3 hop',
      ),
    ],
    who('Who stayed outside?', 'hedgehog bear mouse', 2, 'The hedgehog stayed outside.'),
    what('What did the bear get to play with?', 'ball kite drum', 3, 'The bear got a ball.'),
    where('Where did the bear live?', 'city space sea', 1, 'The bear lived in the city.'),
    feel('How did the hedgehog feel outside?', 'sad happy angry', 2, 'The hedgehog was sad outside.'),
    why(
      'Why did the hedgehog stay outside?',
      2,
      'He stayed outside because he pops balloons.',
      ['He pops balloons.', 'balloon'],
      ['He had no shoes.', 'shoe'],
      ['He was fast asleep.', 'zzz'],
    ),
    next(
      'Now there is no balloon. What will the bear say?',
      3,
      "Let's see!",
      ['Come in!', 'door'],
      ['Go to bed!', 'bed'],
      ['Eat the ball!', 'ball'],
    ),
  ),
  leaf: book(
    'Room for One More',
    'frog',
    [
      page(
        'jungle',
        'It rained and rained. The frog sat under a leaf.',
        'raincloud 50 20 4 float',
        'leaf 50 58 5',
        'frog 50 80 2',
      ),
      page(
        'jungle',
        '“Can I come in?” said the ant. “Yes!” said the frog.',
        'leaf 50 56 5',
        'frog 42 80 2 hop',
        'ant 62 84 1 hop',
      ),
      page(
        'jungle',
        'Then came a snail, and then came a mouse. It was very full!',
        'leaf 50 54 5',
        'frog 34 80 2',
        'ant 47 86 0',
        'snail 58 84 1 hop',
        'mouse 70 82 2 hop',
      ),
      page(
        'jungle',
        'And then came the hippo. Oh no! Now they were all wet.',
        'hippo 52 66 5 hop',
        'frog 16 84 2 hop',
        'mouse 84 84 2 hop',
        'raincloud 50 18 4 float',
      ),
    ],
    who('Who came last?', 'hippo ant snail', 4, 'The hippo came last.'),
    who('Who sat under the leaf first?', 'frog mouse hippo', 1, 'The frog was there first.'),
    what('What did the frog sit under?', 'leaf umbrella bed', 1, 'The frog sat under a leaf.'),
    where('Where did it rain?', 'jungle castle city', 1, 'It rained in the jungle.'),
    feel('How did the ant feel when the frog said yes?', 'happy sad angry', 2, 'The ant was happy.'),
    why(
      'Why were they all wet at the end?',
      4,
      'They were wet because the hippo was too big.',
      ['The hippo was too big.', 'hippo'],
      ['They fell into the sea.', 'water'],
      ['They ate the leaf.', 'leaf'],
    ),
    next(
      'Here comes the hippo! What will happen?',
      3,
      "Let's see!",
      ['There will be no room.', 'hippo'],
      ['It will start to snow.', 'snowflake'],
      ['The ant will drive a car.', 'car'],
    ),
  ),
  snail: book(
    'The Slow Snail',
    'snail',
    [
      page(
        'farm',
        'A snail had a present for the duck. Off he went, very slowly.',
        'snail 40 82 3 walk',
        'gift 60 82 2',
      ),
      page('jungle', 'He went all day, and he went all night.', 'moon 70 18 3', 'snail 34 82 3 walk', 'gift 50 84 1'),
      page(
        'snow',
        'He went over the mountain, in the snow.',
        'snowflake 28 24 2 float',
        'snail 50 80 3 walk',
        'gift 66 82 1',
      ),
      page(
        'city',
        '“Happy birthday!” said the snail. “It was last week,” said the duck. “But thank you!”',
        'snail 26 84 3 hop',
        'gift 46 82 2 wiggle',
        'duck 70 78 4 hop <',
      ),
    ],
    who('Who had a present?', 'snail pig bear', 1, 'The snail had a present.'),
    what('What did he have for the duck?', 'gift cake book', 1, 'He had a present for the duck.'),
    where('Where was the mountain?', 'snow beach fair', 3, 'The mountain was in the snow.'),
    feel('How did the duck feel when the snail came?', 'happy scared angry', 4, 'The duck was happy with the present.'),
    why(
      'Why was the present late?',
      2,
      'It was late because snails are very slow.',
      ['Snails are very slow.', 'snail'],
      ['The bus was full.', 'bus'],
      ['The duck ate it.', 'duck'],
    ),
    next(
      "Here is the duck's house. What will the snail do?",
      3,
      "Let's see!",
      ['He will give her the present.', 'gift'],
      ['He will eat the present.', 'spoon'],
      ['He will go to the moon.', 'rocket'],
    ),
  ),
  hair: book(
    'Too Much Hair',
    'lion',
    [
      page('jungle', 'The lion had too much hair. He could not see!', 'lion 50 72 5 wiggle'),
      page(
        'jungle',
        'Bump! He walked into a tree. Bump! He walked into a zebra.',
        'lion 40 76 4 walk',
        'tree 16 66 4',
        'zebra 74 76 4 wiggle',
      ),
      page(
        'jungle',
        'The monkey got the scissors. Snip, snip, snip!',
        'lion 38 76 4',
        'monkey 72 76 3 hop <',
        'scissors 56 60 2 wiggle',
      ),
      page(
        'jungle',
        '“I can see!” said the lion. “Hello, everybody!”',
        'lion 50 74 4 hop',
        'zebra 20 80 3 hop',
        'monkey 80 80 3 hop',
      ),
    ],
    who('Who had the scissors?', 'monkey zebra lion', 3, 'The monkey had the scissors.'),
    what('What did the lion walk into first?', 'tree car castle', 2, 'First he walked into a tree.'),
    where('Where did the lion live?', 'jungle snow city', 1, 'The lion lived in the jungle.'),
    feel('How did the lion feel at the end?', 'happy sad scared', 4, 'The lion was happy. He could see!'),
    why(
      'Why did the lion walk into a tree?',
      1,
      'He walked into it because he could not see.',
      ['He could not see.', 'glasses'],
      ['He wanted to climb it.', 'ladder'],
      ['The tree ran very fast.', 'tree'],
    ),
    next(
      'Snip, snip, snip! What will happen next?',
      3,
      "Let's see!",
      ['The lion can see again.', 'lion'],
      ['The lion will be a fish.', 'fish'],
      ['The tree will get a haircut.', 'tree'],
    ),
  ),
  bubbles: book(
    'The Bubble Dragon',
    'dragon',
    [
      page('castle', 'A little dragon wanted to blow fire.', 'dragon 50 76 4 hop'),
      page(
        'castle',
        'But only bubbles came out. The big dragons laughed at him.',
        'dragon 36 78 3 wiggle',
        'bubbles 58 66 3 float',
      ),
      page(
        'castle',
        'One day there was a fire in the castle!',
        'fire 50 54 4 wiggle',
        'princess 20 82 3 hop',
        'dragon 82 80 3 hop <',
      ),
      page(
        'castle',
        'The little dragon blew his bubbles, and the fire went out. Hooray!',
        'dragon 30 78 4 hop',
        'bubbles 56 58 4 float',
        'princess 82 80 3 hop',
      ),
    ],
    who('Who put the fire out?', 'dragon princess cow', 4, 'The little dragon put the fire out.'),
    what('What came out when the dragon blew?', 'bubbles honey popcorn', 2, 'Bubbles came out!'),
    where('Where was the fire?', 'castle beach farm', 3, 'The fire was in the castle.'),
    feel(
      'How did he feel when the big dragons laughed?',
      'sad happy sleepy',
      2,
      'He was sad when they laughed at him.',
    ),
    why(
      'Why did the big dragons laugh at him?',
      2,
      'They laughed because he blew bubbles.',
      ['He blew bubbles.', 'bubbles'],
      ['He told a joke.', 'mouth'],
      ['He had a funny hat.', 'hat'],
    ),
    next(
      'There is a fire! What will the little dragon do?',
      3,
      "Let's see!",
      ['He will blow his bubbles.', 'bubbles'],
      ['He will play the piano.', 'piano'],
      ['He will go to sleep.', 'zzz'],
    ),
  ),
  socks: book(
    'Eight Cold Feet',
    'sock',
    [
      page('sea', 'The octopus had cold feet. “I need socks!” she said.', 'octopus 50 62 5 wiggle'),
      page(
        'sea',
        'The crab gave her two. The fish gave her five.',
        'octopus 54 58 4',
        'sock 34 80 2',
        'crab 16 82 2 hop',
        'fish 84 50 3 float <',
      ),
      page(
        'sea',
        'Seven socks! But she had eight feet. One was still cold.',
        'octopus 44 60 5 wiggle',
        'sock 76 78 2 wiggle',
      ),
      page(
        'sea',
        'So the whale gave her his hat. She put it on her last foot!',
        'whale 72 40 5 float <',
        'octopus 34 66 4 hop',
        'hat 38 86 2',
      ),
    ],
    who('Who had cold feet?', 'octopus crab whale', 1, 'The octopus had cold feet.'),
    what('What did the whale give her?', 'hat boot cake', 4, 'The whale gave her his hat.'),
    where('Where did the octopus live?', 'sea space castle', 1, 'She lived under the sea.'),
    feel('How did the octopus feel at the end?', 'happy angry scared', 4, 'She was happy, with eight warm feet.'),
    why(
      'Why did she need one more?',
      3,
      'She needed one more because she has eight feet.',
      ['She has eight feet.', 'octopus'],
      ['The fish ate a sock.', 'fish'],
      ['She had a cold nose.', 'nose'],
    ),
    next(
      'There are no more socks. What will the whale give her?',
      3,
      "Let's see!",
      ['He will give her a hat.', 'hat'],
      ['He will give her a bus.', 'bus'],
      ['He will give her a pizza.', 'pizza'],
    ),
  ),
  tidy: book(
    'The Tidy Robot',
    'robot',
    [
      page(
        'city',
        'The robot was very tidy. He put all the toys in a basket.',
        'robot 36 76 4 hop',
        'teddy 60 82 2',
        'ball 76 84 1',
      ),
      page(
        'city',
        'He put the books in the basket. He put the bed in the basket!',
        'robot 34 76 4 walk',
        'books 58 70 1',
        'bed 70 68 2 wiggle',
        'basket 64 84 3',
      ),
      page(
        'city',
        'Then he put the cat in the basket! “I am not a toy!” said the cat.',
        'cat 66 68 3 wiggle',
        'basket 66 84 3',
        'robot 28 76 4',
      ),
      page(
        'city',
        '“Sorry!” said the robot, and he gave the cat some milk.',
        'robot 30 76 4 hop',
        'milk 52 82 2',
        'cat 72 80 3 hop',
      ),
    ],
    who('Who said “I am not a toy”?', 'cat teddy dog', 3, 'The cat said it.'),
    what('What did the robot give the cat?', 'milk ball hat', 4, 'He gave the cat some milk.'),
    where('Where did the robot live?', 'city jungle sea', 1, 'The robot lived in the city.'),
    feel('How did the cat feel in the basket?', 'angry happy sleepy', 3, 'The cat was angry in the basket.'),
    why(
      'Why did the robot say sorry?',
      3,
      'He said sorry because a cat is not a toy.',
      ['A cat is not a toy.', 'cat'],
      ['He broke the bed.', 'bed'],
      ['It was very late.', 'clock'],
    ),
    next(
      'The cat is not a toy! What will the robot say?',
      3,
      "Let's see!",
      ['Sorry!', 'heart'],
      ['Goodnight!', 'moon'],
      ['Happy birthday!', 'cake'],
    ),
  ),
  skate: book(
    'The Skating Cow',
    'iceskate',
    [
      page(
        'snow',
        '“I want to skate,” said the cow. “Cows cannot skate!” said the wolf.',
        'cow 34 78 4 hop',
        'wolf 74 78 3 <',
        'iceskate 54 84 1',
      ),
      page('snow', 'She fell down. She got up. She fell down again.', 'cow 50 80 4 spin'),
      page('snow', 'But she did not stop. She tried every day.', 'sun 76 18 3', 'cow 44 78 4 walk'),
      page(
        'snow',
        'Look at her go now! “Can you teach me?” said the wolf.',
        'cow 56 70 4 spin',
        'wolf 22 82 3 hop',
        'sparkles 78 40 2 wiggle',
      ),
    ],
    who('Who wanted to skate first?', 'cow wolf penguin', 1, 'The cow wanted to skate.'),
    what('What did the cow need to skate?', 'iceskate kite spoon', 1, 'She needed ice skates.'),
    where('Where did the cow skate?', 'snow beach farm', 1, 'She skated in the snow.'),
    feel('How did the wolf feel when the cow could skate?', 'surprised sleepy angry', 4, 'The wolf was surprised!'),
    why(
      'Why can the cow skate now?',
      3,
      'She can skate because she tried every day.',
      ['She tried every day.', 'sun'],
      ['The wolf carried her.', 'wolf'],
      ['She got some milk.', 'milk'],
    ),
    next(
      'She tries every day. What will happen?',
      3,
      "Let's see!",
      ['She will learn to skate.', 'iceskate'],
      ['She will turn into a pig.', 'pig'],
      ['She will eat the snow.', 'spoon'],
    ),
  ),
  sand: book(
    'The Sandcastle',
    'castle',
    [
      page('beach', 'A seal made a castle of sand.', 'castle 60 74 4', 'seal 30 82 3 hop'),
      page(
        'beach',
        '“Can I live here?” said the crab. “Yes!” said the seal.',
        'castle 56 74 4',
        'crab 82 84 2 hop',
        'seal 26 82 3',
      ),
      page(
        'beach',
        'Then came a very big wave. Splash! No more castle.',
        'water 56 66 5 wiggle',
        'seal 22 82 3 wiggle',
        'crab 84 84 2 wiggle',
      ),
      page(
        'beach',
        '“We can make a new one,” said the crab. And they did!',
        'castle 52 70 5',
        'seal 20 84 3 hop',
        'crab 84 84 2 hop',
      ),
    ],
    who('Who wanted to live in the castle?', 'crab seal fish', 2, 'The crab wanted to live there.'),
    what('What did the seal make?', 'castle snowman boot', 1, 'The seal made a castle.'),
    where('Where was the castle?', 'beach space city', 1, 'It was at the beach.'),
    feel('How did they feel when the castle was gone?', 'sad happy sleepy', 3, 'They were sad.'),
    why(
      'Why was the castle gone?',
      3,
      'It was gone because a big wave came.',
      ['A big wave came.', 'water'],
      ['The crab ate it.', 'crab'],
      ['A dragon sat on it.', 'dragon'],
    ),
    next(
      'No more castle! What will they do?',
      3,
      "Let's see!",
      ['They will make a new one.', 'castle'],
      ['They will eat the sand.', 'spoon'],
      ['They will go to the moon.', 'rocket'],
    ),
  ),
  night: book(
    'Crunch, Crunch!',
    'goat',
    [
      page(
        'farm',
        'It was night. The sheep heard a noise. Crunch, crunch, crunch!',
        'moon 74 18 3',
        'sheep 46 80 4 wiggle',
      ),
      page(
        'farm',
        '“Is it a wolf?” said the sheep. The pig hid behind a tree.',
        'moon 74 18 3',
        'sheep 28 80 3 wiggle',
        'pig 58 82 2 wiggle',
        'pinetree 70 70 4',
      ),
      page(
        'farm',
        'The dog took a light, and went to look.',
        'moon 74 18 3',
        'dog 42 80 3 walk',
        'lantern 60 76 2 wiggle',
      ),
      page(
        'farm',
        'It was only the goat. He was eating a hat!',
        'goat 42 78 4 hop',
        'hat 64 84 2 wiggle',
        'dog 84 82 3',
        'lantern 72 76 1',
      ),
    ],
    who('Who made the noise?', 'goat wolf pig', 4, 'It was only the goat!'),
    what('What did the goat eat?', 'hat pizza sock', 4, 'The goat was eating a hat!'),
    where('Where was the noise?', 'farm space beach', 1, 'The noise was on the farm.'),
    feel('How did the sheep feel?', 'scared happy angry', 2, 'The sheep was scared.'),
    why(
      'Why was the sheep scared?',
      1,
      'She was scared because she heard a noise.',
      ['She heard a noise.', 'speaker'],
      ['She lost her shoe.', 'shoe'],
      ['It was very hot.', 'sun'],
    ),
    next(
      'The dog has a light. What will the dog do?',
      3,
      "Let's see!",
      ['He will find out who it is.', 'magnifier'],
      ['He will brush his teeth.', 'tooth'],
      ['He will swim in the sea.', 'fish'],
    ),
  ),
  wheel: book(
    'Too Small!',
    'ferriswheel',
    [
      page('fair', 'The mouse wanted to go on the big wheel.', 'ferriswheel 64 56 5 spin', 'mouse 28 84 2 hop'),
      page('fair', '“You are too small!” said the bear.', 'bear 62 76 4 wiggle <', 'mouse 30 84 2 wiggle'),
      page(
        'fair',
        'So the mouse asked the cat and the frog to come, too.',
        'cat 74 82 4 hop',
        'frog 48 84 3 hop',
        'mouse 24 84 2 hop',
      ),
      page(
        'fair',
        '“With your big friends, you can go!” said the bear. And up they all went!',
        'ferriswheel 58 52 5 spin',
        'bear 16 80 3 hop',
        'mouse 48 26 1',
        'frog 78 40 1',
        'cat 58 74 1',
      ),
    ],
    who('Who was too small?', 'mouse bear cat', 2, 'The mouse was too small.'),
    what('What did the mouse want to go on?', 'ferriswheel train slide', 1, 'The mouse wanted to go on the big wheel.'),
    where('Where was the big wheel?', 'fair farm snow', 1, 'It was at the fair.'),
    feel('How did the mouse feel when the bear said no?', 'sad happy sleepy', 2, 'The mouse was sad.'),
    why(
      'Why did the mouse stand on the frog?',
      3,
      'She stood on the frog to be bigger.',
      ['To be bigger.', 'giraffe'],
      ['To go to sleep.', 'bed'],
      ['To catch a fish.', 'fish'],
    ),
    next(
      'Now the mouse is very tall. What will the bear say?',
      3,
      "Let's see!",
      ['Now you are big!', 'ferriswheel'],
      ['Eat your carrots!', 'carrot'],
      ['It is time for bed!', 'bed'],
    ),
  ),
})
