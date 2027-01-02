/**
 * The little scenes of Good Friends: what happens at the school of the animals, what can be done about it, and what
 * follows from it. How a line for the stage is written is explained in `src/friends/script.ts`.
 *
 * In every scene one choice is clearly the kindest, and nobody is ever called bad: what hurts somebody is a mistake,
 * the one who made it feels it, too, and then it is put right.
 */
import type { BackdropId } from '../books/places'
import type { Feeling } from '../friends/feelings'
import type { Friend } from '../friends/heads'
import type { Beat } from '../friends/script'
import type { PlaceId } from '../friends/things'

export type Place = PlaceId | BackdropId

/** The feelings that are asked about, and how each can be told. */
export const TOLD_BY = {
  happy: 'Look at that big smile.',
  sad: 'Look, there is a tear.',
  angry: 'The eyebrows go right down.',
  scared: 'Look how wide the eyes are.',
  tired: 'The eyes are nearly shut.',
  surprised: 'The mouth is as round as a ball.',
  proud: 'Look, the chin is up high.',
  shy: 'Look at those red cheeks.',
} satisfies Partial<Record<Feeling, string>>
export type Asked = keyof typeof TOLD_BY

/** What cannot be told from it at a glance, or could be just as true. */
export const TOO_CLOSE: Record<Asked, readonly Asked[]> = {
  happy: ['proud', 'surprised', 'shy'],
  sad: ['tired', 'shy', 'scared'],
  angry: ['sad'],
  scared: ['surprised', 'sad', 'shy'],
  tired: ['sad', 'shy'],
  surprised: ['scared', 'happy'],
  proud: ['happy'],
  shy: ['sad', 'scared', 'tired', 'happy'],
}

type Scene = {
  id: string
  place: Place
  /** Who and what is there to begin with. */
  start: string
  story: readonly Beat[]
}
/** How does somebody feel? `after` is how it ends well. */
export type FeelScene = Scene & { who: Friend; feels: Asked; after: readonly Beat[] }

export const FEELS: FeelScene[] = [
  {
    id: 'ball',
    place: 'yard',
    who: 'cat',
    feels: 'sad',
    start: 'cat/glad 30 92 60, ball 54 92 14',
    story: [
      ['The cat plays with her ball.', 'ball 56 56 14'],
      ['Oh no! It rolls away, and it is gone.', 'ball 118 84 10 spin, >cat/sad'],
    ],
    after: [
      ['Look! The dog has found it.', '<dog:hold/happy 72 92 60, *ball 71 76 14'],
      ['Now they play together.', 'cat/glad, dog/glad, ball 51 40 14'],
    ],
  },
  {
    id: 'balloon',
    place: 'meadow',
    who: 'rabbit',
    feels: 'sad',
    start: 'rabbit:raise/glad 28 93 60, balloon 47 39 30',
    story: [['The rabbit has a red balloon.'], ['Whoosh! The wind takes it away.', 'balloon 104 4 18 fly, rabbit/sad']],
    after: [
      ['The bear has a balloon, too.', '<bear:raise/happy 74 93 60, blue=balloon 69 39 30'],
      ['He gives it to her. What a kind bear!', 'blue 47 39 30, rabbit:raise/glad, bear:give/happy 66'],
    ],
  },
  {
    id: 'castle',
    place: 'yard',
    who: 'tiger',
    feels: 'angry',
    start: 'tiger/proud 24 92 60, castle 57 93 38, dog:run/glad -20 97 58',
    story: [
      ['The tiger has built a sandcastle.'],
      ['The dog runs right through it!', 'dog/surprised 86 94 58, castle=sandheap ~ ~ 16, tiger/angry'],
    ],
    after: [
      ['The dog did not see it. He says sorry.', '<dog/sorry'],
      ['Now they build a bigger one.', 'castle=castle ~ ~ 52, tiger/glad, dog/glad'],
    ],
  },
  {
    id: 'hat',
    place: 'yard',
    who: 'fox',
    feels: 'angry',
    start: 'fox/proud 28 92 60, *hat 28 43 18, monkey:run/glad -20 95 58',
    story: [
      ['The fox has a lovely hat.'],
      ['The monkey takes it, and runs away!', 'monkey/glad 80 93 58, hat 80 44 18, >fox/angry'],
    ],
    after: [
      ['The monkey brings it back. He says sorry.', '<monkey:give/sorry 62, hat 47 66 18'],
      ['The fox says: You can try it on, too!', 'hat 62 44 18, monkey/glad, fox/glad'],
    ],
  },
  {
    id: 'cake',
    place: 'class',
    who: 'dog',
    feels: 'happy',
    start: 'dog/calm 26 92 60',
    story: [["It is the dog's birthday."], ['Look, here comes a big cake!', 'cake 62 94 38, dog/glad']],
    after: [
      ['All his friends sing for him.', 'bear/glad 51 84 56, <rabbit/glad 82 84 56, cake 66 97 34'],
      ['And everybody gets a piece.', 'dog/glad hop, *one=piece 40 74 12, *two=piece 92 72 12'],
    ],
  },
  {
    id: 'puddle',
    place: 'rain',
    who: 'frog',
    feels: 'happy',
    start: 'frog/happy 22 90 58, puddle 62 97 12',
    story: [
      ['It has rained all night.'],
      ['Splash! The frog jumps into a puddle.', 'frog/glad 62 94 58 hop, *splash 62 99 20'],
    ],
    after: [
      ['The dog wants to jump, too.', 'dog/happy 22 92 58'],
      ['Splash, splash, splash!', 'dog/glad 34 95 58 hop, frog/glad 72 94 58 hop, splash 54 100 26'],
    ],
  },
  {
    id: 'slide',
    place: 'yard',
    who: 'monkey',
    feels: 'happy',
    start: 'slide 66 92 58, monkey:sit/happy 84 50 46',
    story: [['The monkey is on the slide.'], ['Wheee! Down he goes!', 'monkey:sit/glad 22 95 54']],
    after: [
      ['The panda wants to slide, too.', 'panda:sit/happy 84 50 46, monkey/happy 13 92 56'],
      ['Wheee! Down he goes!', 'panda:sit/glad 42 96 54, monkey/glad'],
    ],
  },
  // From here on the feelings that are harder to tell.
  {
    id: 'bush',
    place: 'night',
    who: 'tiger',
    feels: 'scared',
    start: 'tiger/calm 28 92 60, bush 70 94 36',
    story: [['It is dark, and very quiet.'], ['Something moves in the bush!', 'bush shake, tiger/scared shake']],
    after: [
      ['Who is it? Come out, please.', 'bush shake'],
      ['It is only a little hedgehog!', '*hedgehog 58 96 20 hop, tiger/glad'],
    ],
  },
  {
    id: 'bedtime',
    place: 'bedtime',
    who: 'panda',
    feels: 'tired',
    start: 'panda/happy 30 92 60, teddy 60 93 26, car 80 95 15',
    story: [['The panda has played all day long.'], ['Now it is late.', 'panda/tired']],
    after: [
      ['He lies down with his teddy.', 'panda:sleep/asleep 40 94 62, teddy 72 94 26'],
      ['Good night, panda. Sleep well.', 'zzz 34 54 18'],
    ],
  },
  {
    id: 'run',
    place: 'yard',
    who: 'dog',
    feels: 'tired',
    start: 'dog:run/glad 14 92 60',
    story: [
      ['The dog runs round the yard, 10 times.', 'dog:run/glad 88 92 60'],
      ['Now he can hardly stand.', '<dog/tired 42 92 60'],
    ],
    after: [
      ['He sits down and has a drink.', 'dog:sit/calm, *juice 62 93 22'],
      ['Ah! That was good.', 'dog/glad'],
    ],
  },
  {
    id: 'box',
    place: 'class',
    who: 'bear',
    feels: 'surprised',
    start: 'bear/happy 28 92 60, box 66 94 32',
    story: [
      ['What is in the box?', 'bear:give/happy 36'],
      ['Pop! Something jumps out!', 'bear/surprised 30, box=openbox, duck 66 66 26 hop'],
    ],
    after: [
      ['Quack! It is a toy duck.', 'duck ~ 60 hop'],
      ['The bear gives it a little kiss.', 'duck 46 74 24, bear:give/glad, heart 42 34 14'],
    ],
  },
  {
    id: 'chick',
    place: 'yard',
    who: 'fox',
    feels: 'surprised',
    start: 'fox/happy 28 92 60, hat 64 95 26',
    story: [
      ['There is a hat in the grass.'],
      ['Who is that under it?', 'chick 64 95 20, *hat 64 82 24, fox/surprised'],
    ],
    after: [
      ['Cheep! It is a little chick.', 'chick hop, hat hop'],
      ['The hat looks very smart on it.', 'fox/glad, chick hop, hat hop'],
    ],
  },
  {
    id: 'shoes',
    place: 'class',
    who: 'monkey',
    feels: 'proud',
    start: 'monkey:sit/calm 32 92 60, shoe=trainers 60 94 20',
    story: [
      ['The monkey puts on his shoes.', 'shoe 46 95 18'],
      ['He has tied them all by himself!', 'monkey/proud, *shoe 27 95 12, *other=trainers 36 95 12'],
    ],
    after: [
      ['All his friends clap.', '<cat/glad 84 90 58, <bear/glad 62 90 58'],
      ['Well done, monkey!', 'medal 32 40 20 hop, cat/glad hop, bear/glad hop'],
    ],
  },
  {
    id: 'rainbow',
    place: 'class',
    who: 'rabbit',
    feels: 'proud',
    start: 'rabbit/calm 24 92 60, easel 57 91 56',
    story: [
      ['The rabbit has painted a rainbow.', 'easel=easelrainbow'],
      ['How beautiful!', 'rabbit/proud, <panda/surprised 88 92 58'],
    ],
    after: [
      ['The teacher comes to see it, too.', '-panda, <lion/glad 88 93 74'],
      ['He wants to hang it on the wall.', 'rabbit/glad hop, lion/glad'],
    ],
  },
  {
    id: 'firstday',
    place: 'class',
    who: 'frog',
    feels: 'shy',
    start: 'frog/calm 50 93 60',
    story: [
      ["It is the frog's first day at school."],
      ['Everybody looks at her.', 'cat/happy 17 91 58, <dog/happy 84 91 58, frog/shy'],
    ],
    after: [
      ['The cat waves. Hello, frog!', 'cat:wave/glad'],
      ['Now the frog smiles, too.', 'frog:wave/happy, dog:wave/glad'],
    ],
  },
]

