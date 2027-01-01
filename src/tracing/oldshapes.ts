/**
 * What some characters were long ago: little drawings. Each has as many lines as the character has strokes, in the same
 * order and direction, so that the one can turn into the other: the round sun becomes 日.
 */
import { arc, curve, join, line, type Pt } from './geometry'

const quarter = (cx: number, cy: number, r: number, from: number, to: number): Pt[] => arc(cx, cy, r, r, from, to)

export const OLD_SHAPES: Record<string, Pt[][]> = {
  // The sun, with a spot in the middle.
  日: [
    quarter(50, 50, 32, 270, 90),
    quarter(50, 50, 32, 270, 450),
    arc(50, 50, 7, 7, 180, 360),
    arc(50, 50, 7, 7, 180, 0),
  ],
  // The moon, thin and bent.
  月: [
    curve([64, 12], [10, 44], [58, 90]),
    join(curve([64, 12], [34, 46], [66, 84]), line([66, 84], [58, 90])),
    line([42, 42], [45, 41]),
    line([42, 58], [45, 59]),
  ],
  // Three tops.
  山: [
    line([50, 16], [50, 16.5], [50, 30]),
    join(line([12, 84], [30, 42], [42, 62]), line([42, 62], [50, 18], [62, 62])),
    line([62, 62], [74, 42], [90, 84]),
  ],
  // Branches, a trunk, and roots.
  木: [
    join(curve([22, 18], [28, 44], [50, 46]), curve([50, 46], [72, 44], [78, 18])),
    line([50, 8], [50, 92]),
    curve([50, 62], [40, 72], [22, 86]),
    curve([50, 62], [60, 72], [78, 86]),
  ],
  // Two doors side by side.
  门: [
    line([34, 20], [48, 20]),
    join(line([14, 16], [14, 88]), line([14, 88], [48, 82])),
    join(line([52, 20], [86, 16], [86, 88]), line([86, 88], [52, 82])),
  ],
  // A stream with drops on both sides.
  水: [
    join(curve([54, 8], [36, 26], [50, 44]), curve([50, 44], [64, 64], [46, 92])),
    curve([22, 26], [14, 40], [24, 54]),
    curve([78, 26], [86, 38], [76, 48]),
    curve([74, 60], [84, 72], [74, 86]),
  ],
  // Flames.
  火: [
    curve([20, 48], [12, 66], [30, 84]),
    curve([80, 48], [88, 66], [70, 84]),
    join(curve([52, 10], [24, 44], [32, 70]), curve([32, 70], [36, 86], [50, 90])),
    join(curve([52, 10], [60, 40], [70, 58]), curve([70, 58], [74, 82], [50, 90])),
  ],
  // Somebody seen from the side.
  人: [join(curve([56, 12], [50, 30], [46, 48]), line([46, 48], [40, 90])), curve([48, 30], [60, 44], [72, 54])],
  // A field from above, with its ditches.
  田: [
    line([14, 14], [14, 86]),
    line([14, 14], [86, 14], [86, 86]),
    line([14, 50], [86, 50]),
    line([50, 14], [50, 86]),
    line([14, 86], [86, 86]),
  ],
  // An eye, which was later stood on end.
  目: [
    curve([10, 50], [30, 78], [50, 78]),
    join(curve([10, 50], [50, 4], [90, 50]), curve([90, 50], [70, 78], [50, 78])),
    arc(50, 48, 14, 14, 180, 360),
    arc(50, 48, 14, 14, 180, 0),
    arc(50, 48, 5, 5, 180, 360),
  ],
  // Drops out of a cloud.
  雨: [
    line([14, 18], [86, 18]),
    line([14, 18], [14, 46]),
    line([14, 18], [86, 18], [86, 46]),
    line([50, 18], [50, 52]),
    line([32, 42], [32, 52]),
    line([32, 66], [32, 78]),
    line([68, 42], [68, 52]),
    line([68, 66], [68, 78]),
  ],
  // A fish on its tail: the head on top, scales, and the fin at the bottom.
  鱼: [
    curve([50, 6], [34, 14], [28, 30]),
    curve([50, 6], [66, 14], [72, 30]),
    curve([28, 30], [22, 52], [50, 74]),
    curve([28, 30], [90, 20], [50, 74]),
    line([32, 42], [68, 42]),
    line([50, 30], [50, 62]),
    line([38, 56], [62, 56]),
    line([30, 92], [50, 74], [70, 92]),
  ],
}
