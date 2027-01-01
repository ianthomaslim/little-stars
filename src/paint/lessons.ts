/**
 * Draw with me: Twinkle shows a drawing line by line, and she draws it. A few big shapes each, said the way they are
 * drawn: "a big circle in the middle", "two triangles on top". Nothing is marked: her cat may look as it likes.
 *
 * Everything is in a box of 100 by 100.
 */
import { arc, curve, join, line, type Pt } from '../tracing/geometry'

export type DrawStep = {
  /** What to draw now, and where. */
  say: string
  lines: Pt[][]
}

export type Lesson = {
  id: string
  /** As in "Let's draw a cat!" */
  name: string
  a: 'a' | 'an'
  steps: DrawStep[]
}

const ring = (cx: number, cy: number, rx: number, ry = rx): Pt[] => arc(cx, cy, rx, ry, -90, 270)
/** An eye, a button: small enough to be one tap. */
const dot = (x: number, y: number): Pt[] => ring(x, y, 1.2)
const shut = (...points: [number, number][]): Pt[] => line(...points, points[0])
const box = (x: number, y: number, w: number, h: number): Pt[] => shut([x, y], [x + w, y], [x + w, y + h], [x, y + h])
/** Round and round, from the middle outwards. */
const spiral = (cx: number, cy: number, r: number, turns: number, from: number): Pt[] => {
  const n = Math.round(turns * 40)
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + (i / 40) * 360) * Math.PI) / 180
    const far = 1.5 + ((r - 1.5) * i) / n
    return { x: cx + far * Math.cos(a), y: cy + far * Math.sin(a) }
  })
}
const ray = (cx: number, cy: number, from: number, to: number, degrees: number): Pt[] => {
  const a = (degrees * Math.PI) / 180
  return line([cx + from * Math.cos(a), cy + from * Math.sin(a)], [cx + to * Math.cos(a), cy + to * Math.sin(a)])
}
const smile = (x: number, y: number, r: number): Pt[] => arc(x, y, r, r * 0.8, 160, 20)

