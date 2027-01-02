/**
 * Film Studio: she makes a film. Each scene begins with a sentence of the script, and everything hangs on a small word
 * in it: the cat or the cats, he or she, his or her, who chases whom, what has happened already and what is still to come.
 *
 * In most scenes she looks for the picture that fits. In others she hands out the balloons and hats, or mends the
 * script where a word is missing. What she has made is shown in the cinema at the end, with her name on it.
 */
import type { Act } from '../books/book'
import type { Pose, Who } from '../books/people'
import type { BackdropId } from '../books/places'
import { chooseRound, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const SCENES = 5
export const FILM_LEVELS = 10

export const HUES = ['red', 'blue', 'yellow', 'green', 'pink'] as const
export type Hue = (typeof HUES)[number]
export const THINGS = ['balloon', 'hat', 'ball', 'flag'] as const
export type ThingKind = (typeof THINGS)[number]
export type Thing = { kind: ThingKind; hue: Hue }

export type Actor = {
  who: Who
  pose: Pose
  act?: Act
  /** The middle of the feet, and how high somebody is who stands: in hundredths of the picture. */
  x: number
  y: number
  size: number
  flip?: boolean
  has?: Thing
}
/** What else is to be seen, written as in the books: `cake 50 90 20, tree 10 80 40`. */
export type Scene = { place: BackdropId; actors: readonly Actor[]; things?: string; front?: string }
/** A picture, and the sentence that fits it. */
export type Shot = { line: string; scene: Scene }

type Words = {
  key: string
  /** The first one with this mark is done together. */
  guide: string
  text: string
  say: string
  show: string
  /** What goes into the film. */
  shot: Shot
}
/** Which picture is it? */
export type Choose = Words & { kind: 'choose'; shots: readonly Shot[]; right: number }
/** Who gets what? The things are handed out one after the other. */
export type Give = Words & {
  kind: 'give'
  /** Everybody, still with nothing. */
  scene: Scene
  things: readonly { thing: Thing; to: number; clue: string }[]
}
/** Which word is missing? */
export type Mend = Words & {
  kind: 'mend'
  start: string
  rest: string
  words: readonly string[]
  right: number
  rule: string
}
export type FilmTask = Choose | Give | Mend

// ---------------------------------------------------------------- what is said

export const WHICH = 'Which picture is that?'
export const LOOK = 'Look!'
export const LISTEN = 'Now listen!'
export const ACTION = 'Action!'
export const WHO_GETS = 'Who gets this?'
export const MISSING = 'Which word is missing?'
export const THE_END = 'The end!'
export const CINEMA = 'And now, your film!'
export const GENERAL = [WHICH, LOOK, LISTEN, ACTION, WHO_GETS, MISSING, THE_END, CINEMA]

/** Everything that one scene can say. */
export function wordsOf(task: FilmTask): string[] {
  const own = [task.say, task.show, task.shot.line]
  if (task.kind === 'choose') return [...own, ...task.shots.map(({ line }) => line)]
  if (task.kind === 'give') return [...own, ...task.things.map(({ clue }) => clue)]
  return [...own, task.rule]
}

// ---------------------------------------------------------------- who is in it, and what they do

/** Where a film can be made: places with room to stand. */
export const SETS = [
  'meadow',
  'savanna',
  'wood',
  'garden',
  'room',
  'shore',
  'kampung',
  'schoolyard',
  'classroom',
  'farmyard',
  'village',
  'pasar',
] as const satisfies readonly BackdropId[]

export const ANIMALS = [
  'cat',
  'dog',
  'rabbit',
  'bear',
  'frog',
  'monkey',
  'pig',
  'mouse',
] as const satisfies readonly Who[]
export type Animal = (typeof ANIMALS)[number]
const MANY: Record<Animal, string> = {
  cat: 'cats',
  dog: 'dogs',
  rabbit: 'rabbits',
  bear: 'bears',
  frog: 'frogs',
  monkey: 'monkeys',
  pig: 'pigs',
  mouse: 'mice',
}
/** A woman and a man of the same age, and a girl and a boy. */
export const PAIRS = [
  ['girl', 'boy'],
  ['woman', 'man'],
  ['grandma', 'grandpa'],
] as const satisfies readonly (readonly [Who, Who])[]

export const DOINGS = {
  sleeping: { pose: 'sleep', act: 'snore' },
  running: { pose: 'run', act: 'run' },
  sitting: { pose: 'sit' },
  jumping: { pose: 'cheer', act: 'hop' },
  waving: { pose: 'wave', act: 'sway' },
  crying: { pose: 'cry', act: 'shake' },
} as const satisfies Record<string, { pose: Pose; act?: Act }>
export type Doing = keyof typeof DOINGS
const DOING_IDS = Object.keys(DOINGS) as Doing[]
/** Nobody cries among the animals: that is a picture for people. */
const CALM: readonly Doing[] = ['sleeping', 'running', 'sitting', 'jumping', 'waving']

const FLOOR = 93
const actor = (who: Who, x: number, size: number, doing: Doing, more: Partial<Actor> = {}): Actor => ({
  who,
  ...DOINGS[doing],
  x,
  size,
  ...more,
  // Whoever jumps is in the air, in a picture that does not move as well.
  y: (more.y ?? FLOOR) - (doing === 'jumping' ? 8 : 0),
})
/** Two things to do that nobody mixes up in a picture: arms in the air are waving to some, and jumping to others. */
const apart = (rng: Rng, from: readonly Doing[]): [Doing, Doing] => {
  const [a, b] = sample(rng, from, 2)
  const alike = (one: Doing) => one === 'waving' || one === 'jumping'
  return alike(a) && alike(b) ? [a, 'sitting'] : [a, b]
}
const standing = (who: Who, x: number, size: number, more: Partial<Actor> = {}): Actor => ({
  who,
  pose: 'stand',
  x,
  y: FLOOR,
  size,
  ...more,
})
/** How somebody stands who has such a thing. */
const HELD: Record<ThingKind, Pose> = { balloon: 'wave', flag: 'wave', ball: 'hold', hat: 'stand' }
export const having = (one: Actor, thing: Thing): Actor => ({ ...one, pose: HELD[thing.kind], has: thing })

const The = (who: Who) => `The ${who}`
const place = (rng: Rng): BackdropId => pick(rng, SETS)

// ---------------------------------------------------------------- the scenes of each level

/** The pictures in any order, and the sentence of one of them. */
function choose(rng: Rng, key: string, shots: readonly Shot[], right = 0): Choose {
  const order = shuffle(rng, shots)
  const shot = shots[right]
  return {
    kind: 'choose',
    key: `film:${key}`,
    guide: 'choose',
    text: shot.line,
    say: `${shot.line} ${WHICH}`,
    show: `${shot.line} Tap that picture!`,
    shot,
    shots: order,
    right: order.indexOf(shot),
  }
}

/** One or many: everything else is the same. */
function one(rng: Rng, set: BackdropId, key: 'one' | 'many', who: Animal, doing: Doing): FilmTask {
  const single: Shot = {
    line: `The ${who} is ${doing}.`,
    scene: { place: set, actors: [actor(who, 50, 62, doing)] },
  }
  const lying = doing === 'sleeping'
  const three: Shot = {
    line: `The ${MANY[who]} are ${doing}.`,
    scene: {
      place: set,
      actors: (lying
        ? [
            [26, 78, 46],
            [74, 80, 46],
            [48, 96, 50],
          ]
        : [
            [20, 88, 46],
            [80, 89, 46],
            [50, 95, 50],
          ]
      ).map(([x, y, size]) => actor(who, x, size, doing, { y })),
    },
  }
  return choose(rng, key, [single, three], key === 'one' ? 0 : 1)
}

/** He, she or they. */
function pronoun(rng: Rng, set: BackdropId, key: 'she' | 'he' | 'they', pair: (typeof PAIRS)[number], doing: Doing) {
  const [her, him] = pair
  const big = pair[0] === 'girl' ? 60 : 68
  const two =
    doing === 'sleeping'
      ? [
          [30, 80],
          [68, 95],
        ]
      : [
          [30, FLOOR],
          [70, FLOOR],
        ]
  const shots: Shot[] = [
    { line: `She is ${doing}.`, scene: { place: set, actors: [actor(her, 50, big, doing)] } },
    { line: `He is ${doing}.`, scene: { place: set, actors: [actor(him, 50, big, doing)] } },
    {
      line: `They are ${doing}.`,
      scene: { place: set, actors: pair.map((who, i) => actor(who, two[i][0], big - 4, doing, { y: two[i][1] })) },
    },
  ]
  return choose(rng, key, shots, ['she', 'he', 'they'].indexOf(key))
}

/** Is not: two pictures show what she hears, and the third is the one. */
function not(rng: Rng, set: BackdropId, who: Who, doing: Doing, instead: Doing): FilmTask {
  const scene = (what: Doing, x: number): Scene => ({ place: set, actors: [actor(who, x, 60, what)] })
  const is = `${The(who)} is ${doing}.`
  return choose(rng, 'not', [
    { line: `${The(who)} is not ${doing}.`, scene: scene(instead, 50) },
    { line: is, scene: scene(doing, 34) },
    { line: is, scene: scene(doing, 66) },
  ])
}
function hasNo(rng: Rng, set: BackdropId, who: Who, kind: ThingKind): FilmTask {
  const [a, b] = sample(rng, HUES, 2)
  const line = `${The(who)} has a ${kind}.`
  const with_ = (hue: Hue): Scene => ({ place: set, actors: [having(standing(who, 50, 56), { kind, hue })] })
  return choose(rng, 'no', [
    { line: `${The(who)} has no ${kind}.`, scene: { place: set, actors: [standing(who, 50, 56)] } },
    { line, scene: with_(a) },
    { line, scene: with_(b) },
  ])
}

/** His and her and its: she hands out the things, and first the one it is about. */
export const WHOSE = { her: 'girl', his: 'boy', its: 'dog' } as const satisfies Record<string, Who>
type Whose = keyof typeof WHOSE
function whose(rng: Rng, set: BackdropId, key: Whose, kind: ThingKind): FilmTask {
  const owners = shuffle(rng, key === 'its' ? (['her', 'his', 'its'] as const) : (['her', 'his'] as const))
  const spots = owners.length > 2 ? [20, 50, 80] : [30, 70]
  const scene: Scene = {
    place: set,
    actors: owners.map((one, i) => standing(WHOSE[one], spots[i], one === 'its' ? 44 : 56)),
  }
  const hues = sample(rng, HUES, owners.length)
  const order = [
    key,
    ...shuffle(
      rng,
      owners.filter((one) => one !== key),
    ),
  ]
  const things = order.map((one, i) => ({
    thing: { kind, hue: hues[i] },
    to: owners.indexOf(one),
    clue: `${one[0].toUpperCase()}${one.slice(1)} ${kind} is ${hues[i]}.`,
  }))
  return give(key, scene, things, things.map(({ clue }) => clue).join(' '))
}

/** The biggest, the smallest, and the one in the middle. */
export const SIZES = ['biggest', 'smallest', 'middle'] as const
function sizes(rng: Rng, set: BackdropId, key: (typeof SIZES)[number], who: Animal): FilmTask {
  const tall = shuffle(rng, [66, 50, 34])
  // The one in the middle is never the biggest or the smallest: so each has only one name.
  while (tall[1] !== 50) tall.push(tall.shift()!)
  const scene: Scene = { place: set, actors: tall.map((size, i) => standing(who, [20, 50, 80][i], size)) }
  const at = { biggest: tall.indexOf(66), smallest: tall.indexOf(34), middle: 1 }
  const other = pick(
    rng,
    SIZES.filter((size) => size !== key),
  )
  const which = [key, other]
  const kinds = sample(rng, THINGS, 2)
  const hues = sample(rng, HUES, 2)
  const things = which.map((size, i) => ({
    thing: { kind: kinds[i], hue: hues[i] },
    to: at[size],
    clue: size === 'middle' ? `The ${who} in the middle has a ${kinds[i]}.` : `The ${size} ${who} has a ${kinds[i]}.`,
  }))
  return give(key, scene, things, things.map(({ clue }) => clue).join(' '))
}
const give = (key: string, scene: Scene, things: Give['things'], line: string): Give => ({
  kind: 'give',
  key: `film:${key}`,
  guide: 'give',
  text: line,
  say: `${line} ${WHO_GETS}`,
  show: `${things[0].clue} Tap who gets it!`,
  scene,
  things,
  shot: {
    line,
    scene: {
      ...scene,
      actors: scene.actors.map((one, i) => {
        const mine = things.find(({ to }) => to === i)
        return mine ? having(one, mine.thing) : one
      }),
    },
  },
})

/** Who does it, and to whom. */
export const DEEDS = ['chasing', 'carrying', 'waking', 'looking'] as const
export type Deed = (typeof DEEDS)[number]
export const TWOSOMES = [
  ['dog', 'cat'],
  ['rabbit', 'bear'],
  ['pig', 'monkey'],
  ['mouse', 'cat'],
  ['frog', 'dog'],
  ['bear', 'monkey'],
] as const satisfies readonly (readonly [Animal, Animal])[]
function deed(set: BackdropId, what: Deed, a: Animal, b: Animal): Shot {
  const scene = (actors: readonly Actor[], more: Partial<Scene> = {}): Scene => ({ place: set, actors, ...more })
  switch (what) {
    case 'chasing':
      return {
        line: `The ${a} is chasing the ${b}.`,
        scene: scene([actor(a, 24, 50, 'running'), actor(b, 74, 50, 'running')]),
      }
    case 'carrying':
      return {
        line: `The ${a} is carrying the ${b}.`,
        scene: scene([actor(b, 50, 44, 'sitting', { y: 55 }), standing(a, 50, 54, { pose: 'cheer', act: 'sway' })]),
      }
    case 'waking':
      return {
        line: `The ${a} is waking the ${b}.`,
        scene: scene([actor(b, 65, 62, 'sleeping'), standing(a, 22, 46, { pose: 'raise', act: 'hop' })], {
          front: 'bell 31 50 15 shake',
        }),
      }
    case 'looking':
      return {
        line: `The ${a} is looking for the ${b}.`,
        scene: scene([standing(b, 80, 46, { pose: 'shy' }), standing(a, 22, 52, { pose: 'walk', act: 'walk' })], {
          front: 'tree 66 97 68',
        }),
      }
  }
}
function who(rng: Rng, set: BackdropId, what: Deed, [a, b]: readonly [Animal, Animal]): FilmTask {
  const other = pick(
    rng,
    DEEDS.filter((one) => one !== what),
  )
  return choose(rng, what, [deed(set, what, a, b), deed(set, what, b, a), deed(set, other, a, b)])
}

/** Going to, doing it, done: the same thing at three times. */
type Times = {
  who: readonly Who[]
  lines: readonly [string, string, string]
  scenes: (who: Who) => readonly Omit<Scene, 'place'>[]
}
export const TIMES: Record<string, Times> = {
  cake: {
    who: ['girl', 'boy', 'bear'],
    lines: ['is going to eat the cake.', 'is eating the cake.', 'ate the cake.'],
    scenes: (one) => [
      { actors: [standing(one, 27, 56, { pose: 'cheer' })], front: 'table 70 95 24, filmcake 70 73 32' },
      {
        actors: [standing(one, 32, 56, { pose: 'give', act: 'bob' })],
        front: 'table 70 95 24, filmcut 70 73 32, crumb 52 62 5',
      },
      {
        actors: [standing(one, 27, 56, { pose: 'hips' })],
        front: 'table 70 95 24, dish 70 73 5, crumb 64 70 4, crumb 77 70 3',
      },
    ],
  },
  tower: {
    who: ['girl', 'boy', 'rabbit'],
    lines: ['is going to build a tower.', 'is building a tower.', 'built a tower.'],
    scenes: (one) => [
      { actors: [standing(one, 25, 52, { pose: 'hips' })], front: 'filmblocks 70 95 20' },
      { actors: [standing(one, 27, 52, { pose: 'give' })], front: 'filmhalf 68 95 38' },
      { actors: [actor(one, 25, 52, 'jumping')], front: 'filmtower 70 95 76' },
    ],
  },
  picture: {
    who: ['girl', 'boy', 'monkey'],
    lines: ['is going to paint a picture.', 'is painting a picture.', 'painted a picture.'],
    scenes: (one) => [
      { actors: [standing(one, 25, 54)], front: 'filmcanvas 69 95 62' },
      { actors: [standing(one, 27, 54, { pose: 'give', act: 'bob' })], front: 'filmsketch 69 95 62' },
      { actors: [actor(one, 25, 54, 'jumping')], front: 'filmpainting 69 95 62' },
    ],
  },
  fence: {
    who: ['dog', 'cat', 'rabbit', 'frog'],
    lines: ['is going to jump over the fence.', 'is jumping over the fence.', 'jumped over the fence.'],
    scenes: (one) => [
      { actors: [standing(one, 18, 48, { pose: 'walk', act: 'walk' })], things: 'fence 58 93 30' },
      { actors: [standing(one, 56, 48, { pose: 'run', y: 66 })], things: 'fence 56 93 30' },
      { actors: [actor(one, 82, 48, 'jumping')], things: 'fence 42 93 30' },
    ],
  },
  snowman: {
    who: ['girl', 'boy', 'bear'],
    lines: ['is going to build a snowman.', 'is building a snowman.', 'built a snowman.'],
    scenes: (one) => [
      { actors: [standing(one, 26, 52, { pose: 'cheer' })], front: 'filmsnow 70 95 18, carrot 84 94 10' },
      { actors: [standing(one, 24, 52, { pose: 'give', act: 'bob' })], front: 'filmballs 66 95 46, carrot 86 94 10' },
      { actors: [actor(one, 24, 52, 'jumping')], front: 'snowman 70 96 62' },
    ],
  },
}
export const WHEN = ['soon', 'now', 'done'] as const
function time(rng: Rng, set: BackdropId, id: keyof typeof TIMES, when: (typeof WHEN)[number]): FilmTask {
  const { who: cast, lines, scenes } = TIMES[id]
  const one = pick(rng, cast)
  const at = id === 'snowman' ? 'village' : id === 'fence' ? 'meadow' : set
  const shots = scenes(one).map((scene, i): Shot => ({
    line: `${The(one)} ${lines[i]}`,
    scene: { place: at, ...scene },
  }))
  return choose(rng, when, shots, WHEN.indexOf(when))
}

/** Everybody, nobody, or only one. */
function everybody(rng: Rng, set: BackdropId, key: 'everybody' | 'nobody' | 'only', what: ThingKind | Doing): FilmTask {
  const cast = sample(rng, ANIMALS, 3)
  const spots = [20, 50, 80]
  const only = Math.floor(rng() * 3)
  const isThing = (THINGS as readonly string[]).includes(what)
  const hues = sample(rng, HUES, 3)
  const line = isThing ? `has a ${what}.` : `is ${what}.`
  const idle = what === 'jumping' ? 'sitting' : pick(rng, ['sitting', 'waving'] as const)
  const scene = (does: (i: number) => boolean): Scene => ({
    place: set,
    actors: cast.map((animal, i) => {
      if (isThing) {
        const one = standing(animal, spots[i], 46)
        return does(i) ? having(one, { kind: what as ThingKind, hue: hues[i] }) : one
      }
      return actor(animal, spots[i], 46, does(i) ? (what as Doing) : idle)
    }),
  })
  const shots: Shot[] = [
    { line: `Everybody ${line}`, scene: scene(() => true) },
    { line: `Nobody ${line}`, scene: scene(() => false) },
    { line: `Only the ${cast[only]} ${line}`, scene: scene((i) => i === only) },
  ]
  return choose(rng, key, shots, ['everybody', 'nobody', 'only'].indexOf(key))
}

/** Two things at once, joined by a small word. */
export const JOINS = ['but', 'and', 'while'] as const
function joined(rng: Rng, set: BackdropId, join: (typeof JOINS)[number]): FilmTask {
  const [a, b] = sample(rng, ANIMALS, 2)
  const [p, q] = apart(rng, CALM)
  const scene = (x: Doing, y: Doing): Scene => ({ place: set, actors: [actor(a, 27, 54, x), actor(b, 73, 54, y)] })
  const line = (x: Doing, y: Doing) =>
    join === 'while' ? `The ${a} is ${x}, while the ${b} is ${y}.` : `The ${a} is ${x}, ${join} the ${b} is ${y}.`
  return choose(rng, join, [
    { line: line(p, q), scene: scene(p, q) },
    { line: line(q, p), scene: scene(q, p) },
    { line: `Both of them are ${p}.`, scene: scene(p, p) },
  ])
}

/** The script has a hole in it: only one word fits. */
export const RULES = {
  are: 'One cat is. Two cats are.',
  she: 'For a girl we say she. For a boy we say he. For two or more we say they.',
  her: 'A girl has her hat. A boy has his hat.',
  have: 'One dog has. Two dogs have.',
  an: 'An apple, an egg, an orange. But a banana.',
} as const
export const HOLES = ['are', 'she', 'her', 'have', 'an'] as const
function mend(rng: Rng, set: BackdropId, key: (typeof HOLES)[number]): FilmTask {
  const make = (start: string, words: readonly string[], word: string, rest: string, scene: Scene): Mend => {
    const line = `${start} ${word} ${rest}`.trim()
    return {
      kind: 'mend',
      key: `film:mend-${key}`,
      guide: 'mend',
      text: MISSING,
      say: MISSING,
      show: line,
      shot: { line, scene },
      start,
      rest,
      words,
      right: words.indexOf(word),
      rule: RULES[key],
    }
  }
  switch (key) {
    case 'are': {
      const task = one(rng, set, rng() < 0.5 ? 'one' : 'many', pick(rng, ANIMALS), pick(rng, CALM))
      const [, before, word, after] = task.shot.line.match(/^(The \w+) (is|are) (.+)$/)!
      return make(before, ['is', 'are'], word, after, task.shot.scene)
    }
    case 'she': {
      const which = pick(rng, ['she', 'he', 'they'] as const)
      const { shot } = pronoun(rng, set, which, pick(rng, PAIRS), pick(rng, DOING_IDS))
      const [word, ...rest] = shot.line.split(' ')
      return make('', ['She', 'He', 'They'], word, rest.join(' '), shot.scene)
    }
    case 'her': {
      const girl = rng() < 0.5
      const thing = { kind: pick(rng, THINGS), hue: pick(rng, HUES) }
      const scene: Scene = { place: set, actors: [having(standing(girl ? 'girl' : 'boy', 50, 58), thing)] }
      return make('', ['Her', 'His'], girl ? 'Her' : 'His', `${thing.kind} is ${thing.hue}.`, scene)
    }
    case 'have': {
      const many = rng() < 0.5
      const animal = pick(rng, ANIMALS)
      const kind = pick(rng, THINGS)
      const hues = sample(rng, HUES, 2)
      const actors = (many ? [30, 70] : [50]).map((x, i) => having(standing(animal, x, 52), { kind, hue: hues[i] }))
      return many
        ? make(`The ${MANY[animal]}`, ['has', 'have'], 'have', `${kind}s.`, { place: set, actors })
        : make(`The ${animal}`, ['has', 'have'], 'has', `a ${kind}.`, { place: set, actors })
    }
    case 'an': {
      const food = pick(rng, FOODS)
      const animal = pick(rng, ANIMALS)
      const scene: Scene = {
        place: set,
        actors: [standing(animal, 42, 58, { pose: 'give' })],
        front: `${food} 66 72 22`,
      }
      return make(`The ${animal} has`, ['a', 'an'], /^[aeiou]/.test(food) ? 'an' : 'a', `${food}.`, scene)
    }
  }
}
export const FOODS = ['apple', 'egg', 'orange', 'banana', 'carrot', 'pear'] as const

// ---------------------------------------------------------------- a round

type Maker = (rng: Rng, weigh: Weigh, set: BackdropId) => FilmTask[]
/** Five of these, and more of what she finds hard. */
const five = <T extends string>(rng: Rng, pool: readonly T[], weigh: Weigh) =>
  chooseRound(rng, pool, (key) => weigh(`film:${key}`), SCENES, { again: true })

const LEVELS: readonly Maker[] = [
  (rng, weigh, set) => {
    const cast = sample(rng, ANIMALS, SCENES)
    return five(rng, ['one', 'many'] as const, weigh).map((key, i) => one(rng, set, key, cast[i], pick(rng, CALM)))
  },
  (rng, weigh, set) => {
    const doings = sample(rng, DOING_IDS, SCENES)
    return five(rng, ['she', 'he', 'they'] as const, weigh).map((key, i) =>
      pronoun(rng, set, key, pick(rng, PAIRS), doings[i]),
    )
  },
  (rng, weigh, set) =>
    five(rng, ['not', 'no'] as const, weigh).map((key) => {
      const person = pick(rng, ['girl', 'boy', ...ANIMALS] as const)
      if (key === 'no') return hasNo(rng, set, person, pick(rng, THINGS))
      const [doing, instead] = apart(rng, CALM)
      return not(rng, set, person, doing, instead)
    }),
  (rng, weigh, set) => {
    const kinds = shuffle(rng, [...THINGS, pick(rng, THINGS)])
    return five(rng, Object.keys(WHOSE) as Whose[], weigh).map((key, i) => whose(rng, set, key, kinds[i]))
  },
  (rng, weigh, set) => {
    const pairs = sample(rng, TWOSOMES, SCENES)
    return five(rng, DEEDS, weigh).map((what, i) =>
      who(rng, set, what, rng() < 0.5 ? pairs[i] : [pairs[i][1], pairs[i][0]]),
    )
  },
  (rng, weigh, set) => {
    const cast = sample(rng, ANIMALS, SCENES)
    return five(rng, SIZES, weigh).map((key, i) => sizes(rng, set, key, cast[i]))
  },
  (rng, weigh, set) => {
    const ids = shuffle(rng, Object.keys(TIMES))
    return five(rng, WHEN, weigh).map((when, i) => time(rng, set, ids[i], when))
  },
  (rng, weigh, set) => {
    const whats = shuffle(rng, [
      ...sample(rng, THINGS, 3),
      ...sample(rng, ['sleeping', 'running', 'jumping'] as const, 2),
    ])
    return five(rng, ['everybody', 'nobody', 'only'] as const, weigh).map((key, i) =>
      everybody(rng, set, key, whats[i]),
    )
  },
  (rng, weigh, set) => five(rng, JOINS, weigh).map((join) => joined(rng, set, join)),
  (rng, weigh, set) =>
    five(
      rng,
      HOLES.map((key) => `mend-${key}` as const),
      weigh,
    ).map((key) => mend(rng, set, key.slice(5) as (typeof HOLES)[number])),
]

export function makeFilmRound(level: number, rng: Rng, weigh: Weigh = () => 1): FilmTask[] {
  return LEVELS[Math.min(Math.max(level, 1), FILM_LEVELS) - 1](rng, weigh, place(rng))
}

const LABELS: Record<string, string> = {
  one: 'one: the cat is',
  many: 'many: the cats are',
  she: 'she',
  he: 'he',
  they: 'they',
  not: 'is not',
  no: 'has no',
  her: 'her',
  his: 'his',
  its: 'its',
  chasing: 'who chases whom',
  carrying: 'who carries whom',
  waking: 'who wakes whom',
  looking: 'who looks for whom',
  biggest: 'the biggest',
  smallest: 'the smallest',
  middle: 'the one in the middle',
  soon: 'going to do it',
  now: 'doing it now',
  done: 'did it',
  everybody: 'everybody',
  nobody: 'nobody',
  only: 'only',
  but: 'but',
  and: 'and',
  while: 'while',
  'mend-are': 'is or are',
  'mend-she': 'she, he or they',
  'mend-her': 'her or his',
  'mend-have': 'has or have',
  'mend-an': 'a or an',
}
/** What a grown-up reads about it: "film:they" is "they". Here without the first part. */
export const filmLabel = (key: string): string | undefined => LABELS[key]