/** What makes somebody feel something: what it is, and what it would do to most of us. */
export const REASONS = {
  gift: ['A present', 'happy'],
  icecream: ['An ice cream', 'happy'],
  rainbow: ['A rainbow', 'happy'],
  brokencar: ['A broken toy', 'sad'],
  knee: ['A sore knee', 'sad'],
  lightning: ['Thunder', 'scared'],
  spider: ['A big spider', 'scared'],
  mudpicture: ['A spoilt picture', 'angry'],
  mountain: ['A long walk', 'tired'],
} satisfies Record<string, readonly [what: string, feels: Asked]>
export type ReasonId = keyof typeof REASONS

/** Somebody feels something. Why? The first of the reasons is the true one. */
export type WhyScene = {
  id: string
  place: Place
  who: Friend
  feels: Asked
  reasons: readonly [right: ReasonId, ...others: ReasonId[]]
  because: Beat
  after: readonly Beat[]
}

export const WHYS: WhyScene[] = [
  {
    id: 'present',
    place: 'yard',
    who: 'dog',
    feels: 'happy',
    reasons: ['gift', 'brokencar', 'spider'],
    because: ['He has got a present.', 'gift 64 94 30'],
    after: [
      ['What is in it?', 'dog/happy 36, gift shake'],
      ['A ball! Catch it, dog!', 'gift=openbox ~ ~ 26, ball 56 34 16 hop, dog/glad'],
    ],
  },
  {
    id: 'cone',
    place: 'yard',
    who: 'frog',
    feels: 'happy',
    reasons: ['icecream', 'knee', 'lightning'],
    because: ['She has got an ice cream.', '*icecream 47 74 22, frog:give/glad'],
    after: [
      ['Who would like to try it?', '<cat/happy 78 92 58'],
      ['Yum! They share it.', 'cat/glad 66, frog:give/glad'],
    ],
  },
  {
    id: 'toy',
    place: 'class',
    who: 'rabbit',
    feels: 'sad',
    reasons: ['brokencar', 'gift', 'rainbow'],
    because: ['Her toy car is broken.', 'car=brokencar 58 95 22'],
    after: [
      ['The teacher can mend it.', '<lion:give/happy 84 93 74'],
      ['It is as good as new!', 'car=car 58 95 24 hop, rabbit/glad, lion/glad'],
    ],
  },
  {
    id: 'knee',
    place: 'yard',
    who: 'bear',
    feels: 'sad',
    reasons: ['knee', 'icecream', 'rainbow'],
    because: ['He fell over, and his knee hurts.', 'bear:sit/sad'],
    after: [
      ['The cat brings him a plaster.', '<cat:give/happy 66 92 58, *plaster 51 70 9'],
      ['Now it is much better.', 'plaster 39 89 8, bear:sit/glad, cat/glad'],
    ],
  },
  {
    id: 'storm',
    place: 'rain',
    who: 'cat',
    feels: 'scared',
    reasons: ['lightning', 'icecream', 'gift'],
    because: ['There is thunder in the sky.', 'lightning 74 54 40, cat/scared shake'],
    after: [
      ['The thunder goes away again.', '-lightning, cat/calm'],
      ['And look! A rainbow!', 'rainbow 72 62 50, cat/glad'],
    ],
  },
  {
    id: 'spider',
    place: 'class',
    who: 'monkey',
    feels: 'scared',
    reasons: ['spider', 'rainbow', 'gift'],
    because: ['There is a big spider.', 'spider 68 50 24, monkey/scared shake'],
    after: [
      ['It only wants to say hello.', 'spider 64 78 24 hop, monkey/surprised'],
      ['Hello, little spider!', 'monkey:wave/happy, spider hop'],
    ],
  },
  {
    id: 'paint',
    place: 'class',
    who: 'fox',
    feels: 'angry',
    reasons: ['mudpicture', 'gift', 'icecream'],
    because: ['There is paint on her picture.', 'easel=easelspoilt 58 91 52'],
    after: [
      ['The panda is sorry. It was a mistake.', '<panda/sorry 88 92 58'],
      ['They paint a new one together.', 'easel=easelsun, fox/glad, panda/glad'],
    ],
  },
  {
    id: 'walk',
    place: 'meadow',
    who: 'tiger',
    feels: 'tired',
    reasons: ['mountain', 'gift', 'spider'],
    because: ['He has walked a long, long way.', 'mountain 78 62 34'],
    after: [
      ['He lies down in the grass.', 'tiger:sleep/asleep 40 93 62'],
      ['Sleep well, tiger.', 'zzz 36 54 18'],
    ],
  },
]

/** What can be said, and what the others make of it when it does not fit. */
export const PHRASES = {
  please: ['Please!', 'Please? What would you like?'],
  thanks: ['Thank you!', 'Thank you? What for?'],
  sorry: ['Sorry!', 'Sorry? You did nothing wrong.'],
  excuse: ['Excuse me!', 'Excuse me? Nobody is in your way.'],
  morning: ['Good morning!', 'Good morning? We have said that already.'],
  bye: ['Goodbye!', 'Goodbye? But you are not going home!'],
} satisfies Record<string, readonly [says: string, puzzled: string]>
export type PhraseId = keyof typeof PHRASES

/** What can somebody say? The first of the words is the one that fits. `other` is who hears it. */
export type WordScene = Scene & {
  who: Friend
  other: Friend
  words: readonly [right: PhraseId, ...others: PhraseId[]]
  after: readonly Beat[]
}