export const LESSONS: Lesson[] = [
  {
    id: 'draw-sun',
    name: 'sun',
    a: 'a',
    steps: [
      { say: 'Draw a big circle in the middle.', lines: [ring(50, 50, 22)] },
      {
        say: 'Now the rays. Draw lines all around the circle.',
        lines: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => ray(50, 50, 29, 43, a)),
      },
      { say: 'Two dots for the eyes, and a happy smile.', lines: [dot(42, 45), dot(58, 45), smile(50, 51, 10)] },
    ],
  },
  {
    id: 'draw-snail',
    name: 'snail',
    a: 'a',
    steps: [
      { say: 'Start in the middle, and go round and round. That is the shell.', lines: [spiral(57, 47, 25, 2.5, 90)] },
      {
        say: 'Now a long body under the shell.',
        lines: [
          join(
            line([90, 80]),
            curve([90, 80], [76, 71], [57, 73]),
            curve([57, 73], [34, 74], [30, 56]),
            arc(21, 50, 10, 10, 30, -210),
            curve([13, 56], [12, 80], [30, 80]),
            line([30, 80], [90, 80]),
          ),
        ],
      },
      { say: 'Two feelers on top of the head.', lines: [line([18, 40], [12, 24]), line([25, 41], [28, 25])] },
      { say: 'One eye, and a smile.', lines: [dot(18, 48), arc(17, 52, 5, 4, 100, 10)] },
    ],
  },
  {
    id: 'draw-ice',
    name: 'ice cream',
    a: 'an',
    steps: [
      { say: 'Draw a big triangle that points down. That is the cone.', lines: [shut([30, 50], [70, 50], [50, 94])] },
      { say: 'Put a round scoop of ice cream on top.', lines: [arc(50, 50, 22, 24, 180, 360)] },
      { say: 'One more scoop, a little smaller.', lines: [arc(50, 29, 15, 16, 165, 375)] },
      { say: 'And a cherry on the very top!', lines: [ring(50, 9, 4.5)] },
      {
        say: 'Now some lines across the cone.',
        lines: [line([38, 50], [56, 80]), line([50, 50], [61, 69]), line([62, 50], [44, 80]), line([50, 50], [39, 69])],
      },
    ],
  },
  {
    id: 'draw-cat',
    name: 'cat',
    a: 'a',
    steps: [
      { say: 'Draw a big circle for the head.', lines: [ring(50, 56, 30, 28)] },
      {
        say: 'Two pointed ears on top, like triangles.',
        lines: [line([24, 42], [23, 12], [43, 29]), line([57, 29], [77, 12], [76, 42])],
      },
      { say: 'Two round eyes.', lines: [ring(39, 51, 4.5), ring(61, 51, 4.5)] },
      {
        say: 'A little nose, and a mouth under it.',
        lines: [shut([46, 61], [54, 61], [50, 66]), join(arc(44, 67, 6, 6, 150, 0), arc(56, 67, 6, 6, 180, 30))],
      },
      {
        say: 'Long whiskers on both sides.',
        lines: [line([28, 62], [6, 57]), line([28, 68], [7, 72]), line([72, 62], [94, 57]), line([72, 68], [93, 72])],
      },
    ],
  },
  {
    id: 'draw-fish',
    name: 'fish',
    a: 'a',
    steps: [
      { say: 'Draw a long oval, like an egg that is lying down.', lines: [ring(44, 52, 32, 21)] },
      { say: 'A triangle at the back. That is the tail.', lines: [shut([75, 52], [95, 33], [95, 71])] },
      {
        say: 'One fin on top, and one fin below.',
        lines: [curve([33, 32], [47, 8], [60, 34]), curve([36, 72], [46, 90], [56, 71])],
      },
      { say: 'An eye, and a smile.', lines: [ring(26, 46, 3.5), arc(20, 57, 7, 6, 100, 10)] },
      { say: 'Some bubbles for your fish.', lines: [ring(10, 28, 4), ring(18, 13, 5), ring(6, 8, 3)] },
    ],
  },
  {
    id: 'draw-flower',
    name: 'flower',
    a: 'a',
    steps: [
      { say: 'Draw a small circle. Leave some room under it.', lines: [ring(50, 33, 9)] },
      {
        say: 'Five round petals, all around the circle.',
        lines: [-90, -18, 54, 126, 198].map((a) => {
          const t = (a * Math.PI) / 180
          return ring(50 + 18.5 * Math.cos(t), 33 + 18.5 * Math.sin(t), 9.5)
        }),
      },
      { say: 'A long stem, down to the ground.', lines: [curve([50, 56], [46, 78], [50, 95])] },
      {
        say: 'And two leaves, one on each side.',
        lines: [
          join(curve([48, 84], [38, 66], [22, 68]), curve([22, 68], [28, 86], [48, 84])),
          join(curve([48, 80], [62, 62], [78, 64]), curve([78, 64], [70, 82], [48, 80])),
        ],
      },
    ],
  },
  {
    id: 'draw-house',
    name: 'house',
    a: 'a',
    steps: [
      { say: 'Draw a big square.', lines: [box(24, 46, 52, 46)] },
      { say: 'A triangle on top. That is the roof.', lines: [line([16, 46], [50, 14], [84, 46], [16, 46])] },
      { say: 'A door in the middle, with a round handle.', lines: [box(42, 66, 16, 26), dot(54, 79)] },
      { say: 'Two windows, one on each side of the door.', lines: [box(28, 55, 10, 10), box(62, 55, 10, 10)] },
      {
        say: 'A chimney on the roof, and some smoke.',
        lines: [
          line([66, 29], [66, 15], [75, 15], [75, 37]),
          curve([70, 11], [60, 6], [72, 3]),
          curve([78, 10], [84, 3], [92, 7]),
        ],
      },
    ],
  },
  {
    id: 'draw-bunny',
    name: 'bunny',
    a: 'a',
    steps: [
      { say: 'Draw a circle for the head.', lines: [ring(50, 48, 17, 15)] },
      {
        say: 'Two long ears, standing up.',
        lines: [
          join(curve([41, 35], [26, 8], [38, 5]), curve([38, 5], [49, 8], [48, 33])),
          join(curve([52, 33], [51, 8], [62, 5]), curve([62, 5], [74, 8], [59, 35])),
        ],
      },
      { say: 'A round tummy under the head.', lines: [arc(50, 78, 20, 17, -128, 308)] },
      { say: 'Two eyes, a nose and a mouth.', lines: [dot(43, 46), dot(57, 46), ring(50, 52, 2), smile(50, 54, 5)] },
      {
        say: 'Two paws in front, and two big feet.',
        lines: [ring(42, 73, 4, 5), ring(58, 73, 4, 5), ring(36, 93, 10, 4.5), ring(64, 93, 10, 4.5)],
      },
    ],
  },
  {
    id: 'draw-car',
    name: 'car',
    a: 'a',
    steps: [
      {
        say: 'Draw a long box for the car.',
        lines: [
          join(line([8, 70], [8, 50]), line([8, 50], [92, 50]), line([92, 50], [92, 70]), line([92, 70], [8, 70])),
        ],
      },
      { say: 'Put the roof on top.', lines: [line([24, 50], [34, 28], [66, 28], [78, 50])] },
      { say: 'Two round wheels under the car.', lines: [ring(28, 72, 10), ring(72, 72, 10)] },
      {
        say: 'Two windows for the driver and her friends.',
        lines: [shut([30, 47], [37, 32], [48, 32], [48, 47]), shut([53, 47], [53, 32], [64, 32], [72, 47])],
      },
      {
        say: 'And a light at the front.',
        lines: [ring(87, 57, 3.5), line([50, 50], [50, 70]), line([54, 57], [60, 57])],
      },
    ],
  },
  {
    id: 'draw-butterfly',
    name: 'butterfly',
    a: 'a',
    steps: [
      { say: 'Draw a long, thin body in the middle.', lines: [ring(50, 52, 4.5, 24)] },
      {
        say: 'Two big wings at the top, one on each side.',
        lines: [
          join(curve([46, 46], [24, 4], [10, 20]), curve([10, 20], [2, 48], [46, 52])),
          join(curve([54, 46], [76, 4], [90, 20]), curve([90, 20], [98, 48], [54, 52])),
        ],
      },
      {
        say: 'Two smaller wings below.',
        lines: [
          join(curve([46, 56], [8, 56], [18, 78]), curve([18, 78], [32, 96], [47, 66])),
          join(curve([54, 56], [92, 56], [82, 78]), curve([82, 78], [68, 96], [53, 66])),
        ],
      },
      {
        say: 'Two feelers on the head.',
        lines: [curve([48, 29], [44, 14], [36, 10]), curve([52, 29], [56, 14], [64, 10])],
      },
      {
        say: 'Make the wings pretty. What is on one side is on the other side too.',
        lines: [ring(23, 29, 6), ring(77, 29, 6), ring(28, 72, 4), ring(72, 72, 4)],
      },
    ],
  },
  {
    id: 'draw-boat',
    name: 'boat',
    a: 'a',
    steps: [
      {
        say: 'Draw the boat. It is wide at the top, and narrow at the bottom.',
        lines: [shut([12, 64], [88, 64], [74, 84], [26, 84])],
      },
      { say: 'A tall line, straight up. That is the mast.', lines: [line([50, 64], [50, 10])] },
      { say: 'One big sail, like a triangle.', lines: [shut([54, 14], [54, 58], [84, 58])] },
      { say: 'And a small sail on the other side.', lines: [shut([46, 24], [46, 58], [24, 58])] },
      {
        say: 'Now the water. Draw some waves.',
        lines: [
          join(
            curve([4, 88], [12, 80], [20, 88]),
            curve([20, 88], [28, 96], [36, 88]),
            curve([36, 88], [44, 80], [52, 88]),
            curve([52, 88], [60, 96], [68, 88]),
            curve([68, 88], [76, 80], [84, 88]),
            curve([84, 88], [90, 94], [96, 88]),
          ),
        ],
      },
    ],
  },
  {
    id: 'draw-bear',
    name: 'bear',
    a: 'a',
    steps: [
      { say: 'Draw a big circle for the head.', lines: [ring(50, 54, 32, 30)] },
      { say: 'Two round ears on top.', lines: [arc(24, 27, 12, 12, 110, 335), arc(76, 27, 12, 12, 205, 430)] },
      { say: 'A small circle inside, low down. That is for the nose.', lines: [ring(50, 66, 14, 12)] },
      { say: 'Two eyes, and a big nose.', lines: [dot(38, 48), dot(62, 48), ring(50, 60, 5, 3.5)] },
      {
        say: 'And a smile under the nose.',
        lines: [join(line([50, 64], [50, 69]), arc(50, 67, 6, 5, 90, 20)), arc(50, 67, 6, 5, 90, 160)],
      },
    ],
  },
  {
    id: 'draw-rocket',
    name: 'rocket',
    a: 'a',
    steps: [
      {
        say: 'Draw a tall rocket with a pointed top.',
        lines: [
          join(
            line([36, 74], [36, 36]),
            curve([36, 36], [38, 16], [50, 6]),
            curve([50, 6], [62, 16], [64, 36]),
            line([64, 36], [64, 74]),
            line([64, 74], [36, 74]),
          ),
        ],
      },
      { say: 'A round window. Who is looking out?', lines: [ring(50, 38, 8)] },
      {
        say: 'A fin on each side, so that it flies straight.',
        lines: [line([36, 52], [20, 78], [36, 74]), line([64, 52], [80, 78], [64, 74])],
      },
      {
        say: 'Fire at the bottom. Five, four, three, two, one!',
        lines: [line([40, 75], [44, 92], [50, 82], [56, 95], [60, 75])],
      },
      {
        say: 'And some stars around it.',
        lines: [
          [14, 24],
          [84, 18],
          [88, 52],
          [10, 54],
        ]
          .map(([x, y]) => join(line([x, y - 5], [x, y + 5])))
          .concat(
            [
              [14, 24],
              [84, 18],
              [88, 52],
              [10, 54],
            ].map(([x, y]) => line([x - 5, y], [x + 5, y])),
          ),
      },
    ],
  },
  {
    id: 'draw-robot',
    name: 'robot',
    a: 'a',
    steps: [
      { say: 'Draw a box for the head.', lines: [box(33, 14, 34, 24)] },
      { say: 'A bigger box for the body.', lines: [box(28, 42, 44, 32)] },
      {
        say: 'Two square eyes, and a straight mouth.',
        lines: [box(40, 20, 6, 6), box(54, 20, 6, 6), line([42, 32], [58, 32])],
      },
      {
        say: 'Two arms and two legs.',
        lines: [
          line([28, 48], [12, 56], [12, 68]),
          line([72, 48], [88, 56], [88, 68]),
          box(34, 74, 9, 18),
          box(57, 74, 9, 18),
        ],
      },
      {
        say: 'An antenna on the head, and some buttons to press.',
        lines: [line([50, 14], [50, 6]), ring(50, 4, 2), ring(39, 53, 3), ring(50, 53, 3), ring(61, 53, 3)],
      },
    ],
  },
  {
    id: 'draw-elephant',
    name: 'elephant',
    a: 'an',
    steps: [
      { say: 'Draw a circle for the head.', lines: [arc(50, 42, 20, 21, 122, 418)] },
      {
        say: 'Two very big ears, one on each side.',
        lines: [
          join(curve([33, 30], [8, 10], [6, 38]), curve([6, 38], [8, 66], [35, 56])),
          join(curve([67, 30], [92, 10], [94, 38]), curve([94, 38], [92, 66], [65, 56])),
        ],
      },
      {
        say: 'A long trunk that curls up at the end.',
        lines: [
          join(
            curve([39, 60], [42, 92], [62, 90]),
            curve([62, 90], [76, 88], [74, 74]),
            line([74, 74], [67, 75]),
            curve([67, 75], [67, 82], [61, 81]),
            curve([61, 81], [58, 78], [61, 60]),
          ),
        ],
      },
      { say: 'Two eyes.', lines: [dot(42, 40), dot(58, 40)] },
      {
        say: 'Two lines across the trunk.',
        lines: [curve([42, 69], [51, 72], [59, 69]), curve([45, 77], [53, 79], [59, 75])],
      },
    ],
  },
  {
    id: 'draw-dinosaur',
    name: 'dinosaur',
    a: 'a',
    steps: [
      { say: 'Draw a round hill. That is the back.', lines: [arc(54, 66, 25, 24, 180, 360)] },
      {
        say: 'A long, long neck, with a small head on top.',
        lines: [
          join(
            curve([29, 66], [30, 40], [24, 30]),
            curve([24, 30], [8, 34], [6, 25]),
            curve([6, 25], [6, 10], [24, 12]),
            curve([24, 12], [36, 16], [40, 46]),
          ),
        ],
      },
      {
        say: 'A tail that gets thinner and thinner.',
        lines: [join(curve([77, 57], [87, 64], [98, 52]), curve([98, 52], [93, 78], [79, 73]))],
      },
      {
        say: 'Four strong legs.',
        lines: [
          line([29, 66], [30, 90], [40, 90], [41, 75]),
          line([41, 75], [66, 75]),
          line([66, 75], [67, 90], [78, 90], [79, 66]),
        ],
      },
      { say: 'An eye, and a friendly smile.', lines: [dot(18, 19), arc(11, 24, 7, 5, 110, 10)] },
      {
        say: 'And some spikes along its back.',
        lines: [
          line([40, 46], [43, 34], [51, 42]),
          line([51, 42], [57, 30], [63, 43]),
          line([63, 43], [71, 35], [73, 50]),
        ],
      },
    ],
  },
  {
    id: 'draw-castle',
    name: 'castle',
    a: 'a',
    steps: [
      { say: 'Draw two tall towers, one on each side.', lines: [box(12, 38, 18, 54), box(70, 38, 18, 54)] },
      {
        say: 'A wall between the towers.',
        lines: [
          line([30, 56], [37, 56], [37, 50], [44, 50], [44, 56], [56, 56], [56, 50], [63, 50], [63, 56], [70, 56]),
          line([30, 92], [70, 92]),
        ],
      },
      {
        say: 'A pointed roof on each tower.',
        lines: [shut([8, 38], [34, 38], [21, 14]), shut([66, 38], [92, 38], [79, 14])],
      },
      {
        say: 'A big gate that is round at the top.',
        lines: [join(line([41, 92], [41, 76]), arc(50, 76, 9, 10, 180, 360), line([59, 76], [59, 92]))],
      },
      { say: 'A window in each tower.', lines: [box(17, 50, 8, 10), box(75, 50, 8, 10)] },
      {
        say: 'And a flag on each roof.',
        lines: [line([21, 14], [21, 2], [31, 6], [21, 9]), line([79, 14], [79, 2], [89, 6], [79, 9])],
      },
    ],
  },
]

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((one) => [one.id, one]))

/** What is said in the drawing lessons, apart from the steps. */
export const DRAW_SAY = {
  pick: 'What shall we draw?',
  free: 'Your picture may look any way you like.',
  go: (one: Lesson) => `Let's draw ${one.a} ${one.name}!`,
  done: (one: Lesson) => `Look! You drew ${one.a} ${one.name}!`,
  colour: "Now let's colour it!",
  arrow: 'Tap the green arrow when you are ready.',
}
