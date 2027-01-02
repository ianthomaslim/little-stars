/** Dino Dig: who lies under the sand, and what is known about them. */
import type { Plan } from './dinoshape'

export type Food = 'leaves' | 'meat' | 'fish'
export type DinoId = 'rex' | 'trike' | 'stego' | 'long' | 'ankylo' | 'para' | 'ptero' | 'raptor'
export const DINO_IDS: readonly DinoId[] = ['trike', 'rex', 'stego', 'long', 'ptero', 'para', 'ankylo', 'raptor']

export type Dino = {
  id: DinoId
  name: string
  eats: Food
  /** Said one after the other when she taps it. */
  facts: readonly string[]
  /** How many metres its picture is wide, so that it can stand beside a child and a car. */
  metres: number
  size: string
  /** Its skin: the body, the belly, and the spots on its back. */
  skin: readonly [body: string, belly: string, spots: string]
  /** Plates, horns and crests. */
  horn: string
  plan: Plan
}

export const DINOS: Record<DinoId, Dino> = {
  rex: {
    id: 'rex',
    name: 'Tyrannosaurus rex',
    eats: 'meat',
    facts: ['It had teeth as long as a banana.', 'Its arms were very short.', 'It walked on two legs.'],
    metres: 11,
    size: 'It was as long as a bus!',
    skin: ['#6fae5a', '#d9e8a8', '#3f7d3e'],
    horn: '#f4e7c4',
    plan: {
      spine: [
        [8, 78, 2],
        [36, 84, 6],
        [66, 82, 12],
        [96, 78, 21],
        [124, 70, 23],
        [146, 56, 18],
        [160, 40, 14],
      ],
      hip: 3,
      shoulder: 5,
      back: [
        [98, 88, 17],
        [116, 112, 11],
        [102, 134, 7],
        [108, 154, 6],
        [124, 156, 4],
      ],
      front: [
        [142, 74, 6],
        [152, 86, 4],
        [162, 82, 3],
        [168, 84, 2],
      ],
      far: [-22, -2],
      head: {
        at: [166, 34],
        skull: [
          'M-8 -10Q0 -24 20 -23Q46 -21 55 -10Q58 -4 54 2L16 3Q4 8 -6 4Z',
          'M-4 6Q16 10 50 7Q52 11 47 15Q24 20 4 15Q-4 12 -4 6Z',
        ],
        holes: [
          [11, -11, 5],
          [28, -9, 6, 4.5],
          [47, -11, 2.6],
        ],
        teeth: 'M18 2L21 9L24 2L27 9L30 2L33 9L36 2L39 9L42 2L45 9L48 2L51 8L53 2Z',
        skin: [
          'M-14 -6Q-6 -28 20 -27Q50 -25 60 -11Q63 -2 57 6L18 8Q34 12 53 11Q54 20 42 21Q20 24 -2 19Q-16 14 -14 -6Z',
        ],
        eye: [14, -13, 5],
        marks: 'M18 7Q40 8 57 4M52 -13Q54 -14 55 -12',
      },
    },
  },
  trike: {
    id: 'trike',
    name: 'Triceratops',
    eats: 'leaves',
    facts: [
      'It had three horns on its head.',
      'It was even heavier than an elephant.',
      'It had a beak, like a parrot.',
    ],
    metres: 8.5,
    size: 'It was as long as two cars!',
    skin: ['#d98a4e', '#f6d6a6', '#a85e2c'],
    horn: '#fff3d6',
    plan: {
      spine: [
        [14, 116, 2],
        [34, 104, 7],
        [58, 92, 17],
        [86, 84, 27],
        [116, 84, 27],
        [140, 90, 21],
        [154, 94, 17],
      ],
      hip: 2,
      shoulder: 5,
      back: [
        [66, 104, 16],
        [74, 124, 11],
        [66, 142, 8],
        [68, 154, 8],
        [80, 157, 5],
      ],
      front: [
        [132, 106, 13],
        [136, 126, 9],
        [130, 142, 7],
        [132, 154, 7],
        [144, 157, 5],
      ],
      far: [18, -3],
      head: {
        at: [164, 96],
        skull: [
          'M-4 10Q-26 8 -28 -18Q-26 -42 -4 -44Q12 -40 14 -14Z',
          'M-6 -10Q14 -20 32 -6Q44 4 46 20Q40 18 36 14Q22 22 2 16Q-8 8 -6 -10Z',
          'M8 -12Q16 -34 38 -42Q28 -26 18 -8Z',
          'M30 -6Q34 -16 44 -20Q42 -8 38 -1Z',
        ],
        holes: [
          [14, -3, 4],
          [-12, -24, 5, 8],
          [34, 6, 2.4],
        ],
        skin: ['M-10 -10Q14 -24 34 -8Q48 4 49 24Q42 22 37 18Q22 27 0 21Q-14 12 -10 -10Z'],
        trim: [
          'M-2 14Q-32 12 -34 -18Q-31 -48 -4 -50Q16 -45 18 -12Z',
          'M8 -12Q16 -34 38 -42Q28 -26 18 -8Z',
          'M30 -6Q34 -16 44 -20Q42 -8 38 -1Z',
        ],
        eye: [14, -3, 4.4],
        marks: 'M18 14Q30 17 38 13M40 4Q42 4 42 6',
      },
    },
  },
  stego: {
    id: 'stego',
    name: 'Stegosaurus',
    eats: 'leaves',
    facts: [
      'It had big plates all along its back.',
      'It was very big, but its brain was very small.',
      'It had spikes on its tail.',
    ],
    metres: 8.5,
    size: 'It was as long as two cars!',
    skin: ['#5aa7a0', '#cfeadf', '#33766f'],
    horn: '#f0955a',
    plan: {
      spine: [
        [10, 104, 2],
        [34, 100, 6],
        [60, 86, 15],
        [90, 72, 26],
        [122, 76, 26],
        [150, 94, 16],
        [172, 110, 9],
        [186, 116, 7],
      ],
      hip: 2,
      shoulder: 5,
      back: [
        [84, 92, 17],
        [94, 116, 11],
        [84, 138, 8],
        [86, 154, 7],
        [100, 157, 5],
      ],
      front: [
        [140, 104, 11],
        [146, 124, 8],
        [140, 142, 6],
        [142, 154, 6],
        [154, 157, 4],
      ],
      far: [-18, -3],
      head: {
        at: [190, 116],
        turn: 8,
        skull: ['M-4 -8Q10 -14 26 -6Q34 -2 32 3L2 5Q-6 2 -4 -8Z', 'M-2 6Q14 8 30 5Q28 11 16 12Q2 12 -2 6Z'],
        holes: [
          [8, -4, 3.2],
          [25, -3, 1.8],
        ],
        skin: ['M-10 -8Q8 -19 28 -10Q39 -4 36 6Q32 15 16 16Q-4 16 -11 8Z'],
        eye: [10, -5, 3.6],
        marks: 'M16 6Q28 7 35 3M31 -5Q33 -5 33 -3',
      },
      plates: [
        'M50 76L48 56L62 66L64 74Z',
        'M66 64L62 38L82 50L84 58Z',
        'M88 48L88 16L110 34L110 48Z',
        'M114 48L120 20L136 40L134 54Z',
        'M138 62L146 42L156 62L152 74Z',
        'M158 84L166 70L172 86L168 94Z',
        'M20 98L6 78L30 94Z',
        'M30 96L22 72L40 92Z',
      ],
    },
  },
  long: {
    id: 'long',
    name: 'Brachiosaurus',
    eats: 'leaves',
    facts: [
      'It had a very, very long neck.',
      'It ate leaves from the tops of the trees.',
      'It was even taller than a house.',
    ],
    metres: 22,
    size: 'It was as long as two buses!',
    skin: ['#7b94cf', '#dbe4f7', '#4f67a6'],
    horn: '#f4e7c4',
    plan: {
      spine: [
        [6, 138, 2],
        [30, 122, 5],
        [56, 104, 13],
        [88, 92, 24],
        [118, 84, 25],
        [142, 68, 16],
        [156, 44, 10],
        [166, 22, 7.5],
      ],
      hip: 2,
      shoulder: 5,
      back: [
        [76, 108, 16],
        [84, 126, 11],
        [78, 142, 9],
        [80, 154, 8],
        [92, 157, 5],
      ],
      front: [
        [132, 100, 14],
        [138, 122, 10],
        [132, 140, 8],
        [134, 154, 8],
        [146, 157, 5],
      ],
      far: [-18, -3],
      head: {
        at: [170, 18],
        turn: 6,
        skull: ['M-4 -4Q2 -16 12 -12Q20 -8 30 -2Q32 3 28 5L2 5Q-6 4 -4 -4Z', 'M-1 6Q14 8 27 6Q26 11 14 12Q2 11 -1 6Z'],
        holes: [
          [8, -4, 3.2],
          [24, -1, 1.7],
        ],
        skin: ['M-9 -4Q0 -20 13 -16Q22 -12 34 -4Q38 3 33 9Q24 15 12 15Q-8 14 -9 -4Z'],
        eye: [9, -5, 3.6],
        marks: 'M14 7Q26 8 33 4M28 -4Q30 -4 30 -2',
      },
    },
  },
  ankylo: {
    id: 'ankylo',
    name: 'Ankylosaurus',
    eats: 'leaves',
    facts: [
      'It had a heavy club on its tail.',
      'Its back was hard, like the shell of a turtle.',
      'Nobody wanted to bite it!',
    ],
    metres: 7,
    size: 'It was longer than a car!',
    skin: ['#b48a5a', '#ead9b0', '#7d5a33'],
    horn: '#8f6a45',
    plan: {
      spine: [
        [24, 112, 4],
        [46, 112, 6],
        [70, 104, 16],
        [98, 98, 25],
        [130, 98, 25],
        [156, 104, 17],
        [170, 108, 13],
      ],
      hip: 2,
      shoulder: 5,
      back: [
        [84, 118, 14],
        [92, 132, 10],
        [86, 146, 8],
        [88, 155, 7],
        [100, 157, 5],
      ],
      front: [
        [144, 118, 12],
        [150, 132, 9],
        [145, 146, 7],
        [147, 155, 7],
        [159, 157, 5],
      ],
      far: [-18, -2],
      head: {
        at: [176, 108],
        skull: [
          'M-6 -12L-14 -22L4 -15Q18 -16 30 -4Q34 2 31 6L0 8Q-8 4 -6 -12Z',
          'M-3 9Q14 11 29 8Q28 14 16 16Q0 16 -3 9Z',
        ],
        holes: [
          [10, -5, 3.4],
          [25, -2, 2],
        ],
        skin: ['M-12 -10L-16 -25L4 -19Q22 -19 34 -6Q40 4 34 12Q24 20 8 20Q-12 18 -12 -10Z'],
        eye: [12, -6, 4],
        marks: 'M14 10Q26 11 35 6M29 -4Q31 -4 31 -2',
      },
      plates: [
        'M4 112Q2 98 18 98Q32 98 32 112Q32 126 18 126Q2 126 4 112Z',
        'M60 92L62 76L76 88Z',
        'M78 82L84 64L96 78Z',
        'M100 74L108 56L118 74Z',
        'M122 74L132 58L140 78Z',
        'M142 82L152 70L156 90Z',
      ],
    },
  },
  para: {
    id: 'para',
    name: 'Parasaurolophus',
    eats: 'leaves',
    facts: [
      'Maybe it could toot with the horn on its head, like a trumpet.',
      'Its mouth looked like the beak of a duck.',
      'It walked on two legs, or on four.',
    ],
    metres: 9.5,
    size: 'It was as long as two cars!',
    skin: ['#c97a9b', '#f5d7e0', '#94496b'],
    horn: '#f2c14e',
    plan: {
      spine: [
        [8, 110, 2],
        [36, 104, 7],
        [66, 94, 14],
        [96, 84, 22],
        [124, 76, 21],
        [146, 64, 13],
        [160, 46, 9],
      ],
      hip: 3,
      shoulder: 5,
      back: [
        [94, 96, 17],
        [108, 118, 11],
        [96, 138, 7],
        [100, 154, 6],
        [115, 157, 4],
      ],
      front: [
        [136, 88, 8],
        [142, 108, 5.5],
        [150, 122, 4],
        [156, 130, 3],
      ],
      far: [-20, -2],
      head: {
        at: [166, 40],
        turn: 4,
        skull: [
          'M4 -12Q-12 -26 -34 -30Q-40 -24 -32 -20Q-14 -14 -4 2Z',
          'M-6 -4Q4 -16 20 -10Q36 -4 48 4Q50 9 44 9L2 8Q-8 6 -6 -4Z',
          'M0 9Q20 12 42 10Q40 16 20 17Q2 16 0 9Z',
        ],
        holes: [
          [11, -3, 3.8],
          [38, 3, 2],
        ],
        skin: ['M-11 -4Q2 -21 22 -15Q40 -9 54 2Q56 12 46 15Q24 22 4 20Q-12 16 -11 -4Z'],
        trim: ['M8 -14Q-12 -32 -38 -35Q-46 -26 -36 -19Q-14 -12 -6 4Z'],
        eye: [12, -5, 4.2],
        marks: 'M20 10Q38 12 52 8M43 0Q45 0 45 2',
      },
    },
  },
  ptero: {
    id: 'ptero',
    name: 'Pteranodon',
    eats: 'fish',
    facts: [
      'It was not really a dinosaur. It was a flying reptile!',
      'It flew high over the sea.',
      'It had a long beak, and no teeth at all.',
    ],
    metres: 6.5,
    size: 'From wing to wing, it was longer than a car!',
    skin: ['#e0a13e', '#fbe6b4', '#a86e1a'],
    horn: '#e2574c',
    plan: {
      spine: [
        [84, 122, 2],
        [96, 112, 6],
        [110, 100, 13],
        [128, 88, 14],
        [142, 76, 9],
        [152, 64, 7],
      ],
      hip: 1,
      shoulder: 4,
      back: [
        [104, 112, 7],
        [96, 126, 4],
        [88, 138, 3],
        [80, 144, 2],
      ],
      front: [],
      far: [12, 4],
      head: {
        at: [156, 60],
        turn: 12,
        skull: [
          'M2 -10Q-14 -22 -36 -26Q-22 -12 -6 2Z',
          'M-6 -6Q4 -14 18 -8L66 2L18 4Q0 8 -6 -6Z',
          'M0 6Q20 8 62 5L18 12Q4 12 0 6Z',
        ],
        holes: [
          [9, -4, 3.4],
          [26, -2, 4, 1.6],
        ],
        skin: ['M-11 -4Q0 -19 20 -12L74 2Q50 12 20 16Q-10 18 -11 -4Z'],
        trim: ['M6 -12Q-14 -28 -42 -32Q-26 -12 -6 6Z'],
        eye: [10, -4, 4],
        marks: 'M20 5L71 3',
      },
      wings: [
        {
          arm: [
            [126, 84, 4],
            [104, 58, 3],
            [78, 50, 3],
            [44, 24, 2],
            [8, 22, 1.5],
          ],
          web: 'M130 80Q104 54 78 46Q44 20 4 18Q34 48 50 66Q72 78 84 92Q92 104 106 110Z',
        },
        {
          arm: [
            [130, 86, 4],
            [150, 104, 3],
            [172, 108, 3],
            [204, 122, 2],
            [232, 146, 1.5],
          ],
          web: 'M124 80Q150 98 174 103Q206 116 237 149Q204 146 186 148Q164 138 146 138Q124 126 110 112Z',
        },
      ],
    },
  },
  raptor: {
    id: 'raptor',
    name: 'Velociraptor',
    eats: 'meat',
    facts: ['It had feathers, like a bird.', 'It could run very fast.', 'It had a long, stiff tail.'],
    metres: 1.9,
    size: 'It was smaller than you!',
    skin: ['#8c6bc0', '#e4d8f5', '#5c4193'],
    horn: '#f07f5a',
    plan: {
      spine: [
        [6, 72, 2],
        [36, 78, 4],
        [66, 82, 9],
        [94, 82, 17],
        [120, 78, 17],
        [140, 64, 10],
        [154, 46, 8],
      ],
      hip: 3,
      shoulder: 5,
      back: [
        [96, 92, 14],
        [114, 112, 8],
        [98, 132, 5],
        [106, 154, 4.5],
        [121, 156, 3.5],
      ],
      front: [
        [134, 84, 6],
        [144, 98, 4],
        [158, 92, 3],
        [166, 96, 2],
      ],
      far: [-22, -2],
      head: {
        at: [160, 40],
        turn: 4,
        skull: ['M-6 -6Q4 -16 20 -12Q38 -7 50 0L48 4L12 5Q-4 8 -6 -6Z', 'M-2 7Q18 10 46 6Q42 13 22 14Q2 14 -2 7Z'],
        holes: [
          [9, -4, 4],
          [24, -4, 5, 2.8],
          [42, -1, 1.8],
        ],
        teeth: 'M18 4L20 9L23 4L26 9L29 4L32 9L35 4L38 8L41 4L44 8L46 4Z',
        skin: ['M-11 -4Q2 -21 22 -17Q42 -11 55 -1Q56 7 47 11Q28 19 6 18Q-12 15 -11 -4Z'],
        eye: [11, -5, 4.4],
        marks: 'M16 8Q36 9 54 3M47 -4Q49 -4 49 -2',
      },
    },
  },
}

export const isDino = (id: unknown): id is DinoId => (DINO_IDS as readonly unknown[]).includes(id)

/** What was kept, as far as it makes sense: whom she has found, each once. */
export function dinosOf(kept: unknown): DinoId[] {
  const found = (kept as { found?: unknown } | null)?.found
  return Array.isArray(found) ? [...new Set(found.filter(isDino))] : []
}

/** Who lies under the sand this time: somebody new, as long as there is one. */
export function nextDino(found: readonly DinoId[], last: DinoId | null, rng: () => number): DinoId {
  const fresh = DINO_IDS.find((id) => !found.includes(id))
  if (fresh) return fresh
  const others = DINO_IDS.filter((id) => id !== last)
  return others[Math.floor(rng() * others.length)]
}