export const WORDS: WordScene[] = [
  {
    id: 'arriving',
    place: 'gate',
    who: 'bear',
    other: 'lion',
    start: '<lion/happy 76 90 72, bear/happy -20 93 60',
    story: [['The bear comes to school.', 'bear/happy 28 93 60'], ['The teacher is waiting at the door.']],
    words: ['morning', 'sorry', 'bye'],
    after: [['Good morning, bear! How nice to see you.', 'lion:wave/glad, bear/glad']],
  },
  {
    id: 'classroom',
    place: 'class',
    who: 'rabbit',
    other: 'tiger',
    start: '<tiger/happy 66 91 58, <frog/happy 88 91 56, rabbit/happy -20 93 60',
    story: [['The rabbit comes into the classroom.', 'rabbit/happy 24 93 60'], ['Her friends are there already.']],
    words: ['morning', 'bye', 'thanks'],
    after: [['Good morning, rabbit!', 'tiger:wave/glad, frog:wave/glad, rabbit/glad']],
  },
  {
    id: 'homecat',
    place: 'gate',
    who: 'cat',
    other: 'lion',
    start: 'lion/happy 74 90 72, cat/happy 46 93 58, bag 59 94 20',
    story: [['School is over.'], ['The cat takes her bag and goes home.', '<cat/happy 26, *bag 39 90 18']],
    words: ['bye', 'morning', 'please'],
    after: [['Goodbye, cat! See you tomorrow.', '<lion:wave/glad, >cat:wave/glad 20']],
  },
  {
    id: 'homedog',
    place: 'yard',
    who: 'dog',
    other: 'monkey',
    start: 'dog/happy 30 92 58, <monkey/glad 66 91 56, <fox/glad 88 91 56, ball 52 46 13',
    story: [
      ['The dog has to go home now.', 'ball 77 40 13, <dog/calm 24'],
      ['His friends play on.', 'monkey/happy, fox/happy, >dog'],
    ],
    words: ['bye', 'morning', 'please'],
    after: [['Goodbye, dog! See you tomorrow.', 'monkey:wave/glad, fox:wave/glad, dog:wave/glad']],
  },
  {
    id: 'biscuit',
    place: 'yard',
    who: 'monkey',
    other: 'fox',
    start: 'monkey/happy 28 92 60, <fox:hold/happy 74 92 60, *cookie 74 73 12',
    story: [['The fox gives the monkey a cookie.', 'fox:give/happy 62, cookie 45 62 14, monkey/glad']],
    words: ['thanks', 'morning', 'sorry'],
    after: [['You are welcome, monkey!', 'fox/glad, monkey:hold/glad, cookie 28 74 12']],
  },
  {
    id: 'windyhat',
    place: 'meadow',
    who: 'tiger',
    other: 'frog',
    start: 'tiger/happy 28 92 60, *hat 28 42 18, frog/happy 78 92 56',
    story: [
      ["The wind takes the tiger's hat.", 'hat 88 30 18 fly, tiger/surprised'],
      ['The frog brings it back to him.', '<frog:give/happy 62, hat 46 66 18, tiger/glad'],
    ],
    words: ['thanks', 'bye', 'please'],
    after: [['You are welcome, tiger!', 'hat 28 42 18, frog/glad, tiger/glad']],
  },
  {
    id: 'juice',
    place: 'lunch',
    who: 'frog',
    other: 'bear',
    start: 'frog/sad 26 89 58, <bear/happy 76 89 60, table 51 99 26, *juice 66 76 20',
    story: [['The frog is so thirsty.'], ['The bear has some juice.', 'frog/happy, juice hop']],
    words: ['please', 'bye', 'sorry'],
    after: [['Of course! Here you are.', 'juice 36 76 20, frog/glad, bear/glad']],
  },
  {
    id: 'crayon',
    place: 'class',
    who: 'dog',
    other: 'cat',
    start: 'dog/happy 26 92 60, <cat:hold/happy 74 92 60, *crayon 74 73 14',
    story: [['The dog would like the green crayon.'], ['The cat has got it.', 'crayon hop']],
    words: ['please', 'morning', 'bye'],
    after: [['Of course! Here you are.', 'cat:give/glad 62, crayon 44 64 14, dog/glad']],
  },
  {
    id: 'foot',
    place: 'yard',
    who: 'bear',
    other: 'rabbit',
    start: 'bear/happy 26 92 60, rabbit/happy 62 92 60',
    story: [
      ["Oops! The bear steps on the rabbit's foot.", 'bear/surprised 44, <rabbit/surprised 66'],
      ['Ouch! That hurts.', 'rabbit/crying, bear/sorry 36'],
    ],
    words: ['sorry', 'morning', 'thanks'],
    after: [['That is all right. It is better already.', 'rabbit/happy, bear/happy']],
  },
  {
    id: 'spill',
    place: 'lunch',
    who: 'monkey',
    other: 'panda',
    start: 'monkey/glad 26 89 60, <panda/happy 76 89 60, table 51 99 26, *juice 62 76 20',
    story: [
      ["Oops! The monkey knocks over the panda's juice.", 'juice 52 77 20 fall, monkey/surprised, panda/surprised'],
      ['It is all over the table.', 'juice=puddle 51 79 6, panda/sad, monkey/sorry'],
    ],
    words: ['sorry', 'bye', 'please'],
    after: [['That is all right. We can wipe it up.', '-juice, panda/happy, monkey/happy']],
  },
  {
    id: 'past',
    place: 'class',
    who: 'panda',
    other: 'tiger',
    start: 'panda/happy 20 93 60, tiger/glad 54 91 60, <cat/glad 78 91 58',
    story: [
      ['The panda wants to get past.', 'panda/calm 26'],
      ['His friends do not see him.', 'tiger/glad, cat/glad'],
    ],
    words: ['excuse', 'bye', 'morning'],
    after: [['Oh! Come through, panda.', 'tiger/happy 42 88 58, cat/happy 89 88 58, panda/glad 66 96 60']],
  },
  {
    id: 'question',
    place: 'class',
    who: 'fox',
    other: 'lion',
    start: 'fox/calm 22 93 58, lion/happy 60 91 74, <dog/happy 88 93 56',
    story: [
      ['The fox has a question.', 'fox/puzzled'],
      ['But the teacher is talking to the dog.', 'dog/glad'],
    ],
    words: ['excuse', 'morning', 'bye'],
    after: [['Yes, fox? What is it?', '<lion/happy, fox/glad']],
  },
]

/** One thing that can be done: what is on its card, how it is named, and what follows from it. */
export type Way = { card: string; says: string; then: readonly Beat[] }
/** Something happens, and there are two or three things that can be done. The first is the kindest. */
export type DeedScene = Scene & { ask: string; ways: readonly [kind: Way, ...others: Way[]] }

const tap = (on: string, says: string, changes = ''): Beat => [says, changes, on]
/** Three pushes for the swing, each a little higher. */
const pushes = [1, 2, 3].map((n) => tap('swing', `${n}.`, 'swing swing'))
/** Three breaths with a balloon that grows and shrinks, and Twinkle breathes with them. What the friend does meanwhile is up to each scene. */
const breaths = (first: string, second: string, third: string): Beat[] =>
  [first, second, third].flatMap((who): Beat[] => [
    tap('air', 'Breathe in.', 'air ~ ~ 62 slow, star ~ ~ 29 slow'),
    ['And breathe out.', `air ~ ~ 26 slow, star ~ ~ 21 slow, ${who}`],
  ])
/** One beat of the drum for every number up to five. */
const drumming = (...who: [string, string, string, string, string]): Beat[] =>
  who.map((changes, i) => tap('drum', `${i + 1}.`, `drum hop, ${changes}`))

export const HELPING: DeedScene[] = [
  {
    id: 'tower',
    place: 'class',
    start: 'rabbit/proud 26 92 58, tower 54 93 44, <bear/happy 86 93 60',
    story: [
      ['The rabbit has built a tower.'],
      ['Crash! It falls down.', 'tower=fallen ~ ~ 19 shake, rabbit/crying, bear/surprised'],
    ],
    ask: 'What can the bear do?',
    ways: [
      {
        card: 'bear:give/happy 28 96 74, tower 76 96 72',
        says: 'Help her to build it?',
        then: [
          ['The bear helps her to build it again.', 'bear:give/happy 78, tower=tower ~ ~ 44, rabbit/happy'],
          ['Look! It is higher than before.', 'tower=hightower ~ ~ 84, rabbit/glad, bear/glad 84'],
        ],
      },
      {
        card: 'bear:point/glad 30 96 74, fallen 76 95 28',
        says: 'Laugh at her?',
        then: [
          ['The bear laughs.', 'bear:point/glad'],
          ['Now the rabbit is even sadder.', '<rabbit/crying 18, bear/sorry'],
        ],
      },
    ],
  },
  {
    id: 'fall',
    place: 'yard',
    start: 'monkey:run/glad 16 92 58, <cat/happy 84 92 58',
    story: [
      ['The monkey runs and falls over.', 'monkey:sit/surprised 36 92 58'],
      ['Ouch! His knee hurts.', 'monkey:sit/crying'],
    ],
    ask: 'What can the cat do?',
    ways: [
      {
        card: '<cat:give/happy 72 96 74, monkey:sit/sad 28 96 70',
        says: 'Help him up?',
        then: [
          ['The cat helps him up.', 'cat:give/happy 64, monkey/sad, *plaster 50 66 9'],
          ['A plaster, a hug, and it is better.', 'plaster 33 84 8, monkey/glad, <cat:hug/happy 58, heart 47 30 16'],
        ],
      },
      {
        card: 'cat:run/glad 66 94 76, monkey:sit/crying 24 97 48',
        says: 'Play on without him?',
        then: [
          ['The cat runs on.', '>cat:run/glad 90 88 50'],
          ['The monkey sits there, all alone.', '<cat/sorry, monkey:sit/crying'],
        ],
      },
    ],
  },
  {
    id: 'nolunch',
    place: 'lunch',
    start: 'panda/happy 24 89 60, <rabbit/happy 76 89 58, table 50 99 26, *lunch=lunchbox 68 76 16',
    story: [
      ['The panda has forgotten his lunch.', 'panda/surprised'],
      ['And he is so hungry!', 'panda/sad'],
    ],
    ask: 'What can the rabbit do?',
    ways: [
      {
        card: '<rabbit:give/happy 76 96 72, panda/glad 26 96 72, *sandwich 50 66 24',
        says: 'Share her lunch?',
        then: [
          ['The rabbit shares her lunch.', 'rabbit:give/happy 66, *sandwich 40 76 16, panda/happy'],
          ['Half for you, and half for me!', 'rabbit/glad 74, *second=sandwich 66 76 16, -lunch, panda/glad'],
        ],
      },
      {
        card: 'rabbit:hold/glad 50 98 84, *sandwich 50 72 28',
        says: 'Eat it all herself?',
        then: [
          ['The rabbit eats it all herself.', 'rabbit:hold/glad, *sandwich 76 72 14, -lunch'],
          ['The panda can only watch.', '-sandwich, panda/crying, rabbit/sorry'],
        ],
      },
    ],
  },
  {
    id: 'heavy',
    place: 'class',
    start: 'frog/happy 24 92 58, box 48 94 38, <tiger/happy 84 92 60',
    story: [
      ['The frog has to carry a big box.', 'frog:give/happy 28'],
      ['It is much too heavy for her.', 'frog/tired, box shake'],
    ],
    ask: 'What can the tiger do?',
    ways: [
      {
        card: 'frog:give/happy 20 96 66, box 50 82 40, <tiger:give/happy 80 96 66',
        says: 'Carry it with her?',
        then: [
          ['They carry it together.', 'tiger:give/happy 70, frog:give/happy, box 49 80 34'],
          ['Together it is easy!', 'frog/glad, tiger/glad, box 49 94 34'],
        ],
      },
      {
        card: 'tiger:hips/calm 32 96 78, box 76 96 44',
        says: 'Only watch her?',
        then: [
          ['The tiger only watches.', 'tiger:hips/calm, frog:give/tired, box 49 82 36'],
          ['Bump! Now the box is on the floor.', 'box 50 95 36 fall, frog:sit/crying, tiger/sorry'],
        ],
      },
    ],
  },
  {
    id: 'umbrella',
    place: 'rain',
    start: 'cat/sad 24 92 58, <bear/happy 76 92 60, *umbrella 70 48 38',
    story: [['It is raining.'], ['The cat gets wet.', 'cat/sad shake']],
    ask: 'What can the bear do?',
    ways: [
      {
        card: 'cat/happy 31 97 62, bear/happy 64 97 64, *umbrella 48 44 42',
        says: 'Share his umbrella?',
        then: [
          ['The bear shares his umbrella.', 'bear/happy 54, umbrella 42 46 46, cat/happy 30'],
          ['There is room for 2.', 'bear/glad, cat/glad'],
        ],
      },
      {
        card: 'bear:walk/calm 64 97 70, *umbrella 66 40 38, cat/sad 20 97 44',
        says: 'Walk on alone?',
        then: [
          ['The bear walks on.', '>bear/calm 92, umbrella 92 48 38'],
          ['Now the cat is wet all over.', 'cat/crying shake, <bear/sorry'],
        ],
      },
    ],
  },
  {
    id: 'stuck',
    place: 'yard',
    start: 'tree 64 90 84, *ball 62 34 13, tiger/sad 22 93 60, <monkey/happy 90 93 58',
    story: [["The tiger's ball is in the tree."], ['He cannot reach it.', 'tiger:raise/sad 34']],
    ask: 'What can the monkey do?',
    ways: [
      {
        card: 'tree 54 98 94, *monkey:hang/happy 42 80 58, *ball 66 34 18',
        says: 'Climb up and get it?',
        then: [
          ['The monkey climbs up and gets it.', '*monkey:hang/happy 74 72 50, tiger/happy'],
          ['Here you are, tiger! Catch!', 'ball 42 30 13, monkey/glad 78 93 58, tiger/glad'],
        ],
      },
      {
        card: 'monkey:point/glad 34 96 76, <tiger/sad 78 97 54',
        says: 'Laugh at him?',
        then: [
          ['The monkey laughs.', 'monkey:point/glad'],
          ['That does not help the tiger.', 'tiger/crying 26, monkey/sorry'],
        ],
      },
    ],
  },
]

export const TURNS: DeedScene[] = [
  {
    id: 'swing',
    place: 'yard',
    start: 'swing@bear/glad 62 94 88 swing, rabbit/happy 18 92 56',
    story: [
      ['The bear is on the swing.', 'swing swing'],
      ['The rabbit wants to swing, too.', 'rabbit/sad, swing swing'],
    ],
    ask: 'What can they do?',
    ways: [
      {
        card: 'swing@rabbit/glad 60 98 92, bear:cheer/happy 18 97 50',
        says: 'Take turns?',
        then: [
          ['First the bear. Push the swing!', 'rabbit/happy'],
          ...pushes,
          ["Now it is the rabbit's turn.", 'swing@rabbit/glad, bear/happy 18 92 58, -rabbit'],
          ...pushes,
          ['Taking turns is fun for both.', 'bear/glad, swing swing'],
        ],
      },
      {
        card: 'swing@bear/glad 62 98 92, rabbit/crying 18 97 48',
        says: 'Swing on and on?',
        then: [
          ['The bear swings on and on.', 'swing swing'],
          ['The rabbit waits and waits.', 'rabbit/crying, swing@bear/sorry'],
        ],
      },
    ],
  },
  {
    id: 'biscuits',
    place: 'lunch',
    start:
      'dog/happy 22 89 60, <cat/happy 78 89 60, table 50 99 26, *one=cookie 35 77 11, *two=cookie 45 77 11, *three=cookie 55 77 11, *four=cookie 65 77 11',
    story: [['Here are 4 biscuits.'], ['The dog and the cat both like them.', 'dog/glad, cat/glad']],
    ask: 'How can they share?',
    ways: [
      {
        card: 'dog/glad 22 78 62, <cat/glad 78 78 62, *one=cookie 15 97 18, *two=cookie 31 97 18, *three=cookie 69 97 18, *four=cookie 85 97 18',
        says: '2 for each?',
        then: [
          ['2 for the dog, and 2 for the cat.', 'one 28 77 11, two 37 77 11, three 63 77 11, four 72 77 11'],
          ['That is fair. Munch, munch!', '-one, -two, -three, -four, dog/glad hop, cat/glad hop'],
        ],
      },
      {
        card: 'dog/glad 26 78 64, <cat/crying 80 82 52, *one=cookie 10 97 18, *two=cookie 25 97 18, *three=cookie 40 97 18, *four=cookie 55 97 18',
        says: 'All 4 for the dog?',
        then: [
          [
            'The dog takes all 4.',
            'one 26 77 11, two 35 77 11, three 44 77 11, four 53 77 11, dog/glad, cat/surprised',
          ],
          ['The cat has none at all.', 'cat/crying, dog/sorry'],
        ],
      },
    ],
  },
  {
    id: 'oneball',
    place: 'yard',
    start: 'tiger/happy 24 92 60, <monkey/happy 76 92 60, ball 50 93 15',
    story: [
      ['There is only 1 ball.'],
      ['The tiger and the monkey both want it.', 'tiger:give 32, monkey:give 68, *ball 50 64 15'],
    ],
    ask: 'What can they do?',
    ways: [
      {
        card: 'tiger/glad 20 96 64, <monkey/glad 80 96 64, ball 50 34 20',
        says: 'Throw it to each other?',
        then: [
          ['The tiger throws it to the monkey.', 'tiger/glad 20, monkey:hold/happy 80, ball 79 74 15'],
          ['And the monkey throws it back!', 'monkey/glad, tiger/glad, ball 40 30 15'],
        ],
      },
      {
        card: '<tiger:pull/angry 24 96 66, monkey:pull/angry 76 96 66, *ball 50 62 20',
        says: 'Pull at it?',
        then: [
          ['They pull and pull.', '<tiger:pull/angry 28, >monkey:pull/angry 72, ball shake'],
          ['Bump! Now they both sit on the ground.', '>tiger:sit/crying 20, <monkey:sit/crying 80, ball 50 93 15'],
        ],
      },
    ],
  },
  {
    id: 'greencrayon',
    place: 'class',
    start: 'panda:give/happy 24 92 60, easel=easel 54 91 56, *crayon 38 62 14, <fox/happy 86 92 58',
    story: [['The panda paints with the green crayon.'], ['The fox needs it, too.', 'fox/puzzled']],
    ask: 'What can the fox do?',
    ways: [
      {
        card: 'fox:hold/happy 50 98 84, *question 80 42 30',
        says: 'Ask, and wait a little?',
        then: [
          ['The fox asks, and waits a little.', 'fox/calm, easel=easelsun'],
          ['Here you are, fox! I have finished.', 'crayon 74 66 14, fox/glad, panda/glad'],
        ],
      },
      {
        card: 'fox:give/cross 30 96 74, *crayon 60 56 26, <panda/surprised 82 97 54',
        says: 'Take it away?',
        then: [
          ['The fox takes it away.', 'crayon 80 62 14, fox:hold/cross, panda/surprised'],
          ['Now the panda cannot finish.', 'panda/crying, fox/sorry'],
        ],
      },
    ],
  },
  {
    id: 'dinobook',
    place: 'class',
    start: 'cat/happy 22 92 60, <bear/happy 78 92 60, *book 50 92 20',
    story: [
      ['There is 1 book about dinosaurs.'],
      ['The cat and the bear both want it.', 'cat:give 32, bear:give 68, book 50 68 20'],
    ],
    ask: 'What can they do?',
    ways: [
      {
        card: 'cat:sit/glad 28 96 70, <bear:sit/glad 72 96 70, *book 50 97 30',
        says: 'Look at it together?',
        then: [
          ['They look at it together.', 'cat:sit/happy 34, bear:sit/happy 66, book 50 95 20'],
          ['Look at that long neck! Roar!', 'dinosaur 50 50 34 hop, cat:sit/glad, bear:sit/glad'],
        ],
      },
      {
        card: '<cat:pull/angry 24 96 66, bear:pull/angry 76 96 66, *book 50 66 24',
        says: 'Pull at it?',
        then: [
          ['They pull and pull.', '<cat:pull/angry 28, >bear:pull/angry 72, book shake'],
          ['Oh no! Now the book is torn.', '>cat/crying 20, <bear/crying 80, book=tornbook 50 93 16'],
        ],
      },
    ],
  },
]

export const AT_SCHOOL: DeedScene[] = [
  {
    id: 'answer',
    place: 'class',
    start: '<lion/happy 84 92 76, board=blackboard 50 42 36, fox/calm 20 93 58, panda/calm 44 90 52',
    story: [
      ['The teacher asks: What is 2 and 1?', 'lion:point/happy'],
      ['The fox knows it!', 'fox/glad'],
    ],
    ask: 'What can the fox do?',
    ways: [
      {
        card: 'fox:raise/happy 46 98 88',
        says: 'Put her hand up?',
        then: [
          ['The fox puts her hand up.', 'fox:raise/happy'],
          ['Yes, fox? 3! That is right.', 'fox/proud, lion/glad, panda/glad'],
        ],
      },
      {
        card: 'fox:stand/glad 34 98 86, *noise 78 66 48',
        says: 'Shout it out?',
        then: [
          ['The fox shouts it out.', 'fox/glad, *noise 36 62 24 shake'],
          ['Oh! That was much too loud.', 'lion/surprised, panda/scared, -noise, fox/sorry'],
        ],
      },
      {
        card: 'table 50 97 36, fox/glad 50 64 62',
        says: 'Climb on the table?',
        then: [
          ['The fox climbs on the table.', 'table 21 94 24, fox/glad 21 72 54, lion/surprised'],
          ['Oh dear! It wobbles.', 'table shake, fox/scared shake, panda/scared'],
        ],
      },
    ],
  },
  {
    id: 'line',
    place: 'class',
    start: 'cat/happy 82 92 54, bear/happy 62 92 56, rabbit/happy 42 92 54, dog/happy -20 93 56',
    story: [['They all line up to go outside.'], ['Here comes the dog.', 'dog/happy 14 93 56']],
    ask: 'What can the dog do?',
    ways: [
      {
        card: 'dog/happy 20 96 62, rabbit/calm 50 96 58, bear/calm 80 96 60',
        says: 'Stand at the end?',
        then: [
          ['The dog stands at the end.', 'dog/happy 22'],
          ['Off they go, one after the other!', 'dog/glad 34, rabbit/glad 56, bear/glad 76, cat/glad 96'],
        ],
      },
      {
        card: 'dog:give/cross 26 96 66, rabbit/surprised 58 96 58, bear/surprised 84 96 58',
        says: 'Push to the front?',
        then: [
          ['The dog pushes.', 'dog:give/cross 24, rabbit/surprised 46'],
          [
            'Bump! Now they all fall over.',
            'rabbit:sit/crying 46, bear:sit/surprised 66, cat:sit/crying 88, dog:sit/sorry 20',
          ],
        ],
      },
      {
        card: '*table 50 90 58, dog:sit/calm 50 99 62',
        says: 'Hide under the table?',
        then: [
          ['The dog hides under the table.', '*table 0 94 34, dog:sit/calm 15 97 42'],
          ['Now the others go without him.', '-cat, -bear, -rabbit, dog:sit/sad'],
        ],
      },
    ],
  },
  {
    id: 'storytime',
    place: 'class',
    start: '<lion:sit/happy 82 92 76, *book 82 92 18, bear:sit/happy 50 94 58, rabbit:sit/happy 22 94 58',
    story: [['The teacher reads a story.'], ['The rabbit has something to tell the bear.', 'rabbit:sit/glad']],
    ask: 'What can the rabbit do?',
    ways: [
      {
        card: 'rabbit:sit/calm 30 97 76, *book 76 92 32',
        says: 'Listen, and tell him later?',
        then: [
          ['The rabbit listens to the story.', 'rabbit:sit/calm, bear:sit/calm'],
          ['And after that she tells him everything.', 'rabbit:sit/glad 28, <bear:sit/glad, lion:sit/glad'],
        ],
      },
      {
        card: 'rabbit:sit/glad 28 97 70, *noise 50 62 24, bear:sit/surprised 76 97 66',
        says: 'Talk to him now?',
        then: [
          ['The rabbit talks and talks.', 'rabbit:sit/glad 28, *noise 38 66 18 shake, bear:sit/surprised'],
          ['Now nobody can hear the story.', '-noise, bear:sit/sad, lion:sit/sad, rabbit:sit/sorry'],
        ],
      },
      {
        card: 'rabbit:raise/glad 30 97 74, plane 74 44 30',
        says: 'Throw a paper plane?',
        then: [
          ['Whoosh! There it goes.', 'rabbit:raise/glad, *plane 52 30 12 fly'],
          ["It lands on the teacher's nose!", 'plane 76 63 12, lion:sit/surprised, rabbit:sit/sorry'],
        ],
      },
    ],
  },
  {
    id: 'tidy',
    place: 'class',
    start:
      'panda/glad 16 90 58, <frog/glad 84 90 56, blocks=fallen 38 96 14, car 56 98 13, ball 68 95 12, teddy 50 92 18',
    story: [['Playtime is over.'], ['There are toys all over the floor.', 'panda/surprised, frog/surprised']],
    ask: 'What can they do?',
    ways: [
      {
        card: 'toybox 50 96 66',
        says: 'Put them in the box?',
        then: [
          [
            'They put the toys in the box.',
            'panda:give/happy 22, frog:give/happy 78, toybox 50 95 38, blocks 50 74 10, car 50 74 10, ball 50 74 10, teddy 50 72 14',
          ],
          ['All tidy! That was quick.', '-blocks, -car, -ball, -teddy, panda/glad, frog/glad'],
        ],
      },
      {
        card: 'lumpyrug 50 92 44',
        says: 'Hide them under the rug?',
        then: [
          [
            'They hide them under the rug.',
            '-blocks, -car, -ball, -teddy, *rug=lumpyrug 50 98 24, panda/happy, frog/happy',
          ],
          ['Oops! The teacher falls over it.', 'lion:sit/surprised 52 92 74, panda/sorry, frog/sorry'],
        ],
      },
      {
        card: 'panda:run/glad 32 96 66, frog:run/glad 72 94 62',
        says: 'Run outside?',
        then: [
          ['They run outside.', '>panda:run/glad 130, >frog:run/glad 150'],
          ['Now the teacher has to do it all.', 'lion/tired 22 92 74'],
        ],
      },
    ],
  },
  {
    id: 'lunchbox',
    place: 'lunch',
    start: 'cat/happy 28 89 60, table 40 99 26, *lunch=closedbox 42 76 15, <lion/calm 84 92 74',
    story: [
      ['The cat cannot open her lunch box.', 'cat/puzzled, lunch shake'],
      ['She pulls and pulls.', 'cat/cross, lunch shake'],
    ],
    ask: 'What can the cat do?',
    ways: [
      {
        card: 'cat:raise/happy 28 97 66, <lion/happy 74 97 84',
        says: 'Ask the teacher?',
        then: [
          ['Can you help me, please?', 'cat:raise/happy, lion:give/happy 68'],
          ['Click! Now it is open. Yummy!', 'lunch=lunchbox ~ ~ 18, cat/glad, lion/glad'],
        ],
      },
      {
        card: 'cat/angry 50 98 84, *closedbox 50 74 32',
        says: 'Bite it open?',
        then: [
          ['The cat bites into it.', 'cat:hold/angry, lunch 29 63 14 shake'],
          ['Ouch! That is much too hard.', 'lunch 42 76 15, cat/crying'],
        ],
      },
      {
        card: 'cat/sad 50 98 86',
        says: 'Say nothing at all?',
        then: [
          ['The cat says nothing at all.', 'cat/sad'],
          ['Nobody knows that she needs help.', 'lion/puzzled 74'],
        ],
      },
    ],
  },
  {
    id: 'toilet',
    place: 'class',
    start: 'monkey/calm 28 92 58, <lion/happy 82 92 74, board=blackboard 50 42 36',
    story: [
      ['The monkey needs to go to the toilet.', 'monkey/surprised'],
      ['He hops from foot to foot.', 'monkey:shy/puzzled hop'],
    ],
    ask: 'What can the monkey do?',
    ways: [
      {
        card: 'monkey:raise/happy 28 97 66, <lion/happy 74 97 84',
        says: 'Tell the teacher?',
        then: [
          ['May I go to the toilet, please?', 'monkey:raise/puzzled 40'],
          ['Of course! That was just in time.', 'lion/glad, monkey/glad'],
        ],
      },
      {
        card: 'monkey:shy/scared 50 98 86',
        says: 'Wait and wait?',
        then: [
          ['The monkey waits and waits.', 'monkey:shy/puzzled hop'],
          ['Oh dear! It gets worse and worse.', 'monkey:shy/scared hop'],
        ],
      },
      {
        card: 'monkey:run/scared 44 96 80, door 84 90 60',
        says: 'Just run out?',
        then: [
          ['The monkey just runs out.', '<monkey:run/scared -30'],
          ['Now the teacher looks for him everywhere.', 'lion/sad 50'],
        ],
      },
    ],
  },
]

export const CALMING: DeedScene[] = [
  {
    id: 'race',
    place: 'yard',
    start: 'finish 92 90 50, tiger:run/glad -10 93 58, dog:run/glad 6 90 56',
    story: [
      ['The dog has won the race.', 'dog/glad 76 91 56, tiger/surprised 30 93 60'],
      ['And the tiger? He is so angry!', 'tiger/angry'],
    ],
    ask: 'What can help him?',
    ways: [
      {
        card: 'tiger/calm 30 97 76, balloon 74 78 62',
        says: 'Breathe slowly?',
        then: [
          ['Tap the balloon, and breathe with him.', '-dog, *air=balloon 62 88 26, *star=twinkle 12 33 21'],
          ...breaths('tiger/angry', 'tiger/cross', 'tiger/calm'),
          ['The anger has blown away.', 'air 90 2 20 fly, star hop, tiger/happy'],
          ['Well done, dog! Shall we run again?', '<dog/glad 74 91 56, tiger:wave/glad'],
        ],
      },
      {
        card: 'tiger/angry 32 97 78, *noise 76 64 42',
        says: 'Shout at the dog?',
        then: [
          ['The tiger shouts at the dog.', 'tiger:point/angry, *noise 50 62 24 shake, <dog/scared'],
          ['Now they are both unhappy.', '-noise, dog/crying, tiger/sorry'],
        ],
      },
    ],
  },
  {
    id: 'again',
    place: 'class',
    start: 'bear/happy 26 92 60, tower 62 93 44',
    story: [
      ['Crash! The tower falls down again.', 'tower=fallen ~ ~ 19 shake, bear/surprised'],
      ['The bear is so angry!', 'bear/angry'],
    ],
    ask: 'What can help him?',
    ways: [
      {
        card: 'bear/calm 28 97 74, drum 74 92 48',
        says: 'Count to 5?',
        then: [
          ['Tap the drum, and count with him.', '*drum 48 97 24, tower 78 93 17'],
          ...drumming('bear/angry hop', 'bear/angry hop', 'bear/cross hop', 'bear/cross hop', 'bear/calm'),
          ['That feels better.', '-drum, bear/happy'],
          ['And this time the tower stays up!', 'tower=hightower 66 93 82, bear/glad'],
        ],
      },
      {
        card: 'bear:run/angry 32 96 74, fallen 76 94 30',
        says: 'Kick the blocks?',
        then: [
          ['The bear kicks the blocks.', 'bear:run/angry 40, tower 74 93 19 shake'],
          ['Ouch! Now his foot hurts, too.', 'bear:sit/crying 32'],
        ],
      },
    ],
  },
  {
    id: 'dark',
    place: 'bedtime',
    start: 'rabbit/happy 30 92 58, teddy 56 93 24, <bear/calm 86 91 60, lamp 20 34 34',
    story: [
      ['The light goes out.', '-lamp, rabbit/surprised'],
      ['The rabbit is scared in the dark.', 'rabbit/scared shake'],
    ],
    ask: 'What can help her?',
    ways: [
      {
        card: 'rabbit:hug/calm 32 97 72, <bear:hug/happy 68 97 74',
        says: 'Ask for a hug?',
        then: [
          ['Can I have a hug, please?', 'rabbit:give/sad'],
          ['Ah! That is warm and safe.', '<bear:hug/happy 54, rabbit:hug/happy 34, -teddy, heart 44 30 18'],
        ],
      },
      {
        card: 'blanket 50 96 50, rabbit:head/scared 50 62 52',
        says: 'Hide all alone?',
        then: [
          ['She hides under the blanket.', 'rabbit:doze/scared 30, *blanket 30 97 34'],
          ['But it is even darker in there!', 'rabbit:doze/crying, blanket 30 84 34 shake'],
        ],
      },
    ],
  },
  {
    id: 'mummy',
    place: 'class',
    start: 'panda/calm 30 92 60, <lion/happy 86 92 74',
    story: [['The panda misses his mummy.', 'panda/sad']],
    ask: 'What can help him?',
    ways: [
      {
        card: 'panda/sad 28 97 66, <lion:give/happy 74 97 84',
        says: 'Tell the teacher?',
        then: [
          ['The teacher takes his hand.', 'lion:give/happy 58, panda/calm'],
          ['After school, he will see her again.', 'panda/happy, heart 44 28 18, lion/glad'],
        ],
      },
      {
        card: 'panda:doze/sad 50 98 84',
        says: 'Sit in a corner, all alone?',
        then: [
          ['He sits in a corner.', '<panda:doze/sad 12 92 58'],
          ['There he feels even sadder.', 'panda:doze/crying, lion/puzzled'],
        ],
      },
    ],
  },
  {
    id: 'song',
    place: 'class',
    start: 'frog/happy 30 93 60, <cat:sit/happy 90 95 50, <dog:sit/happy 72 95 50',
    story: [['The frog is going to sing.'], ['Boom, boom, boom, goes her heart.', 'frog/scared shake, heart 48 58 14']],
    ask: 'What can help her?',
    ways: [
      {
        card: 'frog/calm 30 97 76, balloon 74 78 62',
        says: 'Breathe slowly?',
        then: [
          ['Tap the balloon, and breathe with her.', '-heart, *air=balloon 56 88 26, *star=twinkle 12 33 21'],
          ...breaths('frog/scared', 'frog/shy', 'frog/calm'),
          ['Now she is not scared any more.', 'air 90 2 20 fly, star hop, frog/happy'],
          ['La, la, la! What a lovely song!', 'frog/glad dance, cat:sit/glad, dog:sit/glad'],
        ],
      },
      {
        card: '<frog:run/scared 50 97 82',
        says: 'Run away?',
        then: [
          ['The frog runs away.', '-heart, <frog:run/scared -30'],
          ['Now nobody can hear her song.', 'cat:sit/sad, dog:sit/sad'],
        ],
      },
    ],
  },
]

/** Two friendships, one step after the other: five scenes that belong together. */
export const NEW_FRIENDS: DeedScene[][] = [
  [
    {
      id: 'lulu1',
      place: 'class',
      start: '<fox/shy 88 91 54, panda/glad 12 92 56, <rabbit/glad 47 93 58, tower 29 93 40',
      story: [
        ['There is somebody new at school.', '>rabbit/surprised'],
        ['She stands there, all alone.', 'fox/shy'],
      ],
      ask: 'What can the rabbit do?',
      ways: [
        {
          card: 'rabbit:walk/happy 30 96 74, <fox/shy 78 96 60',
          says: 'Go over to her?',
          then: [['Off she goes!', '>rabbit/happy 64, panda/happy']],
        },
        {
          card: 'panda/glad 20 97 64, tower 50 97 56, <rabbit/glad 80 97 64',
          says: 'Just play on?',
          then: [
            ['They just play on.', '<rabbit:give/glad, panda/glad'],
            ['And the new girl is sadder than before.', 'fox/sad, >rabbit/sorry'],
          ],
        },
      ],
    },
    {
      id: 'lulu2',
      place: 'class',
      start: 'rabbit/happy 30 93 58, <fox/shy 70 92 58',
      story: [['Here she is, the new friend.', 'rabbit/happy']],
      ask: 'What can the rabbit say?',
      ways: [
        {
          card: 'rabbit:wave/glad 50 98 86',
          says: 'Hello!',
          then: [
            ['Hello! I am the rabbit.', 'rabbit:wave/glad'],
            ['Hello, says the new girl, very quietly.', 'fox:wave/shy'],
          ],
        },
        {
          card: 'rabbit/surprised 50 98 86',
          says: 'Nothing at all?',
          then: [
            ['She only looks at her.', 'rabbit/surprised'],
            ['Now they are both shy.', 'rabbit/shy, fox/shy'],
          ],
        },
      ],
    },
    {
      id: 'lulu3',
      place: 'class',
      start: 'rabbit/happy 30 93 58, <fox/calm 70 92 58',
      story: [['Now she wants to know more.', 'rabbit/glad']],
      ask: 'What can she ask?',
      ways: [
        {
          card: 'rabbit:give/happy 34 97 78, *heart 74 52 30',
          says: 'What is your name?',
          then: [
            ['What is your name?', 'rabbit:give/happy'],
            ['My name is Lulu!', 'fox:wave/happy'],
          ],
        },
        {
          card: 'rabbit:point/glad 34 97 78, *question 78 54 36',
          says: 'Why do you look so funny?',
          then: [
            ['Why do you look so funny?', 'rabbit:point/glad'],
            ['Oh. That makes her sad.', 'fox/crying, rabbit/sorry'],
          ],
        },
      ],
    },
    {
      id: 'lulu4',
      place: 'class',
      start: 'rabbit/happy 42 93 58, <fox/happy 72 92 58, panda/happy 9 91 54, tower 23 92 34',
      story: [['Lulu looks at the tower.', 'fox/glad, tower hop']],
      ask: 'What can the rabbit do?',
      ways: [
        {
          card: 'rabbit:give/happy 28 97 70, <fox/glad 74 97 68, *heart 50 40 22',
          says: 'Ask her to play?',
          then: [
            ['Do you want to play with us?', 'rabbit:give/happy'],
            ['Yes, please!', 'fox/glad hop, rabbit/glad, panda/glad'],
          ],
        },
        {
          card: '<rabbit:run/glad 30 96 72, fox/sad 78 97 54',
          says: 'Run back without her?',
          then: [
            ['She runs back to play.', '<rabbit:run/glad 38, fox/surprised'],
            ['Now the new friend is alone again.', 'fox/crying 86, >rabbit/sorry'],
          ],
        },
      ],
    },
    {
      id: 'lulu5',
      place: 'class',
      start: 'rabbit/happy 34 93 58, <fox:give/happy 84 92 58, panda/happy 10 91 54, tower 57 93 44',
      story: [['Oops! Lulu bumps into the tower.', 'tower=fallen ~ ~ 19 shake, fox/surprised 78, rabbit/surprised']],
      ask: 'What can the rabbit do?',
      ways: [
        {
          card: 'rabbit:give/happy 20 97 66, tower 52 97 62, <fox/happy 84 97 64',
          says: 'Build it again with her?',
          then: [
            ['They all build it again.', 'rabbit:give/happy 36, fox:give/happy, tower=tower ~ ~ 44'],
            ['What a tower, Lulu!', 'tower=hightower ~ ~ 86, rabbit/glad hop, fox/glad hop, panda/glad hop'],
          ],
        },
        {
          card: 'rabbit:point/angry 32 97 76, <fox/crying 82 97 56',
          says: 'Shout at her?',
          then: [
            ['She shouts at her.', 'rabbit:point/angry, *noise 56 60 22 shake'],
            ['Now Lulu does not want to play any more.', '-noise, fox/crying, rabbit/sorry'],
          ],
        },
      ],
    },
  ],
  [
    {
      id: 'pip1',
      place: 'yard',
      start: '<frog/shy 88 89 54, tiger/glad 12 92 58, <cat/glad 47 93 58, ball 30 40 13',
      story: [
        ['There is somebody new at school.', 'ball 32 93 13, >cat/surprised'],
        ['She stands there, all alone.', 'frog/shy'],
      ],
      ask: 'What can the cat do?',
      ways: [
        {
          card: 'cat:walk/happy 30 96 74, <frog/shy 78 96 60',
          says: 'Go over to her?',
          then: [['Off she goes!', '>cat/happy 64, tiger/happy']],
        },
        {
          card: 'tiger/glad 22 97 66, <cat/glad 78 97 66, ball 50 36 20',
          says: 'Just play on?',
          then: [
            ['They just play on.', '<cat/glad, tiger/glad, ball 30 36 13'],
            ['And the new girl is sadder than before.', 'frog/sad, >cat/sorry, ball 30 93 13'],
          ],
        },
      ],
    },
    {
      id: 'pip2',
      place: 'yard',
      start: 'cat/happy 30 93 58, <frog/shy 70 92 58',
      story: [['Here she is, the new friend.', 'cat/happy']],
      ask: 'What can the cat say?',
      ways: [
        {
          card: 'cat:wave/glad 50 98 86',
          says: 'Hello!',
          then: [
            ['Hello! I am the cat.', 'cat:wave/glad'],
            ['Hello, says the new girl, very quietly.', 'frog:wave/shy'],
          ],
        },
        {
          card: 'cat/surprised 50 98 86',
          says: 'Nothing at all?',
          then: [
            ['She only looks at her.', 'cat/surprised'],
            ['Now they are both shy.', 'cat/shy, frog/shy'],
          ],
        },
      ],
    },
    {
      id: 'pip3',
      place: 'yard',
      start: 'cat/happy 30 93 58, <frog/calm 70 92 58',
      story: [['Now she wants to know more.', 'cat/glad']],
      ask: 'What can she ask?',
      ways: [
        {
          card: 'cat:give/happy 34 97 78, *heart 74 52 30',
          says: 'What is your name?',
          then: [
            ['What is your name?', 'cat:give/happy'],
            ['My name is Pip!', 'frog:wave/happy'],
          ],
        },
        {
          card: 'cat:point/glad 34 97 78, *question 78 54 36',
          says: 'Why do you look so funny?',
          then: [
            ['Why do you look so funny?', 'cat:point/glad'],
            ['Oh. That makes her sad.', 'frog/crying, cat/sorry'],
          ],
        },
      ],
    },
    {
      id: 'pip4',
      place: 'yard',
      start: 'cat/happy 42 93 58, <frog/happy 72 92 58, tiger/happy 9 91 56, ball 24 92 13',
      story: [['Pip looks at the ball.', 'frog/glad, ball hop']],
      ask: 'What can the cat do?',
      ways: [
        {
          card: 'cat:give/happy 28 97 70, <frog/glad 74 97 68, ball 51 97 20',
          says: 'Ask her to play?',
          then: [
            ['Do you want to play with us?', 'cat:give/happy'],
            ['Yes, please!', 'frog/glad hop, cat/glad, tiger/glad'],
          ],
        },
        {
          card: '<cat:run/glad 30 96 72, frog/sad 78 97 54',
          says: 'Run back without her?',
          then: [
            ['She runs back to play.', '<cat:run/glad 38, frog/surprised'],
            ['Now the new friend is alone again.', 'frog/crying 86, >cat/sorry'],
          ],
        },
      ],
    },
    {
      id: 'pip5',
      place: 'yard',
      start: 'cat/happy 46 93 58, <frog/happy 84 92 58, tiger/happy 14 92 58, ball 66 93 13',
      story: [['Oops! Pip does not know this game.', 'frog/puzzled, ball 73 95 13']],
      ask: 'What can the cat do?',
      ways: [
        {
          card: 'cat:give/happy 28 97 72, *ball 53 60 20, <frog/happy 82 97 60',
          says: 'Show her how?',
          then: [
            ['Look, like this!', 'cat:give/happy 56, *ball 71 66 13, frog:give/happy'],
            ['What a throw, Pip!', 'ball 40 20 13, frog/glad hop, cat/glad hop, tiger/glad hop'],
          ],
        },
        {
          card: 'cat:point/glad 34 97 78, <frog/sad 82 97 56',
          says: 'Laugh at her?',
          then: [
            ['The cat laughs.', 'cat:point/glad'],
            ['Now Pip does not want to play any more.', 'frog/crying, cat/sorry'],
          ],
        },
      ],
    },
  ],
]

export const FAIR: DeedScene[] = [
  {
    id: 'captain',
    place: 'yard',
    start: 'ship=redboat 50 99 30, cat/happy 30 90 56, <dog/happy 70 90 56, *hat=captain 50 40 16',
    story: [
      ['The cat and the dog play on a ship.', 'hat hop'],
      ['They both want to be the captain.', 'cat:raise/happy, dog:raise/happy'],
    ],
    ask: 'What is fair to both?',
    ways: [
      {
        card: 'cat/glad 26 97 66, *hat=captain 26 36 20, <dog/happy 76 97 66',
        says: 'First the cat, then the dog?',
        then: [
          ['First the cat is the captain.', 'hat 30 45 16, cat/proud, dog/happy'],
          ["And after a while, it is the dog's turn.", 'hat 70 45 16, dog/proud, cat/glad'],
        ],
      },
      {
        card: 'dog/proud 30 97 76, *hat=captain 30 30 22, <cat/crying 82 97 54',
        says: 'Only ever the dog?',
        then: [
          ['The dog keeps the hat on all day.', 'hat 70 45 16, dog/proud, cat/happy'],
          ['That is no fun for the cat.', 'cat/crying, dog/sorry'],
        ],
      },
      {
        card: '<cat:pull/angry 24 97 64, dog:pull/angry 76 97 64, *hat=captain 50 62 22',
        says: 'Pull at the hat?',
        then: [
          ['They pull and pull.', '<cat:pull/angry 30, >dog:pull/angry 70, hat 50 66 16 shake'],
          ['Splash! Now it is in the water.', '>cat/sad, <dog/sad, hat 50 99 14 fall'],
        ],
      },
    ],
  },
  {
    id: 'rest',
    place: 'yard',
    start: 'rabbit/glad 26 92 58, <bear:sit/happy 74 93 60, ball 48 93 13',
    story: [
      ['The rabbit wants to play.', 'rabbit/glad hop, ball hop'],
      ['But the bear is tired.', 'bear:sit/tired'],
    ],
    ask: 'What is fair to both?',
    ways: [
      {
        card: 'bear:sleep/asleep 50 92 78, *zzz 62 46 26',
        says: 'First a rest, then play?',
        then: [
          ['The bear has a little rest.', 'bear:sleep/asleep, *zzz 66 58 14, rabbit:sit/calm 20'],
          ['And now he can play again!', '-zzz, bear/glad, rabbit/glad 26, ball 50 36 13'],
        ],
      },
      {
        card: '<rabbit:pull/cross 32 97 70, bear:sit/tired 76 97 64',
        says: 'Pull him up?',
        then: [
          ['The rabbit pulls him up.', '<rabbit:pull/cross 46, >bear/tired'],
          ['Now the bear is cross.', '<bear/cross, >rabbit/sorry 28'],
        ],
      },
      {
        card: 'rabbit/glad 24 97 68, *noise 50 60 28, bear:sit/surprised 78 97 64',
        says: 'Shout in his ear?',
        then: [
          ['The rabbit shouts in his ear.', 'rabbit/glad 48, *noise 62 56 18 shake'],
          ['Oh! What a fright!', '-noise, bear/scared shake, rabbit/sorry'],
        ],
      },
    ],
  },
  {
    id: 'lastpiece',
    place: 'lunch',
    start: 'tiger/happy 22 89 60, <frog/happy 78 89 58, table 50 99 26, *cake=piece 50 77 15',
    story: [
      ['There is 1 piece of cake left.', 'cake hop'],
      ['The tiger and the frog both want it.', 'tiger/glad, frog/glad'],
    ],
    ask: 'What is fair to both?',
    ways: [
      {
        card: 'halves 50 74 40',
        says: 'Cut it in 2?',
        then: [
          ['They cut it in 2.', 'cake=halves 50 77 13'],
          ['Half for you, and half for me!', 'tiger/glad hop, frog/glad hop, cake hop'],
        ],
      },
      {
        card: 'tiger:hold/glad 32 97 76, *piece 32 66 24, <frog/crying 82 97 56',
        says: 'All of it for the tiger?',
        then: [
          ['The tiger eats it all up.', 'tiger:hold/glad, cake 22 72 13'],
          ['And the frog gets nothing.', '-cake, frog/crying, tiger/sorry'],
        ],
      },
      {
        card: 'tiger:give/angry 22 97 64, <frog:give/angry 78 97 64, *piece 50 62 22',
        says: 'Fight over it?',
        then: [
          ['They fight over it.', 'tiger:give/angry 32, frog:give/angry 68, cake 50 66 15 shake'],
          ['Splat! Now it is on the floor.', '*cake=squashed 50 99 11 fall, tiger/sad 22, frog/sad 78'],
        ],
      },
    ],
  },
  {
    id: 'drum',
    place: 'class',
    start: 'frog/happy 24 92 58, *drum 42 96 24, <fox:sit/happy 82 93 58, *book 78 94 16',
    story: [
      ['The frog plays the drum.', 'frog/glad hop, drum hop'],
      ['The fox wants to read in peace.', 'fox:sit/cross, drum hop'],
    ],
    ask: 'What is fair to both?',
    ways: [
      {
        card: 'tree 82 82 56, frog/glad 30 97 66, drum 60 97 34',
        says: 'Play the drum outside?',
        then: [
          ['The frog plays outside now.', '<frog/glad -30, drum -14 96 24'],
          ['And the fox can read in peace.', 'fox:sit/glad'],
        ],
      },
      {
        card: 'frog/glad 24 97 64, drum 52 97 36, *noise 82 70 36',
        says: 'Play even louder?',
        then: [
          ['Boom, boom, boom!', 'frog/glad hop, drum hop, *noise 60 76 24 shake'],
          ['The fox cannot read like that.', '-noise, fox:sit/angry, frog/sorry'],
        ],
      },
      {
        card: 'fox:hold/cross 66 97 76, *drum 66 72 30, frog/crying 20 97 50',
        says: 'Take the drum away?',
        then: [
          ['The fox takes the drum away.', 'fox:hold/cross 72, drum 72 76 20, -book'],
          ['Now the frog cannot play.', 'frog/crying, fox/sorry'],
        ],
      },
    ],
  },
  {
    id: 'nexttoteacher',
    place: 'class',
    start: 'lion/happy 50 92 76, cat/happy 14 93 56, panda/happy 30 94 56',
    story: [
      ['The cat wants to sit next to the teacher.', 'lion:sit/happy, cat/glad hop'],
      ['And so does the panda.', 'panda/glad hop'],
    ],
    ask: 'What is fair to both?',
    ways: [
      {
        card: 'lion:sit/happy 50 90 88, cat:sit/glad 17 98 56, <panda:sit/glad 83 98 56',
        says: '1 on each side?',
        then: [
          ['1 on each side, like this.', 'cat:sit/happy 20 94 56, <panda:sit/happy 80 94 56'],
          ['Now they both sit next to him.', 'lion:sit/glad, cat:sit/glad, panda:sit/glad'],
        ],
      },
      {
        card: 'cat:give/cross 30 97 70, panda/surprised 74 97 64',
        says: 'Push the panda away?',
        then: [
          ['The cat pushes the panda away.', '>cat:give/cross 24, panda/surprised 84'],
          ['Now the panda sits on the floor.', '<panda:sit/crying 84, cat/sorry'],
        ],
      },
      {
        card: 'lion/surprised 50 110 84, *cat:sit/glad 50 48 46',
        says: "Climb on the teacher's head?",
        then: [
          ["The cat climbs on the teacher's head.", '*cat:sit/glad 50 48 44, lion:sit/surprised'],
          ['Oh dear! Now he cannot see anything.', 'lion:sit/puzzled shake, cat:sit/surprised'],
        ],
      },
    ],
  },
]
